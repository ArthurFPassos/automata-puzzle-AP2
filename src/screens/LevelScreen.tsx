import type { Level, World, ProgressMap } from '@/types';
import { FONT_MONO, FONT_SANS, COLOR } from '@/styles/tokens';
import { Stars } from '@/components/Stars';
import { ProgressBar } from '@/components/ProgressBar';
import { countCompleted } from '@/utils/progress';
import { isLevelUnlocked, isWorldUnlocked } from '@/utils/unlock';

interface Props {
  world: World;
  levels: Level[];
  progress: ProgressMap;
  onSelectLevel: (id: number) => void;
  onBack: () => void;
}

const ACTIVITY_LABELS: Record<string, string> = {
  'quiz':           '❓ Quiz',
  'match':          '🔗 Associação',
  'order':          '🔢 Ordenar',
  'identify':       '🎯 Identificar',
  'select-elements':'👆 Caminho',
  'dragdrop':       '🧩 Completar rótulos',
  'fill-diagram':   '✏️ Completar',
  'build-automaton':'🏗️ Construção',
};

const BUILD_STAGE_LABELS: Record<string, string> = {
  'mark-states':     'Marcar estados',
  'add-transitions': 'Adicionar transições',
  'full-build':      'Construção livre',
};

export function LevelScreen({ world, levels, progress, onSelectLevel, onBack }: Props) {
  const worldLocked = !isWorldUnlocked(world.id, progress);
  const done = countCompleted(progress, levels.map(l => l.id));

  return (
    <div className="min-h-screen" style={{ background: COLOR.base, fontFamily: FONT_SANS }}>
      <div className="sticky top-0 z-10 px-4 pt-4 pb-3 border-b"
           style={{ borderColor: COLOR.border, background: COLOR.base }}>
        <div className="flex items-center gap-3 mb-3">
          <button
            type="button"
            onClick={onBack}
            aria-label="Voltar"
            className="w-9 h-9 rounded-lg border flex items-center justify-center text-slate-300 hover:text-white"
            style={{ borderColor: COLOR.borderMid }}
          >
            ←
          </button>
          <div className="flex items-center gap-3 flex-1">
            <span className="text-3xl" aria-hidden>{world.emoji}</span>
            <div>
              <h1 className="text-white font-black text-lg leading-tight" style={{ fontFamily: FONT_MONO }}>
                {world.name}
              </h1>
              <p className="text-sm font-bold" style={{ color: world.color }}>{world.subtitle}</p>
            </div>
          </div>
          <div className="text-right">
            <div className="font-black text-xl" style={{ fontFamily: FONT_MONO, color: world.color }}>
              {done}/{levels.length}
            </div>
            <div className="text-[11px] text-slate-400" style={{ fontFamily: FONT_MONO }}>completas</div>
          </div>
        </div>
        <ProgressBar value={done} max={levels.length} color={world.color} label={`Fases completas do ${world.name}`} />
      </div>

      {worldLocked ? (
        <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4 px-6">
          <div className="text-5xl" aria-hidden>🔒</div>
          <h2 className="text-white font-black text-xl text-center" style={{ fontFamily: FONT_MONO }}>
            Mundo bloqueado
          </h2>
          <p className="text-slate-300 text-sm text-center" style={{ fontFamily: FONT_MONO }}>
            Complete todas as fases do mundo anterior para desbloquear.
          </p>
          <button
            type="button"
            onClick={onBack}
            className="px-6 py-3 rounded-xl border text-sm font-bold"
            style={{ fontFamily: FONT_MONO, borderColor: COLOR.borderMid, color: COLOR.dim }}
          >
            ← Voltar
          </button>
        </div>
      ) : (
        <ul className="flex flex-col gap-2 p-4 max-w-lg mx-auto">
          {levels.map(level => {
            const p = progress[level.id];
            const isLocked = !isLevelUnlocked(level, progress);
            const act = level.activity;
            const typeLabel = ACTIVITY_LABELS[act.type] ?? act.type;
            const stageLabel = act.type === 'build-automaton' ? ` · ${BUILD_STAGE_LABELS[act.stage]}` : '';

            return (
              <li key={level.id}>
                <button
                  type="button"
                  onClick={() => !isLocked && onSelectLevel(level.id)}
                  disabled={isLocked}
                  aria-label={isLocked
                    ? `Fase ${level.id}, ${level.name}: bloqueada`
                    : `Fase ${level.id}, ${level.name}${p?.completed ? `, ${p.stars} estrela(s)` : ''}`}
                  className="w-full rounded-2xl border p-4 text-left transition-all hover:scale-[1.005] active:scale-[0.995] disabled:opacity-60 disabled:cursor-not-allowed"
                  style={{
                    borderColor: p?.completed ? world.color + '55' : COLOR.borderMid,
                    background: p?.completed ? `${world.color}0A` : isLocked ? COLOR.card2 : COLOR.card,
                  }}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm shrink-0"
                         style={{
                           fontFamily: FONT_MONO,
                           background: p?.completed ? `${world.color}33` : isLocked ? '#1E293B' : '#0F172A',
                           color: p?.completed ? world.color : COLOR.dim,
                           border: `1px solid ${p?.completed ? world.color + '44' : COLOR.borderMid}`,
                         }}
                         aria-hidden>
                      {isLocked ? '🔒' : level.id}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="text-white font-black text-sm truncate" style={{ fontFamily: FONT_MONO }}>
                          {level.name}
                        </p>
                        <span className="text-[11px] px-1.5 py-0.5 rounded font-bold shrink-0"
                              style={{ fontFamily: FONT_MONO, background: `${world.color}22`, color: world.color }}>
                          {typeLabel}{stageLabel}
                        </span>
                      </div>
                      <p className="text-slate-300 text-xs truncate mt-0.5" style={{ fontFamily: FONT_MONO }}>
                        {level.concept}
                      </p>
                    </div>

                    <div className="shrink-0 text-right" aria-hidden>
                      {p?.completed ? (
                        <Stars count={p.stars} size="text-xs" />
                      ) : (
                        <div className="flex gap-0.5" title={`Dificuldade ${level.difficulty} de 5`}>
                          {Array.from({ length: 5 }).map((_, di) => (
                            <div key={di} className="w-1.5 h-1.5 rounded-full"
                                 style={{ background: di < level.difficulty ? world.color : COLOR.borderMid }} />
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
