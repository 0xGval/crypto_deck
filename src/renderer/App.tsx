import { useState, useEffect, useCallback, useRef } from 'react';
import Toolbar from './components/Toolbar';
import EditModeOverlay from './components/EditModeOverlay';
import { Channel } from './types';
import { LayoutPanel } from './types/layout';
import { useEditMode } from './hooks/useEditMode';
import { GRID_CONFIG, LAYOUT_PRESETS } from './constants/grid';
import { createDefaultLayout, calculateRowCount } from './utils/grid';

const TOOLBAR_HEIGHT = 48;

declare global {
  interface Window {
    electronAPI: {
      addChannel: (id: string, url: string, bounds: Bounds) => Promise<{ success: boolean }>;
      removeChannel: (id: string) => Promise<{ success: boolean }>;
      updateChannelBounds: (id: string, bounds: Bounds) => Promise<{ success: boolean }>;
      getChannels: () => Promise<Channel[]>;
      onChannelsLoaded: (callback: (channels: Channel[]) => void) => void;
      onWindowResized: (callback: (bounds: Bounds) => void) => void;
      enterEditMode: () => Promise<{ success: boolean }>;
      exitEditMode: () => Promise<{ success: boolean }>;
      applyLayout: (layouts: LayoutPanel[], toolbarHeight: number) => Promise<{ success: boolean }>;
      getLayout: () => Promise<{ layouts: LayoutPanel[]; version: number }>;
      setToolbarHeight: (height: number) => Promise<{ success: boolean }>;
      hideViews: () => Promise<{ success: boolean }>;
      showViews: () => Promise<{ success: boolean }>;
      refreshChannel: (id: string) => Promise<{ success: boolean }>;
      refreshAllChannels: () => Promise<{ success: boolean }>;
    };
  }
}

interface Bounds {
  x: number;
  y: number;
  width: number;
  height: number;
}

