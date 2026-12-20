import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";

let connection;
export function db() {
  if (connection) return connection;
  const configured = process.env.DATA_DIR;
  const dir = configured ? resolve(/* turbopackIgnore: true */ configured) : resolve(process.cwd(), "data");
  mkdirSync(dir, { recursive: true, mode: 0o700 });
  const database = new DatabaseSync(resolve(dir, "studio.sqlite"));
  database.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA busy_timeout = 5000;
    CREATE TABLE IF NOT EXISTS enquiries (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      service TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'in-progress', 'closed')),
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS media (
      id TEXT PRIMARY KEY,
      placement TEXT NOT NULL,
      project TEXT NOT NULL,
      alt TEXT NOT NULL,
      width INTEGER NOT NULL,
      height INTEGER NOT NULL,
      image BLOB NOT NULL,
      created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE INDEX IF NOT EXISTS media_slot ON media (placement, project);
    CREATE UNIQUE INDEX IF NOT EXISTS singular_media_slot ON media (placement, project) WHERE placement <> 'gallery';
    CREATE TABLE IF NOT EXISTS admin_sessions (
      digest TEXT PRIMARY KEY,
      expires INTEGER NOT NULL,
      recovery INTEGER NOT NULL CHECK (recovery IN (0, 1))
    );
    CREATE TABLE IF NOT EXISTS admin_password (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      verifier TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS request_limits (
      action TEXT NOT NULL,
      bucket INTEGER NOT NULL,
      attempts INTEGER NOT NULL,
      PRIMARY KEY (action, bucket)
    );
    CREATE TABLE IF NOT EXISTS projects (
      slug TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      kind TEXT NOT NULL,
      detail TEXT NOT NULL,
      service TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
    );
    CREATE TABLE IF NOT EXISTS studio_figures (id INTEGER PRIMARY KEY CHECK(id=1), figures TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS studio_contact (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      details TEXT NOT NULL
    );
  `);
  database.exec("BEGIN IMMEDIATE");
  try {
    const columns = database.prepare("PRAGMA table_info(projects)").all().map(row => row.name);
    if (!columns.includes("budget")) database.exec("ALTER TABLE projects ADD COLUMN budget TEXT NOT NULL DEFAULT ''");
    if (!columns.includes("location")) database.exec("ALTER TABLE projects ADD COLUMN location TEXT NOT NULL DEFAULT ''");
    if (!columns.includes("featured")) database.exec("ALTER TABLE projects ADD COLUMN featured INTEGER NOT NULL DEFAULT 1");
    database.exec("COMMIT");
  } catch (error) {
    database.exec("ROLLBACK");
    throw error;
  }
  connection = database;
  return connection;
}

export function siteMedia() {
  const rows = db().prepare("SELECT id, placement, project, alt, width, height FROM media ORDER BY created_at DESC, id").all();
  return rows.map(row => ({ ...row, src: "/api/media/" + row.id }));
}
