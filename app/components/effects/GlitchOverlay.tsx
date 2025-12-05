'use client';

import { useEffect, useState } from 'react';

interface GlitchBlock {
  id: number;
  x: number;
  y: number;
  width: number;
  height: number;
}

const GARBAGE_CHARS = ['█', '▓', '░', '▒'];
const GLITCH_DURATION = 100; // milliseconds
const MIN_INTERVAL = 5000; // 5 seconds
const MAX_INTERVAL = 20000; // 20 seconds

export default function GlitchOverlay() {
  const [glitchBlock, setGlitchBlock] = useState<GlitchBlock | null>(null);

  useEffect(() => {
    let timeoutId: NodeJS.Timeout;
    let glitchTimeoutId: NodeJS.Timeout;
    const corruptedElements: Array<{ element: HTMLElement; originalText: string }> = [];

    const triggerGlitch = () => {
      // Generate random position and size for static block
      const x = Math.random() * (window.innerWidth - 200);
      const y = Math.random() * (window.innerHeight - 200);
      const width = Math.random() * 150 + 50; // 50-200px
      const height = Math.random() * 150 + 50; // 50-200px

      const block: GlitchBlock = {
        id: Date.now(),
        x,
        y,
        width,
        height,
      };

      setGlitchBlock(block);

      // Corrupt random text elements
      corruptText();

      // Remove glitch after duration
      glitchTimeoutId = setTimeout(() => {
        setGlitchBlock(null);
        restoreText();
      }, GLITCH_DURATION);
    };

    const corruptText = () => {
      // Select all text nodes that are not in input/textarea elements
      const walker = document.createTreeWalker(
        document.body,
        NodeFilter.SHOW_TEXT,
        {
          acceptNode: (node) => {
            const parent = node.parentElement;
            if (!parent) return NodeFilter.FILTER_REJECT;
            
            // Skip input elements, textareas, and script/style tags
            const tagName = parent.tagName.toLowerCase();
            if (
              tagName === 'input' ||
              tagName === 'textarea' ||
              tagName === 'script' ||
              tagName === 'style'
            ) {
              return NodeFilter.FILTER_REJECT;
            }

            // Only accept nodes with actual text content
            const text = node.textContent?.trim() || '';
            if (text.length < 3) return NodeFilter.FILTER_REJECT;

            return NodeFilter.FILTER_ACCEPT;
          },
        }
      );

      const textNodes: Node[] = [];
      let currentNode = walker.nextNode();
      while (currentNode) {
        textNodes.push(currentNode);
        currentNode = walker.nextNode();
      }

      // Select 2-5 random text nodes to corrupt
      const numToCorrupt = Math.min(
        Math.floor(Math.random() * 4) + 2, // 2-5
        textNodes.length
      );

      const selectedNodes = [];
      for (let i = 0; i < numToCorrupt; i++) {
        const randomIndex = Math.floor(Math.random() * textNodes.length);
        selectedNodes.push(textNodes[randomIndex]);
        textNodes.splice(randomIndex, 1);
      }

      // Corrupt each selected node
      selectedNodes.forEach((node) => {
        const parent = node.parentElement;
        if (!parent || !node.textContent) return;

        const originalText = node.textContent;
        const textLength = originalText.length;
        
        // Replace 2-5 random characters
        const numCharsToReplace = Math.min(
          Math.floor(Math.random() * 4) + 2, // 2-5
          textLength
        );

        let corruptedText = originalText;
        const positions = new Set<number>();
        
        // Generate unique random positions
        while (positions.size < numCharsToReplace) {
          positions.add(Math.floor(Math.random() * textLength));
        }

        // Replace characters at selected positions
        const chars = corruptedText.split('');
        positions.forEach((pos) => {
          chars[pos] = GARBAGE_CHARS[Math.floor(Math.random() * GARBAGE_CHARS.length)];
        });
        corruptedText = chars.join('');

        // Store original text and element
        corruptedElements.push({ element: parent, originalText });
        
        // Apply corrupted text
        node.textContent = corruptedText;
      });
    };

    const restoreText = () => {
      // Restore all corrupted text
      corruptedElements.forEach(({ element, originalText }) => {
        const textNode = Array.from(element.childNodes).find(
          (node) => node.nodeType === Node.TEXT_NODE
        );
        if (textNode) {
          textNode.textContent = originalText;
        }
      });
      corruptedElements.length = 0;
    };

    const scheduleNextGlitch = () => {
      // Random interval between 5-20 seconds
      const delay = Math.random() * (MAX_INTERVAL - MIN_INTERVAL) + MIN_INTERVAL;
      
      timeoutId = setTimeout(() => {
        triggerGlitch();
        scheduleNextGlitch();
      }, delay);
    };

    // Start the glitch cycle
    scheduleNextGlitch();

    // Cleanup
    return () => {
      clearTimeout(timeoutId);
      clearTimeout(glitchTimeoutId);
      restoreText();
    };
  }, []);

  return (
    <>
      {glitchBlock && (
        <div
          className="fixed pointer-events-none z-[9998] glitch-static"
          style={{
            left: `${glitchBlock.x}px`,
            top: `${glitchBlock.y}px`,
            width: `${glitchBlock.width}px`,
            height: `${glitchBlock.height}px`,
            opacity: 0.6,
          }}
        />
      )}
    </>
  );
}
