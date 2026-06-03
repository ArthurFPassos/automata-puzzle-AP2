import { useState, useEffect, useMemo } from 'react';
import type { ProgressMap } from '@/types';
import { getLevel } from '@/data/levels';
import { getWorld } from '@/data/worlds';
import { scoreToStars } from '@/utils/progress';
import { AutomatonViz } from '@/components/AutomatonViz';
import { SequenceDisplay } from '@/components/SequenceDisplay';
import { Stars } from '@/components/Stars';
import { ProgressBar } from '@/components/ProgressBar';
import { Particles } from '@/components/Particles';
import { FONT_MONO } from '@/styles/tokens';

type Phase = 'intro' | 'play' | 'result';

interface Props {
  levelId:    number;
  progress:   ProgressMap;
  onComplete: (id: number, stars: number, score: number, noHint: boolean) => void;
  onBack:     () => void;
}

export function GameScreen({ levelId, progress, onComplete, onBack }: Props) {
  const level = useMemo(() => getLevel(levelId), [levelId]);
  const world = useMemo(() => level ? getWorld(level.world) : undefined, [level]);

  const [phase,       setPhase]       = useState<Phase>('intro');
  const [selected,    setSelected]    = useState<string | null>(null);
  const [score,       setScore]       = useState(100);
  const [hintUsed,    setHintUsed]    = useState(false);
  const [showHint,    setShowHint]    = useState(false);
  const [wrongCount,  setWrongCount]  = useState(0);
  const [shakeKey,    setShakeKey]    = useState(0);  // increment to re-trigger animation
  const [isCorrect,   setIsCorrect]   = useState<boolean | null>(null);
  const [isAutomatonFullscreen, setIsAutomatonFullscreen] = useState(false);

  // Auto-advance from intro
  useEffect(() => {
    const t = setTimeout(() => setPhase('play'), 2200);
    return () => clearTimeout(t);
  }, []);

  if (!level || !world) return null;

  const finalStars = scoreToStars(score);

  // ── Handlers ────────────────────────────────────────────────────────────────

  const handleAnswer = (opt: string) => {
    if (phase !== 'play' || selected !== null) return;

    const correct =
      opt.toLowerCase().trim() === level.answer.toLowerCase().trim();

    setSelected(opt);
    setIsCorrect(correct);

    if (correct) {
      onComplete(levelId, finalStars, score, !hintUsed);
      setTimeout(() => setPhase('result'), 1200);
    } else {
      setWrongCount(w => w + 1);
      setScore(s => Math.max(s - 30, 10));
      setShakeKey(k => k + 1);
      setTimeout(() => {
        setSelected(null);
        setIsCorrect(null);
      }, 900);
    }
  };

  const handleHint = () => {
    if (!hintUsed) {
      setHintUsed(true);
      setScore(s => Math.max(s - 20, 10));
    }
    setShowHint(true);
  };

  // ── Option styling ──────────────────────────────────────────────────────────

  const optionStyle = (opt: string) => {
    const sel = selected === opt;
    if (sel && isCorrect === true)
      return { borderColor: '#34D399', background: '#064E3B22', color: '#34D399' };
    if (sel && isCorrect === false)
      return { borderColor: '#F87171', background: '#7F1D1D22', color: '#F87171' };
    return { borderColor: '#1E293B', background: '#0A0F1A', color: '#94A3B8' };
  };

  // ─────────────────────────────────────────────────────────────────────────────
  // INTRO PHASE
  // ─────────────────────────────────────────────────────────────────────────────
  if (phase === 'intro') {
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center
                   p-6 text-center relative overflow-hidden"
        style={{ background: '#020817' }}
      >
        <Particles count={12} color={world.color} />

        <div className="relative z-10 max-w-sm animate-slide-up">
          <div className="text-5xl mb-4">{world.emoji}</div>

          <div
            className="text-xs text-slate-500 mb-1"
            style={{ fontFamily: FONT_MONO }}
          >
            {world.name} · Fase {level.id}
          </div>

          <h2
            className="text-2xl font-black text-white mb-4"
            style={{ fontFamily: FONT_MONO }}
          >
            {level.name}
          </h2>

          <div
            className="rounded-2xl p-4 border border-slate-800 bg-slate-900/60 mb-4"
          >
            <div
              className="text-xs font-bold mb-1"
              style={{ fontFamily: FONT_MONO, color: world.color }}
            >
              💡 CONCEITO
            </div>
            <p className="text-slate-300 text-sm leading-relaxed">
              {level.concept}
            </p>
          </div>

          <div className="rounded-2xl p-4 border border-slate-800/50 bg-slate-900/30">
            <p className="text-slate-400 text-sm italic">"{level.story}"</p>
          </div>

          {/* Pulsing dots */}
          <div className="mt-6 flex gap-2 justify-center">
            {[0, 1, 2].map(i => (
              <div
                key={i}
                className="w-2 h-2 rounded-full"
                style={{
                  background:       world.color,
                  animation:        `pulse-particle 1.2s ${i * 0.3}s ease-in-out infinite`,
                }}
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // RESULT PHASE
  // ─────────────────────────────────────────────────────────────────────────────
  if (phase === 'result') {
    const old = progress[levelId];
    return (
      <div
        className="min-h-screen flex flex-col items-center justify-center
                   p-6 text-center relative overflow-hidden"
        style={{ background: '#020817' }}
      >
        <Particles count={14} color={world.color} />

        <div className="relative z-10 max-w-sm animate-pop-in">
          <div
            className="text-6xl mb-3"
            style={{ filter: 'drop-shadow(0 0 20px rgba(52,211,153,0.5))' }}
          >
            🎉
          </div>
          <h2
            className="text-3xl font-black text-white mb-2"
            style={{ fontFamily: FONT_MONO }}
          >
            CORRETO!
          </h2>

          {/* Stars */}
          <div className="flex justify-center gap-1 mb-2">
            {[1, 2, 3].map(s => (
              <span
                key={s}
                className={`text-4xl transition-all duration-500 ${
                  s <= finalStars ? 'opacity-100 scale-110' : 'opacity-15'
                }`}
                style={{ transitionDelay: `${s * 150}ms` }}
              >
                ⭐
              </span>
            ))}
          </div>

          <div
            className="text-slate-400 text-sm mb-6"
            style={{ fontFamily: FONT_MONO }}
          >
            {score} pontos
          </div>

          {/* Learning summary */}
          <div
            className="rounded-2xl p-4 border mb-4 text-left"
            style={{ background: '#0F172A', borderColor: `${world.color}33` }}
          >
            <div
              className="text-xs font-bold mb-2"
              style={{ fontFamily: FONT_MONO, color: world.color }}
            >
              ✓ O QUE VOCÊ APRENDEU
            </div>
            <p className="text-slate-300 text-sm">{level.concept}</p>

            <div className="mt-3 pt-3 border-t border-slate-800">
              <div
                className="text-xs text-slate-600 mb-1"
                style={{ fontFamily: FONT_MONO }}
              >
                OBJETIVO PEDAGÓGICO (BNCC EF09CO03)
              </div>
              <p className="text-slate-500 text-xs">{level.pedagogy}</p>
            </div>
          </div>

          {/* Keep best note */}
          {old && old.stars > finalStars && (
            <div
              className="text-amber-400 text-xs mb-4"
              style={{ fontFamily: FONT_MONO }}
            >
              Seu melhor: ⭐{old.stars} estrelas foi mantido!
            </div>
          )}

          <button
            onClick={onBack}
            className="w-full py-4 rounded-2xl font-black text-white text-lg
                       transition-all hover:scale-105 active:scale-95"
            style={{
              fontFamily: FONT_MONO,
              background: `linear-gradient(135deg,${world.color}CC,${world.accent}CC)`,
            }}
          >
            PRÓXIMA FASE →
          </button>
        </div>
      </div>
    );
  }

  // ─────────────────────────────────────────────────────────────────────────────
  // PLAY PHASE
  // ─────────────────────────────────────────────────────────────────────────────
  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: '#020817' }}
    >
      {/* Wrong-answer shake overlay */}
      {shakeKey > 0 && (
        <div
          key={shakeKey}
          className="fixed inset-0 z-40 pointer-events-none rounded-none animate-shake"
          style={{ border: '3px solid #F87171' }}
        />
      )}

      {/* Header */}
      <div className="flex items-center justify-between px-4 pt-4 pb-3
                      border-b border-slate-800/60">
        <button
          onClick={onBack}
          className="w-8 h-8 rounded-lg bg-slate-900 flex items-center
                     justify-center text-slate-400 hover:text-white transition-colors"
        >
          ✕
        </button>

        <span
          className="text-xs text-slate-500"
          style={{ fontFamily: FONT_MONO }}
        >
          {world.emoji} {level.name}
        </span>

        <span
          className="text-yellow-400 font-black text-sm"
          style={{ fontFamily: FONT_MONO }}
        >
          {score} pts
        </span>
      </div>

      {/* Score bar */}
      <ProgressBar
        value={score}
        max={100}
        color={score >= 70 ? '#34D399' : score >= 40 ? '#FBBF24' : '#F87171'}
        height={3}
      />

      {/* Scrollable play area */}
      <div className="flex-1 overflow-y-auto px-4 py-4 flex flex-col gap-4">

        {/* Question */}
        <div className="rounded-2xl px-4 py-3 border border-slate-800 bg-slate-900/50">
          <div
            className="text-xs font-bold mb-1"
            style={{ fontFamily: FONT_MONO, color: world.color }}
          >
            ❓ QUESTÃO
          </div>
          <p className="text-white text-sm font-medium leading-relaxed">
            {level.question}
          </p>
        </div>

        {/* Sequence */}
        {level.sequence && (
          <SequenceDisplay sequence={level.sequence} />
        )}

        {/* Automaton */}
        <div className="rounded-2xl border border-slate-800 bg-slate-900/30 overflow-hidden">
          <div className="px-4 pt-3 pb-1 flex items-center justify-between">
            <span
              className="text-xs text-slate-600"
              style={{ fontFamily: FONT_MONO }}
            >
              δ : AUTÔMATO FINITO DETERMINÍSTICO
            </span>
            <div className="flex gap-1">
              {Array.from({ length: 5 }, (_, i) => (
                <div
                  key={i}
                  className="w-2 h-2 rounded-full"
                  style={{
                    background:
                      i < level.difficulty ? world.color : '#1E293B',
                  }}
                />
              ))}
            </div>
          </div>
          <AutomatonViz 
            level={level} 
            isFullscreen={isAutomatonFullscreen}
            onToggleFullscreen={() => setIsAutomatonFullscreen(!isAutomatonFullscreen)}
          />
        </div>

        {/* Concept card */}
        <div
          className="flex items-start gap-3 rounded-xl p-3 border"
          style={{
            background:  `${world.color}08`,
            borderColor: `${world.color}25`,
          }}
        >
          <span className="text-lg" style={{ color: world.color }}>💡</span>
          <div>
            <div
              className="text-xs font-bold mb-0.5"
              style={{ fontFamily: FONT_MONO, color: world.color }}
            >
              CONCEITO
            </div>
            <p className="text-slate-300 text-xs leading-relaxed">
              {level.concept}
            </p>
          </div>
        </div>

        {/* Hint */}
        {showHint && (
          <div className="flex items-start gap-3 rounded-xl p-3 border
                         border-amber-800/40 bg-amber-950/20 animate-slide-up">
            <span className="text-lg">🔦</span>
            <div>
              <div
                className="text-xs font-bold mb-0.5 text-amber-400"
                style={{ fontFamily: FONT_MONO }}
              >
                DICA
              </div>
              <p className="text-amber-300 text-xs leading-relaxed">
                {level.hint}
              </p>
            </div>
          </div>
        )}

        {/* Options */}
        <div className="flex flex-col gap-2">
          <div
            className="text-xs text-slate-500 mb-1"
            style={{ fontFamily: FONT_MONO }}
          >
            ESCOLHA SUA RESPOSTA:
          </div>

          {level.options.map((opt, oi) => (
            <button
              key={oi}
              onClick={() => handleAnswer(opt)}
              disabled={phase !== 'play' || selected !== null}
              className="w-full text-left px-4 py-3 rounded-xl border
                         transition-all duration-200 text-sm
                         hover:scale-[1.01] active:scale-[0.99]
                         disabled:cursor-not-allowed"
              style={{ fontFamily: FONT_MONO, ...optionStyle(opt) }}
            >
              <span className="mr-2 opacity-50">
                {String.fromCharCode(65 + oi)}.
              </span>
              {opt}
            </button>
          ))}
        </div>

        {/* Hint button */}
        {!showHint && (
          <button
            onClick={handleHint}
            className="w-full py-2.5 rounded-xl border border-slate-800
                       text-slate-500 text-xs
                       hover:border-slate-600 hover:text-slate-400 transition-all"
            style={{ fontFamily: FONT_MONO }}
          >
            🔦 Mostrar dica {!hintUsed && '(−20 pts)'}
          </button>
        )}

        {/* Error counter */}
        {wrongCount > 0 && selected === null && (
          <div
            className="text-center text-red-400 text-xs"
            style={{ fontFamily: FONT_MONO }}
          >
            ❌ Tente novamente! ({wrongCount} erro{wrongCount > 1 ? 's' : ''})
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="px-4 py-3 border-t border-slate-800/60 flex
                      items-center justify-between">
        <span className="text-xs text-slate-700" style={{ fontFamily: FONT_MONO }}>
          BNCC · EF09CO03
        </span>
        <span className="text-xs text-slate-700" style={{ fontFamily: FONT_MONO }}>
          {wrongCount === 0 ? 'Sem erros ainda!' : `${wrongCount} erro(s)`}
        </span>
      </div>

      {/* Automaton Fullscreen Overlay */}
      {isAutomatonFullscreen && (
        <div
          className="fixed inset-0 z-50 bg-black/80 flex flex-col"
          onClick={(e) => {
            if (e.target === e.currentTarget) setIsAutomatonFullscreen(false);
          }}
        >
          {/* Header */}
          <div className="px-6 py-4 border-b border-slate-700 flex items-center justify-between bg-slate-900/50">
            <span
              className="text-sm text-slate-400"
              style={{ fontFamily: FONT_MONO }}
            >
              {world.emoji} {level.name} · δ: AUTÔMATO FINITO DETERMINÍSTICO
            </span>
            <button
              onClick={() => setIsAutomatonFullscreen(false)}
              className="w-8 h-8 rounded-lg bg-slate-800 hover:bg-slate-700
                         flex items-center justify-center text-slate-300 hover:text-white transition-colors"
            >
              ✕
            </button>
          </div>

          {/* Fullscreen Content */}
          <div className="flex-1 p-6 overflow-auto flex items-center justify-center">
            <div className="w-full" style={{ maxWidth: '90vw' }}>
              <AutomatonViz 
                level={level}
                isFullscreen={true}
                onToggleFullscreen={() => setIsAutomatonFullscreen(false)}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
