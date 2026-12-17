const { createHash, timingSafeEqual } = require('node:crypto');

const digest = value => createHash('sha256').update(value).digest();

module.exports = function requireAdmin(req, res, next) {
  res.set('Cache-Control', 'no-store');

  const { ADMIN_USER, ADMIN_PASSWORD } = process.env;
  if (!ADMIN_USER || !ADMIN_PASSWORD) {
    return res.status(503).json({ error: 'Dashboard credentials are not configured' });
  }

  const supplied = req.get('Authorization')?.match(/^Basic (\S+)$/i)?.[1] || '';
  const expected = Buffer.from(`${ADMIN_USER}:${ADMIN_PASSWORD}`).toString('base64');
  if (timingSafeEqual(digest(supplied), digest(expected))) return next();

  res.set('WWW-Authenticate', 'Basic realm="Portfolio", charset="UTF-8"');
  return res.status(401).json({ error: 'Sign in to view this page' });
};
