# CONDUIT — Design Specification for AI Agents

> **CRITICAL**: This document defines the EXACT visual design of Conduit. Every component MUST match these specifications. Do not improvise. Do not use generic styles. Follow this precisely.

---

## Design Philosophy

Conduit's design is inspired by **Fizzy by 37signals**. Key principles:

1. **Collapsed columns as gradient pills** — Servers appear as vertical pill-shaped buttons with gradients
2. **Data visualization through size** — Pill height grows based on data size on that server
3. **Card-based file display** — Files shown as cards with subtle shadows and color-coded states
4. **AI as violet accent** — All AI features use violet as accent color
5. **Minimal chrome** — No unnecessary borders, shadows only where needed
6. **OKLCH color system** — All colors defined in OKLCH for perceptual uniformity

---

## Color System

### OKLCH Values (Use Exactly)

```css
:root {
  /* Grayscale - "Ink" scale */
  --ink-darkest: oklch(26% 0.05 264);   /* Primary text */
  --ink-dark: oklch(46% 0.02 260);       /* Secondary text */
  --ink-medium: oklch(56% 0.015 258);    /* Tertiary text */
  --ink-light: oklch(80% 0.008 256);     /* Borders */
  --ink-lighter: oklch(90% 0.004 254);   /* Subtle borders */
  --ink-lightest: oklch(96% 0.002 252);  /* Backgrounds */

  /* Canvas */
  --canvas: oklch(99% 0.002 260);        /* Main background */
  --canvas-subtle: oklch(97% 0.003 258); /* Subtle background */

  /* Semantic Colors */
  --color-blue: oklch(57% 0.19 260);       /* Primary actions, local server */
  --color-blue-light: oklch(66% 0.20 258); /* Hover states */
  --color-green: oklch(55% 0.16 147);      /* Success, connected status */
  --color-yellow: oklch(74% 0.16 70);      /* Warning, caution */
  --color-red: oklch(59% 0.20 28);         /* Error, critical issues */
  --color-violet: oklch(56% 0.21 285);     /* AI features */
  --color-lime: oklch(65% 0.18 130);       /* Production server */
  --color-aqua: oklch(62% 0.14 210);       /* Backup/secondary */
  --color-pink: oklch(65% 0.20 350);       /* Accent */
}
```

### Color Usage Rules

| Element | Color Variable |
|---------|---------------|
| Primary text | `--ink-darkest` |
| Secondary text | `--ink-dark` |
| Placeholder text | `--ink-medium` |
| Borders | `--ink-lighter` |
| Hover borders | `--ink-light` |
| Card backgrounds | `white` or `--canvas` |
| Page background | `--canvas` |
| Connected status dot | `--color-green` |
| Error/critical badge | `--color-red` |
| Warning badge | `--color-yellow` |
| AI elements | `--color-violet` |
| Empty file highlight | `--color-red` at 6% mix with white |
| Schema warning highlight | `--color-yellow` at 10% mix with white |

---

## Typography

```css
:root {
  --font-sans: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  --font-mono: ui-monospace, 'SF Mono', 'Cascadia Code', 'Consolas', monospace;

  --text-xs: 0.65rem;    /* 10.4px - Tiny badges */
  --text-sm: 0.75rem;    /* 12px - Meta text, timestamps */
  --text-base: 0.875rem; /* 14px - Body text */
  --text-md: 1rem;       /* 16px - Emphasized text */
  --text-lg: 1.25rem;    /* 20px - Section headings */
  --text-xl: 1.5rem;     /* 24px - Page titles */
  
  --font-weight-normal: 400;
  --font-weight-medium: 500;
  --font-weight-semibold: 600;
  --font-weight-bold: 700;
  --font-weight-black: 900;
}
```

### Typography Usage

| Element | Size | Weight | Font |
|---------|------|--------|------|
| Logo "Conduit" | `--text-lg` | 900 (black) | sans |
| Server name in pill | `--text-xs` | 700 | sans |
| Server name expanded | `--text-md` | 800 | sans |
| File name | `--text-base` | 600 | sans |
| File meta (size, date) | `--text-xs` | 400 | sans |
| File path | `--text-sm` | 400 | mono |
| Issue badge text | `--text-xs` | 700 | sans |
| AI insight text | `--text-sm` | 400 | sans |
| Button text | `--text-base` | 600 | sans |
| Status bar | `--text-xs` | 400 | sans |

