// controllers/authController.js
// -----------------------------------------------------------------------
// BUSINESS LOGIC LAYER - Auth
// -----------------------------------------------------------------------
// NOTE: added following the same one-controller-per-concern pattern as
// studentController.js, since login needs a home too.

const bcrypt = require('bcryptjs');
const adminModel = require('../models/adminModel');

function login(req, res) {
  const { username, password } = req.body;
  const admin = adminModel.findByUsername(username);

  if (!admin || !bcrypt.compareSync(password || '', admin.password)) {
    return res.status(401).json({ error: 'Invalid username or password' });
  }
  // Production note: issue a JWT or session cookie here instead of
  // just returning the username. Kept simple for the learning version.
  res.json({ message: 'Login successful', username: admin.username });
}

module.exports = { login };
