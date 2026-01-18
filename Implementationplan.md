# CONDUIT — AI Agent Implementation Guide

> **For AI Coding Agents**: This document contains explicit, step-by-step instructions to build Conduit, an SFTP client for Salesforce Marketing Cloud. Follow each phase in order. Do not skip steps.

---

## ⚠️ CRITICAL: Design Specification

**Before writing ANY UI code, you MUST read the companion document:**

### → CONDUIT-DESIGN-SPEC.md

That document contains:
- Exact CSS for every component
- Color values (OKLCH)
- Typography specs
- Animation easing curves
- Visual diagrams of each component
- The signature "gradient pill" column design

**Do not improvise the design. Do not use generic styles. Follow the design spec exactly.**

---

## Project Overview

**What we're building**: A desktop app (Electron) that connects to SFTP servers (specifically Salesforce Marketing Cloud FTP), displays files in a beautiful UI, detects problems (empty files, schema issues), and uses Claude AI to analyze files.

**Tech Stack**:
- Frontend: React 18 + Vite + TypeScript
- Desktop: Electron 28+
- SFTP: ssh2-sftp-client
- Database: better-sqlite3
- AI: Anthropic Claude API
- Styling: CSS Custom Properties (no Tailwind, no CSS-in-JS)

---

## Phase 1: Project Setup

### Step 1.1: Create Project Directory

```bash
mkdir conduit
cd conduit
```

### Step 1.2: Initialize package.json

Create file: `package.json`

```json
{
  "name": "conduit",
  "version": "0.1.0",
  "description": "AI-native SFTP client for Salesforce Marketing Cloud",
  "main": "dist/main/index.js",
  "scripts": {
    "dev": "concurrently \"npm run dev:vite\" \"npm run dev:electron\"",
    "dev:vite": "vite",
    "dev:electron": "wait-on http://localhost:5173 && electron .",
    "build": "tsc && vite build",
    "build:electron": "npm run build && electron-builder",
    "preview": "vite preview"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "ssh2-sftp-client": "^9.1.0",
    "better-sqlite3": "^9.2.2",
    "@anthropic-ai/sdk": "^0.14.1",
    "zustand": "^4.4.7",
    "framer-motion": "^10.16.16"
  },
  "devDependencies": {
    "@types/react": "^18.2.45",
    "@types/react-dom": "^18.2.18",
    "@types/better-sqlite3": "^7.6.8",
    "@vitejs/plugin-react": "^4.2.1",
    "concurrently": "^8.2.2",
    "electron": "^28.1.0",
    "electron-builder": "^24.9.1",
    "typescript": "^5.3.3",
    "vite": "^5.0.10",
    "wait-on": "^7.2.0"
  },
  "build": {
    "appId": "com.conduit.app",
    "productName": "Conduit",
    "directories": {
      "output": "release"
    },
    "files": [
      "dist/**/*"
    ],
    "mac": {
      "target": "dmg"
    },
    "win": {
      "target": "nsis"
    }
  }
}
```

### Step 1.3: Create TypeScript Config

Create file: `tsconfig.json`

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true,
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "noFallthroughCasesInSwitch": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/renderer/*"],
      "@shared/*": ["src/shared/*"]
    }
  },
  "include": ["src"],
  "references": [{ "path": "./tsconfig.node.json" }]
}
```

Create file: `tsconfig.node.json`

```json
{
  "compilerOptions": {
    "composite": true,
    "skipLibCheck": true,
    "module": "ESNext",
    "moduleResolution": "bundler",
    "allowSyntheticDefaultImports": true
  },
  "include": ["vite.config.ts", "src/main/**/*"]
}
```

### Step 1.4: Create Vite Config

Create file: `vite.config.ts`

```typescript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  base: './',
  root: 'src/renderer',
  build: {
    outDir: '../../dist/renderer',
    emptyOutDir: true,
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src/renderer'),
      '@shared': path.resolve(__dirname, 'src/shared'),
    },
  },
  server: {
    port: 5173,
  },
});
```

### Step 1.5: Create Directory Structure

```bash
mkdir -p src/main
mkdir -p src/renderer/assets
mkdir -p src/renderer/components/layout
mkdir -p src/renderer/components/server
mkdir -p src/renderer/components/ai
mkdir -p src/renderer/components/ui
mkdir -p src/renderer/hooks
mkdir -p src/renderer/store
mkdir -p src/renderer/lib
mkdir -p src/renderer/types
mkdir -p src/shared
mkdir -p src/preload
```

---

## Phase 2: Electron Main Process

### Step 2.1: Create Main Entry Point

Create file: `src/main/index.ts`

```typescript
import { app, BrowserWindow, ipcMain } from 'electron';
import path from 'path';
import { SFTPManager } from './sftp';
import { Database } from './database';

