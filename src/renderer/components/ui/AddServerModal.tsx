import { useState } from 'react';
import { useUIStore } from '../../store/uiStore';
import { useServerStore } from '../../store/serverStore';
import type { ServerColorClass, ServerType } from '../../types';
import styles from './AddServerModal.module.css';

// ============================================================================
// CONDUIT — Add Server Modal (Fizzy Card Editor Style)
// Warm dark theme with golden accents
// ============================================================================

const COLOR_OPTIONS: { id: ServerColorClass; value: string; name: string }[] = [
  { id: 'sfmc-parent', value: 'oklch(57% 0.19 260)', name: 'Blue' },
  { id: 'production', value: 'oklch(55% 0.16 147)', name: 'Green' },
  { id: 'sfmc-crm', value: 'oklch(65% 0.18 55)', name: 'Orange' },
  { id: 'sas-irr', value: 'oklch(62% 0.14 210)', name: 'Aqua' },
  { id: 'local', value: 'oklch(56% 0.21 285)', name: 'Violet' },
  { id: 'sfmc-iberia', value: 'oklch(65% 0.18 130)', name: 'Lime' },
  { id: 'backup', value: 'oklch(60% 0.02 260)', name: 'Gray' },
];

const SERVER_TYPES: { id: ServerType; label: string }[] = [
  { id: 'sfmc', label: 'SFMC FTP' },
  { id: 'sftp', label: 'Standard SFTP' },
  { id: 'ftps', label: 'FTPS' },
  { id: 'ftp', label: 'FTP' },
];

