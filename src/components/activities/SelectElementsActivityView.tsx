import { useState } from 'react';
import type { Level, SelectElementsActivity } from '@/types';
import { AutomatonViz } from '@/components/AutomatonViz';
import { FONT_MONO } from '@/styles/tokens';

interface Props {
  activity: SelectElementsActivity;
  level: Level;
  worldColor: string;
  onResult: (correct: boolean) => void;
  locked: boolean;
}

export function SelectElementsActivityView({ activity, level, worldColor, onResult, locked }: Props) {
  // sequência na ordem tocada; um estado pode aparecer mais de uma vez
  const [sequence, setSequence] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [wasCorrect, setWasCorrect] = useState<boolean | null>(null);

  const busy = locked || submitted;
  const labelOf = (id: string) => level.states.find(s => s.id === id)?.label ?? id;

  const append = (id: string) => {
    if (busy) return;
    setSequence(prev => [...prev, id]);
  };

  const handleSubmit = () => {
    const correct =
      sequence.length === activity.path.length && sequence.every((id, i) => id === activity.path[i]);
    setSubmitted(true);
    setWasCorrect(correct);
    if (correct) {
      setTimeout(() => onResult(true), 800);
    } else {
      onResult(false);
      setTimeout(() => {
        setSubmitted(false);
        setWasCorrect(null);
        setSequence([]);
      }, 1300);
    }
  };

  // número(s) da ordem sobre cada estado tocado: "1", "2, 4"…
  const badges: Record<string, string> = {};
  sequence.forEach((id, i) => {
    badges[id] = badges[id] ? `${badges[id]},${i + 1}` : String(i + 1);
  });

  return (
    <div className="flex flex-col gap-3">
      <div className="rounded-2xl px-4 py-3 border border-slate-800 bg-slate-900/50">
        <div className="text-xs font-bold mb-1" style={{ fontFamily: FONT_MONO, color: worldColor }}>
          👆 SELEÇÃO EM ORDEM
        </div>
        <p className="text-white text-sm font-medium leading-relaxed">{activity.instruction}</p>
      </div>

      <div className="rounded-2xl border border-slate-800 bg-slate-900/30 overflow-hidden">
        <AutomatonViz
          automaton={{ states: level.states, transitions: level.transitions }}
          allowFullscreen
          onStateClick={append}
          selectedIds={sequence}
          correctIds={submitted && wasCorrect ? activity.path : []}
          incorrectIds={submitted && !wasCorrect ? sequence : []}
          stateBadges={badges}
          accentColor={worldColor}
        />
      </div>

      <div
        className="rounded-xl border border-slate-800 bg-slate-900/40 px-3 py-2 text-sm text-slate-200 min-h-10"
        style={{ fontFamily: FONT_MONO }}
        aria-live="polite"
      >
        {submitted
          ? wasCorrect ? '✓ Caminho correto!' : '❌ Caminho incorreto. Tente novamente!'
          : sequence.length === 0
            ? <span className="text-slate-400">Toque nos estados na ordem em que são visitados (um estado pode se repetir).</span>
            : sequence.map(labelOf).join(' → ')}
      </div>

      {!locked && !submitted && (
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setSequence(prev => prev.slice(0, -1))}
            disabled={sequence.length === 0}
            className="px-4 py-3 rounded-xl border border-slate-700 text-slate-200 text-sm disabled:opacity-30"
            style={{ fontFamily: FONT_MONO }}
          >
            ↩ Desfazer
          </button>
          <button
            type="button"
            onClick={() => setSequence([])}
            disabled={sequence.length === 0}
            className="px-4 py-3 rounded-xl border border-slate-700 text-slate-200 text-sm disabled:opacity-30"
            style={{ fontFamily: FONT_MONO }}
          >
            Limpar
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            disabled={sequence.length === 0}
            className="flex-1 py-3 rounded-xl font-black text-sm transition-all hover:scale-[1.01]
                       active:scale-[0.99] disabled:opacity-30"
            style={{ fontFamily: FONT_MONO, background: `linear-gradient(135deg,${worldColor}CC,${worldColor}88)`, color: '#020817' }}
          >
            ✓ CONFIRMAR
          </button>
        </div>
      )}
    </div>
  );
}
