# Conduit

> AI-native SFTP client for Salesforce Marketing Cloud

![Conduit](https://img.shields.io/badge/version-0.1.0-blue)

Conduit is a modern, beautiful SFTP client designed specifically for Salesforce Marketing Cloud FTP servers. Built with Electron, React, and TypeScript, featuring a unique "gradient pill" UI inspired by Fizzy.

## Features

- 🎨 **Fizzy-inspired design** - Collapsed columns as gradient pills that scale with data size
- 🔌 **SFMC FTP support** - Connect to Marketing Cloud FTP servers
- 📁 **File browser** - Navigate directories with ease
- ⚠️ **Issue detection** - Automatically detects empty files and schema issues
- ✨ **AI insights** - Get intelligent analysis of your files (coming soon)
- 🎯 **Color-coded servers** - Visually distinguish between different servers

## Getting Started

### Prerequisites

- Node.js 18+
- npm 9+

### Installation

```bash
# Install dependencies
npm install

# Start in development mode
npm run dev
```

### Building

```bash
# Build for production
npm run build

# Package as desktop app
npm run build:electron
```

## Adding Your First Server

1. Click the "+" button to add a new server
2. Enter your SFMC FTP details:
   - **Server Name**: A friendly name (e.g., "SFMC_PARENT")
   - **Host**: Your SFMC FTP hostname (e.g., `mcvggxcbmhwb958-0f094sym15g0.ftp.marketingcloudops.com`)
   - **Port**: 22 (default)
   - **Username**: Your FTP username
   - **Password**: Your FTP password
3. Choose a color theme for the server
4. Click "Add Server"

## Architecture

```
src/
├── main/           # Electron main process
│   ├── index.ts    # Entry point, IPC handlers
│   ├── sftp.ts     # SFTP connection manager
│   └── database.ts # SQLite database
├── preload/        # Preload script for IPC
│   └── index.ts
└── renderer/       # React frontend
    ├── components/ # UI components
    ├── store/      # Zustand stores
    ├── types/      # TypeScript types
    └── assets/     # CSS tokens & styles
```

## Design System

Conduit follows a strict design system defined in `CONDUIT-DESIGN-SPEC.md`:

- **Colors**: OKLCH color system for perceptual uniformity
- **Typography**: System font stack
- **Spacing**: 4px base unit
- **Animations**: Custom easing curves for smooth interactions

## Future Roadmap

- [ ] Full AI integration with Claude API
- [ ] File transfer (upload/download)
- [ ] Support for additional server types (FileZilla-style)
- [ ] SSH key authentication
- [ ] File preview
- [ ] Transfer queue

## License

MIT
