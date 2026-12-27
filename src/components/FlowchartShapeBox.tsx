import type { FlowchartShapeSpec, FlowchartShapeType } from '../types/study';

interface FlowchartShapeBoxProps {
  spec: FlowchartShapeSpec;
  className?: string;
}

const SHAPE_ARIA: Record<FlowchartShapeType, string> = {
  terminator: 'Akış diyagramı başlangıç veya bitiş (elips / yuvarlatılmış dikdörtgen) sembolü',
  process: 'Akış diyagramı işlem (dikdörtgen) sembolü',
  decision: 'Akış diyagramı karar (eşkenar dörtgen) sembolü',
  'input-output': 'Akış diyagramı girdi veya çıktı (paralelkenar) sembolü',
  loop: 'Akış diyagramı döngü veya hazırlık (altıgen) sembolü',
  connector: 'Akış diyagramı sayfa içi bağlayıcı (daire) sembolü',
  'offpage-connector': 'Akış diyagramı sayfa dışı bağlayıcı (beşgen) sembolü',
  'predefined-process': 'Akış diyagramı önceden tanımlı işlem veya alt program sembolü',
  document: 'Akış diyagramı belge / yazıcı çıktısı (altı dalgalı dikdörtgen) sembolü',
  display: 'Akış diyagramı ekran çıktısı sembolü',
  'flow-arrow': 'Akış diyagramı akış yönü (ok) sembolü',
};

const STROKE = '#cbd5e1';
const FILL = '#161f32';
const ACCENT = '#818cf8';
const LABEL_COLOR = '#f1f5f9';

export function FlowchartShapeBox({ spec, className = '' }: FlowchartShapeBoxProps) {
  const { shape, label, caption } = spec;

  return (
    <div
      className={`p-3.5 sm:p-4 bg-[#0E1420] border border-slate-800 rounded-xl flex flex-col items-center justify-center gap-2 ${className}`}
    >
      <svg
        viewBox="0 0 280 112"
        role="img"
        aria-label={SHAPE_ARIA[shape]}
        className="w-full max-w-[260px] h-auto block"
      >
        {shape === 'terminator' && (
          <rect
            x="50"
            y="24"
            width="180"
            height="64"
            rx="32"
            ry="32"
            fill={FILL}
            stroke={STROKE}
            strokeWidth="2.2"
          />
        )}

        {shape === 'process' && (
          <rect
            x="48"
            y="24"
            width="184"
            height="64"
            rx="4"
            fill={FILL}
            stroke={STROKE}
            strokeWidth="2.2"
          />
        )}

        {shape === 'decision' && (
          <polygon
            points="140,12 232,56 140,100 48,56"
            fill={FILL}
            stroke={STROKE}
            strokeWidth="2.2"
          />
        )}

        {shape === 'input-output' && (
          <polygon
            points="70,24 234,24 210,88 46,88"
            fill={FILL}
            stroke={STROKE}
            strokeWidth="2.2"
          />
        )}

        {shape === 'loop' && (
          <polygon
            points="78,22 202,22 234,56 202,90 78,90 46,56"
            fill={FILL}
            stroke={STROKE}
            strokeWidth="2.2"
          />
        )}

        {shape === 'connector' && (
          <circle
            cx="140"
            cy="56"
            r="34"
            fill={FILL}
            stroke={STROKE}
            strokeWidth="2.2"
          />
        )}

        {shape === 'offpage-connector' && (
          <polygon
            points="84,18 196,18 196,66 140,98 84,66"
            fill={FILL}
            stroke={STROKE}
            strokeWidth="2.2"
          />
        )}

        {shape === 'predefined-process' && (
          <>
            <rect
              x="48"
              y="24"
              width="184"
              height="64"
              rx="3"
              fill={FILL}
              stroke={STROKE}
              strokeWidth="2.2"
            />
            <line x1="68" y1="24" x2="68" y2="88" stroke={STROKE} strokeWidth="2.2" />
            <line x1="212" y1="24" x2="212" y2="88" stroke={STROKE} strokeWidth="2.2" />
          </>
        )}

        {shape === 'document' && (
          <path
            d="M 52 22 L 228 22 L 228 80 Q 184 64 140 82 Q 96 98 52 80 Z"
            fill={FILL}
            stroke={STROKE}
            strokeWidth="2.2"
          />
        )}

        {shape === 'display' && (
          <path
            d="M 86 22 L 204 22 Q 236 56 204 90 L 86 90 L 48 56 Z"
            fill={FILL}
            stroke={STROKE}
            strokeWidth="2.2"
          />
        )}

        {shape === 'flow-arrow' && (
          <>
            <line
              x1="44"
              y1="56"
              x2="218"
              y2="56"
              stroke={ACCENT}
              strokeWidth="3"
              strokeLinecap="round"
            />
            <polygon points="236,56 210,42 210,70" fill={ACCENT} />
          </>
        )}

        {label && shape !== 'flow-arrow' && (
          <text
            x="140"
            y={shape === 'offpage-connector' ? '55' : '61'}
            textAnchor="middle"
            fontSize="14"
            fontWeight="600"
            fill={LABEL_COLOR}
            fontFamily="Inter, system-ui, sans-serif"
          >
            {label}
          </text>
        )}
      </svg>

      {caption && (
        <p className="text-[11px] font-mono text-slate-400 text-center">{caption}</p>
      )}
    </div>
  );
}
