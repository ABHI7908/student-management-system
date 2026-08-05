// config/db.js
// -----------------------------------------------------------------------
// DATABASE CONNECTION (SQLite local development version)
// -----------------------------------------------------------------------
require('dotenv').config();
const path = require('path');
const Database = require('better-sqlite3');

const dbPath = process.env.DB_PATH || path.join(__dirname, '..', 'students.db');
const db = new Database(dbPath);

db.pragma('journal_mode = WAL');
module.exports = db;
