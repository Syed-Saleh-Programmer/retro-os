'use client';

import { useCallback, useRef, useEffect } from 'react';

/**
 * Custom hook for procedural sound generation using Web Audio API
 * Generates retro-style sound effects without requiring audio files
 */
export function useProceduralAudio() {
  const audioContextRef = useRef<AudioContext | null>(null);

  // Initialize AudioContext on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const AudioContextClass = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      audioContextRef.current = new AudioContextClass();
    }

    return () => {
      if (audioContextRef.current) {
        audioContextRef.current.close();
      }
    };
  }, []);

  /**
   * Play a boot beep sound - ascending tone
   */
  const playBootBeep = useCallback((volume: number = 0.3) => {
    const ctx = audioContextRef.current;
    if (!ctx) return;

    const now = ctx.currentTime;
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    // Ascending beep: 400Hz -> 800Hz
    oscillator.frequency.setValueAtTime(400, now);
    oscillator.frequency.exponentialRampToValueAtTime(800, now + 0.1);

    // Envelope
    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(volume, now + 0.01);
    gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.15);

    oscillator.start(now);
    oscillator.stop(now + 0.15);
  }, []);

  /**
   * Play a key clack sound - short click with noise
   */
  const playKeyClack = useCallback((volume: number = 0.2) => {
    const ctx = audioContextRef.current;
    if (!ctx) return;

    const now = ctx.currentTime;
    
    // Create noise buffer for the "clack" sound
    const bufferSize = ctx.sampleRate * 0.05; // 50ms
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    
    // Generate filtered noise
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.1));
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    // Add a high-pass filter for sharper sound
    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 2000;

    const gainNode = ctx.createGain();
    
    noise.connect(filter);
    filter.connect(gainNode);
    gainNode.connect(ctx.destination);

    // Quick envelope for click sound
    gainNode.gain.setValueAtTime(volume, now);
    gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.05);

    noise.start(now);
    noise.stop(now + 0.05);
  }, []);

  /**
   * Play a window action sound - short blip
   */
  const playWindowAction = useCallback((volume: number = 0.3) => {
    const ctx = audioContextRef.current;
    if (!ctx) return;

    const now = ctx.currentTime;
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    // Quick blip: 600Hz
    oscillator.frequency.setValueAtTime(600, now);
    oscillator.type = 'square';

    // Sharp envelope
    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(volume, now + 0.005);
    gainNode.gain.exponentialRampToValueAtTime(0.01, now + 0.08);

    oscillator.start(now);
    oscillator.stop(now + 0.08);
  }, []);

  /**
   * Play a shutdown sound - descending tone with reverb effect
   */
  const playShutdown = useCallback((volume: number = 0.3) => {
    const ctx = audioContextRef.current;
    if (!ctx) return;

    const now = ctx.currentTime;
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    // Descending tone: 800Hz -> 100Hz
    oscillator.frequency.setValueAtTime(800, now);
    oscillator.frequency.exponentialRampToValueAtTime(100, now + 1.5);
    oscillator.type = 'sine';

    // Long fade out
    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(volume, now + 0.1);
    gainNode.gain.exponentialRampToValueAtTime(0.01, now + 1.5);

    oscillator.start(now);
    oscillator.stop(now + 1.5);
  }, []);

  /**
   * Generic play function that maps sound names to generators
   */
  const play = useCallback((soundName: string, volume: number = 0.3) => {
    switch (soundName) {
      case 'bootBeep':
        playBootBeep(volume);
        break;
      case 'keyClack':
        playKeyClack(volume);
        break;
      case 'windowAction':
        playWindowAction(volume);
        break;
      case 'shutdown':
        playShutdown(volume);
        break;
      default:
        console.warn(`Unknown sound: ${soundName}`);
    }
  }, [playBootBeep, playKeyClack, playWindowAction, playShutdown]);

  return {
    play,
    playBootBeep,
    playKeyClack,
    playWindowAction,
    playShutdown,
  };
}
