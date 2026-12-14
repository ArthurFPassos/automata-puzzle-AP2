import type { ProgressMap } from '@/types';
import { ACHIEVEMENTS } from '@/data/achievements';
import { FONT_MONO, FONT_SANS, COLOR } from '@/styles/tokens';

interface Props { progress: ProgressMap; onBack: () => void; }

export function AchievementsScreen({ progress, onBack }: Props) {
  const unlocked = ACHIEVEMENTS.filter(a => a.req(progress));
  const locked   = ACHIEVEMENTS.filter(a => !a.req(progress));

  return (
    <div className="min-h-screen" style={{ background: COLOR.base, fontFamily: FONT_SANS }}>
      <div className="sticky top-0 z-10 px-4 pt-4 pb-3 border-b flex items-center gap-3"
           style={{ borderColor: COLOR.border, background: COLOR.base }}>
        <button
          type="button"
          onClick={onBack}
          aria-label="Voltar"
          className="w-9 h-9 rounded-lg border flex items-center justify-center text-slate-300 hover:text-white"
          style={{ borderColor: COLOR.borderMid }}
        >
          ←
        </button>
        <div>
          <h1 className="text-white font-black text-lg" style={{ fontFamily: FONT_MONO }}>🏅 Conquistas</h1>
          <p className="text-slate-300 text-xs" style={{ fontFamily: FONT_MONO }}>
            {unlocked.length}/{ACHIEVEMENTS.length} desbloqueadas
          </p>
        </div>
      </div>

      <div className="flex flex-col gap-2 p-4 max-w-lg mx-auto">
        {unlocked.length > 0 && (
          <>
            <h2 className="text-xs text-slate-300 mb-1" style={{ fontFamily: FONT_MONO }}>DESBLOQUEADAS</h2>
            {unlocked.map(a => (
              <div key={a.id} className="flex items-center gap-3 rounded-2xl border p-4"
                   style={{ borderColor: '#34D39944', background: '#064E3B11' }}>
                <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shrink-0"
                     style={{ background: '#064E3B33' }} aria-hidden>
                  {a.emoji}
                </div>
                <div>
                  <p className="text-white font-black text-sm" style={{ fontFamily: FONT_MONO }}>{a.title}</p>
                  <p className="text-slate-300 text-xs" style={{ fontFamily: FONT_MONO }}>{a.desc}</p>
                </div>
                <div className="ml-auto text-green-400 text-lg" aria-label="desbloqueada">✓</div>
              </div>
            ))}
          </>
        )}

        {locked.length > 0 && (
          <>
            <h2 className="text-xs text-slate-300 mt-2 mb-1" style={{ fontFamily: FONT_MONO }}>BLOQUEADAS</h2>
            {locked.map(a => (
              <div key={a.id} className="flex items-center gap-3 rounded-2xl border p-4"
                   style={{ borderColor: COLOR.border, background: COLOR.card2 }}>
                <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl shrink-0 grayscale opacity-50"
                     style={{ background: COLOR.card }} aria-hidden>
                  {a.emoji}
                </div>
                <div>
                  <p className="text-slate-200 font-black text-sm" style={{ fontFamily: FONT_MONO }}>{a.title}</p>
                  <p className="text-slate-400 text-xs" style={{ fontFamily: FONT_MONO }}>{a.desc}</p>
                </div>
                <div className="ml-auto text-slate-400 text-lg" aria-label="bloqueada">🔒</div>
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}
