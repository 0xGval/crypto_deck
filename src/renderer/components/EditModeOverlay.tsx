import { useState, useCallback, useEffect, useRef } from 'react';
import { LayoutPanel, GridPosition, DragType, DragContext } from '../types/layout';
import { GRID_CONFIG } from '../constants/grid';
import {
  calculateDragPosition,
  calculateResizePosition,
  detectCollision,
  calculateRowCount,
} from '../utils/grid';
import GridBackground from './GridBackground';
import EditPanel from './EditPanel';

interface EditModeOverlayProps {
  panels: LayoutPanel[];
  onPanelUpdate: (id: string, grid: GridPosition) => void;
  onPreviewUpdate: (id: string, preview: GridPosition | undefined) => void;
  onSave: () => void;
  onCancel: () => void;
}

function EditModeOverlay({
  panels,
  onPanelUpdate,
  onPreviewUpdate,
  onSave,
  onCancel,
}: EditModeOverlayProps): JSX.Element {
  const containerRef = useRef<HTMLDivElement>(null);
  const [containerSize, setContainerSize] = useState({ width: 0, height: 0 });
  const [dragContext, setDragContext] = useState<DragContext | null>(null);
  const [rowCount, setRowCount] = useState(GRID_CONFIG.DEFAULT_ROWS);

  useEffect(() => {
    function updateSize(): void {
      if (containerRef.current) {
        setContainerSize({
          width: containerRef.current.offsetWidth,
          height: containerRef.current.offsetHeight,
        });
      }
    }

    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  useEffect(() => {
    setRowCount(calculateRowCount(panels));
  }, [panels]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent): void {
      if (e.key === 'Escape') {
        onCancel();
      } else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
        onSave();
      }
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onSave, onCancel]);

  const handleDragStart = useCallback(
    (panelId: string, type: DragType, e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();

      const panel = panels.find(p => p.id === panelId);
      if (!panel) return;

      setDragContext({
        panelId,
        startGrid: { ...panel.grid },
        startMousePos: { x: e.clientX, y: e.clientY },
        dragType: type,
      });

      document.body.style.cursor = type === 'move' ? 'grabbing' : `${type.replace('resize-', '')}-resize`;
      document.body.style.userSelect = 'none';
    },
    [panels]
  );

  useEffect(() => {
    if (!dragContext) return;

    function handleMouseMove(e: MouseEvent): void {
      const { panelId, startGrid, startMousePos, dragType } = dragContext!;

      const newGrid = dragType === 'move'
        ? calculateDragPosition(
            startGrid,
            startMousePos.x,
            startMousePos.y,
            e.clientX,
            e.clientY,
            containerSize.width,
            containerSize.height,
            rowCount
          )
        : calculateResizePosition(
            startGrid,
            startMousePos.x,
            startMousePos.y,
            e.clientX,
            e.clientY,
            containerSize.width,
            containerSize.height,
            rowCount,
            dragType.replace('resize-', '')
          );

      onPreviewUpdate(panelId, newGrid);
    }

    function handleMouseUp(): void {
      const { panelId } = dragContext!;
      const panel = panels.find(p => p.id === panelId);

      if (panel?.preview) {
        const hasCollision = detectCollision(panel.preview, panelId, panels);
        if (!hasCollision) {
          onPanelUpdate(panelId, panel.preview);
        }
        onPreviewUpdate(panelId, undefined);
      }

      setDragContext(null);
      document.body.style.cursor = '';
      document.body.style.userSelect = '';
    }

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, [dragContext, containerSize, rowCount, panels, onPanelUpdate, onPreviewUpdate]);

  function handleAddRow(): void {
    setRowCount(prev => prev + 1);
  }

  function handleRemoveRow(): void {
    const minRequired = calculateRowCount(panels);
    if (rowCount > minRequired) {
      setRowCount(prev => prev - 1);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-gray-900">
      {/* Header */}
      <div className="h-12 bg-gray-800 border-b border-blue-500/50 flex items-center justify-between px-4">
        <div className="flex items-center gap-4">
          <span className="text-white font-semibold">Edit Layout</span>
          <div className="flex items-center gap-2 text-sm">
            <span className="text-gray-400">Righe:</span>
            <button
              onClick={handleRemoveRow}
              className="w-6 h-6 rounded bg-gray-700 hover:bg-gray-600 text-white text-sm disabled:opacity-50"
              disabled={rowCount <= calculateRowCount(panels)}
            >
              -
            </button>
            <span className="text-white w-4 text-center">{rowCount}</span>
            <button
              onClick={handleAddRow}
              className="w-6 h-6 rounded bg-gray-700 hover:bg-gray-600 text-white text-sm"
            >
              +
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-gray-500 text-xs mr-4">
            Esc = Annulla | Ctrl+Enter = Salva
          </span>
          <button
            onClick={onCancel}
            className="px-4 py-1.5 rounded bg-gray-700 hover:bg-gray-600 text-white text-sm"
          >
            Annulla
          </button>
          <button
            onClick={onSave}
            className="px-4 py-1.5 rounded bg-blue-600 hover:bg-blue-500 text-white text-sm font-medium"
          >
            Salva Layout
          </button>
        </div>
      </div>

      {/* Grid area */}
      <div ref={containerRef} className="flex-1 relative overflow-hidden">
        {containerSize.width > 0 && (
          <>
            <GridBackground
              width={containerSize.width}
              height={containerSize.height}
              rowCount={rowCount}
            />

            {panels.map(panel => (
              <EditPanel
                key={panel.id}
                panel={panel}
                containerWidth={containerSize.width}
                containerHeight={containerSize.height}
                rowCount={rowCount}
                onDragStart={handleDragStart}
                isColliding={panel.preview ? detectCollision(panel.preview, panel.id, panels) : false}
              />
            ))}
          </>
        )}
      </div>

      {/* Footer */}
      <div className="h-8 bg-gray-800 border-t border-gray-700 flex items-center justify-center">
        <span className="text-gray-500 text-xs">
          Trascina i pannelli per spostarli | Usa i bordi per ridimensionare | {GRID_CONFIG.COLUMNS} colonne x {rowCount} righe
        </span>
      </div>
    </div>
  );
}

export default EditModeOverlay;
