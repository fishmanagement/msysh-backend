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

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`Msysh backend on port ${PORT}`));
