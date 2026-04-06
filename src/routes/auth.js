const { Router } = require('express');
const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { auth, SECRET } = require('../middleware');

const router = Router();
const prisma = new PrismaClient();

// Register
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, city } = req.body;
    if (!name || !email || !password) return res.status(400).json({ error: 'Plotëso të gjitha fushat' });

    const exists = await prisma.user.findUnique({ where: { email } });
    if (exists) return res.status(400).json({ error: 'Email-i ekziston tashmë' });

    const user = await prisma.user.create({
      data: { name, email, password: await bcrypt.hash(password, 10), city },
    });

    const token = jwt.sign({ id: user.id, role: user.role, name: user.name }, SECRET, { expiresIn: '30d' });
    res.json({ token, user: { id: user.id, name: user.name, role: user.role, city: user.city } });
  } catch (e) {
    res.status(500).json({ error: 'Gabim serveri' });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: 'Email ose fjalëkalim i gabuar' });
    }

    const token = jwt.sign({ id: user.id, role: user.role, name: user.name }, SECRET, { expiresIn: '30d' });
    res.json({ token, user: { id: user.id, name: user.name, role: user.role, city: user.city } });
  } catch (e) {
    res.status(500).json({ error: 'Gabim serveri' });
  }
});

// Get me
router.get('/me', auth, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: { id: true, name: true, email: true, role: true, city: true },
    });
    res.json(user);
  } catch {
    res.status(500).json({ error: 'Gabim serveri' });
  }
});

module.exports = router;
