import React, { useState } from 'react';

// ============================================================================
// CONDUIT — Folder Treemap + Collapsible File View
// Fizzy-warm design with proper information hierarchy
// ============================================================================

const ConduitBrowser = () => {
  const [currentView, setCurrentView] = useState('folders'); // 'folders' | 'files'
  const [selectedFolder, setSelectedFolder] = useState(null);
  const [expandedDays, setExpandedDays] = useState(['today']);
  const [hoveredFolder, setHoveredFolder] = useState(null);

  // Folder data with personality
  const folders = [
    { 
      id: 'cdw_import', 
      name: 'CDW_Import', 
      files: 229, 
      size: 2.8e9, // 2.8 GB
      lastActivity: '2 min ago',
      health: { healthy: 215, warnings: 11, errors: 3 },
      color: 'amber',
      icon: '📦',
      description: 'Customer data warehouse syncs'
    },
    { 
      id: 'reservations', 
      name: 'Reservations', 
      files: 156, 
      size: 1.2e9,
      lastActivity: '15 min ago',
      health: { healthy: 154, warnings: 2, errors: 0 },
      color: 'green',
      icon: '🎫',
      description: 'Booking and reservation data'
    },
    { 
      id: 'cards_import', 
      name: 'Cards_Import', 
      files: 89, 
      size: 450e6,
      lastActivity: '1 hour ago',
      health: { healthy: 87, warnings: 1, errors: 1 },
      color: 'blue',
      icon: '💳',
      description: 'Payment card transactions'
    },
    { 
      id: 'loyalty', 
      name: 'Loyalty_Program', 
      files: 67, 
      size: 320e6,
      lastActivity: '3 hours ago',
      health: { healthy: 67, warnings: 0, errors: 0 },
      color: 'violet',
      icon: '⭐',
      description: 'Points and member tiers'
    },
    { 
      id: 'triggered', 
      name: 'Triggered_Automations', 
      files: 34, 
      size: 180e6,
      lastActivity: '30 min ago',
      health: { healthy: 32, warnings: 2, errors: 0 },
      color: 'cyan',
      icon: '⚡',
      description: 'Event-triggered sends'
    },
    { 
      id: 'export', 
      name: 'Export', 
      files: 12, 
      size: 95e6,
      lastActivity: '2 days ago',
      health: { healthy: 12, warnings: 0, errors: 0 },
      color: 'gray',
      icon: '📤',
      description: 'Outbound data exports'
    },
  ];

  // Files for selected folder (grouped by day)
  const filesByDay = {
    today: [
      { name: 'SegmentReport_20251204093013.txt', size: 13476387, status: 'healthy', rows: 45230 },
      { name: 'ReservationPassenger_20251204080103.txt', size: 37563634, status: 'healthy', rows: 125000 },
      { name: 'ReservationPassengerDNA_20251204073135.txt', size: 97685241, status: 'healthy', rows: 312000 },
      { name: 'UpgradeBidsReceived_20251204080509.txt', size: 68418, status: 'warning', rows: 234, issue: 'Unusually small' },
      { name: 'ProductCatalog_20251204060000.txt', size: 0, status: 'error', rows: 0, issue: 'Empty file' },
      { name: 'CustomerDNA_20251204070129.txt', size: 102670912, status: 'healthy', rows: 445000 },
    ],
    yesterday: [
      { name: 'SegmentReport_20251203152409.txt', size: 21654800, status: 'healthy', rows: 72100 },
      { name: 'CustomerDNA_20251203072156.txt', size: 77142647, status: 'healthy', rows: 334000 },
      { name: 'ReservationPassengerDNA_20251203072813.txt', size: 67520964, status: 'healthy', rows: 292000 },
      { name: 'ReservationPassenger_20251203072501.txt', size: 92248602, status: 'healthy', rows: 398000 },
    ],
    earlier: [
      { name: 'Files from Dec 1-2', size: 0, status: 'summary', count: 45 },
      { name: 'Files from Nov 25-30', size: 0, status: 'summary', count: 134 },
    ]
  };

  const formatSize = (bytes) => {
    if (bytes === 0) return '0 B';
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1e6) return (bytes / 1024).toFixed(1) + ' KB';
    if (bytes < 1e9) return (bytes / 1e6).toFixed(1) + ' MB';
    return (bytes / 1e9).toFixed(1) + ' GB';
  };

  const toggleDay = (day) => {
    setExpandedDays(prev => 
      prev.includes(day) 
        ? prev.filter(d => d !== day)
        : [...prev, day]
    );
  };

  const handleFolderClick = (folder) => {
    setSelectedFolder(folder);
    setCurrentView('files');
    setExpandedDays(['today']);
  };

  const totalSize = folders.reduce((sum, f) => sum + f.size, 0);
  const maxSize = Math.max(...folders.map(f => f.size));

  return (
    <div className="app">
      <style>{`
        /* ================================================================
           FIZZY-WARM DESIGN SYSTEM
           Warm, delightful, cozy — not cold and functional
           ================================================================ */
        
        :root {
          /* Warm dark palette */
          --canvas: oklch(15% 0.02 55);
          --surface: oklch(19% 0.025 50);
          --surface-raised: oklch(23% 0.03 48);
          --surface-glow: oklch(27% 0.035 45);
          --border: oklch(30% 0.03 50);
          --border-warm: oklch(35% 0.04 55);
          
          /* Fizzy accent (golden amber) */
          --accent: oklch(75% 0.15 70);
          --accent-glow: oklch(80% 0.12 75);
          --accent-dim: oklch(55% 0.10 65);
          
          /* Folder colors (warm tints) */
          --folder-amber: oklch(70% 0.14 70);
          --folder-amber-bg: oklch(28% 0.06 60);
          --folder-green: oklch(65% 0.14 150);
          --folder-green-bg: oklch(25% 0.05 150);
          --folder-blue: oklch(65% 0.14 250);
          --folder-blue-bg: oklch(25% 0.05 250);
          --folder-violet: oklch(65% 0.16 290);
          --folder-violet-bg: oklch(25% 0.06 290);
          --folder-cyan: oklch(70% 0.12 200);
          --folder-cyan-bg: oklch(25% 0.04 200);
          --folder-gray: oklch(55% 0.02 60);
          --folder-gray-bg: oklch(22% 0.015 60);
          
          /* Status colors */
          --status-healthy: oklch(68% 0.16 150);
          --status-warning: oklch(78% 0.14 85);
          --status-error: oklch(65% 0.20 30);
          
          /* Text */
          --text-primary: oklch(93% 0.02 70);
          --text-secondary: oklch(75% 0.02 65);
          --text-muted: oklch(55% 0.015 60);
          --text-warm: oklch(85% 0.04 70);
          
          /* Typography */
          --font-sans: 'Inter', system-ui, -apple-system, sans-serif;
          --font-mono: 'JetBrains Mono', ui-monospace, monospace;
          
          /* Spacing */
          --space-1: 0.25rem;
          --space-2: 0.5rem;
          --space-3: 0.75rem;
          --space-4: 1rem;
          --space-5: 1.5rem;
          --space-6: 2rem;
          --space-8: 3rem;
        }

        * { box-sizing: border-box; margin: 0; padding: 0; }

        .app {
          min-height: 100vh;
          background: var(--canvas);
          background-image: 
            radial-gradient(ellipse at top left, oklch(20% 0.04 60 / 40%) 0%, transparent 50%),
            radial-gradient(ellipse at bottom right, oklch(18% 0.03 40 / 30%) 0%, transparent 50%);
          color: var(--text-primary);
          font-family: var(--font-sans);
        }

        /* ================================================================
           HEADER
           ================================================================ */

        .header {
          display: flex;
          align-items: center;
          gap: var(--space-4);
          padding: var(--space-5) var(--space-6);
          border-bottom: 1px solid var(--border);
          background: linear-gradient(180deg, var(--surface) 0%, transparent 100%);
        }

        .header__back {
          width: 40px;
          height: 40px;
          display: grid;
          place-items: center;
          background: var(--surface-raised);
          border: 1px solid var(--border);
          border-radius: 10px;
          color: var(--text-muted);
          cursor: pointer;
          font-size: 1.2rem;
          transition: all 150ms ease;
        }

        .header__back:hover {
          background: var(--accent);
          border-color: var(--accent);
          color: var(--canvas);
        }

        .header__info {
          flex: 1;
        }

        .header__server {
          display: flex;
          align-items: center;
          gap: var(--space-3);
        }

        .header__status {
          width: 10px;
          height: 10px;
          background: var(--status-healthy);
          border-radius: 50%;
          box-shadow: 0 0 12px var(--status-healthy);
        }

        .header__name {
          font-size: 1.5rem;
          font-weight: 800;
          color: var(--text-primary);
        }

        .header__host {
          font-family: var(--font-mono);
          font-size: 0.8rem;
          color: var(--text-muted);
          margin-top: var(--space-1);
        }

        .header__breadcrumb {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          margin-top: var(--space-2);
          font-size: 0.85rem;
        }

        .breadcrumb__item {
          color: var(--text-muted);
          cursor: pointer;
          padding: var(--space-1) var(--space-2);
          border-radius: 4px;
          transition: all 100ms ease;
        }

        .breadcrumb__item:hover {
          color: var(--accent);
          background: var(--surface-raised);
        }

        .breadcrumb__item--current {
          color: var(--text-primary);
          font-weight: 600;
        }

        .breadcrumb__sep {
          color: var(--text-muted);
          opacity: 0.5;
        }

        /* ================================================================
           FOLDER TREEMAP VIEW
           Warm, inviting, not clinical
           ================================================================ */

        .treemap-container {
          padding: var(--space-6);
        }

        .treemap-title {
          font-size: 0.8rem;
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.08em;
          color: var(--text-muted);
          margin-bottom: var(--space-4);
        }

        .treemap {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          grid-auto-rows: minmax(160px, auto);
          gap: var(--space-4);
        }

        @media (max-width: 900px) {
          .treemap {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        /* Folder Card */
        .folder-card {
          position: relative;
          border-radius: 20px;
          padding: var(--space-5);
          cursor: pointer;
          transition: all 250ms cubic-bezier(0.34, 1.56, 0.64, 1);
          display: flex;
          flex-direction: column;
          overflow: hidden;
        }

        .folder-card::before {
          content: "";
          position: absolute;
          inset: 0;
          border-radius: 20px;
          border: 1px solid transparent;
          background: linear-gradient(135deg, oklch(100% 0 0 / 8%), transparent) border-box;
          -webkit-mask: linear-gradient(#fff 0 0) padding-box, linear-gradient(#fff 0 0);
          mask: linear-gradient(#fff 0 0) padding-box, linear-gradient(#fff 0 0);
          -webkit-mask-composite: xor;
          mask-composite: exclude;
        }

        .folder-card:hover {
          transform: translateY(-4px) scale(1.02);
          box-shadow: 
            0 20px 40px -10px oklch(0% 0 0 / 40%),
            0 0 0 1px var(--folder-color);
        }

        .folder-card--lg {
          grid-column: span 1;
          grid-row: span 2;
        }

        .folder-card--amber { 
          --folder-color: var(--folder-amber);
          background: linear-gradient(145deg, var(--folder-amber-bg), var(--surface));
        }
        .folder-card--green { 
          --folder-color: var(--folder-green);
          background: linear-gradient(145deg, var(--folder-green-bg), var(--surface));
        }
        .folder-card--blue { 
          --folder-color: var(--folder-blue);
          background: linear-gradient(145deg, var(--folder-blue-bg), var(--surface));
        }
        .folder-card--violet { 
          --folder-color: var(--folder-violet);
          background: linear-gradient(145deg, var(--folder-violet-bg), var(--surface));
        }
        .folder-card--cyan { 
          --folder-color: var(--folder-cyan);
          background: linear-gradient(145deg, var(--folder-cyan-bg), var(--surface));
        }
        .folder-card--gray { 
          --folder-color: var(--folder-gray);
          background: linear-gradient(145deg, var(--folder-gray-bg), var(--surface));
        }

        .folder-card__icon {
          font-size: 2.5rem;
          margin-bottom: var(--space-3);
          filter: drop-shadow(0 4px 8px oklch(0% 0 0 / 30%));
        }

        .folder-card__name {
          font-size: 1.25rem;
          font-weight: 700;
          color: var(--text-primary);
          margin-bottom: var(--space-1);
        }

        .folder-card__description {
          font-size: 0.8rem;
          color: var(--text-muted);
          margin-bottom: auto;
        }

        .folder-card__stats {
          display: flex;
          gap: var(--space-4);
          margin-top: var(--space-4);
          padding-top: var(--space-3);
          border-top: 1px solid var(--border);
        }

        .folder-stat {
          display: flex;
          flex-direction: column;
        }

        .folder-stat__value {
          font-size: 1.1rem;
          font-weight: 700;
          color: var(--folder-color);
        }

        .folder-stat__label {
          font-size: 0.7rem;
          color: var(--text-muted);
          text-transform: uppercase;
          letter-spacing: 0.05em;
        }

        .folder-card__health {
          display: flex;
          gap: var(--space-2);
          margin-top: var(--space-3);
        }

        .health-pip {
          display: flex;
          align-items: center;
          gap: var(--space-1);
          font-size: 0.75rem;
          padding: var(--space-1) var(--space-2);
          border-radius: 99rem;
        }

        .health-pip--healthy {
          background: color-mix(in srgb, var(--status-healthy) 15%, transparent);
          color: var(--status-healthy);
        }

        .health-pip--warning {
          background: color-mix(in srgb, var(--status-warning) 15%, transparent);
          color: var(--status-warning);
        }

        .health-pip--error {
          background: color-mix(in srgb, var(--status-error) 15%, transparent);
          color: var(--status-error);
        }

        .health-pip__dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: currentColor;
        }

        .folder-card__activity {
          position: absolute;
          top: var(--space-4);
          right: var(--space-4);
          font-size: 0.7rem;
          color: var(--text-muted);
          background: var(--surface);
          padding: var(--space-1) var(--space-2);
          border-radius: 6px;
        }

        /* ================================================================
           FILES VIEW (Collapsible by Day)
           ================================================================ */

        .files-container {
          padding: var(--space-5) var(--space-6);
        }

        .files-header {
          display: flex;
          align-items: center;
          justify-content: space-between;
          margin-bottom: var(--space-5);
        }

        .files-title {
          display: flex;
          align-items: center;
          gap: var(--space-3);
        }

        .files-title__icon {
          font-size: 2rem;
        }

        .files-title__text h2 {
          font-size: 1.5rem;
          font-weight: 700;
        }

        .files-title__text p {
          font-size: 0.85rem;
          color: var(--text-muted);
        }

        .files-summary {
          display: flex;
          gap: var(--space-3);
        }

        /* Day Groups */
        .day-group {
          margin-bottom: var(--space-4);
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 16px;
          overflow: hidden;
        }

        .day-group__header {
          display: flex;
          align-items: center;
          gap: var(--space-3);
          padding: var(--space-4) var(--space-5);
          cursor: pointer;
          transition: background 150ms ease;
          user-select: none;
        }

        .day-group__header:hover {
          background: var(--surface-raised);
        }

        .day-group__toggle {
          width: 28px;
          height: 28px;
          display: grid;
          place-items: center;
          background: var(--surface-raised);
          border: 1px solid var(--border);
          border-radius: 8px;
          color: var(--text-muted);
          font-size: 0.8rem;
          transition: all 200ms ease;
        }

        .day-group--expanded .day-group__toggle {
          background: var(--accent);
          border-color: var(--accent);
          color: var(--canvas);
          transform: rotate(90deg);
        }

        .day-group__label {
          font-weight: 700;
          font-size: 0.95rem;
          color: var(--text-primary);
        }

        .day-group__count {
          padding: var(--space-1) var(--space-3);
          background: var(--surface-glow);
          border-radius: 99rem;
          font-size: 0.8rem;
          font-weight: 600;
          color: var(--text-secondary);
        }

        .day-group__health {
          display: flex;
          gap: var(--space-2);
          margin-left: auto;
        }

        .day-group__size {
          font-size: 0.85rem;
          color: var(--text-muted);
          font-family: var(--font-mono);
        }

        /* File List inside Day Group */
        .day-group__files {
          border-top: 1px solid var(--border);
        }

        .file-row {
          display: grid;
          grid-template-columns: auto 1fr auto auto;
          gap: var(--space-4);
          align-items: center;
          padding: var(--space-3) var(--space-5);
          border-bottom: 1px solid color-mix(in srgb, var(--border) 50%, transparent);
          transition: background 100ms ease;
          cursor: pointer;
        }

        .file-row:last-child {
          border-bottom: none;
        }

        .file-row:hover {
          background: var(--surface-raised);
        }

        .file-row--error {
          background: color-mix(in srgb, var(--status-error) 5%, transparent);
        }

        .file-row--error:hover {
          background: color-mix(in srgb, var(--status-error) 10%, transparent);
        }

        .file-row--warning {
          background: color-mix(in srgb, var(--status-warning) 5%, transparent);
        }

        .file-row__status {
          width: 10px;
          height: 10px;
          border-radius: 50%;
        }

        .file-row__status--healthy { background: var(--status-healthy); }
        .file-row__status--warning { 
          background: var(--status-warning);
          box-shadow: 0 0 8px var(--status-warning);
        }
        .file-row__status--error { 
          background: var(--status-error);
          box-shadow: 0 0 8px var(--status-error);
          animation: pulse 1.5s ease infinite;
        }

        @keyframes pulse {
          0%, 100% { opacity: 1; transform: scale(1); }
          50% { opacity: 0.6; transform: scale(0.9); }
        }

        .file-row__info {
          min-width: 0;
        }

        .file-row__name {
          font-weight: 600;
          font-size: 0.9rem;
          color: var(--text-primary);
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .file-row__meta {
          display: flex;
          gap: var(--space-3);
          font-size: 0.75rem;
          color: var(--text-muted);
          margin-top: var(--space-1);
        }

        .file-row__issue {
          display: inline-flex;
          align-items: center;
          gap: var(--space-1);
          padding: var(--space-1) var(--space-2);
          background: color-mix(in srgb, var(--status-error) 15%, transparent);
          border-radius: 4px;
          font-size: 0.7rem;
          font-weight: 600;
          color: var(--status-error);
        }

        .file-row__issue--warning {
          background: color-mix(in srgb, var(--status-warning) 15%, transparent);
          color: var(--status-warning);
        }

        .file-row__size {
          font-family: var(--font-mono);
          font-size: 0.85rem;
          font-weight: 600;
          color: var(--text-secondary);
          text-align: right;
          min-width: 70px;
        }

        .file-row__size--zero {
          color: var(--status-error);
        }

        .file-row__actions {
          display: flex;
          gap: var(--space-1);
          opacity: 0;
          transition: opacity 150ms ease;
        }

        .file-row:hover .file-row__actions {
          opacity: 1;
        }

        .file-action {
          width: 32px;
          height: 32px;
          display: grid;
          place-items: center;
          background: var(--surface);
          border: 1px solid var(--border);
          border-radius: 8px;
          color: var(--text-muted);
          cursor: pointer;
          font-size: 0.9rem;
          transition: all 100ms ease;
        }

        .file-action:hover {
          background: var(--accent);
          border-color: var(--accent);
          color: var(--canvas);
        }

        /* Summary Row (for collapsed older files) */
        .file-summary-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: var(--space-3) var(--space-5);
          color: var(--text-muted);
          font-size: 0.85rem;
          border-bottom: 1px solid color-mix(in srgb, var(--border) 50%, transparent);
        }

        .file-summary-row:last-child {
          border-bottom: none;
        }

        .file-summary-row__expand {
          padding: var(--space-2) var(--space-3);
          background: var(--surface-raised);
          border: 1px solid var(--border);
          border-radius: 6px;
          font-size: 0.75rem;
          color: var(--text-secondary);
          cursor: pointer;
          transition: all 100ms ease;
        }

        .file-summary-row__expand:hover {
          background: var(--accent);
          border-color: var(--accent);
          color: var(--canvas);
        }

        /* ================================================================
           EMPTY STATE
           ================================================================ */

        .empty-folder {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: var(--space-8);
          text-align: center;
          color: var(--text-muted);
        }

        .empty-folder__icon {
          font-size: 4rem;
          margin-bottom: var(--space-4);
          opacity: 0.5;
        }

        .empty-folder__text {
          font-size: 1.1rem;
        }
      `}</style>

      {/* Header */}
      <header className="header">
        {currentView === 'files' && (
          <button 
            className="header__back"
            onClick={() => setCurrentView('folders')}
          >
            ←
          </button>
        )}
        
        <div className="header__info">
          <div className="header__server">
            <span className="header__status" />
            <span className="header__name">SFMC_PARENT</span>
          </div>
          <div className="header__host">mcvggxcbmhwb958-0f094sym15g0.ftp.marketingcloudops.com</div>
          
          {currentView === 'files' && selectedFolder && (
            <div className="header__breadcrumb">
              <span 
                className="breadcrumb__item"
                onClick={() => setCurrentView('folders')}
              >
                /
              </span>
              <span className="breadcrumb__sep">/</span>
              <span 
                className="breadcrumb__item"
                onClick={() => setCurrentView('folders')}
              >
                Import
              </span>
              <span className="breadcrumb__sep">/</span>
              <span className="breadcrumb__item breadcrumb__item--current">
                {selectedFolder.name}
              </span>
            </div>
          )}
        </div>
      </header>

      {/* FOLDER TREEMAP VIEW */}
      {currentView === 'folders' && (
        <div className="treemap-container">
          <div className="treemap-title">📂 Folders</div>
          
          <div className="treemap">
            {folders.map((folder, index) => {
              const sizeRatio = folder.size / maxSize;
              const isLarge = sizeRatio > 0.6;
              
              return (
                <div
                  key={folder.id}
                  className={`folder-card folder-card--${folder.color} ${isLarge ? 'folder-card--lg' : ''}`}
                  onClick={() => handleFolderClick(folder)}
                  onMouseEnter={() => setHoveredFolder(folder)}
                  onMouseLeave={() => setHoveredFolder(null)}
                >
                  <span className="folder-card__activity">{folder.lastActivity}</span>
                  
                  <span className="folder-card__icon">{folder.icon}</span>
                  <h3 className="folder-card__name">{folder.name}</h3>
                  <p className="folder-card__description">{folder.description}</p>
                  
                  <div className="folder-card__stats">
                    <div className="folder-stat">
                      <span className="folder-stat__value">{folder.files}</span>
                      <span className="folder-stat__label">Files</span>
                    </div>
                    <div className="folder-stat">
                      <span className="folder-stat__value">{formatSize(folder.size)}</span>
                      <span className="folder-stat__label">Size</span>
                    </div>
                  </div>

                  <div className="folder-card__health">
                    {folder.health.errors > 0 && (
                      <span className="health-pip health-pip--error">
                        <span className="health-pip__dot" />
                        {folder.health.errors}
                      </span>
                    )}
                    {folder.health.warnings > 0 && (
                      <span className="health-pip health-pip--warning">
                        <span className="health-pip__dot" />
                        {folder.health.warnings}
                      </span>
                    )}
                    <span className="health-pip health-pip--healthy">
                      <span className="health-pip__dot" />
                      {folder.health.healthy}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* FILES VIEW (Collapsible by Day) */}
      {currentView === 'files' && selectedFolder && (
        <div className="files-container">
          <div className="files-header">
            <div className="files-title">
              <span className="files-title__icon">{selectedFolder.icon}</span>
              <div className="files-title__text">
                <h2>{selectedFolder.name}</h2>
                <p>{selectedFolder.files} files • {formatSize(selectedFolder.size)}</p>
              </div>
            </div>
            
            <div className="files-summary">
              {selectedFolder.health.errors > 0 && (
                <span className="health-pip health-pip--error">
                  <span className="health-pip__dot" />
                  {selectedFolder.health.errors} errors
                </span>
              )}
              {selectedFolder.health.warnings > 0 && (
                <span className="health-pip health-pip--warning">
                  <span className="health-pip__dot" />
                  {selectedFolder.health.warnings} warnings
                </span>
              )}
            </div>
          </div>

          {/* Today */}
          <div className={`day-group ${expandedDays.includes('today') ? 'day-group--expanded' : ''}`}>
            <div className="day-group__header" onClick={() => toggleDay('today')}>
              <span className="day-group__toggle">▶</span>
              <span className="day-group__label">Today</span>
              <span className="day-group__count">{filesByDay.today.length} files</span>
              <div className="day-group__health">
                {filesByDay.today.filter(f => f.status === 'error').length > 0 && (
                  <span className="health-pip health-pip--error">
                    <span className="health-pip__dot" />
                    {filesByDay.today.filter(f => f.status === 'error').length}
                  </span>
                )}
                {filesByDay.today.filter(f => f.status === 'warning').length > 0 && (
                  <span className="health-pip health-pip--warning">
                    <span className="health-pip__dot" />
                    {filesByDay.today.filter(f => f.status === 'warning').length}
                  </span>
                )}
              </div>
              <span className="day-group__size">
                {formatSize(filesByDay.today.reduce((sum, f) => sum + f.size, 0))}
              </span>
            </div>

            {expandedDays.includes('today') && (
              <div className="day-group__files">
                {filesByDay.today.map((file, i) => (
                  <div key={i} className={`file-row file-row--${file.status}`}>
                    <span className={`file-row__status file-row__status--${file.status}`} />
                    <div className="file-row__info">
                      <div className="file-row__name">{file.name}</div>
                      <div className="file-row__meta">
                        {file.rows > 0 && <span>{file.rows.toLocaleString()} rows</span>}
                        {file.issue && (
                          <span className={`file-row__issue ${file.status === 'warning' ? 'file-row__issue--warning' : ''}`}>
                            ⚠️ {file.issue}
                          </span>
                        )}
                      </div>
                    </div>
                    <span className={`file-row__size ${file.size === 0 ? 'file-row__size--zero' : ''}`}>
                      {formatSize(file.size)}
                    </span>
                    <div className="file-row__actions">
                      <button className="file-action" title="Preview">👁</button>
                      <button className="file-action" title="Download">⬇️</button>
                      <button className="file-action" title="Analyze">✨</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Yesterday */}
          <div className={`day-group ${expandedDays.includes('yesterday') ? 'day-group--expanded' : ''}`}>
            <div className="day-group__header" onClick={() => toggleDay('yesterday')}>
              <span className="day-group__toggle">▶</span>
              <span className="day-group__label">Yesterday</span>
              <span className="day-group__count">{filesByDay.yesterday.length} files</span>
              <div className="day-group__health"></div>
              <span className="day-group__size">
                {formatSize(filesByDay.yesterday.reduce((sum, f) => sum + f.size, 0))}
              </span>
            </div>

            {expandedDays.includes('yesterday') && (
              <div className="day-group__files">
                {filesByDay.yesterday.map((file, i) => (
                  <div key={i} className={`file-row file-row--${file.status}`}>
                    <span className={`file-row__status file-row__status--${file.status}`} />
                    <div className="file-row__info">
                      <div className="file-row__name">{file.name}</div>
                      <div className="file-row__meta">
                        {file.rows > 0 && <span>{file.rows.toLocaleString()} rows</span>}
                      </div>
                    </div>
                    <span className="file-row__size">{formatSize(file.size)}</span>
                    <div className="file-row__actions">
                      <button className="file-action" title="Preview">👁</button>
                      <button className="file-action" title="Download">⬇️</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Earlier */}
          <div className={`day-group ${expandedDays.includes('earlier') ? 'day-group--expanded' : ''}`}>
            <div className="day-group__header" onClick={() => toggleDay('earlier')}>
              <span className="day-group__toggle">▶</span>
              <span className="day-group__label">Earlier This Week</span>
              <span className="day-group__count">179 files</span>
              <div className="day-group__health"></div>
              <span className="day-group__size">1.8 GB</span>
            </div>

            {expandedDays.includes('earlier') && (
              <div className="day-group__files">
                {filesByDay.earlier.map((item, i) => (
                  <div key={i} className="file-summary-row">
                    <span>{item.name} ({item.count} files)</span>
                    <button className="file-summary-row__expand">Expand →</button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ConduitBrowser;