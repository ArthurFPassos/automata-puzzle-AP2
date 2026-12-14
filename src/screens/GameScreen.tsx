import { useState } from 'react';
import type { Level, World } from '@/types';
import { ActivityRenderer } from '@/components/activities/ActivityRenderer';
import { AutomatonViz } from '@/components/AutomatonViz';
import { Stars } from '@/components/Stars';
import { Particles } from '@/components/Particles';
import { activityHasOwnDiagram } from '@/lib/activities';
import { HINT_COST, MIN_SCORE, START_SCORE, errorPenalty, scoreToStars } from '@/utils/progress';
import { FONT_MONO, FONT_SANS, COLOR } from '@/styles/tokens';

interface Props {
  level: Level;
  world: World;
  /** Salva o resultado; é chamado no momento do acerto. */
  onComplete: (levelId: number, score: number, stars: number, noHint: boolean) => void;
  /** Vai para a próxima fase (ausente se não houver próxima liberada). */
  onNext?: () => void;
  onReplay: () => void;
  onBack: () => void;
}

type GamePhase = 'intro' | 'play' | 'result';

export function GameScreen({ level, world, onComplete, onNext, onReplay, onBack }: Props) {
  const [phase, setPhase]         = useState<GamePhase>('intro');
  const [score, setScore]         = useState(START_SCORE);
  const [errors, setErrors]       = useState(0);
  const [hintUsed, setHintUsed]   = useState(false);
  const [showHint, setShowHint]   = useState(false);
  const [showStory, setShowStory] = useState(true);
  const [locked, setLocked]       = useState(false);
  const [feedback, setFeedback]   = useState<'correct' | 'wrong' | null>(null);
  const [lastPenalty, setLastPenalty] = useState(0);

  // atividades que já desenham o diagrama não ganham uma segunda cópia (que mostraria respostas)
  const showDiagram = level.states.length > 0 && !activityHasOwnDiagram(level.activity);
  const stars = scoreToStars(score);

  const handleResult = (correct: boolean) => {
    if (locked) return;
    if (correct) {
      setLocked(true);
      setFeedback('correct');
      // salva já: sair durante a comemoração ou pelo "Voltar ao mapa" não perde a fase
      onComplete(level.id, score, scoreToStars(score), !hintUsed);
      setTimeout(() => {
        setFeedback(null);
        setPhase('result');
      }, 1600);
    } else {
      const penalty = Math.min(errorPenalty(hintUsed), Math.max(0, score - MIN_SCORE));
      setScore(s => Math.max(MIN_SCORE, s - errorPenalty(hintUsed)));
      setErrors(e => e + 1);
      setLastPenalty(penalty);
      setFeedback('wrong');
      setTimeout(() => setFeedback(f => (f === 'wrong' ? null : f)), 1500);
    }
  };

  const handleHint = () => {
    if (locked) return;
    if (!hintUsed) {
      setHintUsed(true);
      setScore(s => Math.max(MIN_SCORE, s - HINT_COST));
    }
    setShowHint(h => !h);
  };

  const badge = (
    <div className="flex items-center gap-2 mb-4">
      <span className="text-2xl" aria-hidden>{world.emoji}</span>
      <span className="text-xs font-bold px-2 py-1 rounded-full"
            style={{ fontFamily: FONT_MONO, background: `${world.color}22`, color: world.color }}>
        {world.name} · Fase {level.id}
      </span>
    </div>
  );

  // ─── INTRO ────────────────────────────────────────────────────
  if (phase === 'intro') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6"
           style={{ background: COLOR.base, fontFamily: FONT_SANS }}>
        <div className="w-full max-w-lg">
          {badge}
          <h1 className="text-white font-black text-2xl mb-2" style={{ fontFamily: FONT_MONO }}>
            {level.name}
          </h1>

          <div className="rounded-2xl border p-4 mb-5" style={{ borderColor: COLOR.border, background: COLOR.card }}>
            <p className="text-xs font-bold mb-1" style={{ fontFamily: FONT_MONO, color: world.color }}>
              📖 CONTEXTO
            </p>
            <p className="text-slate-200 text-sm leading-relaxed">{level.story}</p>
          </div>

          <div className="rounded-xl border px-4 py-2 mb-6" style={{ borderColor: `${world.color}44`, background: `${world.color}11` }}>
            <span className="text-xs font-bold" style={{ fontFamily: FONT_MONO, color: world.color }}>
              🧠 {level.concept}
            </span>
          </div>

          <button
            type="button"
            autoFocus
            onClick={() => setPhase('play')}
            className="w-full py-4 rounded-2xl font-black text-base transition-all hover:scale-[1.02] active:scale-[0.98]"
            style={{ fontFamily: FONT_MONO, background: `linear-gradient(135deg,${world.color}DD,${world.accent}AA)`, color: '#020817' }}
          >
            COMEÇAR ▶
          </button>
          <button
            type="button"
            onClick={onBack}
            className="w-full mt-3 text-slate-400 text-xs hover:text-slate-200"
            style={{ fontFamily: FONT_MONO }}
          >
            ← Voltar ao mapa
          </button>
        </div>
      </div>
    );
  }

  // ─── RESULT ───────────────────────────────────────────────────
  if (phase === 'result') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6"
           style={{ background: COLOR.base, fontFamily: FONT_SANS }}>
        <div className="w-full max-w-lg flex flex-col items-center gap-5">
          <Stars count={stars} size="text-4xl" />

          <h1 className="text-white font-black text-2xl text-center" style={{ fontFamily: FONT_MONO }}>
            {stars === 3 ? '🏆 Perfeito!' : stars === 2 ? '⭐ Muito bem!' : '✓ Concluído!'}
          </h1>

          <div className="w-full rounded-2xl border p-5" style={{ borderColor: COLOR.border, background: COLOR.card }}>
            <dl className="grid grid-cols-3 gap-4 text-center mb-4">
              {[
                { label: 'PONTUAÇÃO', value: score },
                { label: 'ERROS', value: errors },
                { label: 'ESTRELAS', value: `${stars}/3` },
              ].map(s => (
                <div key={s.label} className="flex flex-col-reverse">
                  <dt className="text-[11px] text-slate-400" style={{ fontFamily: FONT_MONO }}>{s.label}</dt>
                  <dd className="text-2xl font-black" style={{ fontFamily: FONT_MONO, color: world.color }}>{s.value}</dd>
                </div>
              ))}
            </dl>

            <div className="border-t pt-3" style={{ borderColor: COLOR.border }}>
              <p className="text-[11px] font-bold mb-1" style={{ fontFamily: FONT_MONO, color: world.color }}>
                💡 O QUE VOCÊ APRENDEU
              </p>
              <p className="text-slate-200 text-sm leading-relaxed">{level.summary}</p>
            </div>

            {stars < 3 && (
              <p className="text-slate-400 text-xs mt-3">
                Para 3 estrelas: conclua sem erros e sem usar a dica.
              </p>
            )}
          </div>

          <button
            type="button"
            autoFocus
            onClick={onNext ?? onBack}
            className="w-full py-4 rounded-2xl font-black text-base transition-all hover:scale-[1.02] active:scale-[0.98]"
            style={{ fontFamily: FONT_MONO, background: `linear-gradient(135deg,${world.color}DD,${world.accent}AA)`, color: '#020817' }}
          >
            {onNext ? 'PRÓXIMA FASE →' : 'VOLTAR AO MAPA'}
          </button>

          <div className="flex gap-6">
            <button type="button" onClick={onReplay} className="text-slate-400 text-xs hover:text-slate-200" style={{ fontFamily: FONT_MONO }}>
              ↻ Jogar de novo
            </button>
            {onNext && (
              <button type="button" onClick={onBack} className="text-slate-400 text-xs hover:text-slate-200" style={{ fontFamily: FONT_MONO }}>
                ← Voltar ao mapa
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ─── PLAY ─────────────────────────────────────────────────────
  return (
    <div className="min-h-screen flex flex-col" style={{ background: COLOR.base, fontFamily: FONT_SANS }}>
      {feedback === 'correct' && <Particles />}

      {/* Feedback local, sem imagens externas */}
      {feedback && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center pointer-events-none"
          style={{ background: feedback === 'correct' ? 'rgba(6,78,59,0.35)' : 'rgba(120,53,15,0.30)' }}
          role="status"
          aria-live="assertive"
        >
          <div className="flex flex-col items-center gap-3 animate-pop-in">
            <div
              className="w-28 h-28 rounded-full flex items-center justify-center text-6xl font-black shadow-2xl"
              style={{
                fontFamily: FONT_MONO,
                background: feedback === 'correct' ? '#064E3B' : '#78350F',
                color: feedback === 'correct' ? '#6EE7B7' : '#FCD34D',
                border: `4px solid ${feedback === 'correct' ? '#34D399' : '#F59E0B'}`,
              }}
              aria-hidden
            >
              {feedback === 'correct' ? '✓' : '↺'}
            </div>
            <span
              className="text-xl font-black px-5 py-2 rounded-xl text-center"
              style={{
                fontFamily: FONT_MONO,
                background: feedback === 'correct' ? '#064E3B' : '#78350F',
                color: feedback === 'correct' ? '#6EE7B7' : '#FDE68A',
                border: `2px solid ${feedback === 'correct' ? '#34D399' : '#F59E0B'}`,
              }}
            >
              {feedback === 'correct' ? 'Correto!' : 'Ainda não. Revise e tente de novo!'}
            </span>
            {feedback === 'wrong' && lastPenalty > 0 && (
              <span className="text-amber-200 text-sm" style={{ fontFamily: FONT_MONO }}>−{lastPenalty} pontos</span>
            )}
          </div>
        </div>
      )}

      {/* Barra superior */}
      <div className="sticky top-0 z-20 flex items-center gap-3 px-4 py-3 border-b"
           style={{ borderColor: COLOR.border, background: COLOR.base }}>
        <button
          type="button"
          onClick={onBack}
          aria-label="Voltar ao mapa"
          title="Voltar ao mapa"
          className="w-9 h-9 rounded-lg border flex items-center justify-center text-slate-300 hover:text-white shrink-0"
          style={{ borderColor: COLOR.borderMid }}
        >
          ←
        </button>

        <div className="flex-1 min-w-0">
          <div className="flex justify-between gap-2 text-[11px] text-slate-300 mb-0.5" style={{ fontFamily: FONT_MONO }}>
            <span className="truncate">{world.emoji} {world.name} · {level.name}</span>
            <span className="shrink-0">{score} pts</span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden" aria-hidden>
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${score}%`, background: `linear-gradient(90deg,${world.color},${world.accent})` }}
            />
          </div>
        </div>

        <button
          type="button"
          onClick={handleHint}
          disabled={locked}
          aria-label={hintUsed ? 'Mostrar ou esconder a dica' : `Ver dica (custa ${HINT_COST} pontos)`}
          aria-expanded={showHint}
          title={hintUsed ? 'Dica' : `Ver dica (−${HINT_COST} pts)`}
          className="w-9 h-9 rounded-lg border flex items-center justify-center text-sm shrink-0 transition-all disabled:opacity-40"
          style={{
            borderColor: hintUsed ? '#D97706' : COLOR.borderMid,
            background: hintUsed ? '#D9780611' : 'transparent',
            color: hintUsed ? '#FCD34D' : COLOR.dim,
          }}
        >
          💡
        </button>
      </div>

      <div className="flex-1 flex flex-col gap-4 p-4 pb-8 max-w-2xl mx-auto w-full">
        {/* Contexto da fase, disponível durante todo o jogo */}
        <div className="rounded-2xl border" style={{ borderColor: COLOR.border, background: COLOR.card }}>
          <button
            type="button"
            onClick={() => setShowStory(s => !s)}
            aria-expanded={showStory}
            className="w-full flex items-center justify-between px-4 py-2 text-left"
          >
            <span className="text-[11px] font-bold" style={{ fontFamily: FONT_MONO, color: world.color }}>
              📖 CONTEXTO · {level.concept}
            </span>
            <span className="text-slate-400 text-xs" aria-hidden>{showStory ? '▲' : '▼'}</span>
          </button>
          {showStory && (
            <p className="px-4 pb-3 text-slate-200 text-sm leading-relaxed">{level.story}</p>
          )}
        </div>

        {showHint && (
          <div className="rounded-2xl border px-4 py-3" style={{ borderColor: '#D9780644', background: '#D9780611' }}>
            <p className="text-[11px] font-bold mb-1" style={{ fontFamily: FONT_MONO, color: '#FCD34D' }}>
              💡 DICA (−{HINT_COST} pts)
            </p>
            <p className="text-amber-100 text-sm leading-relaxed">{level.hint}</p>
          </div>
        )}

        {showDiagram && (
          <div className="rounded-2xl border overflow-hidden" style={{ borderColor: COLOR.border }}>
            <AutomatonViz
              automaton={{ states: level.states, transitions: level.transitions }}
              allowFullscreen
              accentColor={world.color}
            />
          </div>
        )}

        <ActivityRenderer
          activity={level.activity}
          level={level}
          worldColor={world.color}
          onResult={handleResult}
          locked={locked}
        />

        {errors > 0 && (
          <div className="text-center text-xs text-slate-400" style={{ fontFamily: FONT_MONO }}>
            {errors} erro(s) · {score} pts restantes
          </div>
        )}
      </div>
    </div>
  );
}
