import { useServerStore } from '../../store/serverStore';
import styles from './StatusBar.module.css';

export function StatusBar() {
  const { servers } = useServerStore();

  const connectedCount = servers.filter((s) => s.status === 'connected').length;
  const totalServers = servers.length;

  // Calculate total data across all connected servers
  const totalData = servers
    .filter((s) => s.status === 'connected')
    .reduce((sum, s) => sum + (s.dataSize || 0), 0);

  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
  };

  return (
    <footer className={styles.statusBar}>
      <div className={styles.section}>
        <div className={styles.item}>
          <span
            className={`${styles.dot} ${connectedCount > 0 ? styles.dotConnected : styles.dotDisconnected}`}
          />
          <span>
            {connectedCount} of {totalServers} connected
          </span>
        </div>
        {totalData > 0 && (
          <div className={styles.item}>
            <span>📊</span>
            <span>{formatBytes(totalData)} total</span>
          </div>
        )}
      </div>
      <div className={styles.section}>
        <div className={styles.item}>
          <span>Conduit v0.1.0</span>
        </div>
      </div>
    </footer>
  );
}
