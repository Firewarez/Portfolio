const WINDOW_MS = 60_000;

module.exports = function rateLimit(maxHits) {
  // shortcut: limits are local to a single API process, use a shared limiter if adding replicas.
  const hits = new Map();
  setInterval(() => {
    const now = Date.now();
    for (const [ip, entry] of hits) {
      if (entry.expiresAt <= now) hits.delete(ip);
    }
  }, WINDOW_MS).unref();

  return (req, res, next) => {
    const now = Date.now();
    let entry = hits.get(req.ip);
    if (!entry || entry.expiresAt <= now) {
      entry = { count: 0, expiresAt: now + WINDOW_MS };
      hits.set(req.ip, entry);
    }
    if (entry.count >= maxHits) {
      res.set('Retry-After', String(Math.ceil((entry.expiresAt - now) / 1000)));
      return res.status(429).json({ error: 'Too many requests. Please try again later.' });
    }
    entry.count++;
    return next();
  };
};
