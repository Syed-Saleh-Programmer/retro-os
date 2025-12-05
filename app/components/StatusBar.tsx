'use client';

import { useEffect, useState } from 'react';
import { SYSTEM_INFO } from '@/lib/constants';

interface MinimizedWindow {
  id: string;
  title: string;
  appId: string;
}

interface StatusBarProps {
  minimizedWindows: MinimizedWindow[];
  onRestoreWindow: (id: string) => void;
  version?: string;
}

/**
 * Taskbar component at the bottom displaying minimized windows, time, and date
 */
export function StatusBar({
  minimizedWindows,
  onRestoreWindow,
  version = SYSTEM_INFO.version,
}: StatusBarProps) {
  const [currentTime, setCurrentTime] = useState(new Date());

  /**
   * Update time every second
   */
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      second: '2-digit',
      hour12: false 
    });
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div 
      className="status-bar fixed bottom-0 left-0 right-0 z-50"
      style={{
        background: 'rgba(30, 30, 30, 0.8)',
        backdropFilter: 'blur(40px)',
        WebkitBackdropFilter: 'blur(40px)',
        borderTop: '1px solid rgba(255, 255, 255, 0.1)',
      }}
    >
      <div className="flex items-center justify-between px-6 py-1.5 h-8">
        {/* Left side - System info */}
        <div className="flex items-center gap-3">
          <span className="text-white text-xs font-medium">
            🍎
          </span>
          <span className="text-white text-xs font-medium">
            {SYSTEM_INFO.name}
          </span>
        </div>

        {/* Center - Minimized windows */}
        <div className="flex items-center gap-2 flex-1 justify-center">
          {minimizedWindows.map((window) => (
            <button
              key={window.id}
              onClick={() => onRestoreWindow(window.id)}
              className="
                px-3 py-1 
                rounded-md
                text-white 
                text-xs 
                font-medium
                hover:bg-white hover:bg-opacity-10
                transition-all
              "
              style={{
                background: 'rgba(255, 255, 255, 0.05)',
              }}
              aria-label={`Restore ${window.title}`}
              title={`Restore ${window.title}`}
            >
              {window.title}
            </button>
          ))}
        </div>

        {/* Right side - Time and Date */}
        <div className="flex items-center gap-4">
          <div className="text-white text-xs font-medium">
            {formatDate(currentTime)}
          </div>
          <div className="text-white text-xs font-medium">
            {formatTime(currentTime)}
          </div>
        </div>
      </div>
    </div>
  );
}
