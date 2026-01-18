The Fizzy card editor has that warm, immersive dark theme with golden accents, while your current modal is a generic white form. Let me extract the Fizzy styling and create a proper "Add Server" modal:Creating a Fizzy-styled Add Server modal matching the card editor aestheticconduit-add-server-modal.jsxAnalyzed Fizzy's card design approach for replication.Now let me create a comparison of the two approaches and explain what I extracted from Fizzy.View the Fizzy-Styled Add Server Modal

What I Extracted from Fizzy's Card Editor
1. Warm Dark Color Palette
css/* Fizzy's signature warm browns/charcoals */
--fizzy-canvas: oklch(18% 0.02 60);      /* Deep warm black */
--fizzy-card-bg: oklch(22% 0.025 55);    /* Card background */
--fizzy-card-bg-light: oklch(26% 0.03 50); /* Input backgrounds */
--fizzy-border: oklch(32% 0.03 55);       /* Subtle warm borders */

/* Golden/amber accent */
--fizzy-accent: oklch(72% 0.16 65);       /* The signature Fizzy gold */
```

### 2. **Layout Structure**
```
┌──────────────────────────────────────────────────────────────────┐
│ [🚀 NEW SERVER]  ← Floating badge (translateY -50%)              │
│────────────────────────────────────────────────────────────────X │
│                                                                  │
│  Name this server…  ← Large title input (2rem, bold, cream)      │
│                                                                  │
├──────────────────────────────────────────────────────────────────┤
│  Pick a color ✨  [■][■][■✓][■][■][■][■]  ← Color picker         │
├──────────────────────────────────────────────────────────────────┤
│                                              │                   │
│  HOST                                        │  SERVER TYPE      │
│  ┌────────────────────────────────────┐     │  ┌─────────────┐  │
│  │ ftp.marketingcloudops.com          │     │  │ SFMC FTP ───│  │
│  └────────────────────────────────────┘     │  │ Standard    │  │
│                                              │  │ AWS S3      │  │
│  PORT        USERNAME                        │  │ Azure       │  │
│  ┌─────┐    ┌────────────────────────┐      │  │ Local       │  │
│  │ 22  │    │ 510000137_6            │      │  └─────────────┘  │
│  └─────┘    └────────────────────────┘      │                   │
│                                              │  ← Right sidebar  │
│  AUTHENTICATION                              │     (like column  │
│  [Password] [SSH Key]  ← Tabs                │      selector)    │
│  ┌────────────────────────────────────┐     │                   │
│  │ ••••••••••                         │     │                   │
│  └────────────────────────────────────┘     │                   │
│                                              │                   │
├──────────────────────────────────────────────┴───────────────────┤
│  ☐ Test connection before saving     ← Steps/checklist           │
│  ☐ Enable auto-sync on connect                                   │
│  ☐ Add another option…                                           │
├──────────────────────────────────────────────────────────────────┤
│  [CS] ADDED TODAY | BY CHETAN S.     ← Footer metadata           │
├──────────────────────────────────────────────────────────────────┤
│                                                                  │
│        [Nevermind]     [Let's Go! 🎉]  ← Overlapping notch       │
│                                                                  │
└──────────────────────────────────────────────────────────────────┘
3. Key Fizzy Elements Replicated
Fizzy FeatureYour Current ModalNew DesignBackgroundWhiteWarm dark brown oklch(22% 0.025 55)Title inputSmall, boxedLarge, borderless, 2rem, cream colorColor pickerFloating sectionInline row with checkmark on selectedLayoutSingle column2-column with sidebar (server type selector)Form inputsWhite with black textDark with light borders, cream textBadgeYellow headerFloating badge that overlaps top edgeActionsInside card"Notch" style - buttons overlap bottom edgeFooterNoneAvatar + metadata rowCheckbox sectionNoneSteps/options checklist
4. The Signature Fizzy Effects
css/* Floating badge */
.card__badge {
  transform: translateY(-50%);
  background: var(--card-color);
}

/* Gradient overlay at top */
.card__gradient-overlay {
  background: linear-gradient(
    to bottom,
    color-mix(in srgb, var(--card-color) 15%, transparent),
    transparent
  );
}

/* Notch buttons that overlap */
.card__actions {
  transform: translateY(50%);
}

/* Color picker with checkmark */
.color-picker__option--selected::after {
  content: "✓";
}

Side-by-Side Comparison
AspectYour CurrentNew Fizzy StyleVibeGeneric formRich, immersive editorBackgroundStark whiteWarm charcoalTitleInput fieldHero-sized, borderlessHierarchyFlatClear zones (header → body → footer → actions)PolishFunctionalDelightful (emojis, gradients, overlaps)




Sample card code:
import React, { useState } from 'react';

// ============================================================================
// CONDUIT — Add Server Modal (Fizzy Card Editor Style)
// Matches the warm dark theme with golden accents from Fizzy's card perma
// ============================================================================

const AddServerModal = () => {
  const [isOpen, setIsOpen] = useState(true);
  const [selectedColor, setSelectedColor] = useState('orange');
  const [serverName, setServerName] = useState('');
  const [host, setHost] = useState('');
  const [port, setPort] = useState('22');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [notes, setNotes] = useState('');
  const [authMethod, setAuthMethod] = useState('password');

  // Fizzy color palette for server "vibe"
  const colors = [
    { id: 'blue', value: 'oklch(57% 0.19 260)', name: 'Blue' },
    { id: 'green', value: 'oklch(55% 0.16 147)', name: 'Green' },
    { id: 'orange', value: 'oklch(65% 0.18 55)', name: 'Orange' },
    { id: 'aqua', value: 'oklch(62% 0.14 210)', name: 'Aqua' },
    { id: 'violet', value: 'oklch(56% 0.21 285)', name: 'Violet' },
    { id: 'lime', value: 'oklch(65% 0.18 130)', name: 'Lime' },
    { id: 'gray', value: 'oklch(60% 0.02 260)', name: 'Gray' },
  ];

  const selectedColorValue = colors.find(c => c.id === selectedColor)?.value || colors[2].value;

  return (
    <div className="modal-backdrop">
      <style>{`
        /* ================================================================
           FIZZY-INSPIRED MODAL DESIGN SYSTEM
           Warm dark theme with golden/amber accents
           ================================================================ */
        
        :root {
          /* Fizzy warm dark palette */
          --fizzy-canvas: oklch(18% 0.02 60);
          --fizzy-card-bg: oklch(22% 0.025 55);
          --fizzy-card-bg-light: oklch(26% 0.03 50);
          --fizzy-border: oklch(32% 0.03 55);
          
          /* Golden accent (the signature Fizzy orange/amber) */
          --fizzy-accent: oklch(72% 0.16 65);
          --fizzy-accent-hover: oklch(78% 0.18 65);
          --fizzy-accent-muted: oklch(55% 0.10 60);
          
          /* Text colors */
          --fizzy-text-primary: oklch(92% 0.02 70);
          --fizzy-text-secondary: oklch(70% 0.03 60);
          --fizzy-text-muted: oklch(55% 0.02 55);
          
          /* Spacing */
          --space-1: 0.25rem;
          --space-2: 0.5rem;
          --space-3: 0.75rem;
          --space-4: 1rem;
          --space-5: 1.5rem;
          --space-6: 2rem;
          
          /* Typography */
          --font-sans: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
          --font-mono: ui-monospace, 'SF Mono', monospace;
          
          --text-xs: 0.7rem;
          --text-sm: 0.8rem;
          --text-base: 0.9rem;
          --text-lg: 1.1rem;
          --text-xl: 1.5rem;
          --text-2xl: 2rem;
        }

        * { box-sizing: border-box; margin: 0; padding: 0; }

        .modal-backdrop {
          position: fixed;
          inset: 0;
          background: oklch(10% 0.02 60 / 80%);
          backdrop-filter: blur(8px);
          display: grid;
          place-items: center;
          padding: var(--space-4);
          font-family: var(--font-sans);
        }

        /* ================================================================
           MAIN CARD CONTAINER
           ================================================================ */

        .server-card {
          --card-color: var(--selected-color, oklch(65% 0.18 55));
          --card-bg-mix: color-mix(in srgb, var(--card-color) 8%, var(--fizzy-card-bg));
          
          position: relative;
          width: 100%;
          max-width: 680px;
          background: var(--fizzy-card-bg);
          border-radius: 16px;
          overflow: visible;
          box-shadow: 
            0 0 0 1px var(--fizzy-border),
            0 25px 50px -12px oklch(0% 0 0 / 50%);
        }

        /* ================================================================
           TOP BADGE (Project selector style)
           ================================================================ */

        .card__badge {
          position: absolute;
          top: 0;
          left: var(--space-5);
          transform: translateY(-50%);
          display: inline-flex;
          align-items: center;
          gap: var(--space-2);
          padding: var(--space-2) var(--space-4);
          background: var(--card-color);
          border-radius: 8px;
          font-size: var(--text-sm);
          font-weight: 700;
          color: var(--fizzy-canvas);
          box-shadow: 0 2px 8px oklch(0% 0 0 / 30%);
        }

        .card__badge-icon {
          font-size: 1.1em;
        }

        /* ================================================================
           CARD HEADER (Title area)
           ================================================================ */

        .card__header {
          padding: var(--space-6) var(--space-5) var(--space-4);
          background: linear-gradient(
            to bottom,
            var(--card-bg-mix),
            var(--fizzy-card-bg)
          );
        }

        .card__title-input {
          width: 100%;
          background: transparent;
          border: none;
          outline: none;
          font-size: var(--text-2xl);
          font-weight: 800;
          color: var(--fizzy-text-primary);
          caret-color: var(--card-color);
        }

        .card__title-input::placeholder {
          color: var(--fizzy-text-muted);
        }

        .card__title-input:focus::placeholder {
          color: var(--fizzy-accent-muted);
        }

        /* ================================================================
           COLOR PICKER (Inline style like Fizzy)
           ================================================================ */

        .color-picker {
          display: flex;
          align-items: center;
          gap: var(--space-3);
          padding: var(--space-3) var(--space-5);
          border-bottom: 1px solid var(--fizzy-border);
        }

        .color-picker__label {
          font-size: var(--text-sm);
          color: var(--fizzy-text-muted);
          font-weight: 500;
        }

        .color-picker__options {
          display: flex;
          gap: var(--space-2);
        }

        .color-picker__option {
          width: 32px;
          height: 32px;
          border-radius: 8px;
          border: 2px solid transparent;
          cursor: pointer;
          transition: all 150ms ease;
          position: relative;
        }

        .color-picker__option:hover {
          transform: scale(1.1);
        }

        .color-picker__option--selected {
          border-color: var(--fizzy-text-primary);
          box-shadow: 0 0 0 2px var(--fizzy-card-bg);
        }

        .color-picker__option--selected::after {
          content: "✓";
          position: absolute;
          inset: 0;
          display: grid;
          place-items: center;
          color: white;
          font-size: 14px;
          font-weight: bold;
          text-shadow: 0 1px 2px oklch(0% 0 0 / 40%);
        }

        /* ================================================================
           FORM BODY
           ================================================================ */

        .card__body {
          display: grid;
          grid-template-columns: 1fr 200px;
          gap: var(--space-4);
          padding: var(--space-4) var(--space-5);
        }

        @media (max-width: 600px) {
          .card__body {
            grid-template-columns: 1fr;
          }
        }

        .card__main {
          display: flex;
          flex-direction: column;
          gap: var(--space-4);
        }

        /* ================================================================
           FORM FIELDS (Fizzy style - minimal, dark)
           ================================================================ */

        .field {
          display: flex;
          flex-direction: column;
          gap: var(--space-1);
        }

        .field--row {
          flex-direction: row;
          gap: var(--space-3);
        }

        .field--row .field {
          flex: 1;
        }

        .field--row .field--small {
          flex: 0 0 100px;
        }

        .field__label {
          font-size: var(--text-xs);
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: var(--fizzy-text-muted);
        }

        .field__input {
          width: 100%;
          padding: var(--space-3);
          background: var(--fizzy-card-bg-light);
          border: 1px solid var(--fizzy-border);
          border-radius: 8px;
          font-size: var(--text-base);
          font-family: inherit;
          color: var(--fizzy-text-primary);
          transition: all 150ms ease;
        }

        .field__input::placeholder {
          color: var(--fizzy-text-muted);
        }

        .field__input:focus {
          outline: none;
          border-color: var(--card-color);
          box-shadow: 0 0 0 3px color-mix(in srgb, var(--card-color) 20%, transparent);
        }

        .field__input--mono {
          font-family: var(--font-mono);
          font-size: var(--text-sm);
        }

        /* Textarea for notes */
        .field__textarea {
          min-height: 80px;
          resize: vertical;
        }

        /* ================================================================
           AUTH METHOD TABS (Fizzy style)
           ================================================================ */

        .auth-tabs {
          display: flex;
          gap: var(--space-1);
          padding: var(--space-1);
          background: var(--fizzy-card-bg-light);
          border-radius: 8px;
          margin-bottom: var(--space-2);
        }

        .auth-tab {
          flex: 1;
          padding: var(--space-2) var(--space-3);
          background: transparent;
          border: none;
          border-radius: 6px;
          font-size: var(--text-sm);
          font-weight: 600;
          color: var(--fizzy-text-muted);
          cursor: pointer;
          transition: all 150ms ease;
        }

        .auth-tab:hover {
          color: var(--fizzy-text-secondary);
        }

        .auth-tab--active {
          background: var(--fizzy-card-bg);
          color: var(--fizzy-text-primary);
          box-shadow: 0 1px 3px oklch(0% 0 0 / 20%);
        }

        /* ================================================================
           SIDEBAR (Column selector style)
           ================================================================ */

        .card__sidebar {
          display: flex;
          flex-direction: column;
          gap: var(--space-2);
          padding-left: var(--space-4);
          border-left: 1px solid var(--fizzy-border);
        }

        .sidebar__title {
          font-size: var(--text-xs);
          font-weight: 600;
          text-transform: uppercase;
          letter-spacing: 0.05em;
          color: var(--fizzy-text-muted);
          margin-bottom: var(--space-2);
        }

        .sidebar__option {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          padding: var(--space-2) var(--space-3);
          background: transparent;
          border: 1px solid transparent;
          border-radius: 6px;
          font-size: var(--text-sm);
          font-weight: 500;
          color: var(--fizzy-text-secondary);
          cursor: pointer;
          transition: all 100ms ease;
          text-align: left;
        }

        .sidebar__option:hover {
          color: var(--card-color);
        }

        .sidebar__option--selected {
          border-color: var(--card-color);
          color: var(--card-color);
          background: color-mix(in srgb, var(--card-color) 10%, transparent);
        }

        .sidebar__option-icon {
          width: 16px;
          height: 16px;
          border-radius: 4px;
          background: currentColor;
          opacity: 0.6;
        }

        /* ================================================================
           STEPS SECTION (Like Fizzy's checklist)
           ================================================================ */

        .steps {
          padding: var(--space-3) var(--space-5);
          border-top: 1px solid var(--fizzy-border);
        }

        .steps__item {
          display: flex;
          align-items: center;
          gap: var(--space-3);
          padding: var(--space-2) 0;
        }

        .steps__checkbox {
          width: 18px;
          height: 18px;
          border: 2px solid var(--fizzy-border);
          border-radius: 4px;
          background: transparent;
          cursor: pointer;
          appearance: none;
          transition: all 150ms ease;
        }

        .steps__checkbox:checked {
          background: var(--card-color);
          border-color: var(--card-color);
        }

        .steps__checkbox:checked::after {
          content: "✓";
          display: block;
          text-align: center;
          color: white;
          font-size: 12px;
          line-height: 14px;
        }

        .steps__label {
          font-size: var(--text-sm);
          color: var(--fizzy-text-secondary);
        }

        .steps__add {
          display: flex;
          align-items: center;
          gap: var(--space-2);
          padding: var(--space-2) 0;
          background: transparent;
          border: none;
          font-size: var(--text-sm);
          color: var(--fizzy-text-muted);
          cursor: pointer;
        }

        .steps__add:hover {
          color: var(--card-color);
        }

        /* ================================================================
           FOOTER (Metadata row)
           ================================================================ */

        .card__footer {
          display: flex;
          align-items: center;
          gap: var(--space-4);
          padding: var(--space-3) var(--space-5);
          border-top: 1px solid var(--fizzy-border);
          font-size: var(--text-xs);
          color: var(--fizzy-text-muted);
        }

        .footer__avatar {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: var(--card-color);
          display: grid;
          place-items: center;
          font-weight: 700;
          font-size: var(--text-sm);
          color: var(--fizzy-canvas);
        }

        .footer__meta {
          display: flex;
          align-items: center;
          gap: var(--space-3);
        }

        .footer__meta strong {
          color: var(--fizzy-text-secondary);
          font-weight: 700;
        }

        /* ================================================================
           ACTION BUTTONS (Notch style - overlaps card bottom)
           ================================================================ */

        .card__actions {
          display: flex;
          justify-content: center;
          gap: var(--space-3);
          padding: var(--space-4);
          transform: translateY(50%);
          margin-top: calc(-1 * var(--space-4));
        }

        .btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: var(--space-2);
          padding: var(--space-3) var(--space-5);
          border-radius: 99rem;
          font-size: var(--text-base);
          font-weight: 600;
          cursor: pointer;
          transition: all 150ms ease;
          border: none;
        }

        .btn--primary {
          background: var(--card-color);
          color: var(--fizzy-canvas);
          box-shadow: 0 2px 8px color-mix(in srgb, var(--card-color) 40%, transparent);
        }

        .btn--primary:hover {
          filter: brightness(1.1);
          transform: translateY(-1px);
          box-shadow: 0 4px 12px color-mix(in srgb, var(--card-color) 50%, transparent);
        }

        .btn--secondary {
          background: var(--fizzy-card-bg);
          color: var(--fizzy-text-secondary);
          border: 1px solid var(--fizzy-border);
        }

        .btn--secondary:hover {
          background: var(--fizzy-card-bg-light);
          color: var(--fizzy-text-primary);
        }

        .btn--text {
          background: transparent;
          color: var(--card-color);
          text-decoration: underline;
          padding: var(--space-2) var(--space-3);
        }

        .btn--text:hover {
          color: var(--fizzy-accent-hover);
        }

        /* ================================================================
           CLOSE BUTTON
           ================================================================ */

        .card__close {
          position: absolute;
          top: var(--space-4);
          right: var(--space-4);
          width: 36px;
          height: 36px;
          display: grid;
          place-items: center;
          background: var(--fizzy-card-bg-light);
          border: 1px solid var(--fizzy-border);
          border-radius: 50%;
          color: var(--fizzy-text-muted);
          cursor: pointer;
          transition: all 150ms ease;
          font-size: 18px;
        }

        .card__close:hover {
          background: var(--fizzy-border);
          color: var(--fizzy-text-primary);
        }

        /* ================================================================
           DECORATIVE ELEMENTS
           ================================================================ */

        /* Subtle gradient overlay at top of card */
        .card__gradient-overlay {
          position: absolute;
          top: 0;
          left: 0;
          right: 0;
          height: 120px;
          background: linear-gradient(
            to bottom,
            color-mix(in srgb, var(--card-color) 15%, transparent),
            transparent
          );
          pointer-events: none;
          border-radius: 16px 16px 0 0;
        }

        /* Side action buttons (like Fizzy's star/image buttons) */
        .card__side-actions {
          position: absolute;
          left: -48px;
          top: var(--space-6);
          display: flex;
          flex-direction: column;
          gap: var(--space-2);
        }

        .side-action {
          width: 40px;
          height: 40px;
          display: grid;
          place-items: center;
          background: var(--fizzy-card-bg);
          border: 1px solid var(--fizzy-border);
          border-radius: 10px;
          color: var(--fizzy-text-muted);
          cursor: pointer;
          transition: all 150ms ease;
          font-size: 18px;
        }

        .side-action:hover {
          background: var(--fizzy-card-bg-light);
          color: var(--card-color);
          border-color: var(--card-color);
        }

        @media (max-width: 800px) {
          .card__side-actions {
            display: none;
          }
        }
      `}</style>

      <div className="server-card" style={{ '--selected-color': selectedColorValue }}>
        {/* Gradient overlay */}
        <div className="card__gradient-overlay" />

        {/* Top badge */}
        <div className="card__badge">
          <span className="card__badge-icon">🚀</span>
          <span>NEW SERVER</span>
        </div>

        {/* Close button */}
        <button className="card__close" onClick={() => setIsOpen(false)}>✕</button>

        {/* Side action buttons */}
        <div className="card__side-actions">
          <button className="side-action" title="Test Connection">🔌</button>
          <button className="side-action" title="Import from FileZilla">📥</button>
        </div>

        {/* Header with title input */}
        <div className="card__header">
          <input
            type="text"
            className="card__title-input"
            placeholder="Name this server…"
            value={serverName}
            onChange={(e) => setServerName(e.target.value)}
            autoFocus
          />
        </div>

        {/* Color picker */}
        <div className="color-picker">
          <span className="color-picker__label">Pick a color ✨</span>
          <div className="color-picker__options">
            {colors.map((color) => (
              <button
                key={color.id}
                className={`color-picker__option ${selectedColor === color.id ? 'color-picker__option--selected' : ''}`}
                style={{ background: color.value }}
                onClick={() => setSelectedColor(color.id)}
                title={color.name}
              />
            ))}
          </div>
        </div>

        {/* Main body */}
        <div className="card__body">
          <div className="card__main">
            {/* Host field */}
            <div className="field">
              <label className="field__label">Host</label>
              <input
                type="text"
                className="field__input field__input--mono"
                placeholder="ftp.marketingcloudops.com"
                value={host}
                onChange={(e) => setHost(e.target.value)}
              />
            </div>

            {/* Port + Username row */}
            <div className="field--row">
              <div className="field field--small">
                <label className="field__label">Port</label>
                <input
                  type="text"
                  className="field__input field__input--mono"
                  placeholder="22"
                  value={port}
                  onChange={(e) => setPort(e.target.value)}
                />
              </div>
              <div className="field">
                <label className="field__label">Username</label>
                <input
                  type="text"
                  className="field__input field__input--mono"
                  placeholder="510000137_6"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                />
              </div>
            </div>

            {/* Auth method tabs */}
            <div className="field">
              <label className="field__label">Authentication</label>
              <div className="auth-tabs">
                <button 
                  className={`auth-tab ${authMethod === 'password' ? 'auth-tab--active' : ''}`}
                  onClick={() => setAuthMethod('password')}
                >
                  Password
                </button>
                <button 
                  className={`auth-tab ${authMethod === 'key' ? 'auth-tab--active' : ''}`}
                  onClick={() => setAuthMethod('key')}
                >
                  SSH Key
                </button>
              </div>
              
              {authMethod === 'password' ? (
                <input
                  type="password"
                  className="field__input"
                  placeholder="Enter password…"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              ) : (
                <input
                  type="text"
                  className="field__input field__input--mono"
                  placeholder="~/.ssh/id_rsa"
                />
              )}
            </div>

            {/* Notes textarea */}
            <div className="field">
              <label className="field__label">Notes</label>
              <textarea
                className="field__input field__textarea"
                placeholder="Add context about this server…"
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
          </div>

          {/* Sidebar - Server type selector */}
          <div className="card__sidebar">
            <span className="sidebar__title">Server Type</span>
            
            {['SFMC FTP', 'Standard SFTP', 'AWS S3', 'Azure Blob', 'Local'].map((type, i) => (
              <button 
                key={type}
                className={`sidebar__option ${i === 0 ? 'sidebar__option--selected' : ''}`}
              >
                <span className="sidebar__option-icon" />
                {type}
              </button>
            ))}
          </div>
        </div>

        {/* Steps/checklist section */}
        <div className="steps">
          <div className="steps__item">
            <input type="checkbox" className="steps__checkbox" id="step1" />
            <label className="steps__label" htmlFor="step1">Test connection before saving</label>
          </div>
          <div className="steps__item">
            <input type="checkbox" className="steps__checkbox" id="step2" />
            <label className="steps__label" htmlFor="step2">Enable auto-sync on connect</label>
          </div>
          <button className="steps__add">
            <span>☐</span>
            <span>Add another option…</span>
          </button>
        </div>

        {/* Footer */}
        <div className="card__footer">
          <div className="footer__avatar">CS</div>
          <div className="footer__meta">
            <span>ADDED <strong>TODAY</strong></span>
            <span>|</span>
            <span>BY <strong>CHETAN S.</strong></span>
          </div>
        </div>

        {/* Action buttons (notch style) */}
        <div className="card__actions">
          <button className="btn btn--text">Nevermind</button>
          <button className="btn btn--primary">
            Let's Go! 🎉
          </button>
        </div>
      </div>
    </div>
  );
};

export default AddServerModal;