let mainWindow: BrowserWindow | null = null;
let sftpManager: SFTPManager;
let database: Database;

const isDev = process.env.NODE_ENV !== 'production';

async function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1000,
    minHeight: 600,
    titleBarStyle: 'hiddenInset',
    trafficLightPosition: { x: 16, y: 16 },
    webPreferences: {
      preload: path.join(__dirname, '../preload/index.js'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  // Load the app
  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../renderer/index.html'));
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(async () => {
  // Initialize services
  database = new Database();
  sftpManager = new SFTPManager();

  // Set up IPC handlers
  setupIPC();

  await createWindow();
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (mainWindow === null) {
    createWindow();
  }
});

function setupIPC() {
  // Server management
  ipcMain.handle('servers:list', async () => {
    return database.getServers();
  });

  ipcMain.handle('servers:create', async (_, server) => {
    return database.createServer(server);
  });

  ipcMain.handle('servers:update', async (_, id, server) => {
    return database.updateServer(id, server);
  });

  ipcMain.handle('servers:delete', async (_, id) => {
    return database.deleteServer(id);
  });

  // SFTP operations
  ipcMain.handle('sftp:connect', async (_, serverId) => {
    const server = database.getServer(serverId);
    if (!server) throw new Error('Server not found');
    
    await sftpManager.connect(serverId, {
      host: server.host,
      port: server.port,
      username: server.username,
      password: server.password, // TODO: Decrypt
    });
    
    return { success: true };
  });

  ipcMain.handle('sftp:disconnect', async (_, serverId) => {
    await sftpManager.disconnect(serverId);
    return { success: true };
  });

  ipcMain.handle('sftp:list', async (_, serverId, remotePath) => {
    const files = await sftpManager.list(serverId, remotePath);
    return files;
  });

  ipcMain.handle('sftp:stat', async (_, serverId, remotePath) => {
    const stat = await sftpManager.stat(serverId, remotePath);
    return stat;
  });

  ipcMain.handle('sftp:read', async (_, serverId, remotePath, maxBytes = 50000) => {
    const content = await sftpManager.readFile(serverId, remotePath, maxBytes);
    return content;
  });
}
```

### Step 2.2: Create SFTP Manager

Create file: `src/main/sftp.ts`

```typescript
import Client from 'ssh2-sftp-client';

interface ConnectionConfig {
  host: string;
  port: number;
  username: string;
  password?: string;
  privateKey?: string;
}

interface FileInfo {
  name: string;
  type: 'd' | '-' | 'l'; // directory, file, symlink
  size: number;
  modifyTime: number;
  accessTime: number;
  rights: {
    user: string;
    group: string;
    other: string;
  };
  owner: number;
  group: number;
}

export class SFTPManager {
  private connections: Map<string, Client> = new Map();

  async connect(serverId: string, config: ConnectionConfig): Promise<void> {
    // Disconnect existing connection if any
    if (this.connections.has(serverId)) {
      await this.disconnect(serverId);
    }

    const client = new Client();
    
    await client.connect({
      host: config.host,
      port: config.port || 22,
      username: config.username,
      password: config.password,
      privateKey: config.privateKey,
      readyTimeout: 10000,
      retries: 2,
      retry_minTimeout: 2000,
    });

    this.connections.set(serverId, client);
  }

  async disconnect(serverId: string): Promise<void> {
    const client = this.connections.get(serverId);
    if (client) {
      await client.end();
      this.connections.delete(serverId);
    }
  }

  async list(serverId: string, remotePath: string): Promise<FileInfo[]> {
    const client = this.getClient(serverId);
    const files = await client.list(remotePath);
    
    return files.map((file) => ({
      name: file.name,
      type: file.type,
      size: file.size,
      modifyTime: file.modifyTime,
      accessTime: file.accessTime,
      rights: file.rights,
      owner: file.owner,
      group: file.group,
    }));
  }

  async stat(serverId: string, remotePath: string) {
    const client = this.getClient(serverId);
    return await client.stat(remotePath);
  }

  async readFile(serverId: string, remotePath: string, maxBytes: number = 50000): Promise<string> {
    const client = this.getClient(serverId);
    
    // Get file size first
    const stat = await client.stat(remotePath);
    
    if (stat.size === 0) {
      return '';
    }

    // Read file to buffer (limited size for preview)
    const buffer = await client.get(remotePath, undefined, {
      readStreamOptions: {
        start: 0,
        end: Math.min(stat.size, maxBytes) - 1,
      },
    });

    if (Buffer.isBuffer(buffer)) {
      return buffer.toString('utf-8');
    }
    
    return '';
  }

  async exists(serverId: string, remotePath: string): Promise<boolean> {
    const client = this.getClient(serverId);
    return await client.exists(remotePath);
  }

  isConnected(serverId: string): boolean {
    return this.connections.has(serverId);
  }

  private getClient(serverId: string): Client {
    const client = this.connections.get(serverId);
    if (!client) {
      throw new Error(`No connection for server: ${serverId}`);
    }
    return client;
  }

  async disconnectAll(): Promise<void> {
    for (const serverId of this.connections.keys()) {
      await this.disconnect(serverId);
    }
  }
}
```

### Step 2.3: Create Database Module

Create file: `src/main/database.ts`

```typescript
import Database from 'better-sqlite3';
import path from 'path';
import { app } from 'electron';
import crypto from 'crypto';

interface Server {
  id: string;
  name: string;
  host: string;
  port: number;
  username: string;
  password?: string;
  privateKeyPath?: string;
  createdAt: string;
  updatedAt: string;
  lastConnectedAt?: string;
}

interface CreateServerInput {
  name: string;
  host: string;
  port?: number;
  username: string;
  password?: string;
  privateKeyPath?: string;
}

export class Database {
  private db: Database.Database;

  constructor() {
    const dbPath = path.join(app.getPath('userData'), 'conduit.db');
    this.db = new Database(dbPath);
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
        FOREIGN KEY (server_id) REFERENCES servers(id)
      );

      CREATE TABLE IF NOT EXISTS activities (
        id TEXT PRIMARY KEY,
        server_id TEXT,
        action TEXT NOT NULL,
        details TEXT,
        created_at TEXT DEFAULT (datetime('now')),
        FOREIGN KEY (server_id) REFERENCES servers(id)
      );

      CREATE INDEX IF NOT EXISTS idx_file_scans_server ON file_scans(server_id);
      CREATE INDEX IF NOT EXISTS idx_file_scans_path ON file_scans(path);
      CREATE INDEX IF NOT EXISTS idx_activities_server ON activities(server_id);
    `);
  }

  // Server methods
  getServers(): Server[] {
    const stmt = this.db.prepare('SELECT * FROM servers ORDER BY name');
    return stmt.all() as Server[];
  }

  getServer(id: string): Server | undefined {
    const stmt = this.db.prepare('SELECT * FROM servers WHERE id = ?');
    return stmt.get(id) as Server | undefined;
  }

  createServer(input: CreateServerInput): Server {
    const id = crypto.randomUUID();
    const stmt = this.db.prepare(`
      INSERT INTO servers (id, name, host, port, username, password, private_key_path)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    
    stmt.run(
      id,
      input.name,
      input.host,
      input.port || 22,
      input.username,
      input.password || null,
      input.privateKeyPath || null
    );

    return this.getServer(id)!;
  }

  updateServer(id: string, input: Partial<CreateServerInput>): Server {
    const updates: string[] = [];
    const values: any[] = [];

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

  close(): void {
    this.db.close();
  }
}
```

### Step 2.4: Create Preload Script

Create file: `src/preload/index.ts`

```typescript
import { contextBridge, ipcRenderer } from 'electron';

// Expose protected methods to renderer
contextBridge.exposeInMainWorld('api', {
  // Server management
  servers: {
    list: () => ipcRenderer.invoke('servers:list'),
    create: (server: any) => ipcRenderer.invoke('servers:create', server),
    update: (id: string, server: any) => ipcRenderer.invoke('servers:update', id, server),
    delete: (id: string) => ipcRenderer.invoke('servers:delete', id),
  },
  
  // SFTP operations
  sftp: {
    connect: (serverId: string) => ipcRenderer.invoke('sftp:connect', serverId),
    disconnect: (serverId: string) => ipcRenderer.invoke('sftp:disconnect', serverId),
    list: (serverId: string, path: string) => ipcRenderer.invoke('sftp:list', serverId, path),
    stat: (serverId: string, path: string) => ipcRenderer.invoke('sftp:stat', serverId, path),
    read: (serverId: string, path: string, maxBytes?: number) => 
      ipcRenderer.invoke('sftp:read', serverId, path, maxBytes),
  },

  // AI operations
  ai: {
    analyzeFile: (serverId: string, path: string) => 
      ipcRenderer.invoke('ai:analyze-file', serverId, path),
    getInsights: (serverId: string) => 
      ipcRenderer.invoke('ai:get-insights', serverId),
  },
});

// Type declarations for renderer
declare global {
  interface Window {
    api: {
      servers: {
        list: () => Promise<any[]>;
        create: (server: any) => Promise<any>;
        update: (id: string, server: any) => Promise<any>;
        delete: (id: string) => Promise<void>;
      };
      sftp: {
        connect: (serverId: string) => Promise<{ success: boolean }>;
        disconnect: (serverId: string) => Promise<{ success: boolean }>;
        list: (serverId: string, path: string) => Promise<any[]>;
        stat: (serverId: string, path: string) => Promise<any>;
        read: (serverId: string, path: string, maxBytes?: number) => Promise<string>;
      };
      ai: {
        analyzeFile: (serverId: string, path: string) => Promise<any>;
        getInsights: (serverId: string) => Promise<any[]>;
      };
    };
  }
}
```

---

## Phase 3: React Frontend

### Step 3.1: Create HTML Entry

Create file: `src/renderer/index.html`

```html
<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <meta http-equiv="Content-Security-Policy" content="default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline';">
    <title>Conduit</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/main.tsx"></script>
  </body>
</html>
```

### Step 3.2: Create React Entry

Create file: `src/renderer/main.tsx`

```typescript
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './assets/tokens.css';
import './assets/global.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

### Step 3.3: Create Design Tokens

Create file: `src/renderer/assets/tokens.css`

```css
:root {
  /* Spacing */
  --space-1: 0.25rem;
  --space-2: 0.5rem;
  --space-3: 0.75rem;
  --space-4: 1rem;
  --space-5: 1.5rem;
  --space-6: 2rem;
  --space-8: 3rem;

  /* Typography */
  --font-sans: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  --font-mono: ui-monospace, 'SF Mono', 'Cascadia Code', monospace;

  --text-xs: 0.65rem;
  --text-sm: 0.75rem;
  --text-base: 0.875rem;
  --text-md: 1rem;
  --text-lg: 1.25rem;
  --text-xl: 1.5rem;
  --text-2xl: 2rem;

  /* Colors - OKLCH */
  --ink-darkest: oklch(26% 0.05 264);
  --ink-dark: oklch(46% 0.02 260);
  --ink-medium: oklch(56% 0.015 258);
  --ink-light: oklch(80% 0.008 256);
  --ink-lighter: oklch(90% 0.004 254);
  --ink-lightest: oklch(96% 0.002 252);

  --color-blue: oklch(57% 0.19 260);
  --color-blue-light: oklch(66% 0.20 258);
  --color-green: oklch(55% 0.16 147);
  --color-yellow: oklch(74% 0.16 70);
  --color-red: oklch(59% 0.20 28);
  --color-violet: oklch(56% 0.21 285);
  --color-lime: oklch(65% 0.18 130);
  --color-aqua: oklch(62% 0.14 210);

  --canvas: oklch(99% 0.002 260);
  --canvas-subtle: oklch(97% 0.003 258);

  /* Shadows */
  --shadow-sm: 0 1px 2px oklch(0% 0 0 / 5%);
  --shadow-md: 0 2px 8px oklch(0% 0 0 / 8%), 0 1px 2px oklch(0% 0 0 / 4%);
  --shadow-lg: 0 4px 16px oklch(0% 0 0 / 10%), 0 2px 4px oklch(0% 0 0 / 5%);

  /* Easing */
  --ease-out-expo: cubic-bezier(0.16, 1, 0.3, 1);
  --ease-out-overshoot: cubic-bezier(0.34, 1.56, 0.64, 1);

  /* Layout */
  --column-collapsed: 44px;
  --column-expanded: 580px;
  --ai-panel-width: 340px;
  --header-height: 56px;
}

/* Dark mode */
@media (prefers-color-scheme: dark) {
  :root {
    --canvas: oklch(18% 0.015 260);
    --canvas-subtle: oklch(22% 0.015 258);
    --ink-darkest: oklch(95% 0.005 260);
    --ink-dark: oklch(75% 0.01 260);
    --ink-medium: oklch(60% 0.012 258);
    --ink-light: oklch(40% 0.015 256);
    --ink-lighter: oklch(30% 0.018 254);
    --ink-lightest: oklch(25% 0.02 252);
  }
}
```

### Step 3.4: Create Global Styles

Create file: `src/renderer/assets/global.css`

```css
*, *::before, *::after {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
}

html, body, #root {
  height: 100%;
}

body {
  font-family: var(--font-sans);
  font-size: var(--text-base);
  color: var(--ink-darkest);
  background: var(--canvas);
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

/* macOS title bar draggable area */
.titlebar-drag {
  -webkit-app-region: drag;
}

.titlebar-no-drag {
  -webkit-app-region: no-drag;
}

/* Scrollbar styling */
::-webkit-scrollbar {
  width: 8px;
  height: 8px;
}

::-webkit-scrollbar-track {
  background: transparent;
}

::-webkit-scrollbar-thumb {
  background: var(--ink-light);
  border-radius: 4px;
}

::-webkit-scrollbar-thumb:hover {
  background: var(--ink-medium);
}

/* Focus styles */
:focus-visible {
  outline: 2px solid var(--color-blue);
  outline-offset: 2px;
}

/* Button reset */
button {
  font: inherit;
  color: inherit;
  background: none;
  border: none;
  cursor: pointer;
}

/* Input reset */
input, textarea {
  font: inherit;
  color: inherit;
}
```

### Step 3.5: Create Main App Component

Create file: `src/renderer/App.tsx`

```typescript
import React, { useEffect } from 'react';
import { Header } from './components/layout/Header';
import { MainBoard } from './components/layout/MainBoard';
import { StatusBar } from './components/layout/StatusBar';
import { AIPanel } from './components/ai/AIPanel';
import { useServerStore } from './store/serverStore';
import { useUIStore } from './store/uiStore';

export default function App() {
  const { loadServers } = useServerStore();
  const { aiPanelOpen } = useUIStore();

  useEffect(() => {
    loadServers();
  }, [loadServers]);

  return (
    <div className="app">
      <Header />
      <MainBoard />
      <StatusBar />
      <AIPanel isOpen={aiPanelOpen} />
      
      <style>{`
        .app {
          display: flex;
          flex-direction: column;
          height: 100vh;
          overflow: hidden;
        }
      `}</style>
    </div>
  );
}
```

### Step 3.6: Create Zustand Stores

Create file: `src/renderer/store/serverStore.ts`

```typescript
import { create } from 'zustand';

interface Server {
  id: string;
  name: string;
  host: string;
  port: number;
  username: string;
  status: 'disconnected' | 'connecting' | 'connected' | 'error';
  dataSize?: number;
  lastConnectedAt?: string;
}

interface FileItem {
  name: string;
  type: 'd' | '-' | 'l';
  size: number;
  modifyTime: number;
  issues?: Array<{ type: string; severity: string; message: string }>;
  aiSummary?: string;
}

interface ServerStore {
  servers: Server[];
  expandedServerId: string | null;
  currentPath: Record<string, string>; // serverId -> path
  files: Record<string, FileItem[]>; // serverId -> files
  loading: Record<string, boolean>;
  
  // Actions
  loadServers: () => Promise<void>;
  addServer: (server: Omit<Server, 'id' | 'status'>) => Promise<void>;
  removeServer: (id: string) => Promise<void>;
  setExpandedServer: (id: string | null) => void;
  
  // SFTP actions
  connect: (serverId: string) => Promise<void>;
  disconnect: (serverId: string) => Promise<void>;
  browse: (serverId: string, path: string) => Promise<void>;
}

export const useServerStore = create<ServerStore>((set, get) => ({
  servers: [],
  expandedServerId: null,
  currentPath: {},
  files: {},
  loading: {},

  loadServers: async () => {
    try {
      const servers = await window.api.servers.list();
      set({ 
        servers: servers.map((s: any) => ({ ...s, status: 'disconnected' })) 
      });
    } catch (error) {
      console.error('Failed to load servers:', error);
    }
  },

  addServer: async (serverData) => {
    try {
      const server = await window.api.servers.create(serverData);
      set((state) => ({
        servers: [...state.servers, { ...server, status: 'disconnected' }],
      }));
    } catch (error) {
      console.error('Failed to add server:', error);
      throw error;
    }
  },

  removeServer: async (id) => {
    try {
      await window.api.servers.delete(id);
      set((state) => ({
        servers: state.servers.filter((s) => s.id !== id),
      }));
    } catch (error) {
      console.error('Failed to remove server:', error);
      throw error;
    }
  },

  setExpandedServer: (id) => {
    set({ expandedServerId: id });
    
    // Auto-connect and browse when expanding
    if (id) {
      const state = get();
      const server = state.servers.find((s) => s.id === id);
      if (server && server.status === 'disconnected') {
        get().connect(id);
      }
    }
  },

  connect: async (serverId) => {
    set((state) => ({
      servers: state.servers.map((s) =>
        s.id === serverId ? { ...s, status: 'connecting' } : s
      ),
    }));

    try {
      await window.api.sftp.connect(serverId);
      set((state) => ({
        servers: state.servers.map((s) =>
          s.id === serverId ? { ...s, status: 'connected' } : s
        ),
      }));
      
      // Auto-browse root
      get().browse(serverId, '/');
    } catch (error) {
      console.error('Failed to connect:', error);
      set((state) => ({
        servers: state.servers.map((s) =>
          s.id === serverId ? { ...s, status: 'error' } : s
        ),
      }));
    }
  },

  disconnect: async (serverId) => {
    try {
      await window.api.sftp.disconnect(serverId);
      set((state) => ({
        servers: state.servers.map((s) =>
          s.id === serverId ? { ...s, status: 'disconnected' } : s
        ),
        files: { ...state.files, [serverId]: [] },
      }));
    } catch (error) {
      console.error('Failed to disconnect:', error);
    }
  },

  browse: async (serverId, path) => {
    set((state) => ({
      loading: { ...state.loading, [serverId]: true },
      currentPath: { ...state.currentPath, [serverId]: path },
    }));

    try {
      const files = await window.api.sftp.list(serverId, path);
      set((state) => ({
        files: { ...state.files, [serverId]: files },
        loading: { ...state.loading, [serverId]: false },
      }));
    } catch (error) {
      console.error('Failed to list files:', error);
      set((state) => ({
        loading: { ...state.loading, [serverId]: false },
      }));
    }
  },
}));
```

Create file: `src/renderer/store/uiStore.ts`

```typescript
import { create } from 'zustand';

interface UIStore {
  aiPanelOpen: boolean;
  commandPaletteOpen: boolean;
  settingsOpen: boolean;
  
  toggleAIPanel: () => void;
  setAIPanelOpen: (open: boolean) => void;
  toggleCommandPalette: () => void;
  toggleSettings: () => void;
}

export const useUIStore = create<UIStore>((set) => ({
  aiPanelOpen: false,
  commandPaletteOpen: false,
  settingsOpen: false,

  toggleAIPanel: () => set((state) => ({ aiPanelOpen: !state.aiPanelOpen })),
  setAIPanelOpen: (open) => set({ aiPanelOpen: open }),
  toggleCommandPalette: () => set((state) => ({ commandPaletteOpen: !state.commandPaletteOpen })),
  toggleSettings: () => set((state) => ({ settingsOpen: !state.settingsOpen })),
}));
```

---

## Phase 4: UI Components

> **⚠️ STOP**: Before proceeding, read `CONDUIT-DESIGN-SPEC.md` completely. Every component below must match the design spec exactly. The spec contains the exact CSS, colors, and visual structure for each component.

### Step 4.1: Create Header Component

Create file: `src/renderer/components/layout/Header.tsx`

```typescript
import React from 'react';
import { useUIStore } from '../../store/uiStore';
import styles from './Header.module.css';

export function Header() {
  const { toggleAIPanel, aiPanelOpen, toggleCommandPalette } = useUIStore();

  return (
    <header className={styles.header}>
      <div className={styles.left}>
        <div className={styles.logo}>
          <div className={styles.logoIcon}>
            <span style={{ height: 8 }} />
            <span style={{ height: 16 }} />
            <span style={{ height: 12 }} />
            <span style={{ height: 5 }} />
            <span style={{ height: 10 }} />
          </div>
          <span className={styles.logoText}>Conduit</span>
        </div>
      </div>

      <button className={styles.searchBar} onClick={toggleCommandPalette}>
        <span className={styles.searchIcon}>🔍</span>
        <span className={styles.searchText}>Search files or ask AI...</span>
        <kbd className={styles.kbd}>⌘K</kbd>
      </button>

      <div className={styles.actions}>
        <button className={styles.btn}>
          <span>📥</span> Refresh
        </button>
        <button 
          className={`${styles.btn} ${styles.btnIcon} ${aiPanelOpen ? styles.btnActive : ''}`}
          onClick={toggleAIPanel}
        >
          ✨
        </button>
        <button className={`${styles.btn} ${styles.btnIcon}`}>
          ⚙️
        </button>
      </div>
    </header>
  );
}
```

Create file: `src/renderer/components/layout/Header.module.css`

```css
.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-3) var(--space-5);
  background: white;
  border-bottom: 1px solid var(--ink-lighter);
  height: var(--header-height);
  -webkit-app-region: drag;
}

.left {
  display: flex;
  align-items: center;
  gap: var(--space-5);
  -webkit-app-region: no-drag;
}

.logo {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.logoIcon {
  display: flex;
  gap: 2px;
  align-items: flex-end;
}

.logoIcon span {
  width: 3px;
  background: var(--color-blue);
  border-radius: 2px;
}

.logoText {
  font-weight: 900;
  font-size: var(--text-lg);
}

.searchBar {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-4);
  background: var(--canvas-subtle);
  border: 1px solid var(--ink-lighter);
  border-radius: 10px;
  min-width: 320px;
  cursor: pointer;
  transition: all 150ms ease;
  -webkit-app-region: no-drag;
}

.searchBar:hover {
  border-color: var(--ink-light);
  background: white;
}

.searchIcon { color: var(--ink-medium); }
.searchText { color: var(--ink-medium); font-size: var(--text-sm); flex: 1; text-align: left; }

.kbd {
  background: white;
  border: 1px solid var(--ink-lighter);
  padding: 0.15em 0.5em;
  border-radius: 4px;
  font-size: var(--text-xs);
  color: var(--ink-medium);
  font-family: var(--font-sans);
}

.actions {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  -webkit-app-region: no-drag;
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.4em;
  padding: 0.5em 1em;
  background: white;
  border: 1px solid var(--ink-lighter);
  border-radius: 8px;
  font-size: var(--text-base);
  font-weight: 600;
  cursor: pointer;
  transition: all 100ms ease;
}

.btn:hover {
  background: var(--canvas-subtle);
  border-color: var(--ink-light);
}

.btnIcon {
  padding: 0.5em;
}

.btnActive {
  background: linear-gradient(135deg, var(--color-violet), oklch(60% 0.22 300));
  border: none;
  color: white;
}
```

I'll continue with remaining components in the next section. This is getting long.

---

## Remaining Steps (Summary)

The agent should continue creating these files following the same patterns:

### Phase 4 Continued:
- `src/renderer/components/layout/MainBoard.tsx` - Main board with server columns
- `src/renderer/components/layout/StatusBar.tsx` - Bottom status bar
- `src/renderer/components/server/ServerColumn.tsx` - Individual server column
- `src/renderer/components/server/ServerPill.tsx` - Collapsed pill state
- `src/renderer/components/server/FileBrowser.tsx` - Expanded file browser
- `src/renderer/components/server/FileCard.tsx` - Individual file card
- `src/renderer/components/ai/AIPanel.tsx` - AI insights panel
- `src/renderer/components/ui/Button.tsx` - Reusable button
- `src/renderer/components/ui/Badge.tsx` - Status badges

### Phase 5: AI Integration
- `src/main/ai.ts` - Claude API integration
- Add IPC handlers for AI analysis
- Connect to file analysis on browse

### Phase 6: Testing & Packaging
- Run `npm install`
- Run `npm run dev` to test
- Run `npm run build:electron` to package

---

## Quick Reference Commands

```bash
# Install dependencies
npm install

# Run in development mode
npm run dev

# Build for production
npm run build

# Package as desktop app
npm run build:electron
```

---

## Environment Variables

Create file: `.env`

```
ANTHROPIC_API_KEY=your_api_key_here
```

---

## Key Implementation Notes for Agent

1. **Always use TypeScript** - No plain JavaScript files
2. **CSS Modules** - Use `.module.css` for component styles
3. **OKLCH colors** - Use the color system from tokens.css
4. **IPC communication** - All Node.js operations go through preload → main
5. **Zustand for state** - No Redux, no Context API for global state
6. **No Tailwind** - Use CSS custom properties only
7. **Fizzy-inspired animations** - Use the easing curves defined in tokens

---

## Testing SFMC Connection

To test with real SFMC credentials, create a test server:

```typescript
// Test in console or add to UI
await window.api.servers.create({
  name: 'SFMC_PARENT',
  host: 'mcvggxcbmhwb958-0f094sym15g0.ftp.marketingcloudops.com',
  port: 22,
  username: '510000137_6',
  password: 'YOUR_PASSWORD_HERE',
});
```

---

*This document is agent-ready. Follow each step in order.*