'use client';

import { useState, useEffect } from 'react';
import { useLocalStorage } from '@/hooks/useLocalStorage';

const DEFAULT_WALLPAPER = 'https://img.freepik.com/free-vector/gradient-mountain-landscape_23-2149152831.jpg?semt=ais_se_enriched&w=740&q=80';

const PRESET_WALLPAPERS = [
  {
    name: 'Mountain Landscape',
    url: 'https://img.freepik.com/free-vector/gradient-mountain-landscape_23-2149152831.jpg?semt=ais_se_enriched&w=740&q=80',
  },
  {
    name: 'Abstract Waves',
    url: 'https://images.unsplash.com/photo-1557672172-298e090bd0f1?w=1920&q=80',
  },
  {
    name: 'Dark Mountains',
    url: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1920&q=80',
  },
  {
    name: 'Gradient Sky',
    url: 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=1920&q=80',
  },
];

export default function SettingsApp() {
  const [bgImageUrl, setBgImageUrl] = useLocalStorage('desktop-bg', DEFAULT_WALLPAPER);
  const [tempBgUrl, setTempBgUrl] = useState(bgImageUrl);
  const [activeTab, setActiveTab] = useState<'wallpaper' | 'about'>('wallpaper');

  useEffect(() => {
    setTempBgUrl(bgImageUrl);
  }, [bgImageUrl]);

  const handleApplyBackground = () => {
    if (tempBgUrl.trim()) {
      setBgImageUrl(tempBgUrl);
      // Force a re-render by triggering a storage event
      window.dispatchEvent(new Event('storage'));
    }
  };

  const handleSetPreset = (url: string) => {
    setTempBgUrl(url);
    setBgImageUrl(url);
    window.dispatchEvent(new Event('storage'));
  };

  const handleResetToDefault = () => {
    setTempBgUrl(DEFAULT_WALLPAPER);
    setBgImageUrl(DEFAULT_WALLPAPER);
    window.dispatchEvent(new Event('storage'));
  };

  return (
    <div className="flex flex-col h-full bg-white">
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200">
        <h2 className="text-gray-900 text-xl font-semibold">Settings</h2>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200">
        <button
          onClick={() => setActiveTab('wallpaper')}
          className={`px-6 py-3 text-sm font-medium transition-colors ${
            activeTab === 'wallpaper'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          Wallpaper
        </button>
        <button
          onClick={() => setActiveTab('about')}
          className={`px-6 py-3 text-sm font-medium transition-colors ${
            activeTab === 'about'
              ? 'text-blue-600 border-b-2 border-blue-600'
              : 'text-gray-600 hover:text-gray-900'
          }`}
        >
          About
        </button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-6">
        {activeTab === 'wallpaper' && (
          <div className="space-y-6">
            {/* Current Preview */}
            <div className="space-y-3">
              <label className="text-gray-700 text-sm font-medium">Current Wallpaper</label>
              <div 
                className="w-full h-48 rounded-lg border border-gray-300 bg-cover bg-center"
                style={{
                  backgroundImage: `url(${bgImageUrl})`,
                }}
              />
            </div>

            {/* Preset Wallpapers */}
            <div className="space-y-3">
              <label className="text-gray-700 text-sm font-medium">Preset Wallpapers</label>
              <div className="grid grid-cols-2 gap-3">
                {PRESET_WALLPAPERS.map((preset) => (
                  <button
                    key={preset.url}
                    onClick={() => handleSetPreset(preset.url)}
                    className="group relative aspect-video rounded-lg overflow-hidden border-2 border-gray-300 hover:border-blue-500 transition-all"
                  >
                    <div 
                      className="w-full h-full bg-cover bg-center"
                      style={{ backgroundImage: `url(${preset.url})` }}
                    />
                    <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all flex items-center justify-center">
                      <span className="text-white text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                        {preset.name}
                      </span>
                    </div>
                    {bgImageUrl === preset.url && (
                      <div className="absolute top-2 right-2 w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                        <span className="text-white text-xs">✓</span>
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>

            {/* Custom URL */}
            <div className="space-y-3">
              <label className="text-gray-700 text-sm font-medium">Custom Image URL</label>
              <input
                type="text"
                value={tempBgUrl}
                onChange={(e) => setTempBgUrl(e.target.value)}
                placeholder="Paste image URL here..."
                className="w-full px-4 py-2.5 rounded-lg bg-white text-gray-900 text-sm border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
              <div className="flex gap-2">
                <button
                  onClick={handleApplyBackground}
                  className="flex-1 px-4 py-2.5 rounded-lg bg-blue-500 hover:bg-blue-600 text-white text-sm font-medium transition-colors"
                >
                  Apply Custom URL
                </button>
                <button
                  onClick={handleResetToDefault}
                  className="px-4 py-2.5 rounded-lg bg-gray-200 hover:bg-gray-300 text-gray-700 text-sm font-medium transition-colors"
                >
                  Reset to Default
                </button>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'about' && (
          <div className="space-y-6">
            <div className="text-center py-8">
              <div className="text-6xl mb-4">💻</div>
              <h3 className="text-gray-900 text-2xl font-semibold mb-2">Desktop OS</h3>
              <p className="text-gray-500 text-sm">Modern Web Environment</p>
            </div>

            <div className="space-y-4">
              <div className="p-4 rounded-lg bg-gray-50 border border-gray-200">
                <div className="text-gray-500 text-sm mb-1">Version</div>
                <div className="text-gray-900 font-medium">1.0.0</div>
              </div>
              
              <div className="p-4 rounded-lg bg-gray-50 border border-gray-200">
                <div className="text-gray-500 text-sm mb-1">Build</div>
                <div className="text-gray-900 font-medium">2024.12.06</div>
              </div>

              <div className="p-4 rounded-lg bg-gray-50 border border-gray-200">
                <div className="text-gray-500 text-sm mb-1">Features</div>
                <div className="text-gray-900 text-sm space-y-1">
                  <div>• Window Management</div>
                  <div>• File System</div>
                  <div>• Web Browser</div>
                  <div>• Custom Wallpapers</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
