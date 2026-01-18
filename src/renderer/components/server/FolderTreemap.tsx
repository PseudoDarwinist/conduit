import { useState, useEffect } from 'react';
import type { FileItem } from '../../types';
import styles from './FolderTreemap.module.css';

// FolderStats type matching the backend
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

interface FolderTreemapProps {
  serverId: string;
  currentPath: string;
  folders: FileItem[];
  files: FileItem[];
  onFolderClick: (folder: FileItem) => void;
  onFileClick: (file: FileItem) => void;
}

// Folder color type
type FolderColor = 'amber' | 'green' | 'blue' | 'violet' | 'cyan' | 'gray';

// Folder metadata for personality
interface FolderMeta {
  icon: string;
  description: string;
  color: FolderColor;
}

// Smart folder recognition based on common SFMC/FTP patterns
const getFolderMeta = (name: string, index: number): FolderMeta => {
  const nameLower = name.toLowerCase();

  // SFMC Import folders - match specific patterns
  if (nameLower.includes('cdw') || nameLower.includes('warehouse')) {
    return { icon: '📦', description: 'Customer data warehouse syncs', color: 'amber' };
  }
  if (nameLower.includes('reservation') || nameLower.includes('booking')) {
    return { icon: '🎫', description: 'Booking and reservation data', color: 'green' };
  }
  if (nameLower.includes('card') || nameLower.includes('payment')) {
    return { icon: '💳', description: 'Payment card transactions', color: 'blue' };
  }
  if (nameLower.includes('loyalty') || nameLower.includes('reward') || nameLower.includes('points')) {
    return { icon: '⭐', description: 'Points and member tiers', color: 'violet' };
  }
  if (nameLower.includes('trigger') || nameLower.includes('automation') || nameLower.includes('auto')) {
    return { icon: '⚡', description: 'Event-triggered sends', color: 'cyan' };
  }
  if (nameLower.includes('export') || nameLower.includes('out')) {
    return { icon: '📤', description: 'Outbound data exports', color: 'gray' };
  }
  if (nameLower.includes('sfmc') || nameLower.includes('marketing')) {
    return { icon: '📧', description: 'Marketing Cloud data', color: 'amber' };
  }
  if (nameLower.includes('cods') || nameLower.includes('cust')) {
    return { icon: '👥', description: 'Customer data sync', color: 'amber' };
  }
  if (nameLower.includes('temp') || nameLower.includes('tmp')) {
    return { icon: '🗂️', description: 'Temporary files', color: 'gray' };
  }
  if (nameLower.includes('test') || nameLower.includes('dev')) {
    return { icon: '🧪', description: 'Test and development', color: 'cyan' };
  }
  if (nameLower.includes('transport') || nameLower.includes('transfer')) {
    return { icon: '🚀', description: 'File transfers', color: 'blue' };
  }
  if (nameLower.includes('import') || nameLower.includes('in')) {
    return { icon: '📥', description: 'Inbound data imports', color: 'amber' };
  }

  // Default colors based on index for variety
  const defaultColors: FolderColor[] = ['amber', 'green', 'blue', 'violet', 'cyan', 'gray'];
  return {
    icon: '📁',
    description: 'Data folder',
    color: defaultColors[index % defaultColors.length],
  };
};

// Format bytes
const formatSize = (bytes: number): string => {
  if (bytes === 0) return '0 B';
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1e6) return (bytes / 1024).toFixed(1) + ' KB';
  if (bytes < 1e9) return (bytes / 1e6).toFixed(1) + ' MB';
  return (bytes / 1e9).toFixed(1) + ' GB';
};

// Format relative time
const formatRelativeTime = (timestamp: number): string => {
  if (!timestamp) return 'unknown';
  const now = Date.now();
  const diff = now - timestamp * 1000;
  const minutes = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (minutes < 1) return 'just now';
  if (minutes < 60) return `${minutes} min ago`;
  if (hours < 24) return `${hours} hours ago`;
  if (days < 7) return `${days} days ago`;
  return `${Math.floor(days / 7)} weeks ago`;
};

// Color class mapping
const colorClassMap: Record<FolderColor, string> = {
  amber: styles.folderCardAmber,
  green: styles.folderCardGreen,
  blue: styles.folderCardBlue,
  violet: styles.folderCardViolet,
  cyan: styles.folderCardCyan,
  gray: styles.folderCardGray,
};

