import { LayoutPanel, GridPosition, DragType, Platform } from '../types/layout';
import { PLATFORM_COLORS, PLATFORM_ICONS } from '../constants/grid';
import { getPlatformFromUrl, gridToPixels } from '../utils/grid';

interface EditPanelProps {
  panel: LayoutPanel;
  containerWidth: number;
  containerHeight: number;
  rowCount: number;
  onDragStart: (panelId: string, type: DragType, e: React.MouseEvent) => void;
  isColliding: boolean;
}

const PLATFORM_EMOJI: Record<Platform, string> = {
  discord: '💬',
  telegram: '✈️',
  twitter: '🐦',
  other: '🌐',
};

function EditPanel({
  panel,
  containerWidth,
  containerHeight,
  rowCount,
  onDragStart,
  isColliding,
}: EditPanelProps): JSX.Element {
  const platform = getPlatformFromUrl(panel.url);
  const colors = PLATFORM_COLORS[platform];
  const icon = PLATFORM_ICONS[platform];

  const displayGrid = panel.preview || panel.grid;
  const bounds = gridToPixels(displayGrid, containerWidth, containerHeight, rowCount);

  const collisionClass = isColliding ? 'ring-2 ring-red-500 ring-opacity-75' : '';
  const previewClass = panel.preview ? 'opacity-90 shadow-2xl scale-[1.02]' : '';
  const truncatedUrl = panel.url.length > 40 ? panel.url.substring(0, 40) + '...' : panel.url;

  return (
    <div
      className={`absolute rounded-lg border-2 ${colors.bg} ${colors.border} ${collisionClass} ${previewClass} transition-shadow flex flex-col overflow-hidden`}
      style={{
        left: bounds.x,
        top: bounds.y,
        width: bounds.width,
        height: bounds.height,
      }}
    >
      {/* Drag handle */}
      <div
        className={`h-10 ${colors.bg} border-b ${colors.border} flex items-center justify-center cursor-move select-none`}
        onMouseDown={(e) => onDragStart(panel.id, 'move', e)}
      >
        <span className={`${colors.text} font-semibold text-sm`}>{icon}</span>
      </div>

      {/* Content */}
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center">
          <div className={`text-4xl mb-2 ${colors.text}`}>{PLATFORM_EMOJI[platform]}</div>
          <div className="text-gray-500 text-xs px-2 truncate max-w-full">{truncatedUrl}</div>
        </div>
      </div>

      {/* Grid info */}
      <div className="h-6 bg-black/30 flex items-center justify-center">
        <span className="text-gray-500 text-[10px] font-mono">
          {displayGrid.colSpan}x{displayGrid.rowSpan} @ ({displayGrid.col},{displayGrid.row})
        </span>
      </div>

      {/* Resize handles */}
      <div
        className="absolute top-0 left-4 right-4 h-2 cursor-n-resize hover:bg-blue-500/30"
        onMouseDown={(e) => onDragStart(panel.id, 'resize-n', e)}
      />
      <div
        className="absolute bottom-0 left-4 right-4 h-2 cursor-s-resize hover:bg-blue-500/30"
        onMouseDown={(e) => onDragStart(panel.id, 'resize-s', e)}
      />
      <div
        className="absolute right-0 top-4 bottom-4 w-2 cursor-e-resize hover:bg-blue-500/30"
        onMouseDown={(e) => onDragStart(panel.id, 'resize-e', e)}
      />
      <div
        className="absolute left-0 top-4 bottom-4 w-2 cursor-w-resize hover:bg-blue-500/30"
        onMouseDown={(e) => onDragStart(panel.id, 'resize-w', e)}
      />
      <div
        className="absolute top-0 right-0 w-4 h-4 cursor-ne-resize hover:bg-blue-500/30"
        onMouseDown={(e) => onDragStart(panel.id, 'resize-ne', e)}
      />
      <div
        className="absolute top-0 left-0 w-4 h-4 cursor-nw-resize hover:bg-blue-500/30"
        onMouseDown={(e) => onDragStart(panel.id, 'resize-nw', e)}
      />
      <div
        className="absolute bottom-0 right-0 w-4 h-4 cursor-se-resize hover:bg-blue-500/30"
        onMouseDown={(e) => onDragStart(panel.id, 'resize-se', e)}
      />
      <div
        className="absolute bottom-0 left-0 w-4 h-4 cursor-sw-resize hover:bg-blue-500/30"
        onMouseDown={(e) => onDragStart(panel.id, 'resize-sw', e)}
      />
    </div>
  );
}

export default EditPanel;
