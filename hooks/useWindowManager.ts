'use client';

import { useState, useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';
import { STORAGE_KEYS, WINDOW_DEFAULTS } from '@/lib/constants';

export interface WindowState {
  id: string;
  appId: string;
  title: string;
  position: { x: number; y: number };
  size: { width: number; height: number };
  isMinimized: boolean;
  isMaximized: boolean;
  normalPosition?: { x: number; y: number };
  normalSize?: { width: number; height: number };
  zIndex: number;
}

interface WindowManagerState {
  windows: WindowState[];
  nextZIndex: number;
}

interface SavedWindowPositions {
  [appId: string]: {
    x: number;
    y: number;
  };
}

/**
 * Custom hook for managing window state and operations
 * Handles window creation, positioning, focus, minimize/restore, and persistence
 */
export function useWindowManager() {
  const [state, setState] = useState<WindowManagerState>({
    windows: [],
    nextZIndex: 1,
  });

  const [savedPositions, setSavedPositions] = useLocalStorage<SavedWindowPositions>(
    STORAGE_KEYS.windowPositions,
    {}
  );

  /**
   * Generate a unique window ID
   */
  const generateId = useCallback(() => {
    return `window-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }, []);

  /**
   * Get default position for a new window
   */
  const getDefaultPosition = useCallback(
    (appId: string): { x: number; y: number } => {
      // Check if we have a saved position for this app
      if (savedPositions[appId]) {
        return savedPositions[appId];
      }

      // Calculate a cascading offset based on number of windows
      const offset = state.windows.length * 30;
      return {
        x: 100 + offset,
        y: 100 + offset,
      };
    },
    [savedPositions, state.windows.length]
  );

  /**
   * Open a new window
   */
  const openWindow = useCallback(
    (appId: string, title: string, size?: { width: number; height: number }) => {
      const id = generateId();
      const position = getDefaultPosition(appId);
      const windowSize = size || {
        width: WINDOW_DEFAULTS.defaultWidth,
        height: WINDOW_DEFAULTS.defaultHeight,
      };

      const newWindow: WindowState = {
        id,
        appId,
        title,
        position,
        size: windowSize,
        isMinimized: false,
        isMaximized: false,
        zIndex: state.nextZIndex,
      };

      setState((prev) => ({
        windows: [...prev.windows, newWindow],
        nextZIndex: prev.nextZIndex + 1,
      }));

      return id;
    },
    [generateId, getDefaultPosition, state.nextZIndex]
  );

  /**
   * Close a window
   */
  const closeWindow = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      windows: prev.windows.filter((w) => w.id !== id),
    }));
  }, []);

  /**
   * Minimize a window
   */
  const minimizeWindow = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      windows: prev.windows.map((w) =>
        w.id === id ? { ...w, isMinimized: true } : w
      ),
    }));
  }, []);

  /**
   * Restore a minimized window
   */
  const restoreWindow = useCallback((id: string) => {
    setState((prev) => {
      const maxZ = Math.max(...prev.windows.map((w) => w.zIndex), prev.nextZIndex);
      return {
        windows: prev.windows.map((w) =>
          w.id === id ? { ...w, isMinimized: false, zIndex: maxZ + 1 } : w
        ),
        nextZIndex: maxZ + 2,
      };
    });
  }, []);

  /**
   * Focus a window (bring to front)
   */
  const focusWindow = useCallback((id: string) => {
    setState((prev) => {
      const window = prev.windows.find((w) => w.id === id);
      if (!window || window.isMinimized) return prev;

      const maxZ = Math.max(...prev.windows.map((w) => w.zIndex));
      
      // Only update if not already on top
      if (window.zIndex === maxZ) return prev;

      return {
        ...prev,
        windows: prev.windows.map((w) =>
          w.id === id ? { ...w, zIndex: maxZ + 1 } : w
        ),
        nextZIndex: maxZ + 2,
      };
    });
  }, []);

  /**
   * Update window position
   */
  const updatePosition = useCallback(
    (id: string, position: { x: number; y: number }) => {
      setState((prev) => ({
        ...prev,
        windows: prev.windows.map((w) =>
          w.id === id ? { ...w, position } : w
        ),
      }));

      // Save position to localStorage
      const window = state.windows.find((w) => w.id === id);
      if (window) {
        setSavedPositions((prev) => ({
          ...prev,
          [window.appId]: position,
        }));
      }
    },
    [state.windows, setSavedPositions]
  );

  /**
   * Maximize a window
   */
  const maximizeWindow = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      windows: prev.windows.map((w) => {
        if (w.id === id && !w.isMaximized) {
          return {
            ...w,
            isMaximized: true,
            normalPosition: w.position,
            normalSize: w.size,
            position: { x: 0, y: 0 },
            size: { 
              width: window.innerWidth, 
              height: window.innerHeight - 48 // Account for taskbar
            },
          };
        }
        return w;
      }),
    }));
  }, []);

  /**
   * Restore a maximized window to normal size
   */
  const restoreMaximizedWindow = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      windows: prev.windows.map((w) => {
        if (w.id === id && w.isMaximized) {
          return {
            ...w,
            isMaximized: false,
            position: w.normalPosition || w.position,
            size: w.normalSize || w.size,
            normalPosition: undefined,
            normalSize: undefined,
          };
        }
        return w;
      }),
    }));
  }, []);

  /**
   * Get all minimized windows
   */
  const getMinimizedWindows = useCallback(() => {
    return state.windows.filter((w) => w.isMinimized);
  }, [state.windows]);

  /**
   * Get all visible (non-minimized) windows
   */
  const getVisibleWindows = useCallback(() => {
    return state.windows.filter((w) => !w.isMinimized);
  }, [state.windows]);

  return {
    windows: state.windows,
    visibleWindows: getVisibleWindows(),
    minimizedWindows: getMinimizedWindows(),
    openWindow,
    closeWindow,
    minimizeWindow,
    restoreWindow,
    focusWindow,
    updatePosition,
    maximizeWindow,
    restoreMaximizedWindow,
  };
}
