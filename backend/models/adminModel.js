// models/adminModel.js
// -----------------------------------------------------------------------
// DATA LAYER - Admin (SQLite version)
// -----------------------------------------------------------------------
const db = require('../config/db');
const bcrypt = require('bcryptjs');

async function init() {
  db.prepare(`
    CREATE TABLE IF NOT EXISTS admins (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      username TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL
    )
  `).run();

  const existing = db.prepare('SELECT * FROM admins WHERE username = ?').get('admin');
  if (!existing) {
    const defaultPassword = process.env.DEFAULT_ADMIN_PASSWORD || 'admin123';
    const hashed = bcrypt.hashSync(defaultPassword, 10);
    db.prepare('INSERT INTO admins (username, password) VALUES (?, ?)').run('admin', hashed);
    console.log(`Seeded default admin -> username: admin | password: ${defaultPassword}`);
  }
}

async function findByUsername(username) {
  return db.prepare('SELECT * FROM admins WHERE username = ?').get(username);
}

module.exports = { init, findByUsername };
