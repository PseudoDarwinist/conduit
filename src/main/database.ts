import BetterSqlite3 from 'better-sqlite3';
import path from 'path';
import { app } from 'electron';
import crypto from 'crypto';

// Server types for future extensibility
export type ServerType = 'sfmc' | 'sftp' | 'ftps' | 'ftp';

export interface Server {
  id: string;
  name: string;
  host: string;
  port: number;
  username: string;
  password?: string;
  privateKeyPath?: string;
  serverType: ServerType;
  colorClass?: string; // For UI theming
  createdAt: string;
  updatedAt: string;
  lastConnectedAt?: string;
}

export interface CreateServerInput {
  name: string;
  host: string;
  port?: number;
  username: string;
  password?: string;
  privateKeyPath?: string;
  serverType?: ServerType;
  colorClass?: string;
}

export class Database {
  private db: BetterSqlite3.Database;

  constructor() {
    const dbPath = path.join(app.getPath('userData'), 'conduit.db');
    this.db = new BetterSqlite3(dbPath);
    this.init();
  }

  private init() {
    // Create tables
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS servers (
        id TEXT PRIMARY KEY,
        name TEXT NOT NULL,
        host TEXT NOT NULL,
        port INTEGER DEFAULT 22,
        username TEXT NOT NULL,
        password TEXT,
        private_key_path TEXT,
        server_type TEXT DEFAULT 'sfmc',
        color_class TEXT DEFAULT 'sfmc-parent',
        created_at TEXT DEFAULT (datetime('now')),
        updated_at TEXT DEFAULT (datetime('now')),
        last_connected_at TEXT
      );

      CREATE TABLE IF NOT EXISTS file_scans (
        id TEXT PRIMARY KEY,
        server_id TEXT NOT NULL,
        path TEXT NOT NULL,
        file_name TEXT NOT NULL,
        file_size INTEGER NOT NULL,
        modified_at TEXT,
        is_directory INTEGER DEFAULT 0,
        scanned_at TEXT DEFAULT (datetime('now')),
        ai_analysis TEXT,
        issues TEXT,
        FOREIGN KEY (server_id) REFERENCES servers(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS activities (
        id TEXT PRIMARY KEY,
        server_id TEXT,
        action TEXT NOT NULL,
        details TEXT,
        created_at TEXT DEFAULT (datetime('now')),
        FOREIGN KEY (server_id) REFERENCES servers(id) ON DELETE CASCADE
      );

      CREATE INDEX IF NOT EXISTS idx_file_scans_server ON file_scans(server_id);
      CREATE INDEX IF NOT EXISTS idx_file_scans_path ON file_scans(path);
      CREATE INDEX IF NOT EXISTS idx_activities_server ON activities(server_id);
    `);
  }

  // Server methods
  getServers(): Server[] {
    const stmt = this.db.prepare(`
      SELECT 
        id, name, host, port, username, password, 
        private_key_path as privateKeyPath,
        server_type as serverType,
        color_class as colorClass,
        created_at as createdAt, 
        updated_at as updatedAt, 
        last_connected_at as lastConnectedAt
      FROM servers 
      ORDER BY name
    `);
    return stmt.all() as Server[];
  }

  getServer(id: string): Server | undefined {
    const stmt = this.db.prepare(`
      SELECT 
        id, name, host, port, username, password, 
        private_key_path as privateKeyPath,
        server_type as serverType,
        color_class as colorClass,
        created_at as createdAt, 
        updated_at as updatedAt, 
        last_connected_at as lastConnectedAt
      FROM servers 
      WHERE id = ?
    `);
    return stmt.get(id) as Server | undefined;
  }

  createServer(input: CreateServerInput): Server {
    const id = crypto.randomUUID();
    const stmt = this.db.prepare(`
      INSERT INTO servers (id, name, host, port, username, password, private_key_path, server_type, color_class)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      id,
      input.name,
      input.host,
      input.port || 22,
      input.username,
      input.password || null,
      input.privateKeyPath || null,
      input.serverType || 'sfmc',
      input.colorClass || 'sfmc-parent'
    );

    return this.getServer(id)!;
  }

  updateServer(id: string, input: Partial<CreateServerInput>): Server {
    const updates: string[] = [];
    const values: unknown[] = [];

    if (input.name !== undefined) {
      updates.push('name = ?');
      values.push(input.name);
    }
    if (input.host !== undefined) {
      updates.push('host = ?');
      values.push(input.host);
    }
    if (input.port !== undefined) {
      updates.push('port = ?');
      values.push(input.port);
    }
    if (input.username !== undefined) {
      updates.push('username = ?');
      values.push(input.username);
    }
    if (input.password !== undefined) {
      updates.push('password = ?');
      values.push(input.password);
    }
    if (input.serverType !== undefined) {
      updates.push('server_type = ?');
      values.push(input.serverType);
    }
    if (input.colorClass !== undefined) {
      updates.push('color_class = ?');
      values.push(input.colorClass);
    }

    updates.push("updated_at = datetime('now')");
    values.push(id);

    const stmt = this.db.prepare(`
      UPDATE servers SET ${updates.join(', ')} WHERE id = ?
    `);

    stmt.run(...values);
    return this.getServer(id)!;
  }

  deleteServer(id: string): void {
    const stmt = this.db.prepare('DELETE FROM servers WHERE id = ?');
    stmt.run(id);
  }

  updateLastConnected(id: string): void {
    const stmt = this.db.prepare(`
      UPDATE servers SET last_connected_at = datetime('now') WHERE id = ?
    `);
    stmt.run(id);
  }

  // Activity logging
  logActivity(serverId: string | null, action: string, details?: object): void {
    const stmt = this.db.prepare(`
      INSERT INTO activities (id, server_id, action, details)
      VALUES (?, ?, ?, ?)
    `);
    stmt.run(
      crypto.randomUUID(),
      serverId,
      action,
      details ? JSON.stringify(details) : null
    );
  }

  getRecentActivities(limit: number = 50): Array<{
    id: string;
    serverId: string | null;
    action: string;
    details: string | null;
    createdAt: string;
  }> {
    const stmt = this.db.prepare(`
      SELECT 
        id, 
        server_id as serverId, 
        action, 
        details, 
        created_at as createdAt
      FROM activities 
      ORDER BY created_at DESC 
      LIMIT ?
    `);
    return stmt.all(limit) as Array<{
      id: string;
      serverId: string | null;
      action: string;
      details: string | null;
      createdAt: string;
    }>;
  }

  close(): void {
    this.db.close();
  }
}
