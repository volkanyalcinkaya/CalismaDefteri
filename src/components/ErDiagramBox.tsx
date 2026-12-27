import type { ErCardinality, ErDiagramSpec } from '../types/study';

interface ErDiagramBoxProps {
  diagram: ErDiagramSpec;
  className?: string;
}

const CARDINALITY_LABEL: Record<ErCardinality, string> = {
  'one-mandatory': 'zorunlu bir (||)',
  'one-optional': 'kısmi bir (0|)',
  'many-mandatory': 'zorunlu çok (|<)',
  'many-optional': 'kısmi çok (0<)',
};

const STROKE = '#cbd5e1';
const BOX_FILL = '#161f32';
const CANVAS_FILL = '#0e1420';
const ENTITY_TEXT = '#f1f5f9';
const LABEL_TEXT = '#94a3b8';

export function ErDiagramBox({ diagram, className = '' }: ErDiagramBoxProps) {
  const {
    leftEntity,
    leftCardinality,
    rightEntity,
    rightCardinality,
    relationLabel,
  } = diagram;

  const ariaLabel = `E-R diyagramı: ${leftEntity} (${CARDINALITY_LABEL[leftCardinality]}) ile ${rightEntity} (${CARDINALITY_LABEL[rightCardinality]}) arasında ilişki`;

  return (
    <div
      className={`p-3 sm:p-4 bg-[#0E1420] border border-slate-800 rounded-xl overflow-x-auto ${className}`}
    >
      <svg
        viewBox="0 0 560 92"
        role="img"
        aria-label={ariaLabel}
        className="w-full max-w-[520px] min-w-[320px] h-auto mx-auto block"
      >
        {/* Left Entity Box */}
        <rect
          x="16"
          y="22"
          width="118"
          height="48"
          rx="4"
          fill={BOX_FILL}
          stroke={STROKE}
          strokeWidth="1.75"
        />
        <text
          x="75"
          y="51"
          textAnchor="middle"
          fontSize="14"
          fontWeight="600"
          fill={ENTITY_TEXT}
          fontFamily="Inter, system-ui, sans-serif"
        >
          {leftEntity}
        </text>

        {/* Left Connector Line */}
        <line
          x1="134"
          y1="46"
          x2="244"
          y2="46"
          stroke={STROKE}
          strokeWidth="1.75"
        />

        {/* Left Cardinality Markers */}
        {leftCardinality === 'one-mandatory' && (
          <>
            <line
              x1="146"
              y1="35"
              x2="146"
              y2="57"
              stroke={STROKE}
              strokeWidth="1.75"
            />
            <line
              x1="156"
              y1="35"
              x2="156"
              y2="57"
              stroke={STROKE}
              strokeWidth="1.75"
            />
          </>
        )}
        {leftCardinality === 'one-optional' && (
          <>
            <line
              x1="146"
              y1="35"
              x2="146"
              y2="57"
              stroke={STROKE}
              strokeWidth="1.75"
            />
            <circle
              cx="162"
              cy="46"
              r="5.5"
              fill={CANVAS_FILL}
              stroke={STROKE}
              strokeWidth="1.75"
            />
          </>
        )}
        {leftCardinality === 'many-mandatory' && (
          <>
            <line
              x1="134"
              y1="35"
              x2="150"
              y2="46"
              stroke={STROKE}
              strokeWidth="1.75"
            />
            <line
              x1="134"
              y1="57"
              x2="150"
              y2="46"
              stroke={STROKE}
              strokeWidth="1.75"
            />
            <line
              x1="158"
              y1="35"
              x2="158"
              y2="57"
              stroke={STROKE}
              strokeWidth="1.75"
            />
          </>
        )}
        {leftCardinality === 'many-optional' && (
          <>
            <line
              x1="134"
              y1="35"
              x2="150"
              y2="46"
              stroke={STROKE}
              strokeWidth="1.75"
            />
            <line
              x1="134"
              y1="57"
              x2="150"
              y2="46"
              stroke={STROKE}
              strokeWidth="1.75"
            />
            <circle
              cx="162"
              cy="46"
              r="5.5"
              fill={CANVAS_FILL}
              stroke={STROKE}
              strokeWidth="1.75"
            />
          </>
        )}

        {/* Center Relationship Diamond */}
        <polygon
          points="280,14 316,46 280,78 244,46"
          fill={BOX_FILL}
          stroke={STROKE}
          strokeWidth="1.75"
        />
        {relationLabel && (
          <text
            x="280"
            y="50"
            textAnchor="middle"
            fontSize="11"
            fontWeight="500"
            fill={LABEL_TEXT}
            fontFamily="Inter, system-ui, sans-serif"
          >
            {relationLabel}
          </text>
        )}

        {/* Right Connector Line */}
        <line
          x1="316"
          y1="46"
          x2="426"
          y2="46"
          stroke={STROKE}
          strokeWidth="1.75"
        />

        {/* Right Cardinality Markers */}
        {rightCardinality === 'one-mandatory' && (
          <>
            <line
              x1="404"
              y1="35"
              x2="404"
              y2="57"
              stroke={STROKE}
              strokeWidth="1.75"
            />
            <line
              x1="414"
              y1="35"
              x2="414"
              y2="57"
              stroke={STROKE}
              strokeWidth="1.75"
            />
          </>
        )}
        {rightCardinality === 'one-optional' && (
          <>
            <circle
              cx="398"
              cy="46"
              r="5.5"
              fill={CANVAS_FILL}
              stroke={STROKE}
              strokeWidth="1.75"
            />
            <line
              x1="414"
              y1="35"
              x2="414"
              y2="57"
              stroke={STROKE}
              strokeWidth="1.75"
            />
          </>
        )}
        {rightCardinality === 'many-mandatory' && (
          <>
            <line
              x1="402"
              y1="35"
              x2="402"
              y2="57"
              stroke={STROKE}
              strokeWidth="1.75"
            />
            <line
              x1="426"
              y1="35"
              x2="410"
              y2="46"
              stroke={STROKE}
              strokeWidth="1.75"
            />
            <line
              x1="426"
              y1="57"
              x2="410"
              y2="46"
              stroke={STROKE}
              strokeWidth="1.75"
            />
          </>
        )}
        {rightCardinality === 'many-optional' && (
          <>
            <circle
              cx="398"
              cy="46"
              r="5.5"
              fill={CANVAS_FILL}
              stroke={STROKE}
              strokeWidth="1.75"
            />
            <line
              x1="426"
              y1="35"
              x2="410"
              y2="46"
              stroke={STROKE}
              strokeWidth="1.75"
            />
            <line
              x1="426"
              y1="57"
              x2="410"
              y2="46"
              stroke={STROKE}
              strokeWidth="1.75"
            />
          </>
        )}

        {/* Right Entity Box */}
        <rect
          x="426"
          y="22"
          width="118"
          height="48"
          rx="4"
          fill={BOX_FILL}
          stroke={STROKE}
          strokeWidth="1.75"
        />
        <text
          x="485"
          y="51"
          textAnchor="middle"
          fontSize="14"
          fontWeight="600"
          fill={ENTITY_TEXT}
          fontFamily="Inter, system-ui, sans-serif"
        >
          {rightEntity}
        </text>
      </svg>
    </div>
  );
}
