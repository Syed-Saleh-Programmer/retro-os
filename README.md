# Desktop OS

A modern, macOS-inspired web-based operating system built with Next.js, React, and TypeScript. Features a clean, minimal interface with a dock-style launcher, window management, and multiple built-in applications.

## Features

### Window Management
- Draggable, resizable windows with macOS-style traffic light controls
- Minimize, maximize, and close functionality
- Multi-window support with z-index management
- Smooth animations powered by Framer Motion

### Built-in Applications
- **Browser** - Web browser with navigation, history, and quick links
- **File Manager** - Create, edit, and manage text files with multiple format support
- **Tasks** - Clean todo list with filtering and local storage persistence
- **Settings** - Customize desktop wallpaper with presets or custom URLs
- **Clock** - Real-time clock with date display
- **Calculator** - Functional calculator with basic operations
- **Notes** - Simple note-taking app with auto-save

### User Interface
- Modern, clean design with light theme
- macOS-inspired dock with magnification effects
- Custom cursor with smooth tracking
- Responsive design with viewport scaling
- Custom wallpaper support

## Tech Stack

- **Next.js 16.0.7** - React framework with App Router
- **React 19.2.0** - UI library
- **TypeScript 5** - Type safety
- **Tailwind CSS 4** - Utility-first styling
- **Framer Motion** - Smooth animations
- **Inter Font** - Modern typography

## Getting Started

Install dependencies:

```bash
npm install
```

Run the development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) to view the application.

## Project Structure

```
retro-horror-os/
├── app/
│   ├── components/
│   │   ├── apps/           # Application components
│   │   ├── effects/        # Visual effects (cursor, overlays)
│   │   ├── Desktop.tsx     # Desktop and dock
│   │   ├── StatusBar.tsx   # Top status bar
│   │   └── Window.tsx      # Window component
│   ├── globals.css         # Global styles
│   ├── layout.tsx          # Root layout
│   └── page.tsx            # Main page
├── hooks/
│   ├── useWindowManager.ts # Window state management
│   └── useLocalStorage.ts  # Local storage hook
└── lib/
    └── constants.ts        # App constants
```

## Development

Build for production:

```bash
npm run build
```

Start production server:

```bash
npm start
```

Lint code:

```bash
npm run lint
```

## Features in Detail

### Window System
Each window is draggable, can be minimized to the status bar, maximized to fullscreen, or closed. Windows maintain their position and size, with smooth animations for all interactions.

### Dock
The dock features macOS-style magnification on hover, with smooth physics-based animations. Click any icon to launch the corresponding application.

### Local Storage
User data (notes, files, todos, settings) persists across sessions using browser local storage.

### Custom Cursor
A custom cursor replaces the default pointer, providing a unique visual experience while maintaining full functionality.

## Browser Compatibility

Works best in modern browsers with support for:
- CSS Grid and Flexbox
- ES6+ JavaScript
- Local Storage API
- CSS backdrop-filter

## License

MIT
