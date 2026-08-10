// migrate_sqlite_to_mysql.js
// Copy all existing SQLite data into MySQL and keep the current MySQL tables.

const sqlite3 = require('better-sqlite3');
const mysql = require('mysql2/promise');
require('dotenv').config();
const path = require('path');

async function main() {
  const sqlitePath = process.env.DB_PATH || path.join(__dirname, '..', 'students.db');
  const sqlite = sqlite3(sqlitePath, { readonly: true });

  const mysqlConn = await mysql.createConnection({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_DATABASE || 'student_management',
    port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
  });

  console.log('Reading SQLite tables...');
  const admins = sqlite.prepare('SELECT * FROM admins').all();
  const students = sqlite.prepare('SELECT * FROM students').all();

  if (admins.length) {
    console.log(`Migrating ${admins.length} admin rows...`);
    await mysqlConn.query(`CREATE TABLE IF NOT EXISTS admins (
      id INT AUTO_INCREMENT PRIMARY KEY,
      username VARCHAR(255) UNIQUE NOT NULL,
      password VARCHAR(255) NOT NULL
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);

    for (const row of admins) {
      const values = [row.username, row.password];
      await mysqlConn.query('INSERT IGNORE INTO admins (username, password) VALUES (?, ?)', values);
    }
  }

  if (students.length) {
    console.log(`Migrating ${students.length} student rows...`);
    await mysqlConn.query(`CREATE TABLE IF NOT EXISTS students (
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
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4`);

    for (const row of students) {
      const insert = [
        row.student_code,
        row.first_name,
        row.last_name,
        row.gender,
        row.dob,
        row.email,
        row.phone,
        row.address,
        row.course,
        row.year,
        row.status,
        row.created_at,
        row.updated_at
      ];

      await mysqlConn.query(
        `INSERT INTO students (student_code, first_name, last_name, gender, dob, email, phone, address, course, year, status, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           first_name = VALUES(first_name),
           last_name = VALUES(last_name),
           gender = VALUES(gender),
           dob = VALUES(dob),
           email = VALUES(email),
           phone = VALUES(phone),
           address = VALUES(address),
           course = VALUES(course),
           year = VALUES(year),
           status = VALUES(status),
           updated_at = VALUES(updated_at)`,
        insert
      );
    }
  }

  console.log('Migration complete.');
  await mysqlConn.end();
  sqlite.close();
}

main().catch(err => {
  console.error('Migration failed:', err);
  process.exit(1);
});
