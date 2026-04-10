import { DatabaseSync } from 'node:sqlite';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const dataDir = path.join(__dirname, 'data');
const DB_PATH = path.join(dataDir, 'chores.db');

// Ensure data directory exists
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });

const db = new DatabaseSync(DB_PATH);

// Enable WAL mode and foreign keys
db.exec('PRAGMA journal_mode=WAL');
db.exec('PRAGMA foreign_keys=ON');

// ─── Migrations ───────────────────────────────────────────────────
db.exec(`
  CREATE TABLE IF NOT EXISTS members (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    name       TEXT    NOT NULL,
    email      TEXT    UNIQUE,
    color      TEXT    NOT NULL DEFAULT '#0078d4',
    active     INTEGER NOT NULL DEFAULT 1,
    created_at INTEGER NOT NULL DEFAULT (unixepoch())
  );

  CREATE TABLE IF NOT EXISTS chores (
    id               INTEGER PRIMARY KEY AUTOINCREMENT,
    title            TEXT    NOT NULL,
    description      TEXT,
    rrule            TEXT,
    start_date       TEXT    NOT NULL,
    end_date         TEXT,
    rotation_mode    TEXT    CHECK(rotation_mode IN ('round-robin', NULL)),
    rotation_members TEXT,
    rotation_index   INTEGER NOT NULL DEFAULT 0,
    created_at       INTEGER NOT NULL DEFAULT (unixepoch()),
    updated_at       INTEGER NOT NULL DEFAULT (unixepoch())
  );

  CREATE TABLE IF NOT EXISTS occurrences (
    id              INTEGER PRIMARY KEY AUTOINCREMENT,
    chore_id        INTEGER NOT NULL REFERENCES chores(id) ON DELETE CASCADE,
    occurrence_date TEXT    NOT NULL,
    assignee_id     INTEGER REFERENCES members(id) ON DELETE SET NULL,
    status          TEXT    NOT NULL DEFAULT 'pending'
                    CHECK(status IN ('pending', 'done', 'skipped')),
    completed_at    INTEGER,
    note            TEXT,
    UNIQUE(chore_id, occurrence_date)
  );

  CREATE INDEX IF NOT EXISTS idx_occurrences_date  ON occurrences(occurrence_date);
  CREATE INDEX IF NOT EXISTS idx_occurrences_chore ON occurrences(chore_id);
  CREATE INDEX IF NOT EXISTS idx_chores_start      ON chores(start_date);
`);

export default db;
