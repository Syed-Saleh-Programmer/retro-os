# Audio Files

This directory contains sound effects for the RH-OS interface.

## Required Files

The following audio files need to be added to this directory:

1. **boot-beep.mp3** - Low-fidelity beeping sound played during boot sequence
2. **key-clack.mp3** - Keyboard clack sound for typing in Calculator and Notes
3. **window-action.mp3** - Static burst sound for window open/close/minimize actions
4. **shutdown.mp3** - Shutdown sequence sound effect

## Audio Specifications

- Format: MP3
- Quality: Low-fidelity (8-bit or heavily compressed for retro aesthetic)
- Duration: Short (< 1 second for most effects)
- Volume: Normalized to prevent clipping

## Placeholder Files

Until actual audio files are provided, the application will gracefully handle missing audio files by:
- Logging warnings to console
- Continuing normal operation without sound
- Not displaying errors to users
