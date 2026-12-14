import { useState } from 'react';
import { FLASHCARDS } from '@/data/flashcards';
import { WORLDS } from '@/data/worlds';
import type { Flashcard, FlashcardProgress, FlashcardProgressMap } from '@/types';
import { loadFlashcardProgress, saveFlashcardProgress } from '@/utils/progress';
import { shuffle } from '@/lib/random';
import { advanceQueue } from '@/lib/trainingQueue';
import { ProgressBar } from '@/components/ProgressBar';
import { FONT_MONO, FONT_SANS, COLOR } from '@/styles/tokens';

const CARD_IDS = FLASHCARDS.map(f => f.id);
/** Um cartão é dominado depois de 2 acertos seguidos (podem ser em sessões diferentes). */
const MASTERY_STREAK = 2;

interface Props { onBack: () => void; }

type Phase = 'setup' | 'session' | 'done';

export function TrainingModeScreen({ onBack }: Props) {
  const [phase, setPhase] = useState<Phase>('setup');
  const [filterWorld, setFilterWorld] = useState<number | 'all'>('all');
  const [includeExtra, setIncludeExtra] = useState(false);
  const [progress, setProgress] = useState<FlashcardProgressMap>(() => loadFlashcardProgress(CARD_IDS));
  const [confirmReset, setConfirmReset] = useState(false);

  // ── Sessão: queue[0] é sempre o cartão atual ──────────────────
  const [queue, setQueue] = useState<Flashcard[]>([]);
  const [total, setTotal] = useState(0);
  const [cleared, setCleared] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [answers, setAnswers] = useState(0);
  const [hits, setHits] = useState(0);
  const [masteredNow, setMasteredNow] = useState<string[]>([]);

  const pool = FLASHCARDS.filter(f =>
    (filterWorld === 'all' || f.world === filterWorld) && (includeExtra || !f.extra));
  const masteredInPool = pool.filter(f => progress[f.id]?.mastered).length;
  const hasAnyProgress = Object.keys(progress).length > 0;

  const updateProgress = (next: FlashcardProgressMap) => {
    setProgress(next);
    saveFlashcardProgress(next);
  };

  const startSession = () => {
    // primeiro os cartões ainda não dominados
    const ordered = [
      ...shuffle(pool.filter(f => !progress[f.id]?.mastered)),
      ...shuffle(pool.filter(f => progress[f.id]?.mastered)),
    ];
    if (ordered.length === 0) return;
    setQueue(ordered);
    setTotal(ordered.length);
    setCleared(0);
    setFlipped(false);
    setAnswers(0);
    setHits(0);
    setMasteredNow([]);
    setPhase('session');
  };

  const handleAnswer = (correct: boolean) => {
    const current = queue[0];
    if (!current) return;

    const prev: FlashcardProgress = progress[current.id] ?? { mastered: false, timesSeen: 0, timesCorrect: 0, streak: 0 };
    const streak = correct ? (prev.streak ?? 0) + 1 : 0;
    const mastered = streak >= MASTERY_STREAK;
    updateProgress({
      ...progress,
      [current.id]: {
        mastered,
        timesSeen: prev.timesSeen + 1,
        timesCorrect: prev.timesCorrect + (correct ? 1 : 0),
        streak,
      },
    });

    setAnswers(a => a + 1);
    if (correct) setHits(h => h + 1);
    if (mastered && !prev.mastered) setMasteredNow(m => [...m, current.id]);

    // acertou: sai da fila; errou: volta para o fim (se for o único, continua na tela)
    const next = advanceQueue(queue, correct);
    if (correct) setCleared(c => c + 1);
    setQueue(next);
    setFlipped(false);
    if (next.length === 0) setPhase('done');
  };

  const resetAll = () => {
    updateProgress({});
    setConfirmReset(false);
  };

  const header = (title: string, subtitle: string, onClose: () => void, closeLabel: string, closeIcon: string) => (
    <div className="px-4 pt-4 pb-3 border-b flex items-center gap-3" style={{ borderColor: COLOR.border }}>
      <button
        type="button"
        onClick={onClose}
        aria-label={closeLabel}
        className="w-9 h-9 rounded-lg border flex items-center justify-center text-slate-300 hover:text-white"
        style={{ borderColor: COLOR.borderMid }}
      >
        {closeIcon}
      </button>
      <div className="flex-1">
        <h1 className="text-white font-black text-lg" style={{ fontFamily: FONT_MONO }}>{title}</h1>
        <p className="text-slate-300 text-xs" style={{ fontFamily: FONT_MONO }}>{subtitle}</p>
      </div>
    </div>
  );

  // ─── Preparação ───────────────────────────────────────────────
  if (phase === 'setup') {
    return (
      <div className="min-h-screen flex flex-col" style={{ background: COLOR.base, fontFamily: FONT_SANS }}>
        {header('🎯 Modo Treino', 'Repita até dominar os cartões', onBack, 'Voltar', '←')}

        <div className="flex-1 flex flex-col gap-4 p-4 max-w-lg mx-auto w-full">
          <div className="rounded-2xl border p-4" style={{ borderColor: COLOR.borderMid, background: COLOR.card }}>
            <p className="text-xs text-slate-300 mb-2" style={{ fontFamily: FONT_MONO }}>CARTÕES DOMINADOS NESTA SELEÇÃO</p>
            <div className="flex items-end gap-2 mb-3">
              <span className="text-4xl font-black text-white" style={{ fontFamily: FONT_MONO }}>
                {pool.length > 0 ? Math.round((masteredInPool / pool.length) * 100) : 0}%
              </span>
              <span className="text-slate-300 text-sm pb-1" style={{ fontFamily: FONT_MONO }}>
                {masteredInPool}/{pool.length} dominados
              </span>
            </div>
            <ProgressBar value={masteredInPool} max={pool.length} color="linear-gradient(90deg,#6EE7B7,#34D399)" label="Cartões dominados" />
            <p className="text-[11px] text-slate-400 mt-2">
              Um cartão é dominado depois de {MASTERY_STREAK} acertos seguidos.
            </p>
          </div>

          <div>
            <p className="text-xs text-slate-300 mb-2" style={{ fontFamily: FONT_MONO }}>FILTRAR POR MUNDO:</p>
            <div className="flex flex-col gap-2" role="radiogroup" aria-label="Mundo">
              {[{ id: 'all' as const, emoji: '🌐', name: 'Todos os mundos', color: '#94A3B8' },
                ...WORLDS.map(w => ({ id: w.id as number | 'all', emoji: w.emoji, name: `${w.name} — ${w.subtitle}`, color: w.color })),
              ].map(opt => {
                const cards = FLASHCARDS.filter(f => (opt.id === 'all' || f.world === opt.id) && (includeExtra || !f.extra));
                const dom = cards.filter(f => progress[f.id]?.mastered).length;
                const active = filterWorld === opt.id;
                return (
                  <button
                    type="button"
                    role="radio"
                    aria-checked={active}
                    key={String(opt.id)}
                    onClick={() => setFilterWorld(opt.id)}
                    className="flex items-center gap-3 px-4 py-3 rounded-xl border text-left transition-all"
                    style={{
                      borderColor: active ? opt.color : COLOR.borderMid,
                      background: active ? `${opt.color}18` : COLOR.card2,
                    }}
                  >
                    <span className="text-xl" aria-hidden>{opt.emoji}</span>
                    <span className="flex-1">
                      <span className="block text-white text-sm font-bold" style={{ fontFamily: FONT_MONO }}>{opt.name}</span>
                      <span className="block text-slate-300 text-xs" style={{ fontFamily: FONT_MONO }}>{dom}/{cards.length} dominados</span>
                    </span>
                    {active && <span style={{ color: opt.color, fontFamily: FONT_MONO }} className="text-sm" aria-hidden>✓</span>}
                  </button>
                );
              })}
            </div>
          </div>

          <label className="flex items-center gap-3 text-sm text-slate-200 cursor-pointer" style={{ fontFamily: FONT_MONO }}>
            <input
              type="checkbox"
              checked={includeExtra}
              onChange={e => setIncludeExtra(e.target.checked)}
              className="w-4 h-4 accent-emerald-400"
            />
            Incluir cartões de aprofundamento (opcionais)
          </label>

          <button
            type="button"
            onClick={startSession}
            disabled={pool.length === 0}
            className="w-full py-4 rounded-2xl font-black text-base transition-all hover:scale-[1.02] active:scale-[0.98] disabled:opacity-40"
            style={{ fontFamily: FONT_MONO, background: 'linear-gradient(135deg,#6EE7B7,#34D399)', color: '#020817' }}
          >
            🚀 INICIAR TREINO ({pool.length} cartões)
          </button>

          {hasAnyProgress && !confirmReset && (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="text-xs text-slate-400 hover:text-slate-200 text-center transition-colors underline underline-offset-2"
              style={{ fontFamily: FONT_MONO }}
            >
              ↺ Zerar o progresso dos flashcards
            </button>
          )}
          {confirmReset && (
            <div className="rounded-xl border border-red-900 bg-red-950/40 p-3 flex flex-col gap-2" role="alertdialog" aria-label="Confirmar">
              <p className="text-xs text-red-100" style={{ fontFamily: FONT_MONO }}>
                Apagar o progresso de todos os flashcards? As fases do jogo não são afetadas.
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  autoFocus
                  onClick={() => setConfirmReset(false)}
                  className="flex-1 py-2 rounded-lg border border-slate-600 text-slate-200 text-xs font-bold"
                  style={{ fontFamily: FONT_MONO }}
                >
                  Cancelar
                </button>
                <button
                  type="button"
                  onClick={resetAll}
                  className="flex-1 py-2 rounded-lg bg-red-700 hover:bg-red-600 text-white text-xs font-bold"
                  style={{ fontFamily: FONT_MONO }}
                >
                  Zerar
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  // ─── Fim da sessão ────────────────────────────────────────────
  if (phase === 'done') {
    const pct = Math.round((hits / Math.max(answers, 1)) * 100);
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6"
           style={{ background: COLOR.base, fontFamily: FONT_SANS }}>
        <div className="text-6xl mb-4" aria-hidden>{pct === 100 ? '🏆' : pct >= 70 ? '🎉' : '💪'}</div>
        <h1 className="text-white font-black text-2xl mb-1" style={{ fontFamily: FONT_MONO }}>Sessão concluída!</h1>
        <p className="text-slate-300 text-sm mb-6" style={{ fontFamily: FONT_MONO }}>
          {hits} acerto(s) em {answers} resposta(s) · {total} cartões revisados
        </p>

        <div className="w-full max-w-sm rounded-2xl border p-5 mb-6" style={{ borderColor: COLOR.borderMid, background: COLOR.card }}>
          <div className="text-center mb-4">
            <span className="text-5xl font-black" style={{ fontFamily: FONT_MONO, color: pct >= 80 ? '#34D399' : pct >= 50 ? '#FCD34D' : '#F87171' }}>
              {pct}%
            </span>
            <p className="text-slate-300 text-xs mt-1" style={{ fontFamily: FONT_MONO }}>de acerto nas respostas</p>
          </div>
          <div className="text-center p-3 rounded-xl" style={{ background: '#064E3B22', border: '1px solid #34D39933' }}>
            <p className="text-green-300 text-xs font-bold" style={{ fontFamily: FONT_MONO }}>
              {masteredNow.length > 0
                ? `✓ ${masteredNow.length} cartão(ões) dominado(s) agora!`
                : `Acerte cada cartão ${MASTERY_STREAK} vezes seguidas para dominá-lo.`}
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-3 w-full max-w-sm">
          <button
            type="button"
            autoFocus
            onClick={startSession}
            className="w-full py-4 rounded-2xl font-black text-sm transition-all hover:scale-[1.02]"
            style={{ fontFamily: FONT_MONO, background: 'linear-gradient(135deg,#6EE7B7,#34D399)', color: '#020817' }}
          >
            🔄 TREINAR NOVAMENTE
          </button>
          <button
            type="button"
            onClick={() => setPhase('setup')}
            className="w-full py-3 rounded-2xl border text-sm font-bold transition-all"
            style={{ fontFamily: FONT_MONO, borderColor: COLOR.borderMid, color: '#CBD5E1' }}
          >
            ← Voltar à preparação
          </button>
        </div>
      </div>
    );
  }

  // ─── Sessão ───────────────────────────────────────────────────
  const current = queue[0];
  if (!current) {
    // estado inesperado: volta para a preparação em vez de deixar a tela vazia
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: COLOR.base }}>
        <button type="button" onClick={() => setPhase('setup')} className="text-slate-200 underline">
          Voltar à preparação
        </button>
      </div>
    );
  }

  const world = WORLDS.find(w => w.id === current.world) ?? WORLDS[0];
  const cardProgress = progress[current.id];

  return (
    <div className="min-h-screen flex flex-col" style={{ background: COLOR.base, fontFamily: FONT_SANS }}>
      <div className="px-4 pt-4 pb-3 border-b" style={{ borderColor: COLOR.border }}>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setPhase('setup')}
            aria-label="Encerrar treino"
            className="w-9 h-9 rounded-lg border flex items-center justify-center text-slate-300 hover:text-white"
            style={{ borderColor: COLOR.borderMid }}
          >
            ✕
          </button>
          <div className="flex-1">
            <div className="flex justify-between text-xs text-slate-300 mb-1" style={{ fontFamily: FONT_MONO }}>
              <span>Concluídos {cleared} de {total}</span>
              <span>Na fila: {queue.length}</span>
            </div>
            <ProgressBar value={cleared} max={total} color="linear-gradient(90deg,#6EE7B7,#34D399)" label="Cartões concluídos na sessão" />
          </div>
        </div>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center p-6">
        <button
          type="button"
          onClick={() => setFlipped(f => !f)}
          aria-expanded={flipped}
          className="w-full max-w-md rounded-3xl border p-6 text-left transition-all hover:scale-[1.01] active:scale-[0.99] min-h-[220px] flex flex-col justify-between"
          style={{
            borderColor: flipped ? world.color : COLOR.borderMid,
            background: flipped ? `${world.color}11` : COLOR.card,
          }}
        >
          <span className="flex justify-between items-center mb-4">
            <span className="text-xs font-bold px-2 py-1 rounded-full" style={{ fontFamily: FONT_MONO, background: `${world.color}22`, color: world.color }}>
              {world.emoji} {world.subtitle}{current.extra ? ' · aprofundamento' : ''}
            </span>
            {cardProgress && (
              <span className="text-xs text-slate-400" style={{ fontFamily: FONT_MONO }}>
                {cardProgress.timesCorrect}/{cardProgress.timesSeen} ✓
              </span>
            )}
          </span>

          {!flipped ? (
            <span className="flex-1 flex flex-col justify-center">
              <span className="block text-white font-black text-xl leading-tight" style={{ fontFamily: FONT_MONO }}>
                {current.term}
              </span>
              <span className="block text-slate-400 text-xs mt-4" style={{ fontFamily: FONT_MONO }}>
                Pense na definição e toque para conferir ↓
              </span>
            </span>
          ) : (
            <span className="flex-1 flex flex-col justify-center gap-3">
              <span className="block text-slate-100 text-sm leading-relaxed">{current.definition}</span>
              {current.example && (
                <span className="block px-3 py-2 rounded-xl"
                      style={{ background: `${world.color}15`, borderLeft: `3px solid ${world.color}` }}>
                  <span className="block text-slate-200 text-xs whitespace-pre-wrap" style={{ fontFamily: FONT_MONO }}>
                    {current.example}
                  </span>
                </span>
              )}
            </span>
          )}
        </button>

        {flipped && (
          <div className="flex gap-3 mt-6 w-full max-w-md">
            <button
              type="button"
              onClick={() => handleAnswer(false)}
              className="flex-1 py-4 rounded-2xl border font-black text-sm transition-all hover:scale-[1.01] active:scale-[0.98]"
              style={{ fontFamily: FONT_MONO, borderColor: '#B91C1C', background: '#7F1D1D22', color: '#FCA5A5' }}
            >
              ✗ Errei
            </button>
            <button
              type="button"
              onClick={() => handleAnswer(true)}
              className="flex-1 py-4 rounded-2xl font-black text-sm transition-all hover:scale-[1.01] active:scale-[0.98]"
              style={{ fontFamily: FONT_MONO, background: 'linear-gradient(135deg,#064E3B,#065F46)', color: '#6EE7B7', border: '1px solid #34D39966' }}
            >
              ✓ Acertei
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
