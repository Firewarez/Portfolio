const express = require('express');
const path = require('node:path');
const logger = require('morgan');
const cors = require('cors');
const requireAdmin = require('./require-admin');
const analyticsRouter = require('./routes/analytics');
const contactRouter = require('./routes/contact');

const app = express();
const allowedOrigins = [
  process.env.FRONTEND_URL || 'https://arthurbarcelosportfolio.netlify.app',
  ...(process.env.NODE_ENV === 'production' ? [] : ['http://localhost:8080', 'http://localhost:8081']),
];

app.disable('x-powered-by');
app.set('trust proxy', process.env.TRUST_PROXY === '1' ? 1 : false);
app.use(cors({ origin: allowedOrigins }));
app.use(logger('dev'));

app.get(['/', '/healthz'], (req, res) => res.json({ ok: true }));
app.get(['/dashboard', '/dashboard.html'], requireAdmin, (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'dashboard.html'));
});

app.use(express.json({ limit: '40kb', inflate: false }));
app.use('/api/analytics', analyticsRouter);
app.use('/api/contact', contactRouter);
app.use((req, res) => res.status(404).json({ error: 'Not found' }));
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  const status = err.status || 500;
  if (status >= 500) console.error(err);
  res.status(status).json({ error: status >= 500 ? 'Internal Server Error' : err.message });
});

module.exports = app;
