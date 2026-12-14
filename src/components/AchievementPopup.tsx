import { useEffect } from 'react';
import type { Achievement } from '@/types';
import { FONT_MONO } from '@/styles/tokens';

interface Props {
  achievement: Achievement;
  /** Precisa ser estável (useCallback): o temporizador recomeça se mudar. */
  onDone: () => void;
}

export function AchievementPopup({ achievement: ach, onDone }: Props) {
  useEffect(() => {
    const t = setTimeout(onDone, 3500);
    return () => clearTimeout(t);
  }, [onDone]);

  return (
    <div
      role="status"
      aria-live="polite"
      onClick={onDone}
      className="fixed top-6 left-1/2 -translate-x-1/2 z-[60] rounded-2xl shadow-2xl cursor-pointer
                 px-5 py-4 flex items-center gap-3 border animate-bounce-in"
      style={{
        background: 'linear-gradient(135deg, #1C1917, #292524)',
        borderColor: 'rgba(217,119,6,0.4)',
        minWidth: 240,
      }}
    >
      <span className="text-4xl" aria-hidden>{ach.emoji}</span>
      <div>
        <div className="text-yellow-400 text-xs font-bold mb-0.5" style={{ fontFamily: FONT_MONO }}>
          🏅 CONQUISTA DESBLOQUEADA!
        </div>
        <div className="text-white font-bold text-sm">{ach.title}</div>
        <div className="text-slate-300 text-xs">{ach.desc}</div>
      </div>
    </div>
  );
}
