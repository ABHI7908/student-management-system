// config/db.js
// -----------------------------------------------------------------------
// DATABASE CONNECTION - supports MySQL with optional SQLite fallback
// -----------------------------------------------------------------------
require('dotenv').config();
const path = require('path');
const mysql = require('mysql2/promise');
const Database = require('better-sqlite3');

const DB_TYPE = (process.env.DB_TYPE || 'sqlite').toLowerCase();
const MYSQL_DB = DB_TYPE === 'mysql';

let db;

async function init() {
  if (db) return;

  if (MYSQL_DB) {
    db = await mysql.createPool({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_DATABASE || 'student_management',
      port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      timezone: 'Z',
      decimalNumbers: true
    });
    await db.query('SELECT 1');
  } else {
    const dbPath = process.env.DB_PATH || path.join(__dirname, '..', 'students.db');
    db = new Database(dbPath);
    db.pragma('journal_mode = WAL');
  }
}

async function query(sql, params = []) {
  if (MYSQL_DB) {
    const [rows] = await db.execute(sql, params);
    return rows;
  }
  return db.prepare(sql).all(...params);
}

async function get(sql, params = []) {
  if (MYSQL_DB) {
    const [rows] = await db.execute(sql, params);
    return rows[0];
  }
  return db.prepare(sql).get(...params);
}

async function run(sql, params = []) {
  if (MYSQL_DB) {
    const [result] = await db.execute(sql, params);
    return result;
  }
  return db.prepare(sql).run(...params);
}

module.exports = { init, query, get, run, MYSQL_DB };
