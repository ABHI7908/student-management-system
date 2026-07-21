// config/db.js
// -----------------------------------------------------------------------
// DATABASE CONNECTION (Data Layer entry point)
// -----------------------------------------------------------------------
// Rule: only this file is allowed to know HOW we connect to the database.
// Models import `db` from here - they never open their own connection.
// This makes it a one-line change to move from SQLite -> MySQL/PostgreSQL
// on AWS (e.g. RDS) later: swap the driver here, keep every model the same.

const path = require('path');
const Database = require('better-sqlite3');

// In production, set DB_PATH via environment variable (e.g. an EBS/EFS path
// or a managed DB connection string once you move off SQLite).
const DB_PATH = process.env.DB_PATH || path.join(__dirname, '..', 'students.db');

const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL'); // safer concurrent writes

module.exports = db;
