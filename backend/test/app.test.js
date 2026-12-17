const assert = require('node:assert/strict');
const { once } = require('node:events');
const { after, before, test } = require('node:test');
const { readFileSync } = require('node:fs');
const vm = require('node:vm');

const views = [];
const messages = [];
let transactions = 0;
const fakePrisma = {
  contactMessage: {
    create: async ({ data }) => {
      messages.push(data);
      return { id: messages.length };
    },
  },
  $transaction: async (record, options) => {
    assert.equal(options.isolationLevel, 'Serializable');
    if (++transactions === 1) throw Object.assign(new Error('Write conflict'), { code: 'P2034' });
    return record({
      pageView: {
        findFirst: async ({ where }) => views.find(view => view.sessionId === where.sessionId),
        create: async ({ data }) => {
          const view = { ...data, id: views.length + 1 };
          views.push(view);
          return { id: view.id };
        },
      },
    });
  },
};
require.cache[require.resolve('../prisma')] = { loaded: true, exports: fakePrisma };
const app = require('../app');
let server;
let base;

before(async () => {
  process.env.ADMIN_USER = 'test';
  process.env.ADMIN_PASSWORD = 'test-fixture-password';
  server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  base = `http://127.0.0.1:${server.address().port}`;
});

after(() => server?.close());

function post(path, body, headers = {}) {
  return fetch(base + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
  });
}

test('administrative URLs challenge anonymous users and the dashboard opens with credentials', async () => {
  for (const path of ['/dashboard', '/dashboard.html', '/api/contact', '/api/analytics/summary']) {
    const response = await fetch(base + path);
    assert.equal(response.status, 401);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.match(response.headers.get('www-authenticate'), /^Basic /);
  }
  const authorization = 'Basic ' + Buffer.from('test:test-fixture-password').toString('base64');
  const response = await fetch(base + '/dashboard', { headers: { authorization } });
  assert.equal(response.status, 200);
  assert.match(await response.text(), /Portfolio Analytics/);
});

test('public contact submission rejects overlong messages and stores accepted text in full', async () => {
  const details = { name: 'Example', email: 'example@example.test' };
  assert.equal((await post('/api/contact', { ...details, message: 'x'.repeat(5001) })).status, 400);
  assert.equal(messages.length, 0);
  const message = 'é'.repeat(5000);
  assert.equal((await post('/api/contact', { ...details, message })).status, 201);
  assert.equal(messages[0].message, message);
});

test('page views retry write conflicts and keep the correct device, browser, and OS', async () => {
  const cases = [
    ['Mozilla/5.0 (Linux; Android 13) Chrome/119.0 Mobile Safari/537.36', 'Android', 'mobile', 'Chrome'],
    ['Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) Version/17.0 Mobile Safari/604.1', 'iOS', 'tablet', 'Safari'],
    ['Mozilla/5.0 (Windows NT 10.0) Chrome/119.0 Safari/537.36 OPR/105.0', 'Windows', 'desktop', 'Opera'],
  ];
  for (const [index, [ua, os, device, browser]] of cases.entries()) {
    const details = { path: '/', sessionId: `session-${index}`, referrer: 'https://example.test/path?query=1' };
    const sendView = () => post('/api/analytics/pageview', details, { 'User-Agent': ua });
    assert.equal((await sendView()).status, 201);
    const repeat = await sendView();
    assert.equal(repeat.status, 200);
    assert.equal((await repeat.json()).deduplicated, true);
    assert.equal(views.length, index + 1);
    assert.deepEqual([views[index].os, views[index].device, views[index].browser], [os, device, browser]);
    assert.equal(views[index].referrer, 'https://example.test');
  }
  assert.equal(transactions, 7);
});

test('dashboard shows HTTP failures without setting the refreshed time or polling hidden tabs', async () => {
  const html = readFileSync(require.resolve('../views/dashboard.html'), 'utf8');
  const script = html.match(/<script>([\s\S]+?)<\/script>/)[1];
  const nodes = new Map();
  const document = {
    hidden: true,
    addEventListener() {},
    getElementById(id) {
      if (!nodes.has(id)) nodes.set(id, { textContent: '' });
      return nodes.get(id);
    },
  };
  let requests = 0;
  const context = vm.createContext({
    document,
    fetch: async () => {
      requests++;
      return { ok: false, status: 500 };
    },
    console: { error() {} },
    setInterval() {},
  });
  vm.runInContext(script, context);
  await vm.runInContext('loadAll()', context);
  assert.equal(requests, 0);
  document.hidden = false;
  await vm.runInContext('loadAll()', context);
  assert.equal(requests, 2);
  assert.match(document.getElementById('analyticsStatus').textContent, /Could not refresh/);
  assert.match(document.getElementById('messagesStatus').textContent, /Could not refresh/);
  assert.equal(document.getElementById('lastUpdated').textContent, '');
});
