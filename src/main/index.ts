import { app, BrowserWindow, ipcMain } from 'electron';
import path from 'path';
import { SFTPManager } from './sftp';
import { Database } from './database';

let mainWindow: BrowserWindow | null = null;
let sftpManager: SFTPManager;
let database: Database;

const isDev = process.env.NODE_ENV !== 'production';

async function createWindow() {
  // Preload script is always at ../preload/index.js relative to main/index.js
  // Structure:
  // dist/
  //   main/index.js
  //   preload/index.js
  const preloadPath = path.join(__dirname, '../preload/index.js');

  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1000,
    minHeight: 600,
    titleBarStyle: 'hiddenInset',
    trafficLightPosition: { x: 16, y: 16 },
    backgroundColor: '#fafafa',
    webPreferences: {
      preload: preloadPath,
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

app.on('before-quit', async () => {
  await sftpManager.disconnectAll();
  database.close();
});

function setupIPC() {
  // Server management
  ipcMain.handle('servers:list', async () => {
    return database.getServers();
  });

  ipcMain.handle('servers:get', async (_, id: string) => {
    return database.getServer(id);
  });

  ipcMain.handle('servers:create', async (_, server) => {
    return database.createServer(server);
  });

  ipcMain.handle('servers:update', async (_, id: string, server) => {
    return database.updateServer(id, server);
  });

  ipcMain.handle('servers:delete', async (_, id: string) => {
    // Disconnect first if connected
    if (sftpManager.isConnected(id)) {
      await sftpManager.disconnect(id);
    }
    return database.deleteServer(id);
  });

  // SFTP operations
  ipcMain.handle('sftp:connect', async (_, serverId: string) => {
    const server = database.getServer(serverId);
    if (!server) throw new Error('Server not found');

    await sftpManager.connect(serverId, {
      host: server.host,
      port: server.port,
      username: server.username,
      password: server.password,
    });

    database.updateLastConnected(serverId);
    database.logActivity(serverId, 'connect', { host: server.host });

    return { success: true };
  });

  ipcMain.handle('sftp:disconnect', async (_, serverId: string) => {
    await sftpManager.disconnect(serverId);
    database.logActivity(serverId, 'disconnect', {});
    return { success: true };
  });

  ipcMain.handle('sftp:list', async (_, serverId: string, remotePath: string) => {
    const files = await sftpManager.list(serverId, remotePath);
    return files;
  });

  ipcMain.handle('sftp:stat', async (_, serverId: string, remotePath: string) => {
    const stat = await sftpManager.stat(serverId, remotePath);
    return stat;
  });

  ipcMain.handle('sftp:read', async (_, serverId: string, remotePath: string, maxBytes = 50000) => {
    const content = await sftpManager.readFile(serverId, remotePath, maxBytes);
    return content;
  });

  ipcMain.handle('sftp:exists', async (_, serverId: string, remotePath: string) => {
    return sftpManager.exists(serverId, remotePath);
  });

  ipcMain.handle('sftp:isConnected', async (_, serverId: string) => {
    return sftpManager.isConnected(serverId);
  });

  // Get total size of files in a directory (for data scale calculation)
  ipcMain.handle('sftp:getTotalSize', async (_, serverId: string, remotePath: string) => {
    const files = await sftpManager.list(serverId, remotePath);
    return files.reduce((total, file) => total + (file.size || 0), 0);
  });

  // Scan a single folder for stats (file count, size, health)
  ipcMain.handle('sftp:scanFolder', async (_, serverId: string, remotePath: string) => {
    return sftpManager.scanFolder(serverId, remotePath);
  });

  // Scan multiple folders in parallel for efficiency
  ipcMain.handle('sftp:scanFolders', async (_, serverId: string, basePath: string, folderNames: string[]) => {
    return sftpManager.scanFolders(serverId, basePath, folderNames);
  });
}
