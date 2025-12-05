'use client';

import { useState, useRef, useEffect, useCallback, ReactNode } from 'react';
import { WINDOW_DEFAULTS } from '@/lib/constants';

interface WindowProps {
  id: string;
  title: string;
  position: { x: number; y: number };
  size: { width: number; height: number };
  zIndex: number;
  isMaximized?: boolean;
  onClose: () => void;
  onMinimize: () => void;
  onMaximize: () => void;
  onFocus: () => void;
  onDragEnd: (position: { x: number; y: number }) => void;
  onPlaySound: (soundKey: string) => void;
  children: ReactNode;
}

/**
 * Reusable draggable window component with title bar and controls
 * Supports drag functionality, minimize/close actions, and sound effects
 */
export function Window({
  id,
  title,
  position,
  size,
  zIndex,
  isMaximized = false,
  onClose,
  onMinimize,
  onMaximize,
  onFocus,
  onDragEnd,
  onPlaySound,
  children,
}: WindowProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [currentPosition, setCurrentPosition] = useState(position);
  const windowRef = useRef<HTMLDivElement>(null);

  // Update position when prop changes
  useEffect(() => {
    setCurrentPosition(position);
  }, [position]);

  /**
   * Constrain position to viewport boundaries
   */
  const constrainPosition = useCallback(
    (pos: { x: number; y: number }): { x: number; y: number } => {
      const minVisible = WINDOW_DEFAULTS.minVisibleArea;
      const maxX = window.innerWidth - minVisible;
      const maxY = window.innerHeight - WINDOW_DEFAULTS.titleBarHeight;

      return {
        x: Math.max(-size.width + minVisible, Math.min(pos.x, maxX)),
        y: Math.max(0, Math.min(pos.y, maxY)),
      };
    },
    [size.width]
  );

  /**
   * Handle mouse down on title bar - start dragging
   */
  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      // Only drag if clicking on title bar, not buttons
      if ((e.target as HTMLElement).closest('button')) {
        return;
      }

      // Don't allow dragging if maximized
      if (isMaximized) {
        return;
      }

      e.preventDefault();
      onFocus();

      const rect = windowRef.current?.getBoundingClientRect();
      if (rect) {
        setDragOffset({
          x: e.clientX - rect.left,
          y: e.clientY - rect.top,
        });
        setIsDragging(true);
      }
    },
    [onFocus, isMaximized]
  );

  /**
   * Handle mouse move - update window position while dragging
   */
  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      const newPosition = constrainPosition({
        x: e.clientX - dragOffset.x,
        y: e.clientY - dragOffset.y,
      });
      setCurrentPosition(newPosition);
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      onDragEnd(currentPosition);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [isDragging, dragOffset, constrainPosition, onDragEnd, currentPosition]);

  /**
   * Handle minimize button click
   */
  const handleMinimize = useCallback(() => {
    onPlaySound('windowAction');
    onMinimize();
  }, [onMinimize, onPlaySound]);

  /**
   * Handle maximize/restore button click
   */
  const handleMaximize = useCallback(() => {
    onPlaySound('windowAction');
    onMaximize();
  }, [onMaximize, onPlaySound]);

  /**
   * Handle close button click
   */
  const handleClose = useCallback(() => {
    onPlaySound('windowAction');
    onClose();
  }, [onClose, onPlaySound]);

  /**
   * Handle window click - bring to focus
   */
  const handleWindowClick = useCallback(() => {
    onFocus();
  }, [onFocus]);

  return (
    <div
      ref={windowRef}
      className="absolute flex flex-col rounded-xl overflow-hidden"
      style={{
        left: `${currentPosition.x}px`,
        top: `${currentPosition.y}px`,
        width: `${size.width}px`,
        height: `${size.height}px`,
        zIndex,
        cursor: isDragging ? 'grabbing' : 'default',
        background: 'rgba(255, 255, 255, 0.98)',
        backdropFilter: 'blur(40px)',
        WebkitBackdropFilter: 'blur(40px)',
        boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3), 0 0 0 0.5px rgba(0, 0, 0, 0.1)',
      }}
      onClick={handleWindowClick}
    >
      {/* Title Bar */}
      <div
        className="window-titlebar px-4 py-2.5 flex items-center justify-between select-none"
        style={{
          height: `${WINDOW_DEFAULTS.titleBarHeight}px`,
          cursor: isMaximized ? 'default' : (isDragging ? 'grabbing' : 'grab'),
          background: 'rgba(248, 248, 248, 0.95)',
          borderBottom: '1px solid rgba(0, 0, 0, 0.08)',
        }}
        onMouseDown={handleMouseDown}
      >
        {/* macOS-style traffic lights */}
        <div className="flex gap-2 relative z-10">
          <button
            onClick={handleClose}
            className="w-3 h-3 rounded-full hover:brightness-95 transition-all flex items-center justify-center group"
            style={{ backgroundColor: '#FF5F57' }}
            aria-label="Close"
            title="Close"
          >
            <span className="text-[7px] opacity-0 group-hover:opacity-100 transition-opacity text-black font-bold leading-none">✕</span>
          </button>
          <button
            onClick={handleMinimize}
            className="w-3 h-3 rounded-full hover:brightness-95 transition-all flex items-center justify-center group"
            style={{ backgroundColor: '#FEBC2E' }}
            aria-label="Minimize"
            title="Minimize"
          >
            <span className="text-[7px] opacity-0 group-hover:opacity-100 transition-opacity text-black font-bold leading-none">−</span>
          </button>
          <button
            onClick={handleMaximize}
            className="w-3 h-3 rounded-full hover:brightness-95 transition-all flex items-center justify-center group"
            style={{ backgroundColor: '#28C840' }}
            aria-label={isMaximized ? "Restore" : "Maximize"}
            title={isMaximized ? "Restore" : "Maximize"}
          >
            <span className="text-[7px] opacity-0 group-hover:opacity-100 transition-opacity text-black font-bold leading-none">{isMaximized ? '◱' : '◻'}</span>
          </button>
        </div>
        
        <span className="absolute left-1/2 transform -translate-x-1/2 text-xs font-medium text-gray-700">
          {title}
        </span>
        
        <div className="w-16" /> {/* Spacer for centering */}
      </div>

      {/* Content Area */}
      <div 
        className="window-content flex-1 overflow-auto"
        style={{
          background: '#ffffff',
        }}
      >
        {children}
      </div>
    </div>
  );
}
