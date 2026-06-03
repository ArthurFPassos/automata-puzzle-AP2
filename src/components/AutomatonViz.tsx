import { useMemo } from 'react';
import type { Level, AutomatonState, AutomatonTransition } from '@/types';
import { SVG, STATE_COLORS, FONT_MONO } from '@/styles/tokens';

interface Props {
  level: Level;
  highlightState?: string | null;
  isFullscreen?: boolean;
  onToggleFullscreen?: () => void;
}

function StateNode({
  s,
  highlighted,
}: {
  s: AutomatonState;
  highlighted: boolean;
}) {
  const { R } = SVG;
  const colors = highlighted
    ? STATE_COLORS.active
    : s.isError
      ? STATE_COLORS.error
      : s.isAccept
        ? STATE_COLORS.accept
        : STATE_COLORS.normal;

  return (
    <g>
      {/* Initial arrow */}
      {s.isInitial && (
        <>
          <line
            x1={s.x - 72} y1={s.y}
            x2={s.x - R - 2} y2={s.y}
            stroke="#334155" strokeWidth={2}
            markerEnd="url(#arrowHead)"
          />
          <text
            x={s.x - 82} y={s.y - 9}
            textAnchor="middle"
            fill="#475569" fontSize={10}
            fontFamily={FONT_MONO}
          >
            início
          </text>
        </>
      )}

      {/* Accept double ring */}
      {s.isAccept && (
        <circle
          cx={s.x} cy={s.y} r={R + 7}
          fill="none"
          stroke={highlighted ? '#FCD34D' : '#34D399'}
          strokeWidth={1.5}
          opacity={0.5}
        />
      )}

      {/* Main circle */}
      <circle
        cx={s.x} cy={s.y} r={R}
        fill={colors.fill}
        stroke={colors.stroke}
        strokeWidth={highlighted ? 3 : 1.8}
        filter={highlighted ? 'url(#glowFX)' : undefined}
        style={{ transition: 'all 0.3s ease' }}
      />

      {/* Label */}
      <text
        x={s.x} y={s.y + 5}
        textAnchor="middle"
        fill="white" fontSize={11} fontWeight={700}
        fontFamily={FONT_MONO}
      >
        {s.label}
      </text>
    </g>
  );
}

function TransitionArrow({
  t,
  allTransitions,
}: {
  t: AutomatonTransition;
  allTransitions: AutomatonTransition[];
  stateMap: Record<string, AutomatonState>;
}) {
  // This component needs state positions — passed via closure via parent
  return null; // placeholder; actual rendering is inline below
}

// ─── Main component ───────────────────────────────────────────────────────────