---

## Spacing System

```css
:root {
  --space-1: 0.25rem;  /* 4px */
  --space-2: 0.5rem;   /* 8px */
  --space-3: 0.75rem;  /* 12px */
  --space-4: 1rem;     /* 16px */
  --space-5: 1.5rem;   /* 24px */
  --space-6: 2rem;     /* 32px */
  --space-8: 3rem;     /* 48px */
}
```

---

## Shadows

```css
:root {
  /* Subtle shadow for cards */
  --shadow-sm: 0 1px 2px oklch(0% 0 0 / 5%);
  
  /* Medium shadow for dropdowns, popovers */
  --shadow-md: 
    0 2px 8px oklch(0% 0 0 / 8%), 
    0 1px 2px oklch(0% 0 0 / 4%);
  
  /* Large shadow for modals, expanded panels */
  --shadow-lg: 
    0 4px 16px oklch(0% 0 0 / 10%), 
    0 2px 4px oklch(0% 0 0 / 5%);
}
```

---

## Animation & Easing

```css
:root {
  /* Smooth deceleration - most transitions */
  --ease-out-expo: cubic-bezier(0.16, 1, 0.3, 1);
  
  /* Overshoot - playful interactions, pill expansion */
  --ease-out-overshoot: cubic-bezier(0.34, 1.56, 0.64, 1);
  
  /* Subtle overshoot - column transforms */
  --ease-out-subtle: cubic-bezier(0.25, 1.25, 0.5, 1);

  /* Durations */
  --duration-fast: 100ms;    /* Hovers, color changes */
  --duration-normal: 200ms;  /* Most transitions */
  --duration-slow: 350ms;    /* Column expand/collapse */
}
```

### Animation Rules

| Action | Duration | Easing |
|--------|----------|--------|
| Button hover | 100ms | ease |
| Panel slide in/out | 300ms | `--ease-out-expo` |
| Column expand/collapse | 350ms | `--ease-out-expo` |
| Pill gradient growth | 400ms | `--ease-out-overshoot` |
| File card hover | 100ms | ease |
| Status dot pulse | 1.5s | ease (infinite) |

---

## Layout Constants

```css
:root {
  --header-height: 56px;
  --status-bar-height: 32px;
  --column-collapsed: 44px;
  --column-expanded: 580px;
  --column-gap: 6px;
  --ai-panel-width: 340px;
}
```

---

## Component Specifications

### 1. Header

**Visual Structure:**
```
┌─────────────────────────────────────────────────────────────────────────────┐
│ [||||] Conduit          [🔍 Search files or ask AI...     ⌘K]    [📥][✨][⚙]│
└─────────────────────────────────────────────────────────────────────────────┘
  ^^^^^
  Logo bars (5 vertical bars)
```

**Logo Specifications:**
- 5 vertical bars with 2px gap between each
- Each bar is 3px wide with 2px border-radius
- Bar heights (left to right): 8px, 16px, 12px, 5px, 10px
- Bar color: `--color-blue`
- Logo text "Conduit": font-weight 900, font-size `--text-lg`

**CSS:**

