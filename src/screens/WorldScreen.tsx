import type { ProgressMap } from '@/types';
import { WORLDS } from '@/data/worlds';
import { getLevelsForWorld } from '@/data/levels';
import { worldStars, worldCompleted, totalStars } from '@/utils/progress';
import { Stars } from '@/components/Stars';
import { ProgressBar } from '@/components/ProgressBar';
import { FONT_MONO } from '@/styles/tokens';

interface Props {
  progress:      ProgressMap;
  onSelectWorld: (id: number) => void;
  onBack:        () => void;
  onAchievements:() => void;
  onGDD:         () => void;
}

export function WorldScreen({
  progress, onSelectWorld, onBack, onAchievements, onGDD,
}: Props) {
  const tStars = totalStars(progress);
  const maxStars = 30 * 3;

  return (
    <div className="min-h-screen flex flex-col" style={{ background: '#020817' }}>

      {/* Header */}
      <div className="flex items-center justify-between px-4 pt-4 pb-3
                      border-b border-slate-800/60">
        <button
          onClick={onBack}
          className="text-slate-400 hover:text-white text-sm transition-colors"
          style={{ fontFamily: FONT_MONO }}
        >
          ← Início
        </button>
        <span
          className="text-white font-black text-base"
          style={{ fontFamily: FONT_MONO }}
        >
          MUNDOS
        </span>
        <span
          className="text-yellow-400 text-sm font-bold"
          style={{ fontFamily: FONT_MONO }}
        >
          ⭐ {tStars}/{maxStars}
        </span>
      </div>

      {/* Global progress bar */}
      <div className="px-4 py-3">
        <ProgressBar value={tStars} max={maxStars} color="#FBBF24" height={5} />
      </div>

      {/* World cards */}
      <div className="flex-1 overflow-y-auto px-4 py-2 flex flex-col gap-3 pb-28">
        {WORLDS.map((world, wi) => {
          const levels    = getLevelsForWorld(world.id);
          const levelIds  = levels.map(l => l.id);
          const completed = worldCompleted(progress, levelIds);
          const stars     = worldStars(progress, levelIds);
          const maxW      = levelIds.length * 3;

          const prevLevels = wi > 0
            ? getLevelsForWorld(WORLDS[wi - 1].id).map(l => l.id)
            : [];
          const locked = wi > 0 && !prevLevels.every(id => progress[id]?.completed);
          const allDone = completed === levels.length && levels.length > 0;

          return (
            <button
              key={world.id}
              onClick={() => !locked && onSelectWorld(world.id)}
              disabled={locked}
              className={`relative text-left rounded-2xl p-4 border
                         transition-all duration-200
                         ${locked
                          ? 'opacity-40 cursor-not-allowed'
                          : 'hover:scale-[1.02] active:scale-[0.99] cursor-pointer'
                         }`}
              style={{
                background:  locked ? '#0F172A' : `linear-gradient(135deg,#0F172A 60%,${world.color}0A)`,
                borderColor: locked ? '#1E293B' : `${world.color}44`,
                boxShadow:   !locked ? `0 0 20px ${world.glow}` : 'none',
              }}
            >
              <div className="flex items-center gap-4">
                {/* Icon */}
                <div
                  className="w-14 h-14 rounded-2xl flex items-center justify-center
                             text-3xl flex-shrink-0"
                  style={{
                    background:   locked ? '#1E293B' : `${world.color}18`,
                    border:       `2px solid ${world.color}33`,
                  }}
                >
                  {locked ? '🔒' : allDone ? '✅' : world.emoji}
                </div>

                {/* Info */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span
                      className="text-slate-500 text-xs"
                      style={{ fontFamily: FONT_MONO }}
                    >
                      {world.name}
                    </span>
                    <span
                      className="text-xs px-2 py-0.5 rounded-full font-bold"
                      style={{
                        fontFamily:  FONT_MONO,
                        background:  `${world.color}18`,
                        color:       world.color,
                        border:      `1px solid ${world.color}44`,
                      }}
                    >
                      {world.subtitle}
                    </span>
                  </div>
                  <div className="text-slate-400 text-xs mb-2">
                    {completed}/{levels.length} fases
                  </div>
                  <ProgressBar
                    value={completed}
                    max={levels.length}
                    color={world.color}
                    height={3}
                  />
                </div>

                {/* Stars */}
                <div className="text-right flex-shrink-0">
                  <Stars count={Math.round((stars / maxW) * 3)} max={3} size="text-base" />
                  <div className="text-xs text-slate-600 mt-0.5">
                    {stars}/{maxW}
                  </div>
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Bottom nav */}
      <div className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md
                      px-4 pb-4 z-30">
        <div className="flex gap-2">
          <button
            onClick={onAchievements}
            className="flex-1 py-3 rounded-xl border border-slate-800
                       bg-slate-900/90 text-slate-400 text-xs
                       hover:text-yellow-400 hover:border-yellow-800/50 transition-all"
            style={{ fontFamily: FONT_MONO }}
          >
            🏅 Conquistas
          </button>
          <button
            onClick={onGDD}
            className="flex-1 py-3 rounded-xl border border-slate-800
                       bg-slate-900/90 text-slate-400 text-xs
                       hover:text-blue-400 hover:border-blue-800/50 transition-all"
            style={{ fontFamily: FONT_MONO }}
          >
            📄 GDD
          </button>
        </div>
      </div>
    </div>
  );
}
