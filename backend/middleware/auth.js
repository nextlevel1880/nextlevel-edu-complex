// Authentication Middleware — runs BEFORE protected controller functions

function verifyToken(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.replace('Bearer ', '').trim();

  if (!token) {
    return res.status(401).json({ success: false, message: 'No token provided. Please log in.' });
  }

  // Simple teaching token format: "teaching-token:<role>:<userId>"
  const parts = token.split(':');
  if (parts.length !== 3 || parts[0] !== 'teaching-token') {
    return res.status(401).json({ success: false, message: 'Invalid or expired token.' });
  }

  req.user = {
    role: parts[1],
    id: Number(parts[2])
  };

  next(); // Pass control to the next middleware or controller
}

function requireRole(role) {
  return (req, res, next) => {
    if (!req.user || req.user.role !== role) {
      return res.status(403).json({ success: false, message: `Access denied. ${role} role required.` });
    }
    next();
  };
}

module.exports = { verifyToken, requireRole };