```css
.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-3) var(--space-5);
  background: white;
  border-bottom: 1px solid var(--ink-lighter);
  height: var(--header-height);
  position: sticky;
  top: 0;
  z-index: 100;
}

.logo {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.logo__icon {
  display: flex;
  gap: 2px;
  align-items: flex-end;
}

.logo__icon span {
  width: 3px;
  background: var(--color-blue);
  border-radius: 2px;
}

/* Apply these heights to each span: */
.logo__icon span:nth-child(1) { height: 8px; }
.logo__icon span:nth-child(2) { height: 16px; }
.logo__icon span:nth-child(3) { height: 12px; }
.logo__icon span:nth-child(4) { height: 5px; }
.logo__icon span:nth-child(5) { height: 10px; }

.logo__text {
  font-weight: 900;
  font-size: var(--text-lg);
  color: var(--ink-darkest);
}

.search-bar {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-4);
  background: var(--canvas-subtle);
  border: 1px solid var(--ink-lighter);
  border-radius: 10px;
  min-width: 320px;
  cursor: pointer;
  transition: all 150ms ease;
}

.search-bar:hover {
  border-color: var(--ink-light);
  background: white;
}

.search-bar__text {
  color: var(--ink-medium);
  font-size: var(--text-sm);
  flex: 1;
}

.search-bar kbd {
  background: white;
  border: 1px solid var(--ink-lighter);
  padding: 0.15em 0.5em;
  border-radius: 4px;
  font-size: var(--text-xs);
  color: var(--ink-medium);
  font-family: var(--font-sans);
}

.header__btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.4em;
  padding: 0.5em 1em;
  background: white;
  border: 1px solid var(--ink-lighter);
  border-radius: 8px;
  font-size: var(--text-base);
  font-weight: 600;
  cursor: pointer;
  transition: all 100ms ease;
}

.header__btn:hover {
  background: var(--canvas-subtle);
  border-color: var(--ink-light);
}

.header__btn--icon {
  padding: 0.5em;
  border-radius: 8px;
}

.header__btn--ai-active {
  background: linear-gradient(135deg, var(--color-violet), oklch(60% 0.22 300));
  border: none;
  color: white;
}
```

---

### 2. Server Column — COLLAPSED STATE (The Pill)

This is the SIGNATURE visual of Conduit. Each server appears as a vertical pill.

**Visual Structure:**
```
     ┌──────┐
     │ 2.4G │  ← Data size (white text on gradient)
     │      │
     │      │  ← Gradient grows with data size
     │      │     linear-gradient(to bottom, serverColor, bgColor 90%)
     │      │
     │ S    │
     │ F    │  ← Server name (vertical, rotated text)
     │ M    │     writing-mode: vertical-rl
     │ C    │
     │      │
     │  ●   │  ← Status dot (green/yellow/gray)
     └──────┘
     
     Width: 44px (--column-collapsed)
     Border-radius: 99rem (fully rounded pill)
```

**Key Behavior:**
- Pill height = 44px + (dataScale × 50vh)
- dataScale = thisServerBytes / maxServerBytes (0 to 1)
- Maximum height: 65vh
- Gradient: Server's color at top → subtle mix at bottom

**CSS:**

