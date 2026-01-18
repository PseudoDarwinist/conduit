import { create } from 'zustand';

interface UIStore {
  // Panel states
  aiPanelOpen: boolean;
  addServerModalOpen: boolean;
  commandPaletteOpen: boolean;
  settingsOpen: boolean;

  // Actions
  toggleAIPanel: () => void;
  setAIPanelOpen: (open: boolean) => void;
  toggleAddServerModal: () => void;
  setAddServerModalOpen: (open: boolean) => void;
  toggleCommandPalette: () => void;
  toggleSettings: () => void;
}

export const useUIStore = create<UIStore>((set) => ({
  aiPanelOpen: false,
  addServerModalOpen: false,
  commandPaletteOpen: false,
  settingsOpen: false,

  toggleAIPanel: () => set((state) => ({ aiPanelOpen: !state.aiPanelOpen })),
  setAIPanelOpen: (open) => set({ aiPanelOpen: open }),
  toggleAddServerModal: () => set((state) => ({ addServerModalOpen: !state.addServerModalOpen })),
  setAddServerModalOpen: (open) => set({ addServerModalOpen: open }),
  toggleCommandPalette: () => set((state) => ({ commandPaletteOpen: !state.commandPaletteOpen })),
  toggleSettings: () => set((state) => ({ settingsOpen: !state.settingsOpen })),
}));
