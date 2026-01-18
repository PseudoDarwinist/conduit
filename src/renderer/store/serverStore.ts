import { create } from 'zustand';
import type { Server, FileItem, ServerColorClass, ServerType } from '../types';

interface ServerStore {
  servers: Server[];
  expandedServerId: string | null;
  currentPath: Record<string, string>; // serverId -> current path
  files: Record<string, FileItem[]>; // serverId -> files in current path
  loading: Record<string, boolean>;
  error: Record<string, string | null>;

  // Actions
  loadServers: () => Promise<void>;
  addServer: (server: {
    name: string;
    host: string;
    port?: number;
    username: string;
    password?: string;
    serverType?: ServerType;
    colorClass?: ServerColorClass;
  }) => Promise<void>;
  updateServer: (id: string, updates: { name?: string }) => Promise<void>;
  removeServer: (id: string) => Promise<void>;
  setExpandedServer: (id: string | null) => void;

  // SFTP actions
  connect: (serverId: string) => Promise<void>;
  disconnect: (serverId: string) => Promise<void>;
  browse: (serverId: string, path: string) => Promise<void>;
  navigateUp: (serverId: string) => Promise<void>;
  refresh: (serverId: string) => Promise<void>;
}

export const useServerStore = create<ServerStore>((set, get) => ({
  servers: [],
  expandedServerId: null,
  currentPath: {},
  files: {},
  loading: {},
  error: {},

  loadServers: async () => {
    try {
      const servers = await window.api.servers.list();
      set({
        servers: servers.map((s) => ({
          ...s,
          status: 'disconnected' as const,
          colorClass: (s.colorClass || 'sfmc-parent') as ServerColorClass,
          serverType: (s.serverType || 'sfmc') as ServerType,
        })),
      });
    } catch (error) {
      console.error('Failed to load servers:', error);
    }
  },

  addServer: async (serverData) => {
    try {
      const server = await window.api.servers.create(serverData);
      set((state) => ({
        servers: [
          ...state.servers,
          {
            ...server,
            status: 'disconnected' as const,
            colorClass: (server.colorClass || 'sfmc-parent') as ServerColorClass,
            serverType: (server.serverType || 'sfmc') as ServerType,
          },
        ],
      }));
    } catch (error) {
      console.error('Failed to add server:', error);
      throw error;
    }
  },

  updateServer: async (id, updates) => {
    try {
      await window.api.servers.update(id, updates);
      set((state) => ({
        servers: state.servers.map((s) =>
          s.id === id ? { ...s, ...updates } : s
        ),
      }));
    } catch (error) {
      console.error('Failed to update server:', error);
      throw error;
    }
  },

  removeServer: async (id) => {
    try {
      await window.api.servers.delete(id);
      set((state) => ({
        servers: state.servers.filter((s) => s.id !== id),
        expandedServerId: state.expandedServerId === id ? null : state.expandedServerId,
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
        s.id === serverId ? { ...s, status: 'connecting' as const } : s
      ),
      error: { ...state.error, [serverId]: null },
    }));

    try {
      await window.api.sftp.connect(serverId);
      set((state) => ({
        servers: state.servers.map((s) =>
          s.id === serverId ? { ...s, status: 'connected' as const } : s
        ),
      }));

      // Auto-browse root or Import directory (common SFMC path)
      await get().browse(serverId, '/');
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Connection failed';
      console.error('Failed to connect:', error);
      set((state) => ({
        servers: state.servers.map((s) =>
          s.id === serverId ? { ...s, status: 'error' as const } : s
        ),
        error: { ...state.error, [serverId]: errorMessage },
      }));
    }
  },

  disconnect: async (serverId) => {
    try {
      await window.api.sftp.disconnect(serverId);
      set((state) => ({
        servers: state.servers.map((s) =>
          s.id === serverId ? { ...s, status: 'disconnected' as const } : s
        ),
        files: { ...state.files, [serverId]: [] },
        currentPath: { ...state.currentPath, [serverId]: '/' },
      }));
    } catch (error) {
      console.error('Failed to disconnect:', error);
    }
  },

  browse: async (serverId, path) => {
    set((state) => ({
      loading: { ...state.loading, [serverId]: true },
      currentPath: { ...state.currentPath, [serverId]: path },
      error: { ...state.error, [serverId]: null },
    }));

    try {
      const rawFiles = await window.api.sftp.list(serverId, path);

      // Detect issues on files (empty files, etc.)
      const files: FileItem[] = rawFiles.map((file) => {
        const issues: FileItem['issues'] = [];

        // Detect empty files
        if (file.type === '-' && file.size === 0) {
          issues.push({
            type: 'empty',
            severity: 'critical',
            message: 'File is empty (0 bytes)',
          });
        }

        return {
          ...file,
          issues: issues.length > 0 ? issues : undefined,
        };
      });

      // Calculate total size for data scale
      const totalSize = files.reduce((sum, f) => sum + (f.size || 0), 0);

      set((state) => ({
        files: { ...state.files, [serverId]: files },
        loading: { ...state.loading, [serverId]: false },
        servers: state.servers.map((s) =>
          s.id === serverId ? { ...s, dataSize: totalSize } : s
        ),
      }));
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Failed to list files';
      console.error('Failed to list files:', error);
      set((state) => ({
        loading: { ...state.loading, [serverId]: false },
        error: { ...state.error, [serverId]: errorMessage },
      }));
    }
  },

  navigateUp: async (serverId) => {
    const state = get();
    const currentPath = state.currentPath[serverId] || '/';
    const parentPath = currentPath.split('/').slice(0, -1).join('/') || '/';
    await get().browse(serverId, parentPath);
  },

  refresh: async (serverId) => {
    const state = get();
    const currentPath = state.currentPath[serverId] || '/';
    await get().browse(serverId, currentPath);
  },
}));