```css
.server-column {
  /* These CSS variables must be set per-server */
  --server-color: var(--color-blue-light);
  --column-bg: color-mix(in srgb, var(--server-color) 8%, white);
  --data-scale: 0.5; /* Set via JavaScript: serverBytes / maxBytes */
  
  position: relative;
  flex-shrink: 0;
  width: var(--column-collapsed); /* 44px */
  min-height: calc(100vh - 160px);
  transition: width 350ms var(--ease-out-expo);
}

.server-column--expanded {
  width: var(--column-expanded); /* 580px */
}

/* "Guitar string" - thin vertical line behind pill */
.server-column:not(.server-column--expanded)::before {
  content: "";
  position: absolute;
  left: 50%;
  top: 0;
  bottom: 0;
  width: 1px;
  background: var(--column-bg);
  transform: translateX(-50%);
  z-index: 0;
}

.server-column__inner {
  height: 100%;
  display: flex;
  flex-direction: column;
  transition: transform 350ms var(--ease-out-subtle);
}

/* Offset down when collapsed to center the pill */
.server-column:not(.server-column--expanded) .server-column__inner {
  transform: translateY(calc(var(--column-collapsed) / 2));
}

/* THE PILL BUTTON */
.server-pill {
  display: flex;
  flex-direction: column;
  align-items: center;
  cursor: pointer;
  position: relative;
  border-radius: 99rem;
  font-size: var(--text-xs);
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  background: transparent;
  border: none;
  width: 100%;
  z-index: 1;
  outline: none;
}

.server-pill:hover {
  filter: brightness(0.95);
}

/* THE GRADIENT BACKGROUND - This creates the pill visual */
.server-pill::after {
  content: "";
  position: absolute;
  top: 0;
  left: 50%;
  transform: translateX(-50%);
  width: var(--column-collapsed);
  min-height: var(--column-collapsed);
  /* HEIGHT SCALES WITH DATA SIZE */
  height: calc(var(--column-collapsed) + var(--data-scale) * 50vh);
  max-height: 65vh;
  /* THE GRADIENT */
  background: linear-gradient(
    to bottom, 
    var(--server-color), 
    var(--column-bg) 90%
  );
  border-radius: 99rem;
  z-index: -1;
  transition: all 400ms var(--ease-out-overshoot);
}

/* Hide gradient when expanded */
.server-column--expanded .server-pill::after {
  opacity: 0;
  height: var(--column-collapsed);
}

/* Data size text */
.server-pill__data-size {
  width: var(--column-collapsed);
  height: var(--column-collapsed);
  display: grid;
  place-items: center;
  color: white;
  font-weight: 800;
  font-size: var(--text-xs);
  text-shadow: 0 1px 2px oklch(0% 0 0 / 20%);
}

.server-column--expanded .server-pill__data-size {
  display: none;
}

/* Server name - VERTICAL */
.server-pill__name {
  writing-mode: vertical-rl;
  white-space: nowrap;
  color: var(--ink-dark);
  padding: var(--space-2) 0;
  max-height: 35vh;
  overflow: hidden;
  text-overflow: ellipsis;
}

.server-column--expanded .server-pill__name {
  display: none;
}

/* Status dot */
.server-pill__status {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  background: var(--color-green);
  margin-top: var(--space-2);
}

.server-pill__status--disconnected {
  background: var(--ink-light);
}

.server-pill__status--connecting {
  background: var(--color-yellow);
  animation: pulse 1.5s ease infinite;
}

.server-column--expanded .server-pill__status {
  display: none;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.4; }
}
```

**Server Color Classes:**

```css
.server-column--sfmc-parent { --server-color: var(--color-blue-light); }
.server-column--sfmc-iberia { --server-color: var(--color-lime); }
.server-column--sfmc-crm { --server-color: var(--color-yellow); }
.server-column--sas-irr { --server-color: var(--color-aqua); }
.server-column--local { --server-color: var(--color-blue); }
.server-column--production { --server-color: var(--color-lime); }
.server-column--backup { --server-color: var(--ink-medium); }
```

**JavaScript for Data Scale:**

```javascript
// Calculate data scale for each server
const servers = [...]; // Your servers array
const maxBytes = Math.max(...servers.map(s => s.totalBytes));

servers.forEach(server => {
  const scale = server.totalBytes / maxBytes;
  // Apply as inline style: style={{ '--data-scale': scale }}
});
```

---

### 3. Server Column — EXPANDED STATE (File Browser)

When clicked, the pill expands to show the file browser.

**Visual Structure:**
```
┌─────────────────────────────────────────────────────────────────┐
│ ● SFMC_PARENT                                    [📊 2.4 GB]   │
│   mcvggxcbmhwb958-0f094sym15g0.ftp.marketingcloudops.com       │
├─────────────────────────────────────────────────────────────────┤
│ [←] [→] [↑]  / Import                               [🔄]       │
├─────────────────────────────────────────────────────────────────┤
│                                                                 │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ 📄  vendor_contacts_20241203.csv          12.4 MB • 2h ago  │ │
│ │     ✨ 45,230 rows • All headers valid • UTF-8              │ │
│ └─────────────────────────────────────────────────────────────┘ │
│                                                                 │
│ ┌─────────────────────────────────────────────────────────────┐ │
│ │ ⚠️  daily_events_20241203.csv    [EMPTY]     0 B • 6h ago   │ │ ← RED BG
│ │     🚨 File is empty (0 bytes)                              │ │
│ └─────────────────────────────────────────────────────────────┘ │
│                                                                 │
└─────────────────────────────────────────────────────────────────┘
```

**CSS:**

