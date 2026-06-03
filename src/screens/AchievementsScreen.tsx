import type { ProgressMap } from '@/types';
import { ACHIEVEMENTS } from '@/data/achievements';
import { FONT_MONO } from '@/styles/tokens';

interface Props {
  progress: ProgressMap;
  onBack:   () => void;
}

export function AchievementsScreen({ progress, onBack }: Props) {
  const unlocked = ACHIEVEMENTS.filter(a => a.req(progress));

  return (
    <div className="min-h-screen flex flex-col" style={{ background: '#020817' }}>

      {/* Header */}
      <div className="flex items-center justify-between px-4 pt-4 pb-4
                      border-b border-slate-800/60">
        <button
          onClick={onBack}
          className="text-slate-400 hover:text-white transition-colors"
          style={{ fontFamily: FONT_MONO }}
        >
          ←
        </button>
        <span className="text-white font-black" style={{ fontFamily: FONT_MONO }}>
          CONQUISTAS
        </span>
        <span className="text-yellow-400 text-sm font-bold" style={{ fontFamily: FONT_MONO }}>
          {unlocked.length}/{ACHIEVEMENTS.length}
        </span>
      </div>

      {/* List */}
      <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-3">
        {ACHIEVEMENTS.map(a => {
          const done = a.req(progress);
          return (
            <div
              key={a.id}
              className={`flex items-center gap-4 rounded-2xl p-4 border
                         transition-all duration-300 ${done ? '' : 'opacity-35'}`}
              style={{
                background:  done ? '#0F172A'            : '#080C14',
                borderColor: done ? 'rgba(180,83,9,0.5)' : '#1E293B',
                boxShadow:   done ? '0 0 16px rgba(180,83,9,0.18)' : 'none',
              }}
            >
              <span className="text-3xl">{a.emoji}</span>

              <div className="flex-1">
                <div className="text-white font-bold text-sm">{a.title}</div>
                <div className="text-slate-400 text-xs mt-0.5">{a.desc}</div>
              </div>

              {done ? (
                <span className="text-emerald-400 text-xl">✓</span>
              ) : (
                <span className="text-slate-700 text-xl">○</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
