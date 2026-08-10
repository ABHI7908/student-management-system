// check_connections.js - quick connectivity check
const path = require('path');
const db = require('./config/db');
const adminModel = require('./models/adminModel');
const studentModel = require('./models/studentModel');

(async () => {
  try {
    await db.init();
    if (db.MYSQL_DB) {
      console.log('Using MySQL database via env configuration.');
    } else {
      console.log('Using SQLite database file:', path.join(__dirname, '..', 'students.db'));
    }

    const tables = db.MYSQL_DB
      ? await db.query('SELECT table_name AS name FROM information_schema.tables WHERE table_schema = ?', [process.env.DB_DATABASE])
      : await db.query("SELECT name FROM sqlite_master WHERE type='table'");

    console.log('Tables found:', tables.map(t => t.name));

    const admin = await adminModel.findByUsername('admin');
    console.log('Admin user:', admin ? { username: admin.username } : 'NOT FOUND');

    const students = await studentModel.getAll();
    console.log('Students count:', Array.isArray(students) ? students.length : 0);
    console.log('Sample students (first 3):', students.slice(0,3));
    process.exit(0);
  } catch (err) {
    console.error('Error during checks:', err);
    process.exit(1);
  }
})();
