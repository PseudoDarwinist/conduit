/// <reference types="vite/client" />

// CSS Modules
declare module '*.module.css' {
  const classes: { [key: string]: string };
  export default classes;
}

declare module '*.css' {
  const src: string;
  export default src;
}

// Type declarations for preload API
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
      };
      ai: {
        analyzeFile: (serverId: string, path: string) => Promise<unknown>;
        getInsights: (serverId: string) => Promise<unknown[]>;
      };
    };
  }
}

export {};
