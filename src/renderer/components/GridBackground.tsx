import { GRID_CONFIG } from '../constants/grid';

interface GridBackgroundProps {
  width: number;
  height: number;
  rowCount: number;
}

function GridBackground({ width, height, rowCount }: GridBackgroundProps): JSX.Element {
  const colWidth = width / GRID_CONFIG.COLUMNS;
  const rowHeight = height / rowCount;

  const verticalLines = Array.from({ length: GRID_CONFIG.COLUMNS - 1 }, (_, i) => (
    <line
      key={`v-${i}`}
      x1={(i + 1) * colWidth}
      y1={0}
      x2={(i + 1) * colWidth}
      y2={height}
      stroke="rgba(59, 130, 246, 0.2)"
      strokeWidth="1"
      strokeDasharray="4 4"
    />
  ));

  const horizontalLines = Array.from({ length: rowCount - 1 }, (_, i) => (
    <line
      key={`h-${i}`}
      x1={0}
      y1={(i + 1) * rowHeight}
      x2={width}
      y2={(i + 1) * rowHeight}
      stroke="rgba(59, 130, 246, 0.2)"
      strokeWidth="1"
      strokeDasharray="4 4"
    />
  ));

  return (
    <svg className="absolute inset-0 pointer-events-none" width={width} height={height}>
      <rect x={0} y={0} width={width} height={height} fill="rgba(17, 24, 39, 0.8)" />
      {verticalLines}
      {horizontalLines}
      <rect
        x={1}
        y={1}
        width={width - 2}
        height={height - 2}
        fill="none"
        stroke="rgba(59, 130, 246, 0.3)"
        strokeWidth="2"
      />
    </svg>
  );
}

export default GridBackground;
