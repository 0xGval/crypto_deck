import type { Platform } from '../types/layout';

export const GRID_CONFIG = {
  COLUMNS: 12,
  MIN_COL_SPAN: 2,
  MIN_ROW_SPAN: 1,
  DEFAULT_ROWS: 2,
  GAP: 4,
  TOOLBAR_HEIGHT: 48,
  SNAP_THRESHOLD: 0.5,
};

export const PLATFORM_COLORS: Record<Platform, { bg: string; border: string; text: string }> = {
  discord: {
    bg: 'bg-indigo-900/60',
    border: 'border-indigo-500',
    text: 'text-indigo-300',
  },
  telegram: {
    bg: 'bg-sky-900/60',
    border: 'border-sky-500',
    text: 'text-sky-300',
  },
  twitter: {
    bg: 'bg-blue-900/60',
    border: 'border-blue-500',
    text: 'text-blue-300',
  },
  other: {
    bg: 'bg-gray-800/60',
    border: 'border-gray-500',
    text: 'text-gray-300',
  },
};

export const PLATFORM_ICONS: Record<Platform, string> = {
  discord: 'Discord',
  telegram: 'Telegram',
  twitter: 'Twitter/X',
  other: 'Web',
};
