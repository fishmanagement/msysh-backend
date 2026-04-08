const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/auth');
const reviewRoutes = require('./routes/reviews');
const postRoutes = require('./routes/posts');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/api/health', (_, res) => res.json({ status: 'ok', curse: 'active' }));
app.use('/api/auth', authRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/posts', postRoutes);

// Merch orders
const { PrismaClient } = require('@prisma/client');
const merchPrisma = new PrismaClient();
const { auth, adminOnly } = require('./middleware');

app.post('/api/merch-order', async (req, res) => {
  try {
    const { product, size, name, email } = req.body;
    const order = await merchPrisma.merchOrder.create({ data: { product, size, name: name || null, email: email || null } });
    res.json({ ok: true, id: order.id });
  } catch (e) { res.status(500).json({ error: 'Failed' }); }
});

app.get('/api/merch-orders', auth, adminOnly, async (req, res) => {
  try {
    const orders = await merchPrisma.merchOrder.findMany({ orderBy: { createdAt: 'desc' } });
    res.json(orders);
  } catch (e) { res.status(500).json({ error: 'Failed' }); }
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Msysh backend on port ${PORT}`));
