import { useState, useRef, useEffect } from 'react';
import { useServerStore } from '../../store/serverStore';
import { FileCard } from './FileCard';
import { FolderTreemap } from './FolderTreemap';
import type { Server, FileItem } from '../../types';
import styles from './FileBrowser.module.css';

interface FileBrowserProps {
  server: Server;
  currentPath: string;
  files: FileItem[];
  loading: boolean;
  error: string | null;
  onCollapse: () => void;
}

export function FileBrowser({
  server,
  currentPath,
  files,
  loading,
  error,
  onCollapse,
}: FileBrowserProps) {
  const { browse, navigateUp, refresh, disconnect, updateServer } = useServerStore();
  const [isEditingName, setIsEditingName] = useState(false);
  const [editedName, setEditedName] = useState(server.name);
  const nameInputRef = useRef<HTMLInputElement>(null);

  // Focus input when editing starts
  useEffect(() => {
    if (isEditingName && nameInputRef.current) {
      nameInputRef.current.focus();
      nameInputRef.current.select();
    }
  }, [isEditingName]);

  const handleNameClick = (e: React.MouseEvent) => {
    e.stopPropagation(); // Don't trigger collapse
    setIsEditingName(true);
  };

  const handleNameSave = async () => {
    const trimmedName = editedName.trim();
    if (trimmedName && trimmedName !== server.name) {
      try {
        await updateServer(server.id, { name: trimmedName });
      } catch (err) {
        console.error('Failed to update server name:', err);
        setEditedName(server.name); // Revert on error
      }
    } else {
      setEditedName(server.name); // Revert if empty
    }
    setIsEditingName(false);
  };

  const handleNameKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleNameSave();
    } else if (e.key === 'Escape') {
      setEditedName(server.name);
      setIsEditingName(false);
    }
  };

  // Format bytes for header display
  const formatBytes = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
  };

  // Parse path into segments
  const pathSegments = currentPath.split('/').filter(Boolean);

  const handlePathClick = (index: number) => {
    const newPath = '/' + pathSegments.slice(0, index + 1).join('/');
    browse(server.id, newPath);
  };

  const handleFileClick = (file: FileItem) => {
    if (file.type === 'd') {
      const newPath = currentPath === '/' 
        ? `/${file.name}` 
        : `${currentPath}/${file.name}`;
      browse(server.id, newPath);
    }
  };

  // Separate folders and files
  const folders = files.filter(f => f.type === 'd').sort((a, b) => a.name.localeCompare(b.name));
  const regularFiles = files.filter(f => f.type !== 'd').sort((a, b) => a.name.localeCompare(b.name));

  // Sort files: directories first, then by name (for legacy view)
  const sortedFiles = [...files].sort((a, b) => {
    if (a.type === 'd' && b.type !== 'd') return -1;
    if (a.type !== 'd' && b.type === 'd') return 1;
    return a.name.localeCompare(b.name);
  });

  // Count files and folders
  const folderCount = folders.length;
  const fileCount = regularFiles.length;

  // Show treemap when we have folders
  const showTreemap = folderCount > 0;

  return (
    <div className={styles.browser}>
      {/* Header with server info - CLICKABLE TO COLLAPSE */}
      <div 
        className={styles.header}
        onClick={onCollapse}
        title="Click to collapse"
      >
        <div className={styles.headerContent}>
          <div className={styles.serverInfo}>
            <span className={styles.statusDot} data-status={server.status} />
            {isEditingName ? (
              <input
                ref={nameInputRef}
                type="text"
                className={styles.serverNameInput}
                value={editedName}
                onChange={(e) => setEditedName(e.target.value)}
                onBlur={handleNameSave}
                onKeyDown={handleNameKeyDown}
                onClick={(e) => e.stopPropagation()}
              />
            ) : (
              <span 
                className={styles.serverName}
                onClick={handleNameClick}
                title="Click to edit name"
              >
                {server.name}
                <span className={styles.editIcon}>✏️</span>
              </span>
            )}
          </div>
          <div className={styles.host}>{server.host}</div>
        </div>
        <div className={styles.headerStats}>
          <span className={styles.dataSize}>
            <span className={styles.dataSizeIcon}>📊</span>
            {formatBytes(server.dataSize || 0)}
          </span>
          <span className={styles.collapseHint}>← click to collapse</span>
        </div>
      </div>

      {/* Toolbar with navigation */}
      <div className={styles.toolbar}>
        <button
          className={styles.navBtn}
          onClick={() => navigateUp(server.id)}
          disabled={currentPath === '/'}
          title="Go up"
        >
          ↑
        </button>
        
        <div className={styles.pathContainer}>
          <button
            className={styles.pathSegment}
            onClick={() => browse(server.id, '/')}
          >
            /
          </button>
          {pathSegments.map((segment, index) => (
            <span key={index} className={styles.pathPart}>
              <span className={styles.pathSeparator}>/</span>
              <button
                className={`${styles.pathSegment} ${
                  index === pathSegments.length - 1 ? styles.pathSegmentCurrent : ''
                }`}
                onClick={() => handlePathClick(index)}
              >
                {segment}
              </button>
            </span>
          ))}
        </div>

        <button
          className={styles.refreshBtn}
          onClick={() => refresh(server.id)}
          title="Refresh"
        >
          ↻
        </button>
        
        <button
          className={styles.disconnectBtn}
          onClick={() => disconnect(server.id)}
          title="Disconnect"
        >
          ⏻
        </button>
      </div>

      {/* File count bar */}
      {!loading && !error && files.length > 0 && (
        <div className={styles.countBar}>
          <span>{folderCount} folders</span>
          <span className={styles.countDivider}>•</span>
          <span>{fileCount} files</span>
        </div>
      )}

      {/* File list / Treemap */}
      <div className={styles.files}>
        {loading && (
          <div className={styles.loading}>
            <span className={styles.spinner} />
            <span>Loading files...</span>
          </div>
        )}

        {error && (
          <div className={styles.error}>
            <span className={styles.errorIcon}>🚨</span>
            <div className={styles.errorContent}>
              <span className={styles.errorTitle}>Connection Error</span>
              <span className={styles.errorMessage}>{error}</span>
            </div>
          </div>
        )}

        {!loading && !error && sortedFiles.length === 0 && (
          <div className={styles.empty}>
            <span className={styles.emptyIcon}>📁</span>
            <span className={styles.emptyText}>No files in this directory</span>
          </div>
        )}

        {/* Show Treemap view when we have folders */}
        {!loading && !error && showTreemap && (
          <FolderTreemap
            serverId={server.id}
            currentPath={currentPath}
            folders={folders}
            files={regularFiles}
            onFolderClick={handleFileClick}
            onFileClick={handleFileClick}
          />
        )}

        {/* Show flat file list when only files (no folders) */}
        {!loading && !error && !showTreemap && regularFiles.length > 0 && regularFiles.map((file) => (
          <FileCard
            key={file.name}
            file={file}
            onClick={() => handleFileClick(file)}
          />
        ))}
      </div>
    </div>
  );
}