```css
.file-browser {
  display: none;
  flex-direction: column;
  flex: 1;
  background: white;
  border-radius: 12px;
  box-shadow: var(--shadow-lg);
  overflow: hidden;
  margin-top: var(--space-2);
}

.server-column--expanded .file-browser {
  display: flex;
}

.file-browser__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-4);
  background: linear-gradient(to bottom, var(--column-bg), white);
  border-bottom: 1px solid var(--ink-lighter);
}

.file-browser__title {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.file-browser__server-name {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-size: var(--text-md);
  font-weight: 800;
  color: var(--ink-darkest);
}

/* Colored dot before server name */
.file-browser__server-name::before {
  content: "●";
  color: var(--server-color);
}

.file-browser__host {
  font-size: var(--text-xs);
  color: var(--ink-medium);
  font-family: var(--font-mono);
}

.file-browser__toolbar {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  padding: var(--space-2) var(--space-4);
  background: var(--canvas-subtle);
  border-bottom: 1px solid var(--ink-lighter);
}

.file-browser__path {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 0.2em;
  font-family: var(--font-mono);
  font-size: var(--text-sm);
  background: white;
  padding: 0.4em 0.75em;
  border-radius: 6px;
  border: 1px solid var(--ink-lighter);
}

.file-browser__path-segment {
  color: var(--ink-medium);
  cursor: pointer;
}

.file-browser__path-segment:hover {
  color: var(--color-blue);
}

.file-browser__path-segment--current {
  color: var(--ink-darkest);
  font-weight: 600;
}

.file-browser__files {
  flex: 1;
  overflow-y: auto;
  padding: var(--space-2);
}
```

---

### 4. File Card

**Three States:**

| State | Background | Border | Icon BG |
|-------|------------|--------|---------|
| Normal | white | transparent | `--ink-lightest` |
| Critical (empty) | `color-mix(in srgb, var(--color-red) 6%, white)` | `color-mix(in srgb, var(--color-red) 30%, white)` | Red 15% |
| Warning (schema) | `color-mix(in srgb, var(--color-yellow) 10%, white)` | `color-mix(in srgb, var(--color-yellow) 40%, white)` | Yellow 25% |

**CSS:**

```css
.file-card {
  display: flex;
  align-items: flex-start;
  gap: var(--space-3);
  padding: var(--space-3);
  border-radius: 8px;
  cursor: pointer;
  transition: all 100ms ease;
  border: 1px solid transparent;
  margin-bottom: 2px;
}

.file-card:hover {
  background: var(--canvas-subtle);
}

/* CRITICAL STATE - Empty files */
.file-card--critical {
  background: color-mix(in srgb, var(--color-red) 6%, white);
  border-color: color-mix(in srgb, var(--color-red) 30%, white);
}

.file-card--critical:hover {
  background: color-mix(in srgb, var(--color-red) 10%, white);
}

/* WARNING STATE - Schema issues */
.file-card--warning {
  background: color-mix(in srgb, var(--color-yellow) 10%, white);
  border-color: color-mix(in srgb, var(--color-yellow) 40%, white);
}

.file-card--warning:hover {
  background: color-mix(in srgb, var(--color-yellow) 15%, white);
}

/* File Icon */
.file-card__icon {
  width: 40px;
  height: 40px;
  display: grid;
  place-items: center;
  border-radius: 8px;
  font-size: 20px;
  flex-shrink: 0;
}

.file-card__icon--folder {
  background: color-mix(in srgb, var(--color-yellow) 20%, white);
}

.file-card__icon--file {
  background: var(--ink-lightest);
}

.file-card__icon--critical {
  background: color-mix(in srgb, var(--color-red) 15%, white);
}

.file-card__icon--warning {
  background: color-mix(in srgb, var(--color-yellow) 25%, white);
}

/* File Info */
.file-card__info {
  flex: 1;
  min-width: 0;
}

.file-card__name-row {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.file-card__name {
  font-weight: 600;
  font-size: var(--text-base);
  color: var(--ink-darkest);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Issue Badge */
.file-card__badge {
  font-size: var(--text-xs);
  font-weight: 700;
  padding: 0.15em 0.5em;
  border-radius: 4px;
  text-transform: uppercase;
  flex-shrink: 0;
}

.file-card__badge--critical {
  background: var(--color-red);
  color: white;
}

.file-card__badge--warning {
  background: var(--color-yellow);
  color: var(--ink-darkest);
}

/* Meta row */
.file-card__meta {
  display: flex;
  gap: var(--space-3);
  font-size: var(--text-xs);
  color: var(--ink-medium);
  margin-top: 2px;
}

/* AI Insight row */
.file-card__ai-insight {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  margin-top: var(--space-2);
  padding: var(--space-2);
  background: color-mix(in srgb, var(--color-violet) 6%, white);
  border-radius: 6px;
  font-size: var(--text-xs);
  color: var(--ink-dark);
}

.file-card__ai-insight--error {
  background: color-mix(in srgb, var(--color-red) 8%, white);
  color: var(--color-red);
}
```

