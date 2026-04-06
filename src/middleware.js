const jwt = require('jsonwebtoken');
const SECRET = process.env.JWT_SECRET || 'msysh-dev-secret-666';

function auth(req, res, next) {
  const token = req.headers.authorization?.replace('Bearer ', '');
  if (!token) return res.status(401).json({ error: 'Duhet të identifikohesh' });
  try {
    req.user = jwt.verify(token, SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Token i pavlefshëm' });
  }
}

function admin(req, res, next) {
  if (req.user?.role !== 'ADMIN') return res.status(403).json({ error: 'Vetëm admin' });
  next();
}

module.exports = { auth, admin, SECRET };
