import { GRID_CONFIG } from '../constants/grid';
import { GridPosition, PixelBounds, Platform } from '../types/layout';

export function gridToPixels(
  grid: GridPosition,
  containerWidth: number,
  containerHeight: number,
  rowCount: number
): PixelBounds {
  const colWidth = containerWidth / GRID_CONFIG.COLUMNS;
  const rowHeight = containerHeight / rowCount;
  const gap = GRID_CONFIG.GAP;

  return {
    x: Math.round(grid.col * colWidth + gap / 2),
    y: Math.round(grid.row * rowHeight + gap / 2),
    width: Math.round(grid.colSpan * colWidth - gap),
    height: Math.round(grid.rowSpan * rowHeight - gap),
  };
}

export function pixelsToGrid(
  x: number,
  y: number,
  containerWidth: number,
  containerHeight: number,
  rowCount: number
): { col: number; row: number } {
  const colWidth = containerWidth / GRID_CONFIG.COLUMNS;
  const rowHeight = containerHeight / rowCount;

  return {
    col: Math.round(x / colWidth),
    row: Math.round(y / rowHeight),
  };
}

export function snapToGrid(
  col: number,
  row: number,
  colSpan: number,
  rowSpan: number,
  rowCount: number
): GridPosition {
  return {
    col: Math.max(0, Math.min(GRID_CONFIG.COLUMNS - colSpan, Math.round(col))),
    row: Math.max(0, Math.min(rowCount - rowSpan, Math.round(row))),
    colSpan,
    rowSpan,
  };
}

export function panelsOverlap(a: GridPosition, b: GridPosition): boolean {
  const noOverlap =
    a.col + a.colSpan <= b.col ||
    b.col + b.colSpan <= a.col ||
    a.row + a.rowSpan <= b.row ||
    b.row + b.rowSpan <= a.row;
  return !noOverlap;
}

export function detectCollision(
  panel: GridPosition,
  panelId: string,
  allPanels: Array<{ id: string; grid: GridPosition }>
): boolean {
  return allPanels.some(
    other => other.id !== panelId && panelsOverlap(panel, other.grid)
  );
}

export function clampGrid(grid: GridPosition, rowCount: number): GridPosition {
  const colSpan = Math.max(
    GRID_CONFIG.MIN_COL_SPAN,
    Math.min(GRID_CONFIG.COLUMNS, grid.colSpan)
  );
  const rowSpan = Math.max(
    GRID_CONFIG.MIN_ROW_SPAN,
    Math.min(rowCount, grid.rowSpan)
  );

  return {
    col: Math.max(0, Math.min(GRID_CONFIG.COLUMNS - colSpan, grid.col)),
    row: Math.max(0, Math.min(rowCount - rowSpan, grid.row)),
    colSpan,
    rowSpan,
  };
}

export function calculateRowCount(panels: Array<{ grid: GridPosition }>): number {
  if (panels.length === 0) return GRID_CONFIG.DEFAULT_ROWS;

  const maxRow = panels.reduce(
    (max, panel) => Math.max(max, panel.grid.row + panel.grid.rowSpan),
    0
  );

  return Math.max(GRID_CONFIG.DEFAULT_ROWS, maxRow);
}

export function getPlatformFromUrl(url: string): Platform {
  if (url.includes('discord.com')) return 'discord';
  if (url.includes('telegram.org') || url.includes('web.telegram.org') || url.includes('t.me')) return 'telegram';
  if (url.includes('twitter.com') || url.includes('x.com')) return 'twitter';
  return 'other';
}

export function createDefaultLayout(
  channels: Array<{ id: string; url: string }>
): Array<{ id: string; url: string; grid: GridPosition }> {
  const count = channels.length;
  if (count === 0) return [];

  const colSpan = Math.max(
    GRID_CONFIG.MIN_COL_SPAN,
    Math.floor(GRID_CONFIG.COLUMNS / count)
  );

  return channels.map((channel, index) => ({
    id: channel.id,
    url: channel.url,
    grid: {
      col: Math.min(index * colSpan, GRID_CONFIG.COLUMNS - colSpan),
      row: 0,
      colSpan,
      rowSpan: 1,
    },
  }));
}

export function calculateDragPosition(
  startGrid: GridPosition,
  startMouseX: number,
  startMouseY: number,
  currentMouseX: number,
  currentMouseY: number,
  containerWidth: number,
  containerHeight: number,
  rowCount: number
): GridPosition {
  const colWidth = containerWidth / GRID_CONFIG.COLUMNS;
  const rowHeight = containerHeight / rowCount;

  const deltaCol = (currentMouseX - startMouseX) / colWidth;
  const deltaRow = (currentMouseY - startMouseY) / rowHeight;

  const newCol = Math.round(startGrid.col + deltaCol);
  const newRow = Math.round(startGrid.row + deltaRow);

  return clampGrid(
    {
      col: newCol,
      row: newRow,
      colSpan: startGrid.colSpan,
      rowSpan: startGrid.rowSpan,
    },
    rowCount
  );
}

export function calculateResizePosition(
  startGrid: GridPosition,
  startMouseX: number,
  startMouseY: number,
  currentMouseX: number,
  currentMouseY: number,
  containerWidth: number,
  containerHeight: number,
  rowCount: number,
  resizeDirection: string
): GridPosition {
  const colWidth = containerWidth / GRID_CONFIG.COLUMNS;
  const rowHeight = containerHeight / rowCount;

  const deltaCol = (currentMouseX - startMouseX) / colWidth;
  const deltaRow = (currentMouseY - startMouseY) / rowHeight;

  let { col, row, colSpan, rowSpan } = startGrid;

  if (resizeDirection.includes('e')) {
    colSpan = Math.round(startGrid.colSpan + deltaCol);
  }
  if (resizeDirection.includes('w')) {
    const newCol = Math.round(startGrid.col + deltaCol);
    const diff = startGrid.col - newCol;
    col = newCol;
    colSpan = startGrid.colSpan + diff;
  }
  if (resizeDirection.includes('s')) {
    rowSpan = Math.round(startGrid.rowSpan + deltaRow);
  }
  if (resizeDirection.includes('n')) {
    const newRow = Math.round(startGrid.row + deltaRow);
    const diff = startGrid.row - newRow;
    row = newRow;
    rowSpan = startGrid.rowSpan + diff;
  }

  colSpan = Math.max(GRID_CONFIG.MIN_COL_SPAN, Math.min(GRID_CONFIG.COLUMNS - col, colSpan));
  rowSpan = Math.max(GRID_CONFIG.MIN_ROW_SPAN, Math.min(rowCount - row, rowSpan));
  col = Math.max(0, Math.min(GRID_CONFIG.COLUMNS - colSpan, col));
  row = Math.max(0, Math.min(rowCount - rowSpan, row));

  return { col, row, colSpan, rowSpan };
}
