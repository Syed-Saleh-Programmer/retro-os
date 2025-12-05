'use client';

import { useState, useCallback, useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { useLocalStorage } from '@/hooks/useLocalStorage';

interface DesktopIcon {
  id: string;
  appId: string;
  title: string;
  icon: string;
}

interface DesktopProps {
  onLaunchApp: (appId: string, title: string) => void;
}

const DESKTOP_ICONS: DesktopIcon[] = [
  { id: 'browser', appId: 'browser', title: 'Browser', icon: '🌐' },
  { id: 'files', appId: 'files', title: 'Files', icon: '📁' },
  { id: 'todo', appId: 'todo', title: 'Tasks', icon: '✓' },
  { id: 'settings', appId: 'settings', title: 'Settings', icon: '⚙️' },
  { id: 'clock', appId: 'clock', title: 'Clock', icon: '⏰' },
  { id: 'calculator', appId: 'calculator', title: 'Calculator', icon: '🔢' },
  { id: 'notes', appId: 'notes', title: 'Notes', icon: '📝' },
];

/**
 * Desktop component with dock-style app launcher at the bottom
 * Uses framer-motion for smooth macOS-style magnification
 */
const DEFAULT_WALLPAPER = 'https://img.freepik.com/free-vector/gradient-mountain-landscape_23-2149152831.jpg?semt=ais_se_enriched&w=740&q=80';

export function Desktop({ onLaunchApp }: DesktopProps) {
  const mouseX = useMotionValue(Infinity);
  const [, setHoveredIcon] = useState<string | null>(null);
  const [bgImageUrl] = useLocalStorage('desktop-bg', DEFAULT_WALLPAPER);

  /**
   * Handle icon click - launch immediately
   */
  const handleIconClick = useCallback(
    (icon: DesktopIcon) => {
      onLaunchApp(icon.appId, icon.title);
    },
    [onLaunchApp]
  );

  return (
    <>
      <div className="w-full h-full relative" />

      {/* Modern macOS-style Dock with glossy effect */}
      <motion.div 
        className="fixed bottom-4 left-1/2 transform -translate-x-1/2 z-40"
        onMouseMove={(e) => mouseX.set(e.pageX)}
        onMouseLeave={() => mouseX.set(Infinity)}
        onContextMenu={(e) => e.stopPropagation()}
      >
        <div 
          className="px-3 rounded-2xl shadow-2xl relative overflow-visible"
          style={{
            height: '68px',
            background: 'linear-gradient(180deg, rgba(255, 255, 255, 0.25) 0%, rgba(255, 255, 255, 0.1) 50%, rgba(255, 255, 255, 0.05) 100%)',
            backdropFilter: 'blur(40px)',
            WebkitBackdropFilter: 'blur(40px)',
            border: '1px solid rgba(255, 255, 255, 0.3)',
            borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4), inset 0 1px 0 rgba(255, 255, 255, 0.3)',
          }}
        >
          {/* Glossy highlight */}
          <div 
            className="absolute inset-x-0 top-0 h-1/2 rounded-t-2xl pointer-events-none"
            style={{
              background: 'linear-gradient(180deg, rgba(255, 255, 255, 0.4) 0%, rgba(255, 255, 255, 0) 100%)',
            }}
          />
          
          <div className="flex items-center gap-1 h-full relative">
            {DESKTOP_ICONS.map((icon) => (
              <DockIcon
                key={icon.id}
                icon={icon}
                mouseX={mouseX}
                onLaunchApp={handleIconClick}
                onHover={setHoveredIcon}
              />
            ))}
          </div>
        </div>
      </motion.div>
    </>
  );
}

/**
 * Individual dock icon with framer-motion animations
 */
interface DockIconProps {
  icon: DesktopIcon;
  mouseX: ReturnType<typeof useMotionValue<number>>;
  onLaunchApp: (icon: DesktopIcon) => void;
  onHover: (id: string | null) => void;
}

function DockIcon({ icon, mouseX, onLaunchApp, onHover }: DockIconProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [isHovered, setIsHovered] = useState(false);

  const distance = useTransform(mouseX, (val: number) => {
    const bounds = ref.current?.getBoundingClientRect() ?? { x: 0, width: 0 };
    return val - bounds.x - bounds.width / 2;
  });

  // Smoother, more responsive animation curves
  const widthSync = useTransform(distance, [-200, -100, 0, 100, 200], [52, 70, 95, 70, 52]);
  const width = useSpring(widthSync, { 
    mass: 0.1, 
    stiffness: 300, 
    damping: 20,
    restDelta: 0.001
  });

  const heightSync = useTransform(distance, [-200, -100, 0, 100, 200], [52, 70, 95, 70, 52]);
  const height = useSpring(heightSync, { 
    mass: 0.1, 
    stiffness: 300, 
    damping: 20,
    restDelta: 0.001
  });

  const ySync = useTransform(distance, [-200, -100, 0, 100, 200], [0, -10, -30, -10, 0]);
  const y = useSpring(ySync, { 
    mass: 0.1, 
    stiffness: 300, 
    damping: 20,
    restDelta: 0.001
  });

  const scaleSync = useTransform(distance, [-200, -100, 0, 100, 200], [1, 1.02, 1.08, 1.02, 1]);
  const scale = useSpring(scaleSync, { 
    mass: 0.1, 
    stiffness: 300, 
    damping: 20,
    restDelta: 0.001
  });

  return (
    <motion.div
      ref={ref}
      className="relative flex items-center justify-center"
      style={{
        width: '52px',
        height: '100%',
      }}
      onMouseEnter={() => {
        setIsHovered(true);
        onHover(icon.id);
      }}
      onMouseLeave={() => {
        setIsHovered(false);
        onHover(null);
      }}
    >
      {/* Tooltip */}
      {isHovered && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 10 }}
          transition={{ duration: 0.15 }}
          className="absolute bottom-full mb-3 px-3 py-1.5 rounded-lg whitespace-nowrap pointer-events-none shadow-xl z-50"
          style={{
            background: 'rgba(50, 50, 50, 0.95)',
            backdropFilter: 'blur(10px)',
          }}
        >
          <div className="text-white text-xs font-medium">
            {icon.title}
          </div>
          {/* Tooltip arrow */}
          <div 
            className="absolute top-full left-1/2 transform -translate-x-1/2"
            style={{
              width: 0,
              height: 0,
              borderLeft: '4px solid transparent',
              borderRight: '4px solid transparent',
              borderTop: '4px solid rgba(50, 50, 50, 0.95)',
            }}
          />
        </motion.div>
      )}

      {/* Icon */}
      <motion.button
        onClick={() => onLaunchApp(icon)}
        className="flex items-center justify-center rounded-xl focus:outline-none relative"
        style={{
          width,
          height,
          y,
        }}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.9 }}
        transition={{ 
          type: 'spring', 
          stiffness: 400, 
          damping: 25,
          mass: 0.5
        }}
        aria-label={`Launch ${icon.title}`}
      >
        <motion.span 
          className="modern-icon"
          style={{
            fontSize: useTransform(width, (w) => w * 0.68),
            scale,
          }}
        >
          {icon.icon}
        </motion.span>
      </motion.button>
      
      {/* Active indicator dot */}
      <div 
        className="absolute bottom-1 w-1 h-1 rounded-full bg-white opacity-0"
        style={{
          opacity: 0, // Will be shown for running apps
        }}
      />
    </motion.div>
  );
}
