import { contextBridge, ipcRenderer } from 'electron';

// Type definitions for the API exposed to renderer
interface ServerInput {
  name: string;
  host: string;
  port?: number;
  username: string;
  password?: string;
  privateKeyPath?: string;
  serverType?: 'sfmc' | 'sftp' | 'ftps' | 'ftp';
  colorClass?: string;
}

interface Server extends ServerInput {
  id: string;
  createdAt: string;
  updatedAt: string;
  lastConnectedAt?: string;
}

interface FileInfo {
  name: string;
  type: 'd' | '-' | 'l';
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

interface FolderStats {
  path: string;
  fileCount: number;
  folderCount: number;
  totalSize: number;
  health: {
    healthy: number;
    warnings: number;
    errors: number;
  };
  lastModified: number;
}

// Expose protected methods to renderer
contextBridge.exposeInMainWorld('api', {
  // Server management
  servers: {
    list: (): Promise<Server[]> => ipcRenderer.invoke('servers:list'),
    get: (id: string): Promise<Server | undefined> => ipcRenderer.invoke('servers:get', id),
    create: (server: ServerInput): Promise<Server> => ipcRenderer.invoke('servers:create', server),
    update: (id: string, server: Partial<ServerInput>): Promise<Server> =>
      ipcRenderer.invoke('servers:update', id, server),
    delete: (id: string): Promise<void> => ipcRenderer.invoke('servers:delete', id),
  },

  // SFTP operations
  sftp: {
    connect: (serverId: string): Promise<{ success: boolean }> =>
      ipcRenderer.invoke('sftp:connect', serverId),
    disconnect: (serverId: string): Promise<{ success: boolean }> =>
      ipcRenderer.invoke('sftp:disconnect', serverId),
    list: (serverId: string, path: string): Promise<FileInfo[]> =>
      ipcRenderer.invoke('sftp:list', serverId, path),
    stat: (serverId: string, path: string): Promise<unknown> =>
      ipcRenderer.invoke('sftp:stat', serverId, path),
    read: (serverId: string, path: string, maxBytes?: number): Promise<string> =>
      ipcRenderer.invoke('sftp:read', serverId, path, maxBytes),
    exists: (serverId: string, path: string): Promise<boolean | string> =>
      ipcRenderer.invoke('sftp:exists', serverId, path),
    isConnected: (serverId: string): Promise<boolean> =>
      ipcRenderer.invoke('sftp:isConnected', serverId),
    getTotalSize: (serverId: string, path: string): Promise<number> =>
      ipcRenderer.invoke('sftp:getTotalSize', serverId, path),
    scanFolder: (serverId: string, path: string): Promise<FolderStats> =>
      ipcRenderer.invoke('sftp:scanFolder', serverId, path),
    scanFolders: (serverId: string, basePath: string, folderNames: string[]): Promise<Record<string, FolderStats>> =>
      ipcRenderer.invoke('sftp:scanFolders', serverId, basePath, folderNames),
  },

  // AI operations (placeholder for future Claude API integration)
  ai: {
    analyzeFile: (serverId: string, path: string): Promise<unknown> =>
      ipcRenderer.invoke('ai:analyze-file', serverId, path),
    getInsights: (serverId: string): Promise<unknown[]> =>
      ipcRenderer.invoke('ai:get-insights', serverId),
  },
});

// Type declarations for renderer
export {};

declare global {
  interface Window {
    api: {
      servers: {
        list: () => Promise<Server[]>;
        get: (id: string) => Promise<Server | undefined>;
        create: (server: ServerInput) => Promise<Server>;
        update: (id: string, server: Partial<ServerInput>) => Promise<Server>;
        delete: (id: string) => Promise<void>;
      };
      sftp: {
        connect: (serverId: string) => Promise<{ success: boolean }>;
        disconnect: (serverId: string) => Promise<{ success: boolean }>;
        list: (serverId: string, path: string) => Promise<FileInfo[]>;
        stat: (serverId: string, path: string) => Promise<unknown>;
        read: (serverId: string, path: string, maxBytes?: number) => Promise<string>;
        exists: (serverId: string, path: string) => Promise<boolean | string>;
        isConnected: (serverId: string) => Promise<boolean>;
        getTotalSize: (serverId: string, path: string) => Promise<number>;
        scanFolder: (serverId: string, path: string) => Promise<FolderStats>;
        scanFolders: (serverId: string, basePath: string, folderNames: string[]) => Promise<Record<string, FolderStats>>;
      };
      ai: {
        analyzeFile: (serverId: string, path: string) => Promise<unknown>;
        getInsights: (serverId: string) => Promise<unknown[]>;
      };
    };
  }
}
