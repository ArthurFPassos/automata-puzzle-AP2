import { useState } from 'react';
import type { Level, QuizActivity } from '@/types';
import { FONT_MONO } from '@/styles/tokens';
import { shuffle } from '@/lib/random';
import { TransitionTable } from '@/components/TransitionTable';

interface Props {
  activity: QuizActivity;
  level: Level;
  worldColor: string;
  onResult: (correct: boolean) => void;
  locked: boolean;
}

const normalize = (s: string) => s.toLowerCase().trim();

export function QuizActivityView({ activity, level, worldColor, onResult, locked }: Props) {
  // embaralha uma vez por partida: a resposta certa não fica sempre na mesma letra
  const [options] = useState(() => shuffle(activity.options));
  const [eliminated, setEliminated] = useState<string[]>([]);
  const [selected, setSelected] = useState<string | null>(null);
  const [isCorrect, setIsCorrect] = useState<boolean | null>(null);

  const handleAnswer = (opt: string) => {
    if (locked || selected !== null || eliminated.includes(opt)) return;
    const correct = normalize(opt) === normalize(activity.answer);
    setSelected(opt);
    setIsCorrect(correct);
    if (correct) {
      setTimeout(() => onResult(true), 700);
    } else {
      setTimeout(() => {
        // a opção errada fica riscada: o aluno não perde pontos duas vezes nela
        setEliminated(prev => [...prev, opt]);
        setSelected(null);
        setIsCorrect(null);
        onResult(false);
      }, 800);
    }
  };

  const optionStyle = (opt: string) => {
    if (eliminated.includes(opt)) {
      return { borderColor: '#7F1D1D', background: '#0A0F1A', color: '#94A3B8', textDecoration: 'line-through' };
    }
    const sel = selected === opt;
    if (sel && isCorrect === true) return { borderColor: '#34D399', background: '#064E3B22', color: '#34D399' };
    if (sel && isCorrect === false) return { borderColor: '#F87171', background: '#7F1D1D22', color: '#F87171' };
    return { borderColor: '#334155', background: '#0A0F1A', color: '#E2E8F0' };
  };

  return (
    <div className="flex flex-col gap-3">
      {activity.showTable && (
        <TransitionTable
          automaton={{ states: level.states, transitions: level.transitions }}
          accentColor={worldColor}
        />
      )}

      <div className="rounded-2xl px-4 py-3 border border-slate-800 bg-slate-900/50">
        <div className="text-xs font-bold mb-1" style={{ fontFamily: FONT_MONO, color: worldColor }}>
          ❓ QUESTÃO
        </div>
        <p className="text-white text-sm font-medium leading-relaxed">{activity.question}</p>
      </div>

      <div className="flex flex-col gap-2" role="group" aria-label="Opções de resposta">
        <div className="text-xs text-slate-400 mb-1" style={{ fontFamily: FONT_MONO }}>
          ESCOLHA SUA RESPOSTA:
        </div>
        {options.map((opt, oi) => (
          <button
            type="button"
            key={opt}
            onClick={() => handleAnswer(opt)}
            disabled={locked || selected !== null || eliminated.includes(opt)}
            className="w-full text-left px-4 py-3 rounded-xl border transition-all duration-200 text-sm
                       hover:scale-[1.01] active:scale-[0.99] disabled:cursor-not-allowed"
            style={{ fontFamily: FONT_MONO, ...optionStyle(opt) }}
          >
            <span className="mr-2 text-slate-400">{String.fromCharCode(65 + oi)}.</span>
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}
