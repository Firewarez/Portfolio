const router = require('express').Router();
const prisma = require('../prisma');
const rateLimit = require('../rate-limit');
const requireAdmin = require('../require-admin');

const DAY_MS = 24 * 60 * 60 * 1000;
const DEDUP_MS = 30 * 60 * 1000;
const MAX_ATTEMPTS = 3;

async function recordView(data) {
  const createdAt = { gte: new Date(Date.now() - DEDUP_MS) };
  for (let attempt = 1; ; attempt++) {
    try {
      return await prisma.$transaction(async tx => {
        const existing = await tx.pageView.findFirst({
          where: { sessionId: data.sessionId, path: data.path, createdAt },
          select: { id: true },
        });
        if (existing) return { id: existing.id, deduplicated: true };
        return tx.pageView.create({ data, select: { id: true } });
      }, { isolationLevel: 'Serializable' });
    } catch (err) {
      if (err.code !== 'P2034' || attempt === MAX_ATTEMPTS) throw err;
    }
  }
}

router.post('/pageview', rateLimit(30), async (req, res) => {
  const { path, referrer, screenW, screenH, language, sessionId } = req.body || {};
  if (typeof path !== 'string' || !path.startsWith('/') || path.length > 500 ||
      typeof sessionId !== 'string' || !/^[a-z0-9-]{1,100}$/i.test(sessionId)) {
    return res.status(400).json({ error: 'A valid path and session ID are required.' });
  }

  const userAgent = req.get('user-agent')?.slice(0, 500);
  const data = {
    path,
    referrer: referrerOrigin(referrer),
    userAgent,
    screenW: screenSize(screenW),
    screenH: screenSize(screenH),
    language: typeof language === 'string' ? language.slice(0, 20) : null,
    sessionId,
    device: parseDevice(userAgent),
    browser: parseBrowser(userAgent),
    os: parseOS(userAgent),
  };

  const result = await recordView(data);
  res.status(result.deduplicated ? 200 : 201).json({ ok: true, ...result });
});

router.get('/summary', requireAdmin, async (req, res) => {
  const now = new Date();
  const today = new Date(now);
  today.setUTCHours(0, 0, 0, 0);
  const chartStart = new Date(today.getTime() - 13 * DAY_MS);
  const [totals, last30Views, last7Views, topPages, browsers, devices, osSystems, referrers, languages, dailyCounts] = await Promise.all([
    prisma.$queryRaw`
      SELECT COUNT(*)::int AS "totalViews", COUNT(DISTINCT "sessionId")::int AS "uniqueSessions"
      FROM "PageView"
    `,
    prisma.pageView.count({ where: { createdAt: { gte: new Date(now.getTime() - 30 * DAY_MS) } } }),
    prisma.pageView.count({ where: { createdAt: { gte: new Date(now.getTime() - 7 * DAY_MS) } } }),
    breakdown('path', 10),
    breakdown('browser', 5),
    breakdown('device', 5),
    breakdown('os', 5),
    breakdown('referrer', 10),
    breakdown('language', 5),
    prisma.$queryRaw`
      SELECT to_char("createdAt", 'YYYY-MM-DD') AS date, COUNT(*)::int AS views
      FROM "PageView"
      WHERE "createdAt" >= (${chartStart}::timestamptz AT TIME ZONE 'UTC')
      GROUP BY 1
    `,
  ]);
  const byDate = new Map(dailyCounts.map(day => [day.date, day.views]));
  const dailyViews = Array.from({ length: 14 }, (_, index) => {
    const date = new Date(chartStart.getTime() + index * DAY_MS).toISOString().slice(0, 10);
    return { date, views: byDate.get(date) || 0 };
  });

  res.json({
    ...totals[0],
    last30Views,
    last7Views,
    todayViews: dailyViews.at(-1).views,
    dailyViews,
    topPages: topPages.map(({ name, count }) => ({ path: name, views: count })),
    browsers,
    devices,
    osSystems,
    referrers,
    languages,
  });
});

async function breakdown(field, take) {
  const rows = await prisma.pageView.groupBy({
    by: [field],
    ...(field === 'path' ? {} : { where: { [field]: { not: null } } }),
    _count: { [field]: true },
    orderBy: { _count: { [field]: 'desc' } },
    take,
  });
  return rows.map(row => ({ name: row[field], count: row._count[field] }));
}

function referrerOrigin(referrer) {
  if (typeof referrer !== 'string') return null;
  try {
    const url = new URL(referrer);
    return ['http:', 'https:'].includes(url.protocol) ? url.origin : null;
  } catch {
    return null;
  }
}

function screenSize(value) {
  return Number.isInteger(value) && value > 0 && value <= 32767 ? value : null;
}

function parseDevice(ua) {
  if (!ua) return 'unknown';
  if (/tablet|ipad/i.test(ua) || (/android/i.test(ua) && !/mobile/i.test(ua))) return 'tablet';
  if (/mobile|android|iphone/i.test(ua)) return 'mobile';
  return 'desktop';
}

function parseBrowser(ua) {
  if (!ua) return 'unknown';
  if (/edg(?:a|ios)?\/|edge\//i.test(ua)) return 'Edge';
  if (/opera|opr\/|opios\//i.test(ua)) return 'Opera';
  if (/chrome|crios/i.test(ua)) return 'Chrome';
  if (/firefox|fxios/i.test(ua)) return 'Firefox';
  if (/safari/i.test(ua)) return 'Safari';
  return 'other';
}

function parseOS(ua) {
  if (!ua) return 'unknown';
  if (/windows/i.test(ua)) return 'Windows';
  if (/iphone|ipad|ipod/i.test(ua)) return 'iOS';
  if (/android/i.test(ua)) return 'Android';
  if (/macintosh|mac os/i.test(ua)) return 'macOS';
  if (/linux/i.test(ua)) return 'Linux';
  return 'other';
}

module.exports = router;