export function AutomatonViz({ level, highlightState = null, isFullscreen = false, onToggleFullscreen }: Props) {
  const { states, transitions } = level;
  const { W, H, R, LOOP_R, CURVE_OFFSET } = SVG;

  const stateMap = useMemo(() => {
    const m: Record<string, AutomatonState> = {};
    states.forEach(s => (m[s.id] = s));
    return m;
  }, [states]);

  const renderTransition = (t: AutomatonTransition, i: number) => {
    const from = stateMap[t.from];
    const to   = stateMap[t.to];
    if (!from || !to) return null;

    const isSelf = t.from === t.to;
    const stroke = '#475569';
    const sw     = 1.8;

    if (isSelf) {
      return (
        <g key={i}>
          <path
            d={`M ${from.x - 14} ${from.y - R}
                A ${LOOP_R} ${LOOP_R} 0 1 1 ${from.x + 14} ${from.y - R}`}
            fill="none"
            stroke={stroke}
            strokeWidth={sw}
            markerEnd="url(#arrowHead)"
          />
          <text
            x={from.x}
            y={from.y - R - LOOP_R - 16}
            textAnchor="middle"
            fill="#94A3B8"
            fontSize={11}
            fontFamily={FONT_MONO}
          >
            {t.label}
          </text>
        </g>
      );
    }

    const dx   = to.x - from.x;
    const dy   = to.y - from.y;
    const dist = Math.sqrt(dx * dx + dy * dy);
    const ux   = dx / dist;
    const uy   = dy / dist;

    const hasReverse = transitions.some(
      r => r.from === t.to && r.to === t.from,
    );

    let pathD: string;
    let labelX: number;
    let labelY: number;

    if (hasReverse) {
      const px = -uy * CURVE_OFFSET;
      const py =  ux * CURVE_OFFSET;
      const mx = (from.x + to.x) / 2 + px;
      const my = (from.y + to.y) / 2 + py;
      pathD  = `M ${from.x + ux * R} ${from.y + uy * R} Q ${mx} ${my} ${to.x - ux * R} ${to.y - uy * R}`;
      labelX = mx;
      labelY = my - 12;
    } else {
      pathD  = `M ${from.x + ux * R} ${from.y + uy * R} L ${to.x - ux * R} ${to.y - uy * R}`;
      labelX = (from.x + to.x) / 2;
      labelY = (from.y + to.y) / 2 - 10;
    }

    return (
      <g key={i}>
        <path
          d={pathD}
          fill="none"
          stroke={stroke}
          strokeWidth={sw}
          markerEnd="url(#arrowHead)"
        />
        <text
          x={labelX} y={labelY}
          textAnchor="middle"
          fill="#94A3B8" fontSize={11}
          fontFamily={FONT_MONO}
        >
          {t.label}
        </text>
      </g>
    );
  };

  return (
    <div className="w-full overflow-x-auto relative">
      {onToggleFullscreen && (
        <button
          onClick={onToggleFullscreen}
          className="absolute top-2 right-2 z-10 w-6 h-6 rounded bg-slate-800 hover:bg-slate-700
                     flex items-center justify-center text-slate-300 hover:text-white transition-colors text-xs"
          title={isFullscreen ? 'Sair de tela cheia' : 'Tela cheia'}
        >
          {isFullscreen ? '⊡' : '↗'}
        </button>
      )}
      <svg
        width="100%"
        viewBox={`0 0 ${W} ${H}`}
        style={{ 
          minWidth: 400, 
          maxHeight: isFullscreen ? 'none' : 450,
          height: isFullscreen ? 'calc(100vh - 100px)' : 'auto',
          display: 'block' 
        }}
      >
        <defs>
          <marker
            id="arrowHead" markerWidth={10} markerHeight={7}
            refX={10} refY={3.5} orient="auto"
          >
            <polygon points="0 0, 10 3.5, 0 7" fill="#475569" />
          </marker>

          <filter id="glowFX" x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation={6} result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>

          <pattern
            id="dotGrid" width={44} height={44}
            patternUnits="userSpaceOnUse"
          >
            <circle cx={22} cy={22} r={1} fill="#1E293B" />
          </pattern>
        </defs>

        {/* Background */}
        <rect width={W} height={H} fill="#020817" rx={12} />
        <rect width={W} height={H} fill="url(#dotGrid)" rx={12} />

        {/* Transitions */}
        {transitions.map((t, i) => renderTransition(t, i))}

        {/* States */}
        {states.map(s => (
          <StateNode
            key={s.id}
            s={s}
            highlighted={highlightState === s.id}
          />
        ))}
      </svg>

      {/* Legend */}
      <div className="flex gap-4 px-3 pb-2 pt-1 flex-wrap">
        {[
          { fill: '#1E3A8A', stroke: '#3B82F6', label: 'Estado'              },
          { fill: '#064E3B', stroke: '#34D399', label: 'Aceitação (duplo)'   },
          { fill: '#7F1D1D', stroke: '#F87171', label: 'Erro / Rejeição'     },
        ].map(l => (
          <div key={l.label} className="flex items-center gap-1.5">
            <div
              className="w-4 h-4 rounded-full border"
              style={{ background: l.fill, borderColor: l.stroke }}
            />
            <span
              className="text-slate-500 text-[10px]"
              style={{ fontFamily: FONT_MONO }}
            >
              {l.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
