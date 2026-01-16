# CryptoDeck

A multi-view desktop dashboard for monitoring Discord, Telegram, and Twitter/X channels simultaneously.

![Electron](https://img.shields.io/badge/Electron-28-47848F?logo=electron)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5.3-3178C6?logo=typescript)
![License](https://img.shields.io/badge/License-MIT-green)

## Features

- **Multi-Platform Dashboard** - View Discord, Telegram, Twitter/X and web pages side by side
- **Flexible Grid Layout** - 12-column responsive grid with drag-and-drop customization
- **Session Isolation** - Each platform maintains separate cookies and authentication
- **Edit Mode** - Visual layout editor with resizable panels
- **Persistent Storage** - Channels and layouts are saved automatically
- **Zoom Controls** - Ctrl+/- to zoom, Ctrl+0 to reset
- **External Links** - Open in system browser automatically

## Installation

### Prerequisites

- Node.js 18+
- npm or yarn

### Setup

```bash
# Clone the repository
git clone https://github.com/0xGval/crypto_deck.git
cd crypto_deck

# Install dependencies
npm install

# Run in development mode
npm run dev

# Build for production
npm run build
```

## Usage

1. **Add a Channel** - Enter a URL (Discord, Telegram, Twitter, or any webpage) in the toolbar
2. **Arrange Layout** - Click "Modifica Layout" to enter edit mode
3. **Resize Panels** - Drag panel edges or corners to resize
4. **Move Panels** - Drag panels to reposition them on the grid
5. **Save Layout** - Press Ctrl+Enter or click "Applica" to save changes

### Keyboard Shortcuts

| Shortcut | Action |
|----------|--------|
| `Tab` | Toggle toolbar visibility |
| `Ctrl +` | Zoom in all views |
| `Ctrl -` | Zoom out all views |
| `Ctrl 0` | Reset zoom |
| `Esc` | Cancel edit mode |
| `Ctrl Enter` | Save layout changes |

## Tech Stack

- **Electron 28** - Desktop framework
- **React 18** - UI library
- **TypeScript 5.3** - Type safety
- **Tailwind CSS 3.4** - Styling
- **Vite 5** - Build tool
- **Electron Store** - Persistent storage

## Project Structure

```
src/
├── main/
│   ├── main.js              # Electron main process
│   ├── preload.js           # IPC bridge
│   └── discord-preload.js   # Discord-specific patches
└── renderer/
    ├── App.tsx              # Main React app
    ├── components/          # UI components
    ├── hooks/               # Custom React hooks
    ├── utils/               # Utility functions
    └── constants/           # Configuration
```

## Development

```bash
# Start development server
npm run dev

# Build renderer only
npm run build:renderer

# Build full application
npm run build
```

## Platform-Specific Notes

### Discord
- Anti-logout patch prevents session expiration
- CSS injection hides sidebars for fullscreen chat view

### Telegram
- Uses web.telegram.org for session support

### Twitter/X
- Supports both twitter.com and x.com domains

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.
