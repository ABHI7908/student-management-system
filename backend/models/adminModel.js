// models/adminModel.js
// -----------------------------------------------------------------------
// DATA LAYER - Admin (MySQL version)
// -----------------------------------------------------------------------
const db = require('../config/db');
const bcrypt = require('bcryptjs');

async function init() {
  await db.query(`
    CREATE TABLE IF NOT EXISTS admins (
      id INT AUTO_INCREMENT PRIMARY KEY,
      username VARCHAR(50) UNIQUE NOT NULL,
      password VARCHAR(255) NOT NULL
    )
  `);

  const [rows] = await db.query('SELECT * FROM admins WHERE username = ?', ['admin']);
  if (rows.length === 0) {
    const defaultPassword = process.env.DEFAULT_ADMIN_PASSWORD || 'admin123';
    const hashed = bcrypt.hashSync(defaultPassword, 10);
    await db.query('INSERT INTO admins (username, password) VALUES (?, ?)', ['admin', hashed]);
    console.log(`Seeded default admin -> username: admin | password: ${defaultPassword}`);
  }
}

async function findByUsername(username) {
  const [rows] = await db.query('SELECT * FROM admins WHERE username = ?', [username]);
  return rows[0];
}

module.exports = { init, findByUsername };