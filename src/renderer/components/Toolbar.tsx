import { useState, useRef, useEffect } from 'react';
import { Channel } from '../types';
import { getPlatformFromUrl } from '../utils/grid';
import { PLATFORM_ICONS, LAYOUT_PRESETS } from '../constants/grid';
import type { Platform } from '../types/layout';

const QUICK_ADD_PLATFORMS = [
  { platform: 'discord' as Platform, url: 'https://discord.com/channels/@me', label: 'Discord', color: 'bg-indigo-600 hover:bg-indigo-700' },
  { platform: 'telegram' as Platform, url: 'https://web.telegram.org/', label: 'Telegram', color: 'bg-sky-600 hover:bg-sky-700' },
  { platform: 'twitter' as Platform, url: 'https://x.com/home', label: 'X', color: 'bg-blue-600 hover:bg-blue-700' },
];

interface ToolbarProps {
  channels: Channel[];
  onAddChannel: (url: string) => void;
  onRemoveChannel: (id: string) => void;
  onRefreshChannel: (id: string) => void;
  onRefreshAll: () => void;
  onEditLayout: () => void;
  onToggleToolbar: () => void;
  onApplyPreset: (presetId: string) => void;
  canEdit: boolean;
}

const CHANNEL_COLORS: Record<Platform, string> = {
  discord: 'bg-indigo-600',
  telegram: 'bg-sky-600',
  twitter: 'bg-blue-600',
  other: 'bg-gray-600',
};

function getChannelLabel(url: string): string {
  const platform = getPlatformFromUrl(url);
  if (platform !== 'other') {
    return PLATFORM_ICONS[platform];
  }
  try {
    return new URL(url).hostname.replace('www.', '');
  } catch {
    return 'Canale';
  }
}

function Toolbar({ channels, onAddChannel, onRemoveChannel, onRefreshChannel, onRefreshAll, onEditLayout, onToggleToolbar, onApplyPreset, canEdit }: ToolbarProps) {
  const [url, setUrl] = useState('');
  const [showPresets, setShowPresets] = useState(false);
  const presetsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (presetsRef.current && !presetsRef.current.contains(event.target as Node)) {
        setShowPresets(false);
        window.electronAPI.showViews();
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const togglePresets = async () => {
    if (!showPresets) {
      await window.electronAPI.hideViews();
      setShowPresets(true);
    } else {
      setShowPresets(false);
      await window.electronAPI.showViews();
    }
  };

  const handlePresetSelect = async (presetId: string) => {
    setShowPresets(false);
    await window.electronAPI.showViews();
    onApplyPreset(presetId);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;
    onAddChannel(url.trim());
    setUrl('');
  };

  return (
    <div className="h-12 bg-gray-800 border-b-2 border-blue-500/50 shadow-lg shadow-blue-500/10 flex items-center px-4 gap-4">
      {/* Logo/Titolo */}
      <span className="text-white font-semibold shrink-0">CryptoDeck</span>

      {/* Lista canali attivi come tag */}
      <div className="flex gap-2 overflow-x-auto">
        {channels.map((channel, index) => (
          <div
            key={channel.id}
            className={`flex items-center gap-1 ${CHANNEL_COLORS[getPlatformFromUrl(channel.url)]} text-white text-xs px-2 py-1 rounded shrink-0`}
          >
            <span className="opacity-60">{index + 1}.</span>
            <span>{getChannelLabel(channel.url)}</span>
            <button
              onClick={() => onRefreshChannel(channel.id)}
              className="ml-1 opacity-60 hover:opacity-100 hover:text-green-300"
              title="Refresh channel"
            >
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>
            <button
              onClick={() => onRemoveChannel(channel.id)}
              className="opacity-60 hover:opacity-100 hover:text-red-300 font-bold"
              title="Remove channel"
            >
              ×
            </button>
          </div>
        ))}
      </div>

      {/* Refresh All Button */}
      {channels.length > 0 && (
        <button
          onClick={onRefreshAll}
          className="shrink-0 px-2 py-1 rounded text-sm font-medium transition-colors bg-gray-700 hover:bg-gray-600 text-white"
          title="Refresh all channels"
        >
          <span className="flex items-center gap-1">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Refresh All
          </span>
        </button>
      )}

      {/* Bottone Edit Layout */}
      <button
        onClick={onEditLayout}
        disabled={!canEdit}
        className={`shrink-0 px-3 py-1 rounded text-sm font-medium transition-colors ${
          canEdit
            ? 'bg-gray-700 hover:bg-gray-600 text-white'
            : 'bg-gray-800 text-gray-600 cursor-not-allowed'
        }`}
        title={canEdit ? 'Edit layout' : 'Add channels to edit layout'}
      >
        <span className="flex items-center gap-1">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
          </svg>
          Layout
        </span>
      </button>

      {/* Layout Presets Dropdown */}
      <div className="relative shrink-0" ref={presetsRef}>
        <button
          onClick={togglePresets}
          disabled={!canEdit}
          className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
            canEdit
              ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
              : 'bg-gray-800 text-gray-600 cursor-not-allowed'
          }`}
          title={canEdit ? 'Layout presets' : 'Add channels to use presets'}
        >
          <span className="flex items-center gap-1">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
            </svg>
            Preset
            <svg className={`w-3 h-3 transition-transform ${showPresets ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
            </svg>
          </span>
        </button>

        {showPresets && canEdit && (
          <div className="absolute top-full left-0 mt-1 bg-gray-800 border border-gray-700 rounded-lg shadow-xl z-50 min-w-48">
            {LAYOUT_PRESETS.map((preset) => (
              <button
                key={preset.id}
                onClick={() => handlePresetSelect(preset.id)}
                className="w-full px-3 py-2 text-left hover:bg-gray-700 first:rounded-t-lg last:rounded-b-lg transition-colors"
              >
                <div className="flex items-center gap-2">
                  <span className="text-lg">{preset.icon}</span>
                  <div>
                    <div className="text-white text-sm font-medium">{preset.name}</div>
                    <div className="text-gray-400 text-xs">{preset.description}</div>
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Quick Add Buttons */}
      <div className="flex gap-1 shrink-0 border-l border-gray-700 pl-3">
        {QUICK_ADD_PLATFORMS.map(({ platform, url: platformUrl, label, color }) => (
          <button
            key={platform}
            onClick={() => onAddChannel(platformUrl)}
            className={`${color} text-white text-xs px-2 py-1 rounded font-medium transition-colors`}
            title={`Add ${label}`}
          >
            + {label}
          </button>
        ))}
      </div>

      {/* Form per aggiungere canale */}
      <form onSubmit={handleSubmit} className="flex gap-2 ml-auto shrink-0">
        <input
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="Paste URL..."
          className="w-48 bg-gray-700 text-white px-3 py-1 rounded text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <button
          type="submit"
          className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded text-sm font-medium transition-colors"
        >
          +
        </button>
      </form>

      {/* Bottone nascondi toolbar */}
      <button
        onClick={onToggleToolbar}
        className="shrink-0 p-1.5 rounded text-gray-400 hover:text-white hover:bg-gray-700 transition-colors"
        title="Hide toolbar"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
        </svg>
      </button>
    </div>
  );
}

export default Toolbar;
