// models/studentModel.js
// -----------------------------------------------------------------------
// DATA LAYER - Student
// -----------------------------------------------------------------------
const db = require('../config/db');

async function init() {
  await db.init();

  if (db.MYSQL_DB) {
    await db.run(`
      CREATE TABLE IF NOT EXISTS students (
        id INT AUTO_INCREMENT PRIMARY KEY,
        student_code VARCHAR(255) UNIQUE NOT NULL,
        first_name VARCHAR(255) NOT NULL,
        last_name VARCHAR(255) NOT NULL,
        gender VARCHAR(50),
        dob DATE,
        email VARCHAR(255),
        phone VARCHAR(50),
        address TEXT,
        course VARCHAR(255) NOT NULL,
        year INT,
        status VARCHAR(50) DEFAULT 'Active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    `);
  } else {
    await db.run(`
      CREATE TABLE IF NOT EXISTS students (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        student_code TEXT UNIQUE NOT NULL,
        first_name TEXT NOT NULL,
        last_name TEXT NOT NULL,
        gender TEXT,
        dob TEXT,
        email TEXT,
        phone TEXT,
        address TEXT,
        course TEXT NOT NULL,
        year INTEGER,
        status TEXT DEFAULT 'Active',
        created_at TEXT DEFAULT CURRENT_TIMESTAMP,
        updated_at TEXT DEFAULT CURRENT_TIMESTAMP
      )
    `);
  }
}

async function getAll() {
  return db.query('SELECT * FROM students ORDER BY id DESC');
}

async function getById(id) {
  return db.get('SELECT * FROM students WHERE id = ?', [id]);
}

async function getByCode(student_code) {
  return db.get('SELECT * FROM students WHERE student_code = ?', [student_code]);
}

async function search({ id, name, course }) {
  let query = 'SELECT * FROM students WHERE 1=1';
  const params = [];
  if (id) { query += ' AND student_code LIKE ?'; params.push(`%${id}%`); }
  if (name) { query += ' AND (first_name LIKE ? OR last_name LIKE ?)'; params.push(`%${name}%`, `%${name}%`); }
  if (course) { query += ' AND course LIKE ?'; params.push(`%${course}%`); }
  return db.query(query, params);
}

async function create(data) {
  const { student_code, first_name, last_name, gender, dob, email, phone, address, course, year, status } = data;
  const result = await db.run(
    `INSERT INTO students (student_code, first_name, last_name, gender, dob, email, phone, address, course, year, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [student_code, first_name, last_name, gender, dob, email, phone, address, course, year, status || 'Active']
  );
  return result.insertId || result.lastInsertRowid;
}

async function update(id, data) {
  const existing = await getById(id);
  if (!existing) return null;

  const {
    phone = existing.phone,
    address = existing.address,
    course = existing.course,
    year = existing.year,
    status = existing.status
  } = data;

  await db.run(
    `UPDATE students SET phone=?, address=?, course=?, year=?, status=?, updated_at=CURRENT_TIMESTAMP WHERE id=?`,
    [phone, address, course, year, status, id]
  );
  return true;
}

async function remove(id) {
  const existing = await getById(id);
  if (!existing) return null;
  await db.run('DELETE FROM students WHERE id = ?', [id]);
  return true;
}

async function getDashboardCounts() {
  const total = await db.get('SELECT COUNT(*) AS total FROM students');
  const active = await db.get("SELECT COUNT(*) AS active FROM students WHERE status='Active'");
  const inactive = await db.get("SELECT COUNT(*) AS inactive FROM students WHERE status='Inactive'");
  return { total: total.total, active: active.active, inactive: inactive.inactive };
}

module.exports = { init, getAll, getById, getByCode, search, create, update, remove, getDashboardCounts };
