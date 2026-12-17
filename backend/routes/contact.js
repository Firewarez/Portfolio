const router = require('express').Router();
const prisma = require('../prisma');
const rateLimit = require('../rate-limit');
const requireAdmin = require('../require-admin');

router.post('/', rateLimit(5), async (req, res) => {
  const { name, email, message } = req.body || {};
  if (![name, email, message].every(value => typeof value === 'string' && value.trim())) {
    return res.status(400).json({ error: 'Name, email and message are required.' });
  }
  if (name.length > 200 || email.length > 300 || message.length > 5000) {
    return res.status(400).json({ error: 'Use at most 200 characters for the name, 300 for the email and 5,000 for the message.' });
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return res.status(400).json({ error: 'Enter a valid email address.' });
  }

  const contact = await prisma.contactMessage.create({
    data: { name: name.trim(), email: email.trim(), message: message.trim() },
  });
  return res.status(201).json({ ok: true, id: contact.id });
});

router.get('/', requireAdmin, async (req, res) => {
  const messages = await prisma.contactMessage.findMany({
    orderBy: { createdAt: 'desc' },
    take: 50,
  });
  res.json(messages);
});

module.exports = router;
