// models/adminModel.js
// -----------------------------------------------------------------------
// DATA LAYER - Admin
// -----------------------------------------------------------------------
const db = require('../config/db');
const bcrypt = require('bcryptjs');

async function init() {
  await db.init();

  if (db.MYSQL_DB) {
    await db.run(`
      CREATE TABLE IF NOT EXISTS admins (
        id INT AUTO_INCREMENT PRIMARY KEY,
        username VARCHAR(255) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);
  } else {
    await db.run(`
      CREATE TABLE IF NOT EXISTS admins (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL
      )
    `);
  }

  const existing = await db.get('SELECT * FROM admins WHERE username = ?', ['admin']);
  if (!existing) {
    const defaultPassword = process.env.DEFAULT_ADMIN_PASSWORD || 'admin123';
    const hashed = bcrypt.hashSync(defaultPassword, 10);
    await db.run('INSERT INTO admins (username, password) VALUES (?, ?)', ['admin', hashed]);
    console.log(`Seeded default admin -> username: admin | password: ${defaultPassword}`);
  }
}

async function findByUsername(username) {
  return db.get('SELECT * FROM admins WHERE username = ?', [username]);
}

module.exports = { init, findByUsername };
