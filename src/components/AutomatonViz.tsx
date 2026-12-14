import { useEffect, useId, useMemo, useState, type KeyboardEvent, type ReactNode } from 'react';
import type { Automaton, AutomatonState } from '@/types';
import { COLOR, EDGE_COLORS, FONT_MONO, STATE_COLORS, SVG } from '@/styles/tokens';
import { type Edge, type EdgeId, groupEdges } from '@/lib/automaton';

const { R, LOOP_R, CURVE_OFFSET } = SVG;

type EdgeKind = 'base' | 'correct' | 'incorrect' | 'accent' | 'initial';
const MARKER_KINDS: EdgeKind[] = ['base', 'correct', 'incorrect', 'accent', 'initial'];

interface Props {
  automaton: Automaton;
  accentColor?: string;
  /** Mostra o botão de ampliar (tela cheia). */
  allowFullscreen?: boolean;
  /** Estado destacado (por exemplo, a origem escolhida na construção). */
  highlightState?: string | null;
  onStateClick?: (id: string) => void;
  onEdgeClick?: (id: EdgeId) => void;
  selectedIds?: string[];
  correctIds?: string[];
  incorrectIds?: string[];
  /** Arestas cujo rótulo aparece como "?". */
  hideLabelFor?: EdgeId[];
  /** Arestas que aceitam rótulos arrastados. */
  dropTargetIds?: EdgeId[];
  onDropOnEdge?: (id: EdgeId, label: string) => void;
  /** Etiquetas pequenas sobre os estados (ex.: ordem de seleção "1, 3"). */
  stateBadges?: Record<string, string>;
}

interface ViewBox { x: number; y: number; w: number; h: number }

/** Enquadra todos os estados, com espaço para a seta de início, laços e rótulos. */
function computeViewBox(states: AutomatonState[]): ViewBox {
  if (states.length === 0) return { x: 0, y: 0, w: 760, h: 460 };
  const xs = states.map(s => s.x);
  const ys = states.map(s => s.y);
  let minX = Math.min(...xs) - R - 100;
  let maxX = Math.max(...xs) + R + 36;
  let minY = Math.min(...ys) - R - 72;
  let maxY = Math.max(...ys) + R + 52;
  const MIN_W = 480;
  const MIN_H = 280;
  if (maxX - minX < MIN_W) {
    const c = (minX + maxX) / 2;
    minX = c - MIN_W / 2;
    maxX = c + MIN_W / 2;
  }
  if (maxY - minY < MIN_H) {
    const c = (minY + maxY) / 2;
    minY = c - MIN_H / 2;
    maxY = c + MIN_H / 2;
  }
  return { x: minX, y: minY, w: maxX - minX, h: maxY - minY };
}

const r1 = (n: number) => Math.round(n * 10) / 10;

interface EdgeGeometry { d: string; labelX: number; labelY: number }

function edgeGeometry(from: AutomatonState, to: AutomatonState, curved: boolean): EdgeGeometry {
  if (from.id === to.id) {
    const d = `M ${from.x - 14} ${from.y - R} A ${LOOP_R} ${LOOP_R} 0 1 1 ${from.x + 14} ${from.y - R}`;
    return { d, labelX: from.x, labelY: from.y - R - 2 * LOOP_R - 8 };
  }
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dist = Math.hypot(dx, dy) || 1;
  const ux = dx / dist;
  const uy = dy / dist;
  const mx = (from.x + to.x) / 2;
  const my = (from.y + to.y) / 2;

  if (!curved) {
    let nx = -uy;
    let ny = ux;
    if (ny > 0 || (ny === 0 && nx > 0)) { nx = -nx; ny = -ny; } // rótulo acima/à esquerda
    const d = `M ${r1(from.x + ux * R)} ${r1(from.y + uy * R)} L ${r1(to.x - ux * R)} ${r1(to.y - uy * R)}`;
    return { d, labelX: mx + nx * 16, labelY: my + ny * 16 };
  }

  // ida e volta: cada sentido curva para um lado
  const nx = -uy;
  const ny = ux;
  const cx = mx + nx * CURVE_OFFSET;
  const cy = my + ny * CURVE_OFFSET;
  const a1 = Math.atan2(cy - from.y, cx - from.x);
  const a2 = Math.atan2(cy - to.y, cx - to.x);
  const sx = from.x + Math.cos(a1) * R;
  const sy = from.y + Math.sin(a1) * R;
  const ex = to.x + Math.cos(a2) * R;
  const ey = to.y + Math.sin(a2) * R;
  const qx = 0.25 * sx + 0.5 * cx + 0.25 * ex;
  const qy = 0.25 * sy + 0.5 * cy + 0.25 * ey;
  const d = `M ${r1(sx)} ${r1(sy)} Q ${r1(cx)} ${r1(cy)} ${r1(ex)} ${r1(ey)}`;
  return { d, labelX: qx + nx * 14, labelY: qy + ny * 14 };
}

