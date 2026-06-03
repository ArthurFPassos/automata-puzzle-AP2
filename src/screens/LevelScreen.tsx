import type { ProgressMap } from '@/types';
import { getWorld } from '@/data/worlds';
import { getLevelsForWorld } from '@/data/levels';
import { Stars } from '@/components/Stars';
import { Particles } from '@/components/Particles';
import { FONT_MONO } from '@/styles/tokens';

interface Props {
  worldId:       number;
  progress:      ProgressMap;
  onSelectLevel: (id: number) => void;
  onBack:        () => void;
}

export function LevelScreen({
  worldId, progress, onSelectLevel, onBack,
}: Props) {
  const world  = getWorld(worldId);
  const levels = getLevelsForWorld(worldId);

  if (!world) return null;

  return (
    <div className="min-h-screen flex flex-col" style={{ background: '#020817' }}>
      <Particles count={10} color={world.color} />

      {/* Header */}
      <div className="relative z-10 flex items-center gap-3 px-4 pt-4 pb-4
                      border-b border-slate-800/60">
        <button
          onClick={onBack}
          className="text-slate-400 hover:text-white transition-colors"
          style={{ fontFamily: FONT_MONO }}
        >
          ←
        </button>

        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center text-2xl"
          style={{
            background: `${world.color}18`,
            border:     `1px solid ${world.color}44`,
          }}
        >
          {world.emoji}
        </div>

        <div>
          <div
            className="text-xs text-slate-500"
            style={{ fontFamily: FONT_MONO }}
          >
            {world.name}
          </div>
          <div
            className="font-black text-lg"
            style={{ fontFamily: FONT_MONO, color: world.color }}
          >
            {world.subtitle}
          </div>
        </div>
      </div>

      {/* Level grid */}
      <div className="relative z-10 flex-1 p-4 overflow-y-auto">
        <div className="grid grid-cols-3 gap-3 max-w-sm mx-auto">
          {levels.map((level, li) => {
            const p = progress[level.id];
            const prevDone =
              li === 0 || !!progress[levels[li - 1]?.id]?.completed;
            const locked = !prevDone;

            return (
              <button
                key={level.id}
                onClick={() => !locked && onSelectLevel(level.id)}
                disabled={locked}
                className={`relative rounded-2xl p-3 text-center border
                           transition-all duration-200
                           ${locked
                            ? 'opacity-30 cursor-not-allowed'
                            : 'hover:scale-105 active:scale-95 cursor-pointer'
                           }`}
                style={{
                  background:  p?.completed ? `${world.color}15` : '#0F172A',
                  borderColor: p?.completed ? `${world.color}55` : '#1E293B',
                  boxShadow:   p?.completed
                    ? `0 0 12px ${world.glow}`
                    : 'none',
                }}
              >
                {locked ? (
                  <div className="text-2xl py-1">🔒</div>
                ) : (
                  <>
                    <div
                      className="text-lg font-black text-white mb-1"
                      style={{ fontFamily: FONT_MONO }}
                    >
                      {level.id}
                    </div>

                    <Stars count={p?.stars ?? 0} max={3} size="text-xs" />

                    {/* Difficulty dots */}
                    <div className="flex gap-0.5 justify-center mt-1.5">
                      {Array.from({ length: 5 }, (_, i) => (
                        <div
                          key={i}
                          className="w-1.5 h-1.5 rounded-full"
                          style={{
                            background:
                              i < level.difficulty
                                ? world.color
                                : '#1E293B',
                          }}
                        />
                      ))}
                    </div>
                  </>
                )}
              </button>
            );
          })}
        </div>

        {/* Legend */}
        <div
          className="mt-6 flex gap-4 justify-center text-xs text-slate-600"
          style={{ fontFamily: FONT_MONO }}
        >
          <span>● Dificuldade (1–5)</span>
          <span>⭐ Estrelas (máx 3)</span>
        </div>
      </div>
    </div>
  );
}
