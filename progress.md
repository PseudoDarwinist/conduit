# Conduit – Development Progress Log

## High-level Approach

- Build **Conduit** as a production-grade, Electron-based SFTP client with a Fizzy-inspired UI for Salesforce Marketing Cloud (SFMC) FTP.
- Use **Electron + React + TypeScript + Vite**.
- Clearly separate concerns:
  - `src/main` – Electron main process, database, SFTP manager.
  - `src/preload` – secure bridge exposing a typed `window.api`.
  - `src/renderer` – React UI (Fizzy-style layout, cards, modals) using Zustand for state.
- Treat security as first-class:
  - No logging of passwords or secrets.
  - All SFTP communication over SSH2 (`ssh2-sftp-client`).
  - Credentials stored only in SQLite on disk and in memory while needed.

---

## Work Completed So Far

### 1. Initial Project Scaffolding

- Created the full Electron + React + TS + Vite project structure.
- Added core files:
  - `src/main/index.ts` – Electron app bootstrap and IPC wiring.
  - `src/main/sftp.ts` – `SFTPManager` wrapper around `ssh2-sftp-client`.
  - `src/main/database.ts` – SQLite (better-sqlite3) storage for servers, scans, activities.
  - `src/preload/index.ts` – `contextBridge.exposeInMainWorld('api', { ... })` for servers, SFTP, and AI placeholders.
  - `src/renderer` – React app, layout components, server column, file browser, status bar, AI panel, etc.
- Set up **Zustand** stores (`serverStore`, `uiStore`) and shared types.

### 2. Add Server Flow and Initial Bugs

- Implemented **Add Server** button + modal to create SFMC FTP server entries.
- User reported two main issues:
  1. UI/UX of the add-server modal did not match the Fizzy card editor aesthetic.
  2. Adding a server triggered a runtime error: `Cannot read properties of undefined (reading 'servers')`.

### 3. Fizzy-Styled Add Server Card Redesign

- Collected design requirements from `carddesign.md` and Fizzy screenshots.
- Completely rebuilt `AddServerModal.tsx` as a **Fizzy-style card editor**:
  - Warm dark theme with golden/amber accents.
  - Floating `NEW SERVER` badge overlapping the top edge.
  - Large, hero-style title input: "Name this server…".
  - Inline color picker row with selectable swatches + checkmark for selected color.
  - Two-column layout:
    - Left: host, port, username, authentication (Password/SSH Key), etc.
    - Right: server type sidebar (SFMC FTP, Standard SFTP, FTPS, FTP).
  - Authentication tabs with Password vs SSH Key.
  - Checklist section ("Test connection before saving").
  - Footer with avatar (CS) and metadata (ADDED TODAY | BY CHETAN S.).
  - Notch-style action buttons ("Nevermind", "Let's Go! 🎉") overlapping the bottom.
- Rewrote `AddServerModal.module.css` to match the Fizzy card perma design:
  - Defined warm dark palette using OKLCH values.
  - Implemented gradient overlay, floating badge, side action buttons, two-column grid, tabs, sidebar, steps, footer, and notch-style buttons.

### 4. Electron Main & Preload Wiring Fixes

#### 4.1 Problem

- Renderer error: `TypeError: Cannot read properties of undefined (reading 'servers')` inside `serverStore.ts` when calling `window.api.servers.list()` / `create()`.
- This indicated that **`window.api` was undefined**, meaning the preload script was not properly attached.

#### 4.2 Investigation

- Checked TypeScript Node config (`tsconfig.node.json`):
  - `outDir` was `"dist"` but **no `rootDir`**, with `include` set to `src/main/**/*` and `src/preload/**/*`.
  - This caused TypeScript to emit compiled files under `dist/src/main` and `dist/src/preload`.
- Checked build output with `ls -R dist` and confirmed the nested `dist/src/...` structure.
- Confirmed `package.json` had:
  - `"main": "dist/main/index.js"` – pointing Electron to a file that did **not** exist in that structure.
- Inspected `src/main/index.ts` preload resolution:

  ```ts
  const preloadPath = isDev
    ? path.join(__dirname, 'preload/index.js')
    : path.join(__dirname, '../preload/index.js');
  ```

  - In dev, with `__dirname` at `dist/src/main`, `path.join(__dirname, 'preload/index.js')` resolved to `dist/src/main/preload/index.js`, which does not exist.

#### 4.3 Fixes Applied

1. **Flatten build output**

   - Updated `tsconfig.node.json`:

   ```json
   {
     "compilerOptions": {
       ...,
       "outDir": "dist",
       "rootDir": "src",
       ...
     },
     "include": ["src/main/**/*", "src/preload/**/*"]
   }
   ```

   - Resulting structure after `rm -rf dist && npm run build:main`:

   ```text
   dist/main/index.js
   dist/preload/index.js
   ```

2. **Simplify and correct preload path**

   - Changed `src/main/index.ts` to always resolve preload as a sibling of `main/index.js`:

   ```ts
   async function createWindow() {
     // Preload script is always at ../preload/index.js relative to main/index.js
     const preloadPath = path.join(__dirname, '../preload/index.js');

     mainWindow = new BrowserWindow({
       ...,
       webPreferences: {
         preload: preloadPath,
         contextIsolation: true,
         nodeIntegration: false,
       },
     });
   }
   ```

3. **Verified compiled output**

   - `dist/main/index.js` contains the correct `preloadPath` pointing to `../preload/index.js`.
   - `dist/preload/index.js` correctly calls `contextBridge.exposeInMainWorld('api', { servers: ..., sftp: ..., ai: ... })`.

### 5. SFTP Security Hardening

- Enhanced `src/main/sftp.ts` to be explicit about security posture:
  - Added top-level documentation noting that passwords are never logged and that SSH2 is used for encrypted transport.
  - Introduced `sanitizeError(error)` helper to scrub possible credential fragments from error messages before logging.
  - Updated `connect` to:
    - Increase timeouts and retries.
    - Configure keepalives for more robust connections.
    - Log only non-sensitive connection info (`host`, `port`, `username`), never passwords or keys.
  - Updated `disconnect` to use sanitized error messages and to log successful disconnects.

---

## Current Failure / Open Issue

### Symptom

- In the renderer, when the React app mounts and when trying to add a server via the card, the console logs:

  ```text
  Failed to load servers: TypeError: Cannot read properties of undefined (reading 'servers')
  Failed to add server: TypeError: Cannot read properties of undefined (reading 'servers')
  ```

- Stack traces point to `serverStore.ts` calls to `window.api.servers.list()` and `window.api.servers.create()`.

### Diagnosis

- Given the fixes above, the most likely cause now is **environmental**:
  - These errors occur if the UI is opened **directly in a browser at** `http://localhost:5173` (pure Vite dev server) where the Electron preload does not run, so `window.api` is undefined.
  - In the real Electron window (launched via `npm run dev`), `window.api` should be present because `preload/index.js` is correctly wired and compiled.

### Next Steps

- Confirm from the actual Electron window DevTools:
  - Run `typeof window.api` in the console.
    - If it is `'undefined'`, inspect for preload-related errors like "Failed to load preload script".
    - If it is `'object'`, then investigate deeper into the IPC pipeline (but current evidence points to `window.api` being missing when opened in a normal browser tab).
- Ensure testing is done from the **Electron window** started by `npm run dev`, not a standalone browser visiting the Vite dev URL.

This log should be kept up to date as we iterate on fixes and design refinements.
