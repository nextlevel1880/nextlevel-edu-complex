// Auth Controller — handles login for Admin and Teacher
const db = require('../data/db');

function login(req, res) {
  const { email, password, role } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, message: 'Email and password are required.' });
  }

  const user = db.users.find(
    (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password && (!role || u.role === role)
  );

  if (!user) {
    return res.status(401).json({ success: false, message: 'Invalid email or password.' });
  }

  const token = `teaching-token:${user.role}:${user.id}`;

  return res.json({
    success: true,
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      subject: user.subject || null,
      classAssigned: user.classAssigned || null
    }
  });
}

module.exports = { login };
