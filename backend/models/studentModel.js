// models/studentModel.js
// -----------------------------------------------------------------------
// DATA LAYER - Student (MySQL version)
// -----------------------------------------------------------------------
const db = require('../config/db');

async function init() {
  await db.query(`
    CREATE TABLE IF NOT EXISTS students (
      id INT AUTO_INCREMENT PRIMARY KEY,
      student_code VARCHAR(20) UNIQUE NOT NULL,
      first_name VARCHAR(100) NOT NULL,
      last_name VARCHAR(100) NOT NULL,
      gender VARCHAR(10),
      dob DATE,
      email VARCHAR(100),
      phone VARCHAR(20),
      address TEXT,
      course VARCHAR(100) NOT NULL,
      year INT,
      status VARCHAR(20) DEFAULT 'Active',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);
}

async function getAll() {
  const [rows] = await db.query('SELECT * FROM students ORDER BY id DESC');
  return rows;
}

async function getById(id) {
  const [rows] = await db.query('SELECT * FROM students WHERE id = ?', [id]);
  return rows[0];
}

async function getByCode(student_code) {
  const [rows] = await db.query('SELECT * FROM students WHERE student_code = ?', [student_code]);
  return rows[0];
}

async function search({ id, name, course }) {
  let query = 'SELECT * FROM students WHERE 1=1';
  const params = [];
  if (id) { query += ' AND student_code LIKE ?'; params.push(`%${id}%`); }
  if (name) { query += ' AND (first_name LIKE ? OR last_name LIKE ?)'; params.push(`%${name}%`, `%${name}%`); }
  if (course) { query += ' AND course LIKE ?'; params.push(`%${course}%`); }
  const [rows] = await db.query(query, params);
  return rows;
}

async function create(data) {
  const { student_code, first_name, last_name, gender, dob, email, phone, address, course, year, status } = data;
  const [result] = await db.query(
    `INSERT INTO students (student_code, first_name, last_name, gender, dob, email, phone, address, course, year, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [student_code, first_name, last_name, gender, dob, email, phone, address, course, year, status || 'Active']
  );
  return result.insertId;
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

  await db.query(
    `UPDATE students SET phone=?, address=?, course=?, year=?, status=?, updated_at=CURRENT_TIMESTAMP WHERE id=?`,
    [phone, address, course, year, status, id]
  );
  return true;
}

async function remove(id) {
  const existing = await getById(id);
  if (!existing) return null;
  await db.query('DELETE FROM students WHERE id = ?', [id]);
  return true;
}

async function getDashboardCounts() {
  const [[{ total }]] = await db.query('SELECT COUNT(*) AS total FROM students');
  const [[{ active }]] = await db.query("SELECT COUNT(*) AS active FROM students WHERE status='Active'");
  const [[{ inactive }]] = await db.query("SELECT COUNT(*) AS inactive FROM students WHERE status='Inactive'");
  return { total, active, inactive };
}

module.exports = { init, getAll, getById, getByCode, search, create, update, remove, getDashboardCounts };