function App(): JSX.Element {
  const [panels, setPanels] = useState<LayoutPanel[]>([]);
  const [rowCount, setRowCount] = useState(GRID_CONFIG.DEFAULT_ROWS);
  const [isToolbarHidden, setIsToolbarHidden] = useState(false);
  const resizeTimeoutRef = useRef<number | null>(null);

  const currentToolbarHeight = isToolbarHidden ? 0 : TOOLBAR_HEIGHT;

  const {
    isEditMode,
    editPanels,
    enterEditMode,
    exitEditMode,
    updatePanel,
    setPreview,
  } = useEditMode((newPanels) => {
    setPanels(newPanels);
    setRowCount(calculateRowCount(newPanels));
  });

  const applyLayoutToBrowserViews = useCallback(async (layoutPanels: LayoutPanel[], toolbarHeight: number) => {
    await window.electronAPI.applyLayout(layoutPanels, toolbarHeight);
  }, []);

  // Load layout on startup
  useEffect(() => {
    async function loadInitialLayout(): Promise<void> {
      const { layouts } = await window.electronAPI.getLayout();

      if (layouts && layouts.length > 0) {
        setPanels(layouts);
        setRowCount(calculateRowCount(layouts));
        await applyLayoutToBrowserViews(layouts, TOOLBAR_HEIGHT);
      } else {
        const channels = await window.electronAPI.getChannels();
        if (channels.length > 0) {
          const defaultLayout = createDefaultLayout(channels);
          setPanels(defaultLayout);
          setRowCount(calculateRowCount(defaultLayout));
          await applyLayoutToBrowserViews(defaultLayout, TOOLBAR_HEIGHT);
        }
      }
    }

    loadInitialLayout();
  }, [applyLayoutToBrowserViews]);

  // Handle window resize with debounce
  useEffect(() => {
    function onWindowResize(): void {
      if (resizeTimeoutRef.current) {
        clearTimeout(resizeTimeoutRef.current);
      }
      resizeTimeoutRef.current = window.setTimeout(() => {
        if (panels.length > 0 && !isEditMode) {
          applyLayoutToBrowserViews(panels, currentToolbarHeight);
        }
      }, 100);
    }

    window.addEventListener('resize', onWindowResize);
    window.electronAPI.onWindowResized(onWindowResize);

    return () => {
      window.removeEventListener('resize', onWindowResize);
      if (resizeTimeoutRef.current) {
        clearTimeout(resizeTimeoutRef.current);
      }
    };
  }, [panels, isEditMode, currentToolbarHeight, applyLayoutToBrowserViews]);

  async function handleAddChannel(url: string): Promise<void> {
    const id = `channel-${Date.now()}`;

    const newColSpan = Math.max(
      GRID_CONFIG.MIN_COL_SPAN,
      Math.floor(GRID_CONFIG.COLUMNS / (panels.length + 1))
    );

    const lastPanel = panels[panels.length - 1];
    const newCol = lastPanel
      ? Math.min(lastPanel.grid.col + lastPanel.grid.colSpan, GRID_CONFIG.COLUMNS - newColSpan)
      : 0;

    let newRow = 0;
    if (newCol + newColSpan > GRID_CONFIG.COLUMNS && panels.length > 0) {
      newRow = 1;
    }

    const newPanel: LayoutPanel = {
      id,
      url,
      grid: {
        col: newCol,
        row: newRow,
        colSpan: newColSpan,
        rowSpan: 1,
      },
    };

    const containerWidth = window.innerWidth;
    const containerHeight = window.innerHeight - currentToolbarHeight;
    const currentRowCount = Math.max(rowCount, newRow + 1);

    const colWidth = containerWidth / GRID_CONFIG.COLUMNS;
    const rowHeight = containerHeight / currentRowCount;

    const bounds: Bounds = {
      x: Math.round(newPanel.grid.col * colWidth),
      y: Math.round(currentToolbarHeight + newPanel.grid.row * rowHeight),
      width: Math.round(newPanel.grid.colSpan * colWidth),
      height: Math.round(newPanel.grid.rowSpan * rowHeight),
    };

    await window.electronAPI.addChannel(id, url, bounds);

    const newPanels = [...panels, newPanel];
    setPanels(newPanels);
    setRowCount(calculateRowCount(newPanels));
    await applyLayoutToBrowserViews(newPanels, currentToolbarHeight);
  }

  async function handleRemoveChannel(id: string): Promise<void> {
    await window.electronAPI.removeChannel(id);

    const remaining = panels.filter(p => p.id !== id);
    setPanels(remaining);
    setRowCount(calculateRowCount(remaining));

    if (remaining.length > 0) {
      await applyLayoutToBrowserViews(remaining, currentToolbarHeight);
    }
  }

  async function handleRefreshChannel(id: string): Promise<void> {
    await window.electronAPI.refreshChannel(id);
  }

  async function handleRefreshAll(): Promise<void> {
    await window.electronAPI.refreshAllChannels();
  }

  async function handleEnterEditMode(): Promise<void> {
    await enterEditMode(panels);
  }

  async function handleSaveLayout(): Promise<void> {
    await exitEditMode(true);
  }

  async function handleCancelEdit(): Promise<void> {
    await exitEditMode(false);
  }

  async function handleToggleToolbar(): Promise<void> {
    const newHidden = !isToolbarHidden;
    const newHeight = newHidden ? 0 : TOOLBAR_HEIGHT;
    setIsToolbarHidden(newHidden);

    if (panels.length > 0) {
      await applyLayoutToBrowserViews(panels, newHeight);
    }
  }

  async function handleApplyPreset(presetId: string): Promise<void> {
    const preset = LAYOUT_PRESETS.find(p => p.id === presetId);
    if (!preset || panels.length === 0) return;

    const newGridPositions = preset.getGridPositions(panels.length);
    const newPanels = panels.map((panel, index) => ({
      ...panel,
      grid: newGridPositions[index] || panel.grid,
    }));

    setPanels(newPanels);
    setRowCount(calculateRowCount(newPanels));
    await applyLayoutToBrowserViews(newPanels, currentToolbarHeight);
  }

  if (isEditMode) {
    return (
      <EditModeOverlay
        panels={editPanels}
        onPanelUpdate={updatePanel}
        onPreviewUpdate={setPreview}
        onSave={handleSaveLayout}
        onCancel={handleCancelEdit}
      />
    );
  }

  return (
    <div className="h-screen bg-gray-900 flex flex-col overflow-hidden">
      {!isToolbarHidden && (
        <Toolbar
          channels={panels.map(p => ({ id: p.id, url: p.url, bounds: { x: 0, y: 0, width: 0, height: 0 } }))}
          onAddChannel={handleAddChannel}
          onRemoveChannel={handleRemoveChannel}
          onRefreshChannel={handleRefreshChannel}
          onRefreshAll={handleRefreshAll}
          onEditLayout={handleEnterEditMode}
          onToggleToolbar={handleToggleToolbar}
          onApplyPreset={handleApplyPreset}
          canEdit={panels.length > 0}
        />
      )}

      {isToolbarHidden && (
        <button
          onClick={handleToggleToolbar}
          className="absolute top-2 left-2 z-50 bg-gray-800/80 hover:bg-gray-700 text-white p-2 rounded-lg shadow-lg transition-all opacity-30 hover:opacity-100"
          title="Show toolbar (Tab)"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      )}

      <div className="flex-1 relative">
        {panels.length === 0 && !isToolbarHidden && (
          <div className="flex items-center justify-center h-full text-gray-500">
            <div className="text-center">
              <div className="text-6xl mb-4">📺</div>
              <p className="text-lg">No channels</p>
              <p className="text-sm mt-2">Paste a URL in the toolbar to get started</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
