const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const DB_DIR = path.join(__dirname, 'data');
const DB_PATH = path.join(DB_DIR, 'narratives.db');

if (!fs.existsSync(DB_DIR)) fs.mkdirSync(DB_DIR, { recursive: true });

const db = new Database(DB_PATH);

db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    name TEXT,
    phone TEXT,
    email TEXT,
    identifier TEXT UNIQUE NOT NULL, -- The main login handle
    auth_type TEXT NOT NULL, -- 'email' or 'phone'
    password_hash TEXT NOT NULL,
    created_at TEXT NOT NULL
  );


  CREATE TABLE IF NOT EXISTS sessions (
    id TEXT PRIMARY KEY,
    user_id TEXT,
    title TEXT NOT NULL DEFAULT 'Untitled Session',
    raw_narrative TEXT NOT NULL DEFAULT '',
    structured_report TEXT,
    anonymized_narrative TEXT,
    status TEXT NOT NULL DEFAULT 'draft',
    victim_name TEXT,
    victim_age TEXT,
    victim_gender TEXT,
    victim_phone TEXT,
    victim_email TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS otp_resets (
    id TEXT PRIMARY KEY,
    identifier TEXT NOT NULL,
    otp_hash TEXT NOT NULL,
    expires_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS attachments (
    id TEXT PRIMARY KEY,
    session_id TEXT NOT NULL,
    filename TEXT NOT NULL,
    original_name TEXT NOT NULL,
    mime_type TEXT NOT NULL,
    size INTEGER NOT NULL DEFAULT 0,
    tag TEXT DEFAULT 'evidence',
    event_id TEXT,
    collection_location TEXT,
    created_at TEXT NOT NULL,
    FOREIGN KEY (session_id) REFERENCES sessions(id) ON DELETE CASCADE
  );
`);

// Simple migration to add columns if they don't exist
try {
  db.prepare('ALTER TABLE attachments ADD COLUMN event_id TEXT').run();
} catch (e) { /* column might exist */ }
try {
  db.prepare('ALTER TABLE attachments ADD COLUMN collection_location TEXT').run();
} catch (e) { /* column might exist */ }

// User Profile migrations
const profileCols = ['name', 'phone', 'email', 'password_hash', 'age', 'gender'];
profileCols.forEach(col => {
  try {
    db.prepare(`ALTER TABLE users ADD COLUMN ${col} TEXT`).run();
  } catch (e) { /* column might exist */ }
});

// Seed a default password for any existing mock accounts that don't have one
try {
  const bcrypt = require('bcryptjs');
  const defaultHash = bcrypt.hashSync('SafeVoice2026!', 10);
  db.prepare('UPDATE users SET password_hash = ? WHERE password_hash IS NULL').run(defaultHash);
} catch (e) { /* ignore */ }

// User ID migration
try {
  db.prepare('ALTER TABLE sessions ADD COLUMN user_id TEXT').run();
} catch (e) { /* column might exist */ }

// CLEAN SLATE as requested
// db.prepare('DELETE FROM sessions').run();
// db.prepare('DELETE FROM users').run();

// Public Session Migration
try {
  db.prepare('ALTER TABLE sessions ADD COLUMN is_public INTEGER DEFAULT 0').run();
} catch (e) { /* column might exist */ }

module.exports = db;
