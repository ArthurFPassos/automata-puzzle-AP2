import { useState } from 'react';
import type { FillDiagramActivity, Level } from '@/types';
import { AutomatonViz } from '@/components/AutomatonViz';
import { accepts, alphabetOf, counterexample, formatWord, withMarks } from '@/lib/automaton';
import { FONT_MONO } from '@/styles/tokens';

interface Props {
  activity: FillDiagramActivity;
  level: Level;
  worldColor: string;
  onResult: (correct: boolean) => void;
  locked: boolean;
}

export function FillDiagramActivityView({ activity, level, worldColor, onResult, locked }: Props) {
  const [initial, setInitial] = useState<string | null>(null); // um AF tem um único estado inicial
  const [accept, setAccept] = useState<string[]>([]);
  const [mode, setMode] = useState<'initial' | 'accept'>('initial');
  const [submitted, setSubmitted] = useState(false);
  const [wasCorrect, setWasCorrect] = useState<boolean | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const base = { states: level.states, transitions: level.transitions };
  const marked = withMarks(base, initial, accept);
  const labelOf = (id: string) => level.states.find(s => s.id === id)?.label ?? id;

  const toggleState = (id: string) => {
    if (locked || submitted) return;
    if (mode === 'initial') {
      setInitial(prev => (prev === id ? null : id));
    } else {
      setAccept(prev => (prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]));
    }
  };

  const handleSubmit = () => {
    // vale qualquer marcação que reconheça a mesma linguagem da marcação de referência
    const reference = withMarks(base, activity.correctInitial, activity.correctAccept);
    const ce = counterexample(marked, reference, alphabetOf(base));
    const correct = ce === null;
    setSubmitted(true);
    setWasCorrect(correct);

    if (correct) {
      setMessage(null);
      setTimeout(() => onResult(true), 800);
      return;
    }
    const word = formatWord(ce);
    const yours = accepts(marked, ce);
    setMessage(`Com a sua marcação, "${word}" é ${yours ? 'aceita' : 'rejeitada'}, mas deveria ser ${yours ? 'rejeitada' : 'aceita'}.`);
    onResult(false);
    setTimeout(() => {
      setSubmitted(false);
      setWasCorrect(null);
    }, 1200);
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="rounded-2xl px-4 py-3 border border-slate-800 bg-slate-900/50">
        <div className="text-xs font-bold mb-1" style={{ fontFamily: FONT_MONO, color: worldColor }}>
          ✏️ COMPLETAR DIAGRAMA
        </div>
        <p className="text-white text-sm font-medium leading-relaxed">{activity.instruction}</p>
      </div>

      <div className="flex gap-2" role="group" aria-label="O que marcar">
        {([
          { key: 'initial', label: '▶ Marcar estado inicial' },
          { key: 'accept', label: '◎ Marcar aceitação' },
        ] as const).map(m => (
          <button
            type="button"
            key={m.key}
            onClick={() => setMode(m.key)}
            aria-pressed={mode === m.key}
            className="flex-1 py-2 rounded-xl border text-xs font-bold transition-all"
            style={{
              fontFamily: FONT_MONO,
              borderColor: mode === m.key ? worldColor : '#334155',
              background: mode === m.key ? `${worldColor}22` : '#0A0F1A',
              color: mode === m.key ? worldColor : '#CBD5E1',
            }}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div
        className="rounded-2xl border overflow-hidden"
        style={{ borderColor: wasCorrect === true ? '#34D399' : wasCorrect === false ? '#F87171' : '#1E293B' }}
      >
        <AutomatonViz
          automaton={marked}
          allowFullscreen
          onStateClick={toggleState}
          accentColor={worldColor}
        />
      </div>

      <div className="flex gap-3 text-xs" style={{ fontFamily: FONT_MONO }}>
        <div className="flex-1 p-2 rounded-lg border border-slate-800 bg-slate-900/30">
          <span className="text-slate-400">Inicial: </span>
          <span style={{ color: worldColor }}>{initial ? labelOf(initial) : '—'}</span>
        </div>
        <div className="flex-1 p-2 rounded-lg border border-slate-800 bg-slate-900/30">
          <span className="text-slate-400">Aceitação: </span>
          <span style={{ color: '#6EE7B7' }}>{accept.map(labelOf).join(', ') || '—'}</span>
        </div>
      </div>

      {message && (
        <div className="text-center text-red-300 text-xs" style={{ fontFamily: FONT_MONO }} aria-live="polite">
          ❌ {message}
        </div>
      )}

      {!locked && !submitted && (
        <button
          type="button"
          onClick={handleSubmit}
          disabled={initial === null}
          className="w-full py-3 rounded-xl font-black text-sm transition-all hover:scale-[1.01]
                     active:scale-[0.99] disabled:opacity-30"
          style={{
            fontFamily: FONT_MONO,
            background: `linear-gradient(135deg,${worldColor}CC,${worldColor}88)`,
            color: '#020817',
          }}
        >
          ✓ CONFIRMAR DIAGRAMA
        </button>
      )}
    </div>
  );
}
