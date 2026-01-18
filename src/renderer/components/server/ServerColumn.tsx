import { useServerStore } from '../../store/serverStore';
import { FileBrowser } from './FileBrowser';
import type { Server } from '../../types';
import styles from './ServerColumn.module.css';

interface ServerColumnProps {
  server: Server;
  maxDataSize: number;
}

export function ServerColumn({ server, maxDataSize }: ServerColumnProps) {
  const { expandedServerId, setExpandedServer, currentPath, files, loading, error } =
    useServerStore();

  const isExpanded = expandedServerId === server.id;
  const dataScale = maxDataSize > 0 ? (server.dataSize || 0) / maxDataSize : 0;

  const handlePillClick = () => {
    setExpandedServer(server.id);
  };

  const handleCollapse = () => {
    setExpandedServer(null);
  };

  // Format data size for display
  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0';
    const k = 1024;
    const sizes = ['B', 'K', 'M', 'G', 'T'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    const value = bytes / Math.pow(k, i);
    return `${value < 10 ? value.toFixed(1) : Math.round(value)}${sizes[i]}`;
  };

  // Get color class for server - map to CSS class
  const getColorClass = () => {
    const colorClass = server.colorClass || 'sfmc-parent';
    const map: Record<string, string> = {
      'sfmc-parent': styles.columnSfmcParent,
      'sfmc-iberia': styles.columnSfmcIberia,
      'sfmc-crm': styles.columnSfmcCrm,
      'sas-irr': styles.columnSasIrr,
      'local': styles.columnLocal,
      'production': styles.columnProduction,
      'backup': styles.columnBackup,
      'orange': styles.columnOrange,
      'pink': styles.columnPink,
    };
    return map[colorClass] || styles.columnSfmcParent;
  };

  // Calculate name length for dynamic pill sizing (each char ~12px in vertical text)
  const nameLength = server.name.length;

  return (
    <div
      className={`${styles.column} ${getColorClass()} ${isExpanded ? styles.columnExpanded : ''}`}
      style={{ 
        '--data-scale': dataScale,
        '--name-length': nameLength,
      } as React.CSSProperties}
    >
      <div className={styles.columnInner}>
        {/* The Pill Button - visible when collapsed */}
        {!isExpanded && (
          <button
            className={styles.pill}
            onClick={handlePillClick}
            title={`Open ${server.name}`}
          >
            {/* Data size at top of pill */}
            <div className={styles.pillDataSize}>
              {formatBytes(server.dataSize || 0)}
            </div>

            {/* Server name - vertical text */}
            <div className={styles.pillName}>{server.name}</div>

            {/* Status dot */}
            <div
              className={`${styles.pillStatus} ${
                server.status === 'connected'
                  ? styles.pillStatusConnected
                  : server.status === 'connecting'
                  ? styles.pillStatusConnecting
                  : server.status === 'error'
                  ? styles.pillStatusError
                  : styles.pillStatusDisconnected
              }`}
            />
          </button>
        )}

        {/* File Browser - visible when expanded */}
        {isExpanded && (
          <FileBrowser
            server={server}
            currentPath={currentPath[server.id] || '/'}
            files={files[server.id] || []}
            loading={loading[server.id] || false}
            error={error[server.id] || null}
            onCollapse={handleCollapse}
          />
        )}
      </div>
    </div>
  );
}
