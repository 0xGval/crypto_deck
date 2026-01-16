import { useState } from 'react';
import { Channel } from '../types';
import { getPlatformFromUrl } from '../utils/grid';
import { PLATFORM_ICONS } from '../constants/grid';
import type { Platform } from '../types/layout';

interface ToolbarProps {
  channels: Channel[];
  onAddChannel: (url: string) => void;
  onRemoveChannel: (id: string) => void;
  onEditLayout: () => void;
  onToggleToolbar: () => void;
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

function Toolbar({ channels, onAddChannel, onRemoveChannel, onEditLayout, onToggleToolbar, canEdit }: ToolbarProps) {
  const [url, setUrl] = useState('');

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
              onClick={() => onRemoveChannel(channel.id)}
              className="ml-1 opacity-60 hover:opacity-100 hover:text-red-300 font-bold"
              title="Rimuovi canale"
            >
              ×
            </button>
          </div>
        ))}
      </div>

      {/* Bottone Edit Layout */}
      <button
        onClick={onEditLayout}
        disabled={!canEdit}
        className={`shrink-0 px-3 py-1 rounded text-sm font-medium transition-colors ${
          canEdit
            ? 'bg-gray-700 hover:bg-gray-600 text-white'
            : 'bg-gray-800 text-gray-600 cursor-not-allowed'
        }`}
        title={canEdit ? 'Modifica layout' : 'Aggiungi canali per modificare il layout'}
      >
        <span className="flex items-center gap-1">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 5a1 1 0 011-1h14a1 1 0 011 1v2a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM4 13a1 1 0 011-1h6a1 1 0 011 1v6a1 1 0 01-1 1H5a1 1 0 01-1-1v-6zM16 13a1 1 0 011-1h2a1 1 0 011 1v6a1 1 0 01-1 1h-2a1 1 0 01-1-1v-6z" />
          </svg>
          Layout
        </span>
      </button>

      {/* Form per aggiungere canale */}
      <form onSubmit={handleSubmit} className="flex gap-2 ml-auto shrink-0">
        <input
          type="url"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          placeholder="Incolla URL..."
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
        title="Nascondi toolbar"
      >
        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 15l7-7 7 7" />
        </svg>
      </button>
    </div>
  );
}

export default Toolbar;
