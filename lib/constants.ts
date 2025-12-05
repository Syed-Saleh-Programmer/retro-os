// Color palette constants
export const COLORS = {
  foreground: '#19FF17',
  background: '#000000',
} as const;

// Timing constants (in milliseconds)
export const TIMING = {
  bootSequenceDuration: 3000,
  shutdownSequenceDuration: 5000,
  glitchMinInterval: 5000,
  glitchMaxInterval: 20000,
  glitchDuration: 100,
  notesAutoSaveDebounce: 500,
  clockUpdateInterval: 1000,
} as const;

// Window defaults
export const WINDOW_DEFAULTS = {
  minWidth: 300,
  minHeight: 200,
  defaultWidth: 400,
  defaultHeight: 300,
  titleBarHeight: 30,
  minVisibleArea: 50, // Minimum pixels of title bar that must remain visible
} as const;

// localStorage keys
export const STORAGE_KEYS = {
  notesContent: 'rhos-notes-content',
  windowPositions: 'rhos-window-positions',
} as const;

// Audio file paths
export const AUDIO_FILES = {
  bootBeep: '/sounds/boot-beep.mp3',
  keyClack: '/sounds/key-clack.mp3',
  windowAction: '/sounds/window-action.mp3',
  shutdown: '/sounds/shutdown.mp3',
} as const;

// System information
export const SYSTEM_INFO = {
  version: 'v1.0',
  name: 'RH-OS',
} as const;
