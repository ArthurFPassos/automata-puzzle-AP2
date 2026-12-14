import { useMemo, useState } from 'react';
import type { DragDropActivity, Level } from '@/types';
import { AutomatonViz } from '@/components/AutomatonViz';
import { type EdgeId, edgeId } from '@/lib/automaton';
import { shuffle } from '@/lib/random';
import { FONT_MONO } from '@/styles/tokens';

interface Props {
  activity: DragDropActivity;
  level: Level;
  worldColor: string;
  onResult: (correct: boolean) => void;
  locked: boolean;
}

interface PoolItem { key: number; label: string }

const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

export function DragDropActivityView({ activity, level, worldColor, onResult, locked }: Props) {
  const blankIds = useMemo(() => activity.blanks.map(b => edgeId(b)), [activity]);
  const correctOf = (id: EdgeId) => activity.blanks.find(b => edgeId(b) === id)?.correctLabel ?? '';

  const [placements, setPlacements] = useState<Record<string, PoolItem>>({});
  const [pool, setPool] = useState<PoolItem[]>(() =>
    shuffle(activity.labelPool.map((label, key) => ({ key, label }))),
  );
  const [picked, setPicked] = useState<number | null>(null); // rótulo escolhido por toque
  const [feedback, setFeedback] = useState<'correct' | 'incorrect' | null>(null);

  const busy = locked || feedback !== null;
  const openBlanks = blankIds.filter(id => !placements[id]);
  const allFilled = openBlanks.length === 0;

  const place = (id: EdgeId, item: PoolItem) => {
    if (busy || placements[id] || !blankIds.includes(id)) return;
    setPlacements(prev => ({ ...prev, [id]: item }));
    setPool(prev => prev.filter(p => p.key !== item.key));
    setPicked(null);
  };

  const removeFilled = (id: EdgeId) => {
    if (busy) return;
    const item = placements[id];
    if (!item) return;
    setPlacements(prev => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    setPool(prev => [...prev, item]);
  };

  // toque numa lacuna: coloca o rótulo escolhido ou devolve o que estava nela
  const handleBlankTap = (id: EdgeId) => {
    if (placements[id]) {
      removeFilled(id);
      return;
    }
    const item = pool.find(p => p.key === picked);
    if (item) place(id, item);
  };

  const handleDrop = (id: EdgeId, data: string) => {
    const item = pool.find(p => String(p.key) === data);
    if (item) place(id, item);
  };

  const handleSubmit = () => {
    const wrong = blankIds.filter(id => !same(placements[id]?.label ?? '', correctOf(id)));
    if (wrong.length === 0) {
      setFeedback('correct');
      setTimeout(() => onResult(true), 800);
      return;
    }
    setFeedback('incorrect');
    onResult(false);
    setTimeout(() => {
      // devolve ao banco só os rótulos errados
      setPlacements(prev => {
        const next = { ...prev };
        wrong.forEach(id => delete next[id]);
        return next;
      });
      setPool(prev => [...prev, ...wrong.map(id => placements[id]).filter((p): p is PoolItem => !!p)]);
      setFeedback(null);
    }, 1300);
  };

  const vizAutomaton = useMemo(() => ({
    states: level.states,
    transitions: level.transitions.map(t => {
      const filled = placements[edgeId(t)];
      return filled ? { ...t, label: filled.label } : t;
    }),
  }), [level, placements]);

  const correctIds = feedback === 'correct' ? blankIds : [];
  const incorrectIds = feedback === 'incorrect'
    ? blankIds.filter(id => !same(placements[id]?.label ?? '', correctOf(id)))
    : [];

  const labelOf = (id: string) => level.states.find(s => s.id === id)?.label ?? id;

  return (
    <div className="flex flex-col gap-3">
      <div className="rounded-2xl px-4 py-3 border border-slate-800 bg-slate-900/50">
        <div className="text-xs font-bold mb-1" style={{ fontFamily: FONT_MONO, color: worldColor }}>
          🧩 COMPLETAR RÓTULOS
        </div>
        <p className="text-white text-sm font-medium leading-relaxed">{activity.instruction}</p>
        <p className="text-slate-400 text-xs mt-1">
          Arraste um rótulo até uma seta com "?", ou toque no rótulo e depois na seta.
        </p>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/30 overflow-hidden">
        <AutomatonViz
          automaton={vizAutomaton}
          allowFullscreen
          hideLabelFor={openBlanks}
          dropTargetIds={busy ? [] : openBlanks}
          onDropOnEdge={handleDrop}
          onEdgeClick={id => { if (blankIds.includes(id)) handleBlankTap(id); }}
          correctIds={correctIds}
          incorrectIds={incorrectIds}
          accentColor={worldColor}
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="text-xs text-slate-400" style={{ fontFamily: FONT_MONO }}>TRANSIÇÕES A COMPLETAR:</div>
        <div className="flex flex-wrap gap-2">
          {activity.blanks.map(b => {
            const id = edgeId(b);
            const filled = placements[id];
            return (
              <button
                type="button"
                key={id}
                onClick={() => handleBlankTap(id)}
                disabled={busy || (!filled && picked === null)}
                aria-label={filled
                  ? `Transição ${labelOf(b.from)} para ${labelOf(b.to)} com rótulo ${filled.label}. Toque para remover.`
                  : `Transição ${labelOf(b.from)} para ${labelOf(b.to)} em branco`}
                className="px-3 py-2 rounded-lg border text-xs disabled:cursor-not-allowed"
                style={{
                  fontFamily: FONT_MONO,
                  borderColor: filled ? '#34D39977' : picked !== null ? worldColor : '#334155',
                  background: filled ? '#064E3B22' : '#0A0F1A',
                  color: filled ? '#6EE7B7' : '#CBD5E1',
                }}
              >
                {labelOf(b.from)} → {labelOf(b.to)}: {filled?.label ?? '?'}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-col gap-1.5">
        <div className="text-xs text-slate-400" style={{ fontFamily: FONT_MONO }}>RÓTULOS:</div>
        <div className="flex flex-wrap gap-2">
          {pool.map(item => (
            <button
              type="button"
              key={item.key}
              draggable={!busy}
              onDragStart={e => {
                e.dataTransfer.setData('text/plain', String(item.key));
                e.dataTransfer.effectAllowed = 'move';
              }}
              onClick={() => setPicked(prev => (prev === item.key ? null : item.key))}
              disabled={busy}
              aria-pressed={picked === item.key}
              className="px-4 py-2 rounded-lg border text-sm font-bold cursor-grab active:cursor-grabbing disabled:opacity-40"
              style={{
                fontFamily: FONT_MONO,
                borderColor: picked === item.key ? worldColor : `${worldColor}55`,
                background: picked === item.key ? `${worldColor}44` : `${worldColor}15`,
                color: worldColor,
              }}
            >
              {item.label}
            </button>
          ))}
          {pool.length === 0 && (
            <div className="text-xs text-slate-400 italic" style={{ fontFamily: FONT_MONO }}>
              Todos os rótulos foram usados.
            </div>
          )}
        </div>
      </div>

      {feedback === 'incorrect' && (
        <div className="text-center text-red-300 text-xs" style={{ fontFamily: FONT_MONO }} aria-live="polite">
          ❌ {incorrectIds.length} rótulo(s) errado(s) voltaram para o banco. Tente novamente!
        </div>
      )}

      {!locked && feedback === null && (
        <button
          type="button"
          onClick={handleSubmit}
          disabled={!allFilled}
          className="w-full py-3 rounded-xl font-black text-sm transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-30"
          style={{ fontFamily: FONT_MONO, background: `linear-gradient(135deg,${worldColor}CC,${worldColor}88)`, color: '#020817' }}
        >
          ✓ CONFIRMAR
        </button>
      )}
    </div>
  );
}
