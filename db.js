// db.js - creates the SQLite database and adds test students
const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const db = new sqlite3.Database(path.join(__dirname, "campus.db"));

db.serialize(() => {
  db.run(`CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT UNIQUE NOT NULL,
    password TEXT NOT NULL,
    full_name TEXT NOT NULL,
    course TEXT NOT NULL
  )`);

  // Test accounts (local testing only).
  // NOTE: In a real system passwords must be hashed (e.g. bcrypt).
  // They are plain here only to keep the SQL Injection demo simple.
  const seed = db.prepare(
    "INSERT OR IGNORE INTO users (username, password, full_name, course) VALUES (?, ?, ?, ?)"
  );
  seed.run("mehak", "mehak123", "Mehak Gul", "Advanced Web Engineering (SED312)");
  seed.run("maha", "maha123", "Maha", "Advanced Web Engineering (SED312)");
  seed.finalize();
});

module.exports = db;
