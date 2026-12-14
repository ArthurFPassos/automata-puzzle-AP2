import { useState } from 'react';
import type { OrderActivity } from '@/types';
import { FONT_MONO } from '@/styles/tokens';
import { shuffleChanged } from '@/lib/random';

interface Props {
  activity: OrderActivity;
  worldColor: string;
  onResult: (correct: boolean) => void;
  locked: boolean;
}

export function OrderActivityView({ activity, worldColor, onResult, locked }: Props) {
  const [items, setItems] = useState<string[]>(() => shuffleChanged(activity.items));
  const [dragIdx, setDragIdx] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);
  const [allCorrect, setAllCorrect] = useState(false);
  const [rightPlaces, setRightPlaces] = useState(0);

  const move = (from: number, to: number) => {
    if (locked || from === to || to < 0 || to >= items.length) return;
    setItems(prev => {
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
  };

  const handleCheck = () => {
    const placed = items.filter((it, i) => it === activity.items[i]).length;
    const correct = placed === activity.items.length;
    setRightPlaces(placed);
    setChecked(true);
    setAllCorrect(correct);
    if (correct) {
      setTimeout(() => onResult(true), 600);
    } else {
      onResult(false);
      setTimeout(() => setChecked(false), 1600);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="rounded-2xl px-4 py-3 border border-slate-800 bg-slate-900/50">
        <div className="text-xs font-bold mb-1" style={{ fontFamily: FONT_MONO, color: worldColor }}>
          🔢 ORDENAR ETAPAS
        </div>
        <p className="text-white text-sm font-medium leading-relaxed">{activity.instruction}</p>
      </div>

      <ol className="flex flex-col gap-2">
        {items.map((item, idx) => {
          const wrongHighlight = checked && !allCorrect;
          return (
            <li
              key={item}
              draggable={!locked}
              onDragStart={e => {
                setDragIdx(idx);
                // o Firefox só inicia o arraste se houver dados
                e.dataTransfer.setData('text/plain', String(idx));
                e.dataTransfer.effectAllowed = 'move';
              }}
              onDragOver={e => e.preventDefault()}
              onDrop={e => {
                e.preventDefault();
                if (dragIdx !== null) move(dragIdx, idx);
                setDragIdx(null);
              }}
              className="flex items-center gap-2 px-3 py-3 rounded-xl border text-sm transition-all"
              style={{
                fontFamily: FONT_MONO,
                borderColor: wrongHighlight ? '#F87171' : allCorrect && checked ? '#34D399' : '#334155',
                background: wrongHighlight ? '#7F1D1D22' : allCorrect && checked ? '#064E3B22' : '#0A0F1A',
                color: '#E2E8F0',
                cursor: locked ? 'default' : 'grab',
              }}
            >
              <span className="w-6 text-center text-slate-400 shrink-0 select-none" aria-hidden>
                {idx + 1}.
              </span>
              <span className="flex-1">{item}</span>
              <div className="flex flex-col gap-0.5">
                <button
                  type="button"
                  onClick={() => move(idx, idx - 1)}
                  disabled={locked || idx === 0}
                  aria-label={`Mover "${item}" para cima`}
                  className="w-7 h-6 rounded text-slate-300 hover:text-white disabled:opacity-20 text-xs"
                >
                  ▲
                </button>
                <button
                  type="button"
                  onClick={() => move(idx, idx + 1)}
                  disabled={locked || idx === items.length - 1}
                  aria-label={`Mover "${item}" para baixo`}
                  className="w-7 h-6 rounded text-slate-300 hover:text-white disabled:opacity-20 text-xs"
                >
                  ▼
                </button>
              </div>
            </li>
          );
        })}
      </ol>

      {checked && !allCorrect && (
        <div className="text-center text-red-300 text-xs animate-shake" style={{ fontFamily: FONT_MONO }} aria-live="polite">
          ❌ Ordem incorreta: {rightPlaces} de {activity.items.length} passos estão na posição certa.
        </div>
      )}

      {!locked && (
        <button
          type="button"
          onClick={handleCheck}
          disabled={checked}
          className="w-full py-3 rounded-xl font-black text-sm transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-40"
          style={{
            fontFamily: FONT_MONO,
            background: `linear-gradient(135deg,${worldColor}CC,${worldColor}88)`,
            color: '#020817',
          }}
        >
          ✓ CONFIRMAR ORDEM
        </button>
      )}
    </div>
  );
}
