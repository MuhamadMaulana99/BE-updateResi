// controller/config/authMiddleware.js
const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'selamatdatangdiduapuluh';

module.exports = (req, res, next) => {
  const authHeader = req.headers['authorization'] || '';
  // Terima dua format: "Bearer <token>" atau "<token>"
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : authHeader;

  if (!token) {
    return res.status(403).json({ message: 'Token tidak disediakan.' });
  }

  jwt.verify(token, JWT_SECRET, (err, decoded) => {
    if (err) return res.status(401).json({ message: 'Token tidak valid.' });

    req.user = decoded; // harus berisi { id, email_user, role_user }
    next();
  });
};
