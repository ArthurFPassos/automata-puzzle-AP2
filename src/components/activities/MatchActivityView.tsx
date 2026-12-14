import { useState } from 'react';
import type { MatchActivity } from '@/types';
import { FONT_MONO } from '@/styles/tokens';
import { shuffleChanged } from '@/lib/random';

interface Props {
  activity: MatchActivity;
  worldColor: string;
  onResult: (correct: boolean) => void;
  locked: boolean;
}

export function MatchActivityView({ activity, worldColor, onResult, locked }: Props) {
  const [rightItems] = useState(() => shuffleChanged(activity.pairs.map(p => ({ id: p.id, text: p.right }))));
  const [selectedLeft, setSelectedLeft] = useState<string | null>(null);
  const [matched, setMatched] = useState<string[]>([]); // ids dos pares já associados
  const [wrongFlash, setWrongFlash] = useState<string | null>(null);

  const allMatched = matched.length === activity.pairs.length;

  const handleLeftClick = (id: string) => {
    if (locked || matched.includes(id)) return;
    setSelectedLeft(prev => (prev === id ? null : id));
  };

  const handleRightClick = (rightId: string) => {
    if (locked || !selectedLeft || matched.includes(rightId)) return;

    if (selectedLeft === rightId) {
      const next = [...matched, rightId];
      setMatched(next);
      setSelectedLeft(null);
      if (next.length === activity.pairs.length) setTimeout(() => onResult(true), 400);
    } else {
      setWrongFlash(rightId);
      setTimeout(() => setWrongFlash(null), 600);
      setSelectedLeft(null);
      onResult(false); // associação errada conta como erro, como no quiz
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="rounded-2xl px-4 py-3 border border-slate-800 bg-slate-900/50">
        <div className="text-xs font-bold mb-1" style={{ fontFamily: FONT_MONO, color: worldColor }}>
          🔗 ASSOCIAÇÃO
        </div>
        <p className="text-white text-sm font-medium leading-relaxed">{activity.instruction}</p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="flex flex-col gap-2" role="group" aria-label="Termos">
          {activity.pairs.map(pair => {
            const isMatched = matched.includes(pair.id);
            const isSelected = selectedLeft === pair.id;
            return (
              <button
                type="button"
                key={pair.id}
                onClick={() => handleLeftClick(pair.id)}
                disabled={isMatched || locked}
                aria-pressed={isSelected}
                className="text-left px-3 py-3 rounded-xl border text-sm font-bold transition-all disabled:cursor-not-allowed"
                style={{
                  fontFamily: FONT_MONO,
                  borderColor: isMatched ? '#34D399' : isSelected ? worldColor : '#334155',
                  background: isMatched ? '#064E3B22' : isSelected ? `${worldColor}22` : '#0A0F1A',
                  color: isMatched ? '#34D399' : isSelected ? worldColor : '#E2E8F0',
                }}
              >
                {pair.left}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-2" role="group" aria-label="Definições">
          {rightItems.map(item => {
            const isMatched = matched.includes(item.id);
            const isWrong = wrongFlash === item.id;
            return (
              <button
                type="button"
                key={item.id}
                onClick={() => handleRightClick(item.id)}
                disabled={isMatched || locked}
                className="text-left px-3 py-3 rounded-xl border text-xs leading-relaxed transition-all disabled:cursor-not-allowed"
                style={{
                  fontFamily: FONT_MONO,
                  borderColor: isMatched ? '#34D399' : isWrong ? '#F87171' : '#334155',
                  background: isMatched ? '#064E3B22' : isWrong ? '#7F1D1D22' : '#0A0F1A',
                  color: isMatched ? '#34D399' : isWrong ? '#F87171' : '#CBD5E1',
                }}
              >
                {item.text}
              </button>
            );
          })}
        </div>
      </div>

      <div className="text-center text-xs text-slate-400" style={{ fontFamily: FONT_MONO }} aria-live="polite">
        {allMatched
          ? '✓ Todos os pares corretos!'
          : `${matched.length}/${activity.pairs.length} associados — toque em um termo e depois na definição`}
      </div>
    </div>
  );
}