const activateOnKey = (handler: () => void) => (e: KeyboardEvent) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    handler();
  }
};

function LegendItem({ swatch, label }: { swatch: ReactNode; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      {swatch}
      <span>{label}</span>
    </span>
  );
}

export function AutomatonViz({
  automaton,
  accentColor = '#FCD34D',
  allowFullscreen = false,
  highlightState = null,
  onStateClick,
  onEdgeClick,
  selectedIds,
  correctIds,
  incorrectIds,
  hideLabelFor,
  dropTargetIds,
  onDropOnEdge,
  stateBadges,
}: Props) {
  const { states, transitions } = automaton;
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const [fullscreen, setFullscreen] = useState(false);

  // Esc fecha a tela cheia
  useEffect(() => {
    if (!fullscreen) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === 'Escape') setFullscreen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [fullscreen]);

  const edges = useMemo(() => groupEdges(transitions), [transitions]);
  const stateMap = useMemo(() => new Map(states.map(s => [s.id, s])), [states]);
  const vb = useMemo(() => computeViewBox(states), [states]);

  const selected = new Set<string>(selectedIds ?? []);
  const correct = new Set<string>(correctIds ?? []);
  const incorrect = new Set<string>(incorrectIds ?? []);
  const hidden = new Set<string>(hideLabelFor ?? []);
  const drop = new Set<string>(dropTargetIds ?? []);
  const pairs = new Set(edges.map(e => `${e.from}\u0000${e.to}`));

  const markerColor = (kind: EdgeKind) =>
    kind === 'base' ? EDGE_COLORS.base
      : kind === 'correct' ? EDGE_COLORS.correct
        : kind === 'incorrect' ? EDGE_COLORS.incorrect
          : kind === 'initial' ? EDGE_COLORS.initial
            : accentColor;

  const renderEdge = (edge: Edge, pfx: string) => {
    const from = stateMap.get(edge.from);
    const to = stateMap.get(edge.to);
    if (!from || !to) return null;
    const curved = from.id !== to.id && pairs.has(`${to.id}\u0000${from.id}`);
    const geo = edgeGeometry(from, to, curved);
    const isHidden = hidden.has(edge.id);
    const isDrop = drop.has(edge.id);
    let kind: EdgeKind = 'base';
    if (correct.has(edge.id)) kind = 'correct';
    if (incorrect.has(edge.id)) kind = 'incorrect';
    if (selected.has(edge.id) || isDrop) kind = 'accent';
    const color = markerColor(kind);
    const text = isHidden ? '?' : edge.labels.join(', ');
    const clickable = !!onEdgeClick;
    const handle = () => onEdgeClick?.(edge.id);

    return (
      <g
        key={edge.id}
        onClick={clickable ? handle : undefined}
        onKeyDown={clickable ? activateOnKey(handle) : undefined}
        tabIndex={clickable ? 0 : undefined}
        role={clickable ? 'button' : undefined}
        aria-label={clickable
          ? `Transição de ${from.label} para ${to.label}: ${isHidden ? 'rótulo em branco' : text}`
          : undefined}
        style={{ cursor: clickable ? 'pointer' : 'default' }}
        onDragOver={isDrop ? e => e.preventDefault() : undefined}
        onDrop={isDrop
          ? e => {
              e.preventDefault();
              const label = e.dataTransfer.getData('text/plain');
              if (label) onDropOnEdge?.(edge.id, label);
            }
          : undefined}
      >
        <path d={geo.d} fill="none" stroke="transparent" strokeWidth={22} />
        <path
          d={geo.d}
          fill="none"
          stroke={color}
          strokeWidth={kind === 'base' ? 2 : 2.8}
          markerEnd={`url(#${pfx}-arrow-${kind})`}
        />
        {isDrop && isHidden && (
          <circle
            cx={geo.labelX} cy={geo.labelY} r={17}
            fill={`${accentColor}22`} stroke={accentColor} strokeDasharray="3 2"
          />
        )}
        <text
          x={geo.labelX}
          y={geo.labelY}
          textAnchor="middle"
          dominantBaseline="central"
          fill={isHidden ? accentColor : kind === 'base' ? EDGE_COLORS.label : color}
          fontSize={isHidden ? 17 : 15}
          fontWeight={700}
          fontFamily={FONT_MONO}
          stroke={COLOR.base}
          strokeWidth={5}
          strokeLinejoin="round"
          paintOrder="stroke"
          style={{ pointerEvents: 'none' }}
        >
          {text}
        </text>
      </g>
    );
  };

  const renderState = (s: AutomatonState, pfx: string) => {
    const isHighlighted = highlightState === s.id;
    const isSelected = selected.has(s.id);
    let colors = s.isError ? STATE_COLORS.error : s.isAccept ? STATE_COLORS.accept : STATE_COLORS.normal;
    if (isHighlighted) colors = STATE_COLORS.active;
    if (correct.has(s.id)) colors = STATE_COLORS.accept;
    if (incorrect.has(s.id)) colors = STATE_COLORS.error;
    const clickable = !!onStateClick;
    const handle = () => onStateClick?.(s.id);
    const fontSize = Math.min(15, Math.floor((2 * R - 12) / (Math.max(1, s.label.length) * 0.62)));
    const badge = stateBadges?.[s.id];
    const roles = [s.isInitial && 'inicial', s.isAccept && 'de aceitação', s.isError && 'de erro']
      .filter(Boolean).join(', ');

    return (
      <g
        key={s.id}
        onClick={clickable ? handle : undefined}
        onKeyDown={clickable ? activateOnKey(handle) : undefined}
        tabIndex={clickable ? 0 : undefined}
        role={clickable ? 'button' : undefined}
        aria-label={clickable ? `Estado ${s.label}${roles ? ` (${roles})` : ''}` : undefined}
        aria-pressed={clickable ? isSelected : undefined}
        style={{ cursor: clickable ? 'pointer' : 'default' }}
      >
        {s.isInitial && (
          <>
            <line
              x1={s.x - 82} y1={s.y} x2={s.x - R - 3} y2={s.y}
              stroke={EDGE_COLORS.initial} strokeWidth={2.2}
              markerEnd={`url(#${pfx}-arrow-initial)`}
            />
            <text
              x={s.x - 92} y={s.y - 14} textAnchor="middle"
              fill={EDGE_COLORS.initial} fontSize={12} fontFamily={FONT_MONO}
            >
              início
            </text>
          </>
        )}
        {isSelected && (
          <circle
            cx={s.x} cy={s.y} r={R + 11} fill="none"
            stroke={accentColor} strokeWidth={2.5} strokeDasharray="5 4"
          />
        )}
        <circle
          cx={s.x} cy={s.y} r={R}
          fill={colors.fill} stroke={colors.stroke}
          strokeWidth={isHighlighted || isSelected ? 3 : 2}
          filter={isHighlighted ? `url(#${pfx}-glow)` : undefined}
          style={{ transition: 'fill 0.3s ease, stroke 0.3s ease' }}
        />
        {s.isAccept && (
          <circle cx={s.x} cy={s.y} r={R - 6} fill="none" stroke={colors.stroke} strokeWidth={1.8} />
        )}
        <text
          x={s.x} y={s.y} textAnchor="middle" dominantBaseline="central"
          fill="white" fontSize={fontSize} fontWeight={700} fontFamily={FONT_MONO}
          style={{ pointerEvents: 'none' }}
        >
          {s.label}
        </text>
        {badge && (
          <g style={{ pointerEvents: 'none' }}>
            <rect
              x={s.x + R - 12} y={s.y - R - 10}
              width={Math.max(22, badge.length * 8 + 12)} height={20} rx={10}
              fill={accentColor}
            />
            <text
              x={s.x + R - 12 + Math.max(22, badge.length * 8 + 12) / 2} y={s.y - R}
              textAnchor="middle" dominantBaseline="central"
              fill={COLOR.base} fontSize={12} fontWeight={700} fontFamily={FONT_MONO}
            >
              {badge}
            </text>
          </g>
        )}
      </g>
    );
  };

  const interactive = !!(onStateClick || onEdgeClick || onDropOnEdge);

  const renderSvg = (variant: 'inline' | 'full') => {
    const pfx = `${uid}-${variant}`;
    return (
      <svg
        viewBox={`${vb.x} ${vb.y} ${vb.w} ${vb.h}`}
        role={interactive ? 'group' : 'img'}
        aria-label={`Diagrama do autômato com ${states.length} estados`}
        style={{
          display: 'block',
          width: '100%',
          height: 'auto',
          maxHeight: variant === 'full' ? '76vh' : undefined,
        }}
      >
        <defs>
          {MARKER_KINDS.map(kind => (
            <marker
              key={kind}
              id={`${pfx}-arrow-${kind}`}
              viewBox="0 0 10 10" refX={9} refY={5}
              markerWidth={11} markerHeight={11} markerUnits="userSpaceOnUse"
              orient="auto"
            >
              <path d="M 0 0 L 10 5 L 0 10 z" fill={markerColor(kind)} />
            </marker>
          ))}
          <filter id={`${pfx}-glow`} x="-50%" y="-50%" width="200%" height="200%">
            <feGaussianBlur stdDeviation={6} result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <pattern id={`${pfx}-grid`} width={44} height={44} patternUnits="userSpaceOnUse">
            <circle cx={22} cy={22} r={1} fill="#1E293B" />
          </pattern>
        </defs>

        <rect x={vb.x} y={vb.y} width={vb.w} height={vb.h} fill={COLOR.base} />
        <rect x={vb.x} y={vb.y} width={vb.w} height={vb.h} fill={`url(#${pfx}-grid)`} />

        {edges.map(e => renderEdge(e, pfx))}
        {states.map(s => renderState(s, pfx))}
      </svg>
    );
  };

  const hasInitial = states.some(s => s.isInitial);
  const hasAccept = states.some(s => s.isAccept);
  const hasError = states.some(s => s.isError);

  const legend = (
    <div
      className="flex gap-x-4 gap-y-1 px-3 pb-2 pt-1 flex-wrap text-[11px] text-slate-400"
      style={{ fontFamily: FONT_MONO }}
    >
      <LegendItem
        label="Estado"
        swatch={
          <svg width={16} height={16} aria-hidden>
            <circle cx={8} cy={8} r={7} fill={STATE_COLORS.normal.fill} stroke={STATE_COLORS.normal.stroke} />
          </svg>
        }
      />
      {hasInitial && (
        <LegendItem
          label="Início (seta vinda de fora)"
          swatch={
            <svg width={22} height={16} aria-hidden>
              <line x1={1} y1={8} x2={15} y2={8} stroke={EDGE_COLORS.initial} strokeWidth={2} />
              <path d="M 14 4 L 21 8 L 14 12 z" fill={EDGE_COLORS.initial} />
            </svg>
          }
        />
      )}
      {hasAccept && (
        <LegendItem
          label="Aceitação (círculo duplo)"
          swatch={
            <svg width={16} height={16} aria-hidden>
              <circle cx={8} cy={8} r={7} fill={STATE_COLORS.accept.fill} stroke={STATE_COLORS.accept.stroke} />
              <circle cx={8} cy={8} r={4} fill="none" stroke={STATE_COLORS.accept.stroke} />
            </svg>
          }
        />
      )}
      {hasError && (
        <LegendItem
          label="Estado de erro"
          swatch={
            <svg width={16} height={16} aria-hidden>
              <circle cx={8} cy={8} r={7} fill={STATE_COLORS.error.fill} stroke={STATE_COLORS.error.stroke} />
            </svg>
          }
        />
      )}
    </div>
  );

  return (
    <>
      <div className="relative w-full">
        {allowFullscreen && (
          <button
            type="button"
            onClick={() => setFullscreen(true)}
            className="absolute top-2 right-2 z-10 w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700
                       flex items-center justify-center text-slate-200 transition-colors text-sm shadow"
            title="Ampliar diagrama"
            aria-label="Ampliar diagrama"
          >
            🔍
          </button>
        )}
        {renderSvg('inline')}
        {legend}
      </div>

      {fullscreen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Diagrama ampliado"
          className="fixed inset-0 z-50 flex flex-col"
          style={{ background: 'rgba(2,8,23,0.96)', backdropFilter: 'blur(6px)' }}
          onClick={e => { if (e.target === e.currentTarget) setFullscreen(false); }}
        >
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800 shrink-0">
            <span className="text-slate-200 text-sm font-bold" style={{ fontFamily: FONT_MONO }}>
              Visualização do autômato
            </span>
            <button
              type="button"
              autoFocus
              onClick={() => setFullscreen(false)}
              className="w-9 h-9 rounded-lg bg-slate-800 hover:bg-red-900 flex items-center justify-center
                         text-slate-200 hover:text-white transition-colors text-sm"
              title="Fechar (Esc)"
              aria-label="Fechar diagrama ampliado"
            >
              ✕
            </button>
          </div>
          <div
            className="flex-1 min-h-0 flex flex-col items-center justify-center p-4 gap-3"
            onClick={e => { if (e.target === e.currentTarget) setFullscreen(false); }}
          >
            <div className="w-full max-w-5xl rounded-2xl overflow-hidden border border-slate-700">
              {renderSvg('full')}
            </div>
            {legend}
          </div>
        </div>
      )}
    </>
  );
}
