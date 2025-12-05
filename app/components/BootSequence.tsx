'use client';

import { useEffect, useState } from 'react';
import { useProceduralAudio } from '@/hooks/useProceduralAudio';

interface BootSequenceProps {
  onComplete: () => void;
  duration?: number;
}

export default function BootSequence({ onComplete, duration = 3000 }: BootSequenceProps) {
  const [isVisible, setIsVisible] = useState(true);
  const { playBootBeep } = useProceduralAudio();

  useEffect(() => {
    // Play beep sound on mount
    playBootBeep();

    // Set timer for completion
    const timer = setTimeout(() => {
      setIsVisible(false);
      onComplete();
    }, duration);

    return () => clearTimeout(timer);
  }, [onComplete, duration, playBootBeep]);

  if (!isVisible) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-[10000] flex items-center justify-center bg-rhos-bg">
      <div className="text-center">
        <div className="boot-text text-4xl text-rhos-fg">
          <div className="mb-4">RH-OS v1.0</div>
          <div className="mb-2">SYSTEM BOOT</div>
          <div className="mb-2">LOADING...</div>
          <div className="text-2xl">████████████</div>
        </div>
      </div>
    </div>
  );
}
