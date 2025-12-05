'use client';

import { useState, useEffect } from 'react';
import CustomCursor from './components/effects/CustomCursor';
import BootSequence from './components/BootSequence';
import { Desktop } from './components/Desktop';
import { StatusBar } from './components/StatusBar';
import { Window } from './components/Window';
import { useWindowManager } from '@/hooks/useWindowManager';
import { useProceduralAudio } from '@/hooks/useProceduralAudio';
import BrowserApp from './components/apps/BrowserApp';
import FileManagerApp from './components/apps/FileManagerApp';
import TodoApp from './components/apps/TodoApp';
import SettingsApp from './components/apps/SettingsApp';
import ClockApp from './components/apps/ClockApp';
import CalculatorApp from './components/apps/CalculatorApp';
import NotesApp from './components/apps/NotesApp';

const DEFAULT_WALLPAPER = 'https://img.freepik.com/free-vector/gradient-mountain-landscape_23-2149152831.jpg?semt=ais_se_enriched&w=740&q=80';

export default function Home() {
  const [bootComplete, setBootComplete] = useState(false);
  const [bgImageUrl, setBgImageUrl] = useState(DEFAULT_WALLPAPER);

  // Load background from localStorage on mount
  useState(() => {
    const stored = localStorage.getItem('desktop-bg');
    if (stored) {
      try {
        const parsed = JSON.parse(stored);
        setBgImageUrl(parsed || DEFAULT_WALLPAPER);
      } catch {
        setBgImageUrl(stored || DEFAULT_WALLPAPER);
      }
    }
  });

  // Listen for storage changes
  useState(() => {
    const handleStorageChange = () => {
      const stored = localStorage.getItem('desktop-bg');
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          setBgImageUrl(parsed || DEFAULT_WALLPAPER);
        } catch {
          setBgImageUrl(stored || DEFAULT_WALLPAPER);
        }
      }
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  });
  
  const {
    visibleWindows,
    minimizedWindows,
    openWindow,
    closeWindow,
    minimizeWindow,
    restoreWindow,
    focusWindow,
    updatePosition,
    maximizeWindow,
    restoreMaximizedWindow,
  } = useWindowManager();

  const { play: playSound } = useProceduralAudio();

  const handleBootComplete = () => {
    setBootComplete(true);
  };

  /**
   * Handle application launch from desktop icons
   */
  const handleLaunchApp = (appId: string, title: string) => {
    // Define default sizes for different applications
    const appSizes: Record<string, { width: number; height: number }> = {
      browser: { width: 700, height: 500 },
      files: { width: 800, height: 600 },
      todo: { width: 400, height: 550 },
      settings: { width: 500, height: 500 },
      clock: { width: 300, height: 150 },
      calculator: { width: 320, height: 400 },
      notes: { width: 500, height: 400 },
    };

    const size = appSizes[appId];
    openWindow(appId, title, size);
    playSound('windowAction');
  };

  /**
   * Render application content based on appId
   */
  const renderAppContent = (appId: string) => {
    switch (appId) {
      case 'browser':
        return <BrowserApp />;
      case 'files':
        return <FileManagerApp />;
      case 'todo':
        return <TodoApp />;
      case 'settings':
        return <SettingsApp />;
      case 'clock':
        return <ClockApp />;
      case 'calculator':
        return <CalculatorApp />;
      case 'notes':
        return <NotesApp />;
      default:
        return <div className="text-rhos-fg font-retro">Unknown Application</div>;
    }
  };

  return (
    <>
      {/* Global Background */}
      <div 
        className="fixed inset-0 z-0"
        style={{
          backgroundImage: `url(${bgImageUrl})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat',
        }}
      />

      <CustomCursor />
      
      {!bootComplete && <BootSequence onComplete={handleBootComplete} />}
      
      {bootComplete && (
        <>
          {/* Desktop Environment */}
          <div className="desktop-container min-h-screen pb-32 relative z-10">
            <Desktop onLaunchApp={handleLaunchApp} />

            {/* Render all visible windows */}
            {visibleWindows.map((window) => (
              <Window
                key={window.id}
                id={window.id}
                title={window.title}
                position={window.position}
                size={window.size}
                zIndex={window.zIndex}
                isMaximized={window.isMaximized}
                onClose={() => closeWindow(window.id)}
                onMinimize={() => minimizeWindow(window.id)}
                onMaximize={() => window.isMaximized ? restoreMaximizedWindow(window.id) : maximizeWindow(window.id)}
                onFocus={() => focusWindow(window.id)}
                onDragEnd={(position) => updatePosition(window.id, position)}
                onPlaySound={playSound}
              >
                {renderAppContent(window.appId)}
              </Window>
            ))}
          </div>

          {/* Taskbar at bottom */}
          <StatusBar
            minimizedWindows={minimizedWindows}
            onRestoreWindow={restoreWindow}
          />
        </>
      )}
    </>
  );
}