---

### 5. AI Panel

**Visual Structure:**
```
┌────────────────────────────────────┐
│ [✨] AI Insights              [✕] │  ← Violet gradient icon
├────────────────────────────────────┤
│                                    │
│ ┌────────────────────────────────┐ │
│ │ 🚨 2 empty files detected      │ │  ← Red left border (3px)
│ │                                │ │
│ │ daily_events_20241203.csv and  │ │
│ │ transaction_data.csv are 0 B   │ │
│ │                                │ │
│ │ [file chip] [file chip]        │ │  ← Mono font, gray bg
│ │                                │ │
│ │ [Contact Vendors]              │ │
│ └────────────────────────────────┘ │
│                                    │
├────────────────────────────────────┤
│ [Ask about your files...      ] ↑ │  ← Input with violet focus ring
└────────────────────────────────────┘
```

**CSS:**

```css
.ai-panel {
  position: fixed;
  right: 0;
  top: 0;
  bottom: 0;
  width: var(--ai-panel-width);
  background: linear-gradient(
    180deg, 
    color-mix(in srgb, var(--color-violet) 6%, white), 
    white
  );
  border-left: 1px solid color-mix(in srgb, var(--color-violet) 20%, var(--ink-lighter));
  transform: translateX(100%);
  transition: transform 300ms var(--ease-out-expo);
  z-index: 200;
  display: flex;
  flex-direction: column;
}

.ai-panel--open {
  transform: translateX(0);
}

.ai-panel__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: var(--space-4);
  border-bottom: 1px solid color-mix(in srgb, var(--color-violet) 15%, var(--ink-lighter));
}

.ai-panel__title {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  font-weight: 800;
  font-size: var(--text-md);
}

.ai-panel__icon {
  width: 28px;
  height: 28px;
  background: linear-gradient(135deg, var(--color-violet), oklch(60% 0.22 300));
  border-radius: 8px;
  display: grid;
  place-items: center;
  color: white;
  font-size: 14px;
}

.ai-panel__content {
  flex: 1;
  overflow-y: auto;
  padding: var(--space-3);
}

/* Insight Card */
.ai-insight {
  background: white;
  border: 1px solid var(--ink-lighter);
  border-radius: 10px;
  padding: var(--space-3);
  margin-bottom: var(--space-3);
  box-shadow: var(--shadow-sm);
  border-left: 3px solid var(--color-blue); /* Default */
}

.ai-insight--critical { border-left-color: var(--color-red); }
.ai-insight--warning { border-left-color: var(--color-yellow); }
.ai-insight--suggestion { border-left-color: var(--color-violet); }
.ai-insight--info { border-left-color: var(--color-blue); }

.ai-insight__title {
  font-weight: 700;
  font-size: var(--text-sm);
  color: var(--ink-darkest);
  margin-bottom: var(--space-2);
}

.ai-insight__description {
  font-size: var(--text-sm);
  color: var(--ink-dark);
  line-height: 1.5;
  margin-bottom: var(--space-2);
}

.ai-insight__files {
  display: flex;
  flex-wrap: wrap;
  gap: var(--space-1);
  margin-bottom: var(--space-2);
}

.ai-insight__file-chip {
  font-size: var(--text-xs);
  font-family: var(--font-mono);
  background: var(--canvas-subtle);
  padding: 0.2em 0.5em;
  border-radius: 4px;
  color: var(--ink-dark);
}

/* Input area */
.ai-panel__input {
  padding: var(--space-3);
  border-top: 1px solid color-mix(in srgb, var(--color-violet) 15%, var(--ink-lighter));
  background: white;
}

.ai-input-wrapper {
  display: flex;
  gap: var(--space-2);
  background: var(--canvas-subtle);
  border: 1px solid var(--ink-lighter);
  border-radius: 10px;
  padding: var(--space-1);
}

.ai-input-wrapper:focus-within {
  border-color: var(--color-violet);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--color-violet) 15%, transparent);
}

.ai-input {
  flex: 1;
  border: none;
  background: transparent;
  font-size: var(--text-sm);
  outline: none;
  padding: var(--space-2);
}

.ai-send-btn {
  background: linear-gradient(135deg, var(--color-violet), oklch(60% 0.22 300));
  border: none;
  color: white;
  padding: 0.5em;
  border-radius: 8px;
}
```

