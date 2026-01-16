import { useState, useCallback, useRef } from 'react';
import { LayoutPanel, GridPosition } from '../types/layout';

interface UseEditModeReturn {
  isEditMode: boolean;
  editPanels: LayoutPanel[];
  enterEditMode: (panels: LayoutPanel[]) => Promise<void>;
  exitEditMode: (save: boolean) => Promise<void>;
  updatePanel: (id: string, grid: GridPosition) => void;
  setPreview: (id: string, preview: GridPosition | undefined) => void;
}

export function useEditMode(
  onLayoutSave: (panels: LayoutPanel[]) => void
): UseEditModeReturn {
  const [isEditMode, setIsEditMode] = useState(false);
  const [editPanels, setEditPanels] = useState<LayoutPanel[]>([]);
  const originalPanelsRef = useRef<LayoutPanel[]>([]);

  const enterEditMode = useCallback(async (panels: LayoutPanel[]) => {
    originalPanelsRef.current = panels.map(p => ({ ...p, grid: { ...p.grid } }));
    setEditPanels(panels.map(p => ({ ...p, grid: { ...p.grid } })));
    await window.electronAPI.enterEditMode();
    setIsEditMode(true);
  }, []);

  const exitEditMode = useCallback(async (save: boolean) => {
    if (save) {
      const cleanPanels = editPanels.map(({ preview, ...rest }) => rest);
      await window.electronAPI.applyLayout(cleanPanels);
      onLayoutSave(cleanPanels);
    } else {
      await window.electronAPI.applyLayout(originalPanelsRef.current);
      onLayoutSave(originalPanelsRef.current);
    }

    await window.electronAPI.exitEditMode();
    setIsEditMode(false);
    setEditPanels([]);
  }, [editPanels, onLayoutSave]);

  const updatePanel = useCallback((id: string, grid: GridPosition) => {
    setEditPanels(prev =>
      prev.map(p => (p.id === id ? { ...p, grid, preview: undefined } : p))
    );
  }, []);

  const setPreview = useCallback((id: string, preview: GridPosition | undefined) => {
    setEditPanels(prev =>
      prev.map(p => (p.id === id ? { ...p, preview } : p))
    );
  }, []);

  return {
    isEditMode,
    editPanels,
    enterEditMode,
    exitEditMode,
    updatePanel,
    setPreview,
  };
}
