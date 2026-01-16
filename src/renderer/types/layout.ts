export interface GridPosition {
  col: number;
  row: number;
  colSpan: number;
  rowSpan: number;
}

export interface LayoutPanel {
  id: string;
  url: string;
  grid: GridPosition;
  preview?: GridPosition;
}

export interface LayoutState {
  panels: LayoutPanel[];
  rowCount: number;
  isEditMode: boolean;
}

export interface DragContext {
  panelId: string;
  startGrid: GridPosition;
  startMousePos: { x: number; y: number };
  dragType: DragType;
}

export type DragType =
  | 'move'
  | 'resize-n'
  | 'resize-s'
  | 'resize-e'
  | 'resize-w'
  | 'resize-ne'
  | 'resize-nw'
  | 'resize-se'
  | 'resize-sw';

export interface PixelBounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

export type Platform = 'discord' | 'telegram' | 'twitter' | 'other';