---

### 6. Status Bar

```css
.status-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: var(--space-2) var(--space-5);
  background: white;
  border-top: 1px solid var(--ink-lighter);
  font-size: var(--text-xs);
  color: var(--ink-medium);
  height: var(--status-bar-height);
}

.status-bar__section {
  display: flex;
  align-items: center;
  gap: var(--space-4);
}

.status-bar__item {
  display: flex;
  align-items: center;
  gap: var(--space-1);
}

.status-bar__dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
}

.status-bar__dot--connected { background: var(--color-green); }
.status-bar__dot--syncing { 
  background: var(--color-yellow); 
  animation: pulse 1.5s ease infinite;
}
.status-bar__dot--error { background: var(--color-red); }
```

---

### 7. Add Server Button

```css
.add-server-btn {
  width: var(--column-collapsed);
  min-height: 200px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  background: transparent;
  border: 2px dashed var(--ink-lighter);
  border-radius: 22px;
  cursor: pointer;
  transition: all 150ms ease;
  color: var(--ink-medium);
  font-size: var(--text-xs);
  font-weight: 600;
}

.add-server-btn:hover {
  border-color: var(--color-blue);
  color: var(--color-blue);
  background: color-mix(in srgb, var(--color-blue) 5%, white);
}

.add-server-btn__icon {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: var(--ink-lightest);
  display: grid;
  place-items: center;
  font-size: 18px;
}

.add-server-btn:hover .add-server-btn__icon {
  background: var(--color-blue);
  color: white;
}
```

---

## Icon Reference

| Element | Icon | Notes |
|---------|------|-------|
| Folder | 📁 | Always this emoji |
| File (normal) | 📄 | |
| File (empty/critical) | ⚠️ | Red warning |
| File (schema warning) | ⚡ | Yellow lightning |
| AI sparkle | ✨ | Used for AI features |
| Search | 🔍 | |
| Refresh | 🔄 | |
| Settings | ⚙️ | |
| Download/Sync | 📥 | |
| Error | 🚨 | Red siren |
| Suggestion | 💡 | Light bulb |
| Info | 📊 | Chart |

---

## Final Checklist

Before the UI is complete, verify each item:

- [ ] Logo has exactly 5 bars with heights: 8, 16, 12, 5, 10 pixels
- [ ] Logo bars are `--color-blue`
- [ ] Collapsed server columns show gradient pill background
- [ ] Pill gradient: `linear-gradient(to bottom, serverColor, bgColor 90%)`
- [ ] Pill height scales with `--data-scale` variable
- [ ] Server names in collapsed state are vertical (`writing-mode: vertical-rl`)
- [ ] Empty files have RED-tinted card background
- [ ] Schema warning files have YELLOW-tinted card background
- [ ] AI panel has violet-tinted gradient background
- [ ] AI insight cards have colored LEFT border (3px)
- [ ] All animations use specified easing functions
- [ ] All colors use OKLCH variables from tokens
- [ ] All fonts use system font stack
- [ ] All spacing uses `--space-*` variables

---

*This is the source of truth for Conduit's visual design. Follow it exactly.*