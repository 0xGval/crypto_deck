import type { Platform, GridPosition } from '../types/layout';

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

export interface LayoutPreset {
  id: string;
  name: string;
  icon: string;
  description: string;
  getGridPositions: (panelCount: number) => GridPosition[];
}

export const LAYOUT_PRESETS: LayoutPreset[] = [
  {
    id: 'equal-columns',
    name: 'Colonne uguali',
    icon: '▥',
    description: 'Divide lo spazio in colonne uguali',
    getGridPositions: (count) => {
      const colSpan = Math.max(2, Math.floor(12 / count));
      return Array.from({ length: count }, (_, i) => ({
        col: (i * colSpan) % 12,
        row: Math.floor((i * colSpan) / 12),
        colSpan: Math.min(colSpan, 12 - ((i * colSpan) % 12)),
        rowSpan: 1,
      }));
    },
  },
  {
    id: 'grid-2x2',
    name: 'Griglia 2x2',
    icon: '⊞',
    description: '4 pannelli in griglia 2x2',
    getGridPositions: (count) => {
      const positions: GridPosition[] = [
        { col: 0, row: 0, colSpan: 6, rowSpan: 1 },
        { col: 6, row: 0, colSpan: 6, rowSpan: 1 },
        { col: 0, row: 1, colSpan: 6, rowSpan: 1 },
        { col: 6, row: 1, colSpan: 6, rowSpan: 1 },
      ];
      return positions.slice(0, count);
    },
  },
  {
    id: 'main-sidebar',
    name: 'Principale + Sidebar',
    icon: '◧',
    description: 'Un pannello grande a sinistra, altri a destra',
    getGridPositions: (count) => {
      if (count === 1) return [{ col: 0, row: 0, colSpan: 12, rowSpan: 2 }];
      const sidebarCount = count - 1;
      const positions: GridPosition[] = [
        { col: 0, row: 0, colSpan: 8, rowSpan: 2 },
      ];
      for (let i = 0; i < sidebarCount; i++) {
        positions.push({
          col: 8,
          row: i,
          colSpan: 4,
          rowSpan: 1,
        });
      }
      return positions;
    },
  },
  {
    id: 'stacked',
    name: 'Impilati',
    icon: '▤',
    description: 'Pannelli impilati verticalmente',
    getGridPositions: (count) => {
      return Array.from({ length: count }, (_, i) => ({
        col: 0,
        row: i,
        colSpan: 12,
        rowSpan: 1,
      }));
    },
  },
];
