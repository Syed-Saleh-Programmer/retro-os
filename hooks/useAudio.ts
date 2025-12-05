'use client';

import { useEffect, useRef, useCallback, useState } from 'react';

interface AudioCache {
  [key: string]: HTMLAudioElement;
}

/**
 * Custom hook for managing Web Audio API with preloading and error handling
 * Provides methods to play sound effects with low latency
 */
export function useAudio(audioFiles: Record<string, string>) {
  const audioCache = useRef<AudioCache>({});
  const [isSupported] = useState<boolean>(() => {
    return typeof window !== 'undefined' && typeof Audio !== 'undefined';
  });

  // Preload audio files on mount
  useEffect(() => {
    if (!isSupported) {
      return;
    }

    // Preload all audio files
    Object.entries(audioFiles).forEach(([key, path]) => {
      try {
        const audio = new Audio(path);
        audio.preload = 'auto';
        
        // Handle loading errors
        audio.addEventListener('error', (e) => {
          console.warn(`Failed to load audio file: ${path}`, e);
        });

        audioCache.current[key] = audio;
      } catch (error) {
        console.warn(`Error creating audio element for ${path}:`, error);
      }
    });

    // Cleanup function
    return () => {
      Object.values(audioCache.current).forEach((audio) => {
        audio.pause();
        audio.src = '';
      });
      audioCache.current = {};
    };
  }, [audioFiles, isSupported]);

  /**
   * Play a sound effect by key
   * @param key - The key of the audio file to play
   * @param volume - Volume level (0-1), defaults to 1
   */
  const play = useCallback((key: string, volume: number = 1) => {
    if (!isSupported) {
      return;
    }

    const audio = audioCache.current[key];
    
    if (!audio) {
      console.warn(`Audio file not found for key: ${key}`);
      return;
    }

    try {
      // Clone the audio element to allow overlapping sounds
      const soundEffect = audio.cloneNode() as HTMLAudioElement;
      soundEffect.volume = Math.max(0, Math.min(1, volume));
      
      // Play the sound
      const playPromise = soundEffect.play();
      
      // Handle play promise (required for some browsers)
      if (playPromise !== undefined) {
        playPromise.catch((error) => {
          console.warn(`Error playing audio ${key}:`, error);
        });
      }

      // Clean up after playing
      soundEffect.addEventListener('ended', () => {
        soundEffect.src = '';
      });
    } catch (error) {
      console.warn(`Error playing audio ${key}:`, error);
    }
  }, [isSupported]);

  /**
   * Stop all currently playing sounds
   */
  const stopAll = useCallback(() => {
    if (!isSupported) {
      return;
    }

    Object.values(audioCache.current).forEach((audio) => {
      audio.pause();
      audio.currentTime = 0;
    });
  }, [isSupported]);

  return { play, stopAll, isSupported };
}
