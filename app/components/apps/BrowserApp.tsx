'use client';

import { useState, useRef } from 'react';

export default function BrowserApp() {
  const [urlInput, setUrlInput] = useState('');
  const [currentUrl, setCurrentUrl] = useState('about:blank');
  const [history, setHistory] = useState<string[]>(['about:blank']);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [showHomePage, setShowHomePage] = useState(true);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const normalizeUrl = (url: string): string => {
    const trimmed = url.trim();
    if (!trimmed) return 'about:blank';
    
    if (!trimmed.includes('.') && !trimmed.startsWith('http')) {
      return `https://www.google.com/search?q=${encodeURIComponent(trimmed)}&igu=1`;
    }
    
    if (!trimmed.startsWith('http://') && !trimmed.startsWith('https://')) {
      return `https://${trimmed}`;
    }
    
    return trimmed;
  };

  const handleNavigate = (e: React.FormEvent) => {
    e.preventDefault();
    if (urlInput.trim()) {
      const url = normalizeUrl(urlInput);
      navigateTo(url);
    }
  };

  const navigateTo = (url: string) => {
    setIsLoading(true);
    setShowHomePage(false);
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(url);
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
    setCurrentUrl(url);
    setUrlInput(url);
  };

  const handleQuickSearch = (query: string) => {
    const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(query)}&igu=1`;
    navigateTo(searchUrl);
  };

  const handleIframeLoad = () => {
    setIsLoading(false);
  };

  const goBack = () => {
    if (historyIndex > 0) {
      const newIndex = historyIndex - 1;
      setHistoryIndex(newIndex);
      const url = history[newIndex];
      setCurrentUrl(url);
      setUrlInput(url);
      setShowHomePage(url === 'about:blank');
      setIsLoading(url !== 'about:blank');
    }
  };

  const goForward = () => {
    if (historyIndex < history.length - 1) {
      const newIndex = historyIndex + 1;
      setHistoryIndex(newIndex);
      const url = history[newIndex];
      setCurrentUrl(url);
      setUrlInput(url);
      setShowHomePage(url === 'about:blank');
      setIsLoading(url !== 'about:blank');
    }
  };

  const goHome = () => {
    navigateTo('about:blank');
    setShowHomePage(true);
    setIsLoading(false);
  };

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Navigation Bar */}
      <div className="flex items-center gap-2 px-3 py-2 border-b border-gray-200 bg-gray-50">
        <button
          onClick={goBack}
          disabled={historyIndex === 0}
          className={`p-1.5 rounded ${
            historyIndex === 0 
              ? 'text-gray-300' 
              : 'text-gray-600 hover:bg-gray-200'
          }`}
          aria-label="Go back"
          title="Back"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
        </button>

        <button
          onClick={goForward}
          disabled={historyIndex === history.length - 1}
          className={`p-1.5 rounded ${
            historyIndex === history.length - 1 
              ? 'text-gray-300' 
              : 'text-gray-600 hover:bg-gray-200'
          }`}
          aria-label="Go forward"
          title="Forward"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
          </svg>
        </button>

        <button
          onClick={goHome}
          className="p-1.5 rounded text-gray-600 hover:bg-gray-200"
          aria-label="Home"
          title="Home"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
          </svg>
        </button>

        <form onSubmit={handleNavigate} className="flex-1 flex">
          <input
            type="text"
            value={urlInput}
            onChange={(e) => setUrlInput(e.target.value)}
            placeholder="Search or enter URL..."
            className="flex-1 px-3 py-1.5 bg-white border border-gray-300 rounded-l-lg text-gray-900 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
          <button
            type="submit"
            className="px-4 py-1.5 bg-blue-500 hover:bg-blue-600 text-white text-sm font-medium rounded-r-lg transition-colors"
          >
            Go
          </button>
        </form>
      </div>

      {/* Content Area */}
      <div className="flex-1 relative overflow-hidden bg-white">
        {showHomePage && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-8 bg-white">
            <div className="text-4xl mb-6 text-gray-900 font-semibold">Browser</div>
            <div className="text-sm text-gray-500 mb-8">Enter a URL or search query above</div>
            
            <div className="w-full max-w-md space-y-2">
              <div className="text-xs text-gray-500 mb-3 font-medium">Quick Links</div>
              <button
                onClick={() => handleQuickSearch('news')}
                className="w-full px-4 py-3 bg-gray-100 hover:bg-gray-200 text-gray-900 text-sm rounded-lg transition-colors text-left"
              >
                🔍 Search: News
              </button>
              <button
                onClick={() => navigateTo('https://www.wikipedia.org')}
                className="w-full px-4 py-3 bg-gray-100 hover:bg-gray-200 text-gray-900 text-sm rounded-lg transition-colors text-left"
              >
                📚 Wikipedia
              </button>
              <button
                onClick={() => navigateTo('https://www.github.com')}
                className="w-full px-4 py-3 bg-gray-100 hover:bg-gray-200 text-gray-900 text-sm rounded-lg transition-colors text-left"
              >
                💻 GitHub
              </button>
            </div>
          </div>
        )}

        {isLoading && !showHomePage && (
          <div className="absolute inset-0 flex items-center justify-center bg-white z-10">
            <div className="text-center">
              <div className="w-8 h-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-3"></div>
              <div className="text-sm text-gray-600">Loading...</div>
            </div>
          </div>
        )}

        {!showHomePage && currentUrl !== 'about:blank' && (
          <iframe
            ref={iframeRef}
            src={currentUrl}
            onLoad={handleIframeLoad}
            className="w-full h-full border-0"
            title="Browser content"
            sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
          />
        )}
      </div>
    </div>
  );
}
