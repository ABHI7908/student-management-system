// models/studentModel.js
// -----------------------------------------------------------------------
// DATA LAYER - Student
// -----------------------------------------------------------------------
// Rule: ONLY this file writes raw SQL for the `students` table.
// Controllers/routes never write SQL directly - they call these functions.
// This keeps the "Data Layer" swappable and testable in isolation.

const db = require('../config/db');

// Create table if it doesn't exist (called once at startup from server.js)
function init() {
  db.exec(`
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

function getAll() {
  return db.prepare('SELECT * FROM students ORDER BY id DESC').all();
}

function getById(id) {
  return db.prepare('SELECT * FROM students WHERE id = ?').get(id);
}

function getByCode(student_code) {
  return db.prepare('SELECT * FROM students WHERE student_code = ?').get(student_code);
}

function search({ id, name, course }) {
  let query = 'SELECT * FROM students WHERE 1=1';
  const params = [];

  if (id) {
    query += ' AND student_code LIKE ?';
    params.push(`%${id}%`);
  }
  if (name) {
    query += ' AND (first_name LIKE ? OR last_name LIKE ?)';
    params.push(`%${name}%`, `%${name}%`);
  }
  if (course) {
    query += ' AND course LIKE ?';
    params.push(`%${course}%`);
  }
  return db.prepare(query).all(...params);
}

function create(data) {
  const {
    student_code, first_name, last_name, gender, dob,
    email, phone, address, course, year, status
  } = data;

  const result = db.prepare(`
    INSERT INTO students
      (student_code, first_name, last_name, gender, dob, email, phone, address, course, year, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(student_code, first_name, last_name, gender, dob, email, phone, address, course, year, status || 'Active');

  return result.lastInsertRowid;
}

function update(id, data) {
  const existing = getById(id);
  if (!existing) return null;

  const {
    phone = existing.phone,
    address = existing.address,
    course = existing.course,
    year = existing.year,
    status = existing.status
  } = data;

  db.prepare(`
    UPDATE students
    SET phone = ?, address = ?, course = ?, year = ?, status = ?, updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
  `).run(phone, address, course, year, status, id);

  return true;
}

function remove(id) {
  const existing = getById(id);
  if (!existing) return null;
  db.prepare('DELETE FROM students WHERE id = ?').run(id);
  return true;
}

function getDashboardCounts() {
  const total = db.prepare('SELECT COUNT(*) AS count FROM students').get().count;
  const active = db.prepare("SELECT COUNT(*) AS count FROM students WHERE status = 'Active'").get().count;
  const inactive = db.prepare("SELECT COUNT(*) AS count FROM students WHERE status = 'Inactive'").get().count;
  return { total, active, inactive };
}

module.exports = {
  init, getAll, getById, getByCode, search,
  create, update, remove, getDashboardCounts
};
