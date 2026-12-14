import type { Screen, World, ProgressMap } from '@/types';
import { ALL_LEVELS, LEVEL_IDS, getLevelsByWorld } from '@/data/levels';
import { countCompleted } from '@/utils/progress';
import { isWorldUnlocked } from '@/utils/unlock';
import { ProgressBar } from '@/components/ProgressBar';
import { FONT_MONO, FONT_SANS, COLOR } from '@/styles/tokens';

interface Props {
  worlds: World[];
  progress: ProgressMap;
  onSelectWorld: (id: number) => void;
  onNavigate: (s: Screen) => void;
  onBack: () => void;
}

/** Tela de escolha de mundo. */
export function SplashScreen({ worlds, progress, onSelectWorld, onNavigate, onBack }: Props) {
  const totalLevels    = ALL_LEVELS.length;
  const completedCount = countCompleted(progress, LEVEL_IDS);

  const navButton = 'flex-1 py-3 rounded-xl border text-sm font-bold transition-all hover:scale-[1.01]';
  const navStyle = { fontFamily: FONT_MONO, borderColor: COLOR.borderMid, color: '#CBD5E1' };

  return (
    <div className="min-h-screen flex flex-col" style={{ background: COLOR.base, fontFamily: FONT_SANS }}>
      <div className="px-6 pt-10 pb-6 text-center relative">
        <button
          type="button"
          onClick={onBack}
          className="absolute left-4 top-4 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all hover:scale-[1.02]"
          style={{ fontFamily: FONT_MONO, borderColor: COLOR.borderMid, color: '#CBD5E1', background: COLOR.card2 }}
        >
          ← Voltar
        </button>
        <div className="text-5xl mb-3" aria-hidden>🤖</div>
        <h1 className="text-3xl font-black text-white mb-1" style={{ fontFamily: FONT_MONO }}>
          Automata Puzzle
        </h1>
        <p className="text-slate-300 text-sm" style={{ fontFamily: FONT_MONO }}>
          Aprenda autômatos finitos jogando
        </p>
        {completedCount > 0 && (
          <div className="mt-4 max-w-lg mx-auto">
            <div className="flex justify-between text-xs text-slate-300 mb-1" style={{ fontFamily: FONT_MONO }}>
              <span>Progresso geral</span><span>{completedCount}/{totalLevels} fases</span>
            </div>
            <ProgressBar
              value={completedCount}
              max={totalLevels}
              height={8}
              color="linear-gradient(90deg,#6EE7B7,#60A5FA,#F87171)"
              label="Progresso geral"
            />
          </div>
        )}
      </div>

      <div className="flex flex-col gap-3 px-4 pb-4 max-w-lg mx-auto w-full">
        {worlds.map((w, i) => {
          const levels = getLevelsByWorld(w.id);
          const done   = countCompleted(progress, levels.map(l => l.id));
          const locked = !isWorldUnlocked(w.id, progress);
          const isNew  = done === 0 && !locked;

          return (
            <button
              type="button"
              key={w.id}
              onClick={() => !locked && onSelectWorld(w.id)}
              disabled={locked}
              aria-label={locked
                ? `${w.name}, bloqueado: complete o ${worlds[i - 1]?.name ?? 'mundo anterior'}`
                : `${w.name}: ${w.subtitle}, ${done} de ${levels.length} fases`}
              className="w-full rounded-2xl border p-4 text-left transition-all hover:scale-[1.01] active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed"
              style={{ borderColor: locked ? COLOR.borderMid : w.color + '55', background: locked ? COLOR.card2 : `${w.color}0D` }}
            >
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shrink-0"
                     style={{ background: `${w.color}22` }} aria-hidden>
                  {locked ? '🔒' : w.emoji}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-white font-black text-base" style={{ fontFamily: FONT_MONO }}>{w.name}</span>
                    {isNew && (
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full"
                            style={{ fontFamily: FONT_MONO, background: `${w.color}33`, color: w.color }}>NOVO</span>
                    )}
                  </div>
                  <p className="text-sm font-bold mb-0.5" style={{ color: w.color }}>{w.subtitle}</p>
                  <p className="text-slate-300 text-xs truncate" style={{ fontFamily: FONT_MONO }}>
                    {locked ? `Complete o ${worlds[i - 1]?.name ?? 'mundo anterior'} para abrir` : w.mechanicLabel}
                  </p>
                </div>
                <div className="text-right shrink-0">
                  <div className="font-black text-lg" style={{ fontFamily: FONT_MONO, color: w.color }}>
                    {done}/{levels.length}
                  </div>
                  <div className="text-[11px] text-slate-400" style={{ fontFamily: FONT_MONO }}>fases</div>
                </div>
              </div>

              {done > 0 && (
                <div className="mt-3">
                  <ProgressBar value={done} max={levels.length} color={w.color} label={`Progresso do ${w.name}`} />
                </div>
              )}
            </button>
          );
        })}
      </div>

      <div className="px-4 pb-6 flex gap-2 max-w-lg mx-auto w-full">
        <button type="button" onClick={() => onNavigate('flashcards')} className={navButton} style={navStyle}>
          📚 Flashcards
        </button>
        <button type="button" onClick={() => onNavigate('training')} className={navButton} style={navStyle}>
          🎯 Treino
        </button>
        <button type="button" onClick={() => onNavigate('achievements')} className={navButton} style={navStyle}>
          🏅 Conquistas
        </button>
      </div>
    </div>
  );
}
