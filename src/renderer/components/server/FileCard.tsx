import type { FileItem } from '../../types';
import styles from './FileCard.module.css';

interface FileCardProps {
  file: FileItem;
  onClick: () => void;
}

export function FileCard({ file, onClick }: FileCardProps) {
  // Determine card state based on issues
  const hasCritical = file.issues?.some((i) => i.severity === 'critical');
  const hasWarning = file.issues?.some((i) => i.severity === 'warning');
  const isFolder = file.type === 'd';

  // Format file size
  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
  };

  // Format relative time
  const formatRelativeTime = (timestamp: number): string => {
    const now = Date.now();
    const diff = now - timestamp * 1000;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return 'just now';
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    if (days < 7) return `${days}d ago`;
    if (days < 30) return `${Math.floor(days / 7)}w ago`;

    return new Date(timestamp * 1000).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
  };

  // Get icon based on file type and state
  const getIcon = () => {
    if (isFolder) return '📁';
    if (hasCritical) return '⚠️';
    if (hasWarning) return '⚡';
    
    // File extension icons
    const ext = file.name.split('.').pop()?.toLowerCase();
    switch (ext) {
      case 'csv':
      case 'xlsx':
      case 'xls':
        return '📊';
      case 'txt':
      case 'log':
        return '📝';
      case 'json':
      case 'xml':
        return '📋';
      case 'zip':
      case 'gz':
      case 'tar':
        return '📦';
      case 'jpg':
      case 'png':
      case 'gif':
      case 'svg':
        return '🖼️';
      default:
        return '📄';
    }
  };

  // Get card state class
  const getStateClass = () => {
    if (hasCritical) return styles.cardCritical;
    if (hasWarning) return styles.cardWarning;
    if (isFolder) return styles.cardFolder;
    return '';
  };

  return (
    <div
      className={`${styles.card} ${getStateClass()}`}
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === 'Enter' && onClick()}
    >
      {/* File icon */}
      <div className={styles.icon}>
        {getIcon()}
      </div>

      {/* File info */}
      <div className={styles.info}>
        <div className={styles.nameRow}>
          <span className={styles.name}>{file.name}</span>
          {hasCritical && (
            <span className={`${styles.badge} ${styles.badgeCritical}`}>
              EMPTY
            </span>
          )}
          {hasWarning && !hasCritical && (
            <span className={`${styles.badge} ${styles.badgeWarning}`}>
              ISSUE
            </span>
          )}
        </div>
        <div className={styles.meta}>
          <span className={styles.metaSize}>{formatBytes(file.size)}</span>
          <span className={styles.metaDot}>•</span>
          <span className={styles.metaTime}>{formatRelativeTime(file.modifyTime)}</span>
        </div>
      </div>

      {/* Arrow indicator for folders */}
      {isFolder && (
        <div className={styles.arrow}>→</div>
      )}

      {/* AI insight preview - shown for files with issues */}
      {file.issues && file.issues.length > 0 && (
        <div className={`${styles.aiInsight} ${hasCritical ? styles.aiInsightError : ''}`}>
          <span className={styles.aiInsightIcon}>
            {hasCritical ? '🚨' : hasWarning ? '⚡' : '✨'}
          </span>
          <span className={styles.aiInsightText}>{file.issues[0].message}</span>
        </div>
      )}
    </div>
  );
}
