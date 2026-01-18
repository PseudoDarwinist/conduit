import { useUIStore } from '../../store/uiStore';
import { useServerStore } from '../../store/serverStore';
import styles from './Header.module.css';
import { ConduitLogo } from '../ui/ConduitLogo';

export function Header() {
  const { toggleAIPanel, aiPanelOpen, toggleCommandPalette } = useUIStore();
  const { servers, expandedServerId, refresh } = useServerStore();

  const handleRefresh = () => {
    if (expandedServerId) {
      refresh(expandedServerId);
    } else {
      // Refresh all connected servers
      servers
        .filter((s) => s.status === 'connected')
        .forEach((s) => refresh(s.id));
    }
  };

  return (
    <header className={styles.header}>
      <div className={styles.left}>
        {/* Logo with 5 vertical bars - exactly as spec: heights 8, 16, 12, 5, 10 */}
        <ConduitLogo />
      </div>

      {/* Search bar */}
      <button className={styles.searchBar} onClick={toggleCommandPalette}>
        <span className={styles.searchIcon}>🔍</span>
        <span className={styles.searchText}>Search files or ask AI...</span>
        <kbd className={styles.kbd}>⌘K</kbd>
      </button>

      {/* Action buttons */}
      <div className={styles.actions}>
        <button className={styles.btn} onClick={handleRefresh}>
          <span>🔄</span>
        </button>
        <button
          className={`${styles.btn} ${styles.btnIcon} ${aiPanelOpen ? styles.btnActive : ''}`}
          onClick={toggleAIPanel}
          title="AI Insights"
        >
          ✨
        </button>
        <button className={`${styles.btn} ${styles.btnIcon}`} title="Settings">
          ⚙️
        </button>
      </div>
    </header>
  );
}
