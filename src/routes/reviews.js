const { Router } = require('express');
const { PrismaClient } = require('@prisma/client');
const { auth, admin } = require('../middleware');

const router = Router();
const prisma = new PrismaClient();

// Get approved reviews (public)
router.get('/', async (req, res) => {
  try {
    const reviews = await prisma.review.findMany({
      where: { status: 'APPROVED' },
      include: { user: { select: { name: true, city: true } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json(reviews);
  } catch {
    res.status(500).json({ error: 'Gabim serveri' });
  }
});

// Get pending reviews (admin only)
router.get('/pending', auth, admin, async (req, res) => {
  try {
    const reviews = await prisma.review.findMany({
      where: { status: 'PENDING' },
      include: { user: { select: { name: true, city: true, email: true } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json(reviews);
  } catch {
    res.status(500).json({ error: 'Gabim serveri' });
  }
});

// Get all reviews (admin)
router.get('/all', auth, admin, async (req, res) => {
  try {
    const reviews = await prisma.review.findMany({
      include: { user: { select: { name: true, city: true, email: true } } },
      orderBy: { createdAt: 'desc' },
    });
    res.json(reviews);
  } catch {
    res.status(500).json({ error: 'Gabim serveri' });
  }
});

// Post a review (logged in user)
router.post('/', auth, async (req, res) => {
  try {
    const { text, rating, service } = req.body;
    if (!text || text.length < 10) return res.status(400).json({ error: 'Rishikimi duhet të ketë të paktën 10 karaktere' });
    if (!rating || rating < 1 || rating > 5) return res.status(400).json({ error: 'Vlerësimi duhet 1-5' });

    const review = await prisma.review.create({
      data: {
        text,
        rating: parseInt(rating),
        service: service || null,
        userId: req.user.id,
      },
    });
    res.json({ ...review, message: 'Rishikimi u dërgua! Do shfaqet pasi të aprovohet nga admini.' });
  } catch {
    res.status(500).json({ error: 'Gabim serveri' });
  }
});

// Approve/reject review (admin)
router.put('/:id', auth, admin, async (req, res) => {
  try {
    const { status } = req.body;
    if (!['APPROVED', 'REJECTED'].includes(status)) return res.status(400).json({ error: 'Status i pavlefshëm' });

    const review = await prisma.review.update({
      where: { id: parseInt(req.params.id) },
      data: { status },
    });
    res.json(review);
  } catch {
    res.status(500).json({ error: 'Gabim serveri' });
  }
});

// Delete review (admin)
router.delete('/:id', auth, admin, async (req, res) => {
  try {
    await prisma.review.delete({ where: { id: parseInt(req.params.id) } });
    res.json({ success: true });
  } catch {
    res.status(500).json({ error: 'Gabim serveri' });
  }
});

module.exports = router;