export function AddServerModal() {
  const { setAddServerModalOpen } = useUIStore();
  const { addServer } = useServerStore();

  const [serverName, setServerName] = useState('');
  const [host, setHost] = useState('');
  const [port, setPort] = useState('22');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [privateKeyPath, setPrivateKeyPath] = useState('');
  const [selectedColor, setSelectedColor] = useState<ServerColorClass>('sfmc-crm');
  const [serverType, setServerType] = useState<ServerType>('sfmc');
  const [authMethod, setAuthMethod] = useState<'password' | 'key'>('password');
  const [testBeforeSave, setTestBeforeSave] = useState(true);
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selectedColorValue = COLOR_OPTIONS.find((c) => c.id === selectedColor)?.value || COLOR_OPTIONS[2].value;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    // Validate server name is required
    if (!serverName.trim()) {
      setError('Server name is required');
      return;
    }

    setIsSubmitting(true);

    try {
      await addServer({
        name: serverName.trim(),
        host,
        port: parseInt(port, 10) || 22,
        username,
        password: authMethod === 'password' ? password : undefined,
        serverType,
        colorClass: selectedColor,
      });
      setAddServerModalOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add server');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    setAddServerModalOpen(false);
  };

  return (
    <div className={styles.backdrop} onClick={handleClose}>
      <div
        className={styles.card}
        onClick={(e) => e.stopPropagation()}
        style={{ '--card-color': selectedColorValue } as React.CSSProperties}
      >
        {/* Gradient overlay */}
        <div className={styles.gradientOverlay} />

        {/* Floating badge */}
        <div className={styles.badge}>
          <span className={styles.badgeIcon}>🚀</span>
          <span>NEW SERVER</span>
        </div>

        {/* Close button */}
        <button className={styles.closeBtn} onClick={handleClose}>✕</button>

        {/* Side action buttons */}
        <div className={styles.sideActions}>
          <button className={styles.sideAction} title="Test Connection">🔌</button>
          <button className={styles.sideAction} title="Import from FileZilla">📥</button>
        </div>

        {/* Header with title input */}
        <div className={styles.header}>
          <input
            type="text"
            className={styles.titleInput}
            placeholder="Name this server… *"
            value={serverName}
            onChange={(e) => setServerName(e.target.value)}
            required
            autoFocus
          />
        </div>

        {/* Color picker */}
        <div className={styles.colorPicker}>
          <span className={styles.colorPickerLabel}>Pick a color ✨</span>
          <div className={styles.colorOptions}>
            {COLOR_OPTIONS.map((color) => (
              <button
                key={color.id}
                type="button"
                className={`${styles.colorOption} ${selectedColor === color.id ? styles.colorOptionSelected : ''}`}
                style={{ background: color.value }}
                onClick={() => setSelectedColor(color.id)}
                title={color.name}
              />
            ))}
          </div>
        </div>

        {/* Error display */}
        {error && (
          <div className={styles.error}>
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {/* Main body - two columns */}
        <form className={styles.body} onSubmit={handleSubmit}>
          <div className={styles.main}>
            {/* Host field */}
            <div className={styles.field}>
              <label className={styles.fieldLabel}>Host</label>
              <input
                type="text"
                className={`${styles.fieldInput} ${styles.fieldInputMono}`}
                placeholder="ftp.marketingcloudops.com"
                value={host}
                onChange={(e) => setHost(e.target.value)}
                required
              />
            </div>

            {/* Port + Username row */}
            <div className={styles.fieldRow}>
              <div className={`${styles.field} ${styles.fieldSmall}`}>
                <label className={styles.fieldLabel}>Port</label>
                <input
                  type="text"
                  className={`${styles.fieldInput} ${styles.fieldInputMono}`}
                  placeholder="22"
                  value={port}
                  onChange={(e) => setPort(e.target.value)}
                />
              </div>
              <div className={styles.field}>
                <label className={styles.fieldLabel}>Username</label>
                <input
                  type="text"
                  className={`${styles.fieldInput} ${styles.fieldInputMono}`}
                  placeholder="510000137_6"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              </div>
            </div>

            {/* Auth method tabs */}
            <div className={styles.field}>
              <label className={styles.fieldLabel}>Authentication</label>
              <div className={styles.authTabs}>
                <button
                  type="button"
                  className={`${styles.authTab} ${authMethod === 'password' ? styles.authTabActive : ''}`}
                  onClick={() => setAuthMethod('password')}
                >
                  Password
                </button>
                <button
                  type="button"
                  className={`${styles.authTab} ${authMethod === 'key' ? styles.authTabActive : ''}`}
                  onClick={() => setAuthMethod('key')}
                >
                  SSH Key
                </button>
              </div>

              {authMethod === 'password' ? (
                <input
                  type="password"
                  className={styles.fieldInput}
                  placeholder="Enter password…"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required={authMethod === 'password'}
                />
              ) : (
                <input
                  type="text"
                  className={`${styles.fieldInput} ${styles.fieldInputMono}`}
                  placeholder="~/.ssh/id_rsa"
                  value={privateKeyPath}
                  onChange={(e) => setPrivateKeyPath(e.target.value)}
                />
              )}
            </div>
          </div>

          {/* Sidebar - Server type selector */}
          <div className={styles.sidebar}>
            <span className={styles.sidebarTitle}>Server Type</span>
            {SERVER_TYPES.map((type) => (
              <button
                key={type.id}
                type="button"
                className={`${styles.sidebarOption} ${serverType === type.id ? styles.sidebarOptionSelected : ''}`}
                onClick={() => setServerType(type.id)}
              >
                <span className={styles.sidebarOptionIcon} />
                {type.label}
              </button>
            ))}
          </div>
        </form>

        {/* Steps/checklist section */}
        <div className={styles.steps}>
          <div className={styles.stepsItem}>
            <input
              type="checkbox"
              className={styles.stepsCheckbox}
              id="testConnection"
              checked={testBeforeSave}
              onChange={(e) => setTestBeforeSave(e.target.checked)}
            />
            <label className={styles.stepsLabel} htmlFor="testConnection">
              Test connection before saving
            </label>
          </div>
        </div>

        {/* Footer */}
        <div className={styles.footer}>
          <div className={styles.footerAvatar}>CS</div>
          <div className={styles.footerMeta}>
            <span>ADDED <strong>TODAY</strong></span>
            <span>|</span>
            <span>BY <strong>CHETAN S.</strong></span>
          </div>
        </div>

        {/* Action buttons (notch style) */}
        <div className={styles.actions}>
          <button
            type="button"
            className={styles.btnText}
            onClick={handleClose}
            disabled={isSubmitting}
          >
            Nevermind
          </button>
          <button
            type="submit"
            className={styles.btnPrimary}
            onClick={handleSubmit}
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Connecting…' : "Let's Go! 🎉"}
          </button>
        </div>
      </div>
    </div>
  );
}