export function FolderTreemap({ serverId, currentPath, folders, files, onFolderClick, onFileClick }: FolderTreemapProps) {
  const [hoveredFolder, setHoveredFolder] = useState<string | null>(null);
  const [folderStats, setFolderStats] = useState<Record<string, FolderStats>>({});
  const [scanning, setScanning] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);

  // Scan folders when they change
  useEffect(() => {
    if (folders.length === 0) return;

    const scanAllFolders = async () => {
      setScanning(true);
      setScanError(null);

      try {
        const folderNames = folders.map(f => f.name);
        const stats = await window.api.sftp.scanFolders(serverId, currentPath, folderNames);
        setFolderStats(stats);
      } catch (error) {
        console.error('Failed to scan folders:', error);
        setScanError(error instanceof Error ? error.message : 'Failed to scan folders');
      } finally {
        setScanning(false);
      }
    };

    scanAllFolders();
  }, [serverId, currentPath, folders]);

  // Find the largest folder for treemap sizing
  const maxSize = Math.max(...Object.values(folderStats).map(s => s.totalSize), 1);

  // Check if we have files (not just folders)
  const hasFiles = files.length > 0;

  return (
    <div className={styles.container}>
      {/* Folder Treemap Title */}
      <div className={styles.sectionTitle}>
        <span>📂 Folders</span>
        {scanning && <span className={styles.scanningBadge}>Scanning...</span>}
      </div>

      {/* Folder Grid - Treemap Style */}
      <div className={styles.treemap}>
        {folders.map((folder, index) => {
          const meta = getFolderMeta(folder.name, index);
          const stats = folderStats[folder.name];
          const hasStats = !!stats;
          const sizeRatio = hasStats ? stats.totalSize / maxSize : 0;
          const isLarge = sizeRatio > 0.6;
          const isHovered = hoveredFolder === folder.name;
          const colorClass = colorClassMap[meta.color];

          return (
            <div
              key={folder.name}
              className={`${styles.folderCard} ${colorClass} ${isLarge ? styles.folderCardLg : ''}`}
              onClick={() => onFolderClick(folder)}
              onMouseEnter={() => setHoveredFolder(folder.name)}
              onMouseLeave={() => setHoveredFolder(null)}
            >
              {/* Activity badge */}
              <span className={styles.cardActivity}>
                {hasStats ? formatRelativeTime(stats.lastModified) : formatRelativeTime(folder.modifyTime)}
              </span>

              {/* Icon */}
              <span className={styles.cardIcon}>{meta.icon}</span>

              {/* Name */}
              <h3 className={styles.cardName}>{folder.name}</h3>

              {/* Description */}
              <p className={styles.cardDescription}>{meta.description}</p>

              {/* Stats - Show real data or loading state */}
              <div className={styles.cardStats}>
                {hasStats ? (
                  <>
                    <div className={styles.stat}>
                      <span className={styles.statValue}>{stats.fileCount}</span>
                      <span className={styles.statLabel}>FILES</span>
                    </div>
                    <div className={styles.stat}>
                      <span className={styles.statValue}>{formatSize(stats.totalSize)}</span>
                      <span className={styles.statLabel}>SIZE</span>
                    </div>
                  </>
                ) : (
                  <div className={styles.statLoading}>
                    {scanning ? (
                      <>
                        <span className={styles.spinner} />
                        <span>Scanning...</span>
                      </>
                    ) : (
                      <span>–</span>
                    )}
                  </div>
                )}
              </div>

              {/* Health indicators - Only show when we have stats */}
              {hasStats && (
                <div className={styles.cardHealth}>
                  {stats.health.errors > 0 && (
                    <span className={`${styles.healthPip} ${styles.healthPipError}`}>
                      <span className={styles.healthDot} />
                      {stats.health.errors}
                    </span>
                  )}
                  {stats.health.warnings > 0 && (
                    <span className={`${styles.healthPip} ${styles.healthPipWarning}`}>
                      <span className={styles.healthDot} />
                      {stats.health.warnings}
                    </span>
                  )}
                  {stats.health.healthy > 0 && (
                    <span className={`${styles.healthPip} ${styles.healthPipHealthy}`}>
                      <span className={styles.healthDot} />
                      {stats.health.healthy}
                    </span>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Files section (if any files in current directory) */}
      {hasFiles && (
        <>
          <div className={styles.sectionTitle}>
            <span>📄 Files</span>
          </div>
          <div className={styles.fileList}>
            {files.map((file) => {
              const hasCritical = file.issues?.some((i) => i.severity === 'critical');
              const hasWarning = file.issues?.some((i) => i.severity === 'warning');

              return (
                <div
                  key={file.name}
                  className={`${styles.fileRow} ${hasCritical ? styles.fileRowError : ''} ${hasWarning && !hasCritical ? styles.fileRowWarning : ''}`}
                  onClick={() => onFileClick(file)}
                >
                  <span className={`${styles.fileStatus} ${hasCritical ? styles.fileStatusError : hasWarning ? styles.fileStatusWarning : styles.fileStatusHealthy}`} />
                  <div className={styles.fileInfo}>
                    <div className={styles.fileName}>{file.name}</div>
                    <div className={styles.fileMeta}>
                      <span>{formatSize(file.size)}</span>
                      <span className={styles.fileMetaDot}>•</span>
                      <span>{formatRelativeTime(file.modifyTime)}</span>
                      {file.issues && file.issues.length > 0 && (
                        <span className={`${styles.fileIssue} ${hasCritical ? '' : styles.fileIssueWarning}`}>
                          ⚠️ {file.issues[0].message}
                        </span>
                      )}
                    </div>
                  </div>
                  <div className={styles.fileActions}>
                    <button className={styles.fileAction} title="Preview">👁</button>
                    <button className={styles.fileAction} title="Download">⬇️</button>
                    <button className={styles.fileAction} title="Analyze">✨</button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
