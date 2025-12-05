'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import { useLocalStorage } from '@/hooks/useLocalStorage';
import { useProceduralAudio } from '@/hooks/useProceduralAudio';
import { STORAGE_KEYS, TIMING } from '@/lib/constants';

export default function NotesApp() {
  const { play: playSound } = useProceduralAudio();
  const [savedContent, setSavedContent] = useLocalStorage<string>(
    STORAGE_KEYS.notesContent,
    ''
  );
  const [content, setContent] = useState<string>(savedContent);
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Load saved content on mount
  useEffect(() => {
    setContent(savedContent);
  }, [savedContent]);

  /**
   * Handle content change with debounced auto-save
   */
  const handleContentChange = useCallback(
    (e: React.ChangeEvent<HTMLTextAreaElement>) => {
      const newContent = e.target.value;
      setContent(newContent);

      // Clear existing debounce timer
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }

      // Set new debounce timer for auto-save
      debounceTimerRef.current = setTimeout(() => {
        try {
          setSavedContent(newContent);
        } catch (error) {
          console.warn('Failed to save notes content:', error);
        }
      }, TIMING.notesAutoSaveDebounce);
    },
    [setSavedContent]
  );

  /**
   * Handle keypress events to play sound effect
   */
  const handleKeyPress = useCallback(() => {
    playSound('keyClack', 0.2);
  }, [playSound]);

  // Cleanup debounce timer on unmount
  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, []);

  return (
    <div className="flex flex-col h-full bg-white">
      <textarea
        value={content}
        onChange={handleContentChange}
        onKeyDown={handleKeyPress}
        className="
          w-full h-full
          bg-white text-gray-900
          p-6
          resize-none
          focus:outline-none
          placeholder:text-gray-400
          text-base
          leading-relaxed
        "
        placeholder="Start typing..."
        spellCheck={true}
      />
    </div>
  );
}
