const { Router } = require('express');
const { PrismaClient } = require('@prisma/client');
const { auth, admin } = require('../middleware');

const router = Router();
const prisma = new PrismaClient();

// Get all posts (public, newest first)
router.get('/', async (req, res) => {
  try {
    const { category, sort = 'new' } = req.query;
    const where = category ? { category } : {};
    const orderBy = sort === 'top' ? { likes: 'desc' } : { createdAt: 'desc' };

    const posts = await prisma.post.findMany({
      where,
      orderBy,
      include: {
        user: { select: { name: true, city: true } },
        comments: {
          include: { user: { select: { name: true } } },
          orderBy: { createdAt: 'asc' },
        },
        _count: { select: { postLikes: true, comments: true } },
      },
      take: 50,
    });

    // Check which posts the current user liked (if auth header present)
    let likedPostIds = [];
    const token = req.headers.authorization?.replace('Bearer ', '');
    if (token) {
      try {
        const jwt = require('jsonwebtoken');
        const { SECRET } = require('../middleware');
        const decoded = jwt.verify(token, SECRET);
        const likes = await prisma.postLike.findMany({
          where: { userId: decoded.id, postId: { in: posts.map(p => p.id) } },
          select: { postId: true },
        });
        likedPostIds = likes.map(l => l.postId);
      } catch {}
    }

    const result = posts.map(p => ({
      ...p,
      user: p.anonymous ? { name: 'Anonim', city: null } : p.user,
      likeCount: p._count.postLikes,
      commentCount: p._count.comments,
      liked: likedPostIds.includes(p.id),
      _count: undefined,
    }));

    res.json(result);
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Gabim serveri' });
  }
});

// Create post (logged in)
router.post('/', auth, async (req, res) => {
  try {
    const { text, category = 'OTHER', anonymous = false } = req.body;
    if (!text || text.length < 5) return res.status(400).json({ error: 'Shkruaj diçka (min 5 karaktere)' });
    if (text.length > 1000) return res.status(400).json({ error: 'Max 1000 karaktere' });

    const post = await prisma.post.create({
      data: {
        text,
        category,
        anonymous: !!anonymous,
        userId: req.user.id,
      },
      include: {
        user: { select: { name: true, city: true } },
      },
    });

    res.json({ ...post, user: anonymous ? { name: 'Anonim', city: null } : post.user, likeCount: 0, commentCount: 0, liked: false });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Gabim serveri' });
  }
});

// Like/unlike post (logged in)
router.post('/:id/like', auth, async (req, res) => {
  try {
    const postId = parseInt(req.params.id);
    const existing = await prisma.postLike.findUnique({
      where: { userId_postId: { userId: req.user.id, postId } },
    });

    if (existing) {
      await prisma.postLike.delete({ where: { id: existing.id } });
      await prisma.post.update({ where: { id: postId }, data: { likes: { decrement: 1 } } });
      res.json({ liked: false });
    } else {
      await prisma.postLike.create({ data: { userId: req.user.id, postId } });
      await prisma.post.update({ where: { id: postId }, data: { likes: { increment: 1 } } });
      res.json({ liked: true });
    }
  } catch {
    res.status(500).json({ error: 'Gabim serveri' });
  }
});

// Add comment (logged in)
router.post('/:id/comments', auth, async (req, res) => {
  try {
    const { text } = req.body;
    if (!text || text.length < 1) return res.status(400).json({ error: 'Shkruaj diçka' });
    if (text.length > 500) return res.status(400).json({ error: 'Max 500 karaktere' });

    const comment = await prisma.comment.create({
      data: {
        text,
        userId: req.user.id,
        postId: parseInt(req.params.id),
      },
      include: { user: { select: { name: true } } },
    });
    res.json(comment);
  } catch {
    res.status(500).json({ error: 'Gabim serveri' });
  }
});

// Delete post (owner or admin)
router.delete('/:id', auth, async (req, res) => {
  try {
    const post = await prisma.post.findUnique({ where: { id: parseInt(req.params.id) } });
    if (!post) return res.status(404).json({ error: 'Nuk u gjet' });
    if (post.userId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ error: 'Nuk ke leje' });
    }
    await prisma.post.delete({ where: { id: post.id } });
    res.json({ success: true });
  } catch {
    res.status(500).json({ error: 'Gabim serveri' });
  }
});

module.exports = router;
