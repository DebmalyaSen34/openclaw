import fs from "fs";
import os from "os";
import path from "path";
import Database from "better-sqlite3";

export function initDB() {
  const dbDir = path.join(os.homedir(), ".openclaw", "memory");
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  const db = new Database(path.join(dbDir, "longterm_memory.db"));

  db.exec(`
        CREATE TABLE IF NOT EXISTS interactions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
            role TEXT,
            content TEXT,
            task_type TEXT
        );
    `);
  return db;
}
