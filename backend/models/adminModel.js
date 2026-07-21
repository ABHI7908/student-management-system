// models/adminModel.js
// -----------------------------------------------------------------------
// DATA LAYER - Admin
// -----------------------------------------------------------------------
// NOTE: your requested structure only listed studentModel.js. Login needs
// somewhere to store/read admin credentials, so this file was added
// following the exact same pattern (one model file per table).

const db = require('../config/db');
const bcrypt = require('bcryptjs');

function init() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL
    )
  `);

  // Seed a default admin only if none exists yet.
  const existing = db.prepare('SELECT * FROM admins WHERE username = ?').get('admin');
  if (!existing) {
    const defaultPassword = process.env.DEFAULT_ADMIN_PASSWORD || 'admin123';
    const hashed = bcrypt.hashSync(defaultPassword, 10);
    db.prepare('INSERT INTO admins (username, password) VALUES (?, ?)').run('admin', hashed);
    console.log(`Seeded default admin -> username: admin | password: ${defaultPassword}`);
  }
}

function findByUsername(username) {
  return db.prepare('SELECT * FROM admins WHERE username = ?').get(username);
}

module.exports = { init, findByUsername };
