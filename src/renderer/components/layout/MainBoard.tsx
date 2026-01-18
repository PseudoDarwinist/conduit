import { useServerStore } from '../../store/serverStore';
import { ServerColumn } from '../server/ServerColumn';
import { AddServerButton } from '../ui/AddServerButton';
import styles from './MainBoard.module.css';

export function MainBoard() {
  const { servers, expandedServerId } = useServerStore();

  // Calculate max data size for scaling pills
  const maxDataSize = Math.max(...servers.map((s) => s.dataSize || 0), 1);

  // When a server is expanded, only show that server (full window mode)
  const isAnyExpanded = expandedServerId !== null;
  const expandedServer = servers.find((s) => s.id === expandedServerId);

  return (
    <main className={`${styles.main} ${isAnyExpanded ? styles.mainExpanded : ''}`}>
      <div className={styles.columnsContainer}>
        {isAnyExpanded && expandedServer ? (
          // Only show the expanded server
          <ServerColumn
            key={expandedServer.id}
            server={expandedServer}
            maxDataSize={maxDataSize}
          />
        ) : (
          // Show all pills + add button when none expanded
          <>
            {servers.map((server) => (
              <ServerColumn
                key={server.id}
                server={server}
                maxDataSize={maxDataSize}
              />
            ))}
            <AddServerButton />
          </>
        )}
      </div>
    </main>
  );
}
