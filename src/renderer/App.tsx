import { useEffect } from 'react';
import { Header } from './components/layout/Header';
import { MainBoard } from './components/layout/MainBoard';
import { StatusBar } from './components/layout/StatusBar';
import { AIPanel } from './components/ai/AIPanel';
import { AddServerModal } from './components/ui/AddServerModal';
import { useServerStore } from './store/serverStore';
import { useUIStore } from './store/uiStore';
import styles from './App.module.css';

export default function App() {
  const { loadServers } = useServerStore();
  const { aiPanelOpen, addServerModalOpen } = useUIStore();

  useEffect(() => {
    loadServers();
  }, [loadServers]);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Cmd/Ctrl + K for command palette
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        useUIStore.getState().toggleCommandPalette();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <div className={styles.app}>
      <Header />
      <MainBoard />
      <StatusBar />
      <AIPanel isOpen={aiPanelOpen} />
      {addServerModalOpen && <AddServerModal />}
    </div>
  );
}
