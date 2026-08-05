// controllers/authController.js
const bcrypt = require('bcryptjs');
const adminModel = require('../models/adminModel');

async function login(req, res) {
  const { username, password } = req.body;
  const admin = await adminModel.findByUsername(username);

  if (!admin || !bcrypt.compareSync(password || '', admin.password)) {
    return res.status(401).json({ error: 'Invalid username or password' });
  }
  res.json({ message: 'Login successful', username: admin.username });
}

module.exports = { login };