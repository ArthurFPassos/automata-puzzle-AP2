import { useEffect, useState } from 'react';
import type { Screen, ProgressMap } from '@/types';
import { FONT_MONO, FONT_SANS, COLOR } from '@/styles/tokens';
import { ALL_LEVELS, LEVEL_IDS } from '@/data/levels';
import { WORLDS } from '@/data/worlds';
import { countCompleted, countStars } from '@/utils/progress';
import { ProgressBar } from '@/components/ProgressBar';
import { seeded } from '@/lib/random';

interface Props {
  progress: ProgressMap;
  onNavigate: (s: Screen) => void;
  onResetProgress: () => void;
}

// ─── Animated SVG background ─────────────────────────────────────────────────
function AutomatonBg() {
  return (
    <svg
      className="absolute inset-0 w-full h-full"
      viewBox="0 0 800 600"
      preserveAspectRatio="xMidYMid slice"
      style={{ opacity: 0.13 }}
      aria-hidden
    >
      <defs>
        <marker id="bgArrow" markerWidth={8} markerHeight={6} refX={8} refY={3} orient="auto">
          <polygon points="0 0, 8 3, 0 6" fill="#6EE7B7" />
        </marker>
        <filter id="bgGlow">
          <feGaussianBlur stdDeviation="4" result="blur" />
          <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>

      <line x1="160" y1="200" x2="310" y2="200" stroke="#6EE7B7" strokeWidth="1.5" markerEnd="url(#bgArrow)" />
      <line x1="360" y1="200" x2="510" y2="200" stroke="#93C5FD" strokeWidth="1.5" markerEnd="url(#bgArrow)" />
      <line x1="560" y1="200" x2="660" y2="200" stroke="#FCA5A5" strokeWidth="1.5" markerEnd="url(#bgArrow)" />
      <line x1="335" y1="230" x2="335" y2="350" stroke="#6EE7B7" strokeWidth="1.5" markerEnd="url(#bgArrow)" />
      <line x1="535" y1="230" x2="420" y2="350" stroke="#93C5FD" strokeWidth="1.5" markerEnd="url(#bgArrow)" />

      <text x="230" y="190" fill="#6EE7B7" fontSize="11" fontFamily="monospace" textAnchor="middle">a</text>
      <text x="430" y="190" fill="#93C5FD" fontSize="11" fontFamily="monospace" textAnchor="middle">b</text>
      <text x="610" y="190" fill="#FCA5A5" fontSize="11" fontFamily="monospace" textAnchor="middle">a</text>
      <text x="322" y="295" fill="#6EE7B7" fontSize="11" fontFamily="monospace" textAnchor="middle">b</text>
      <text x="492" y="290" fill="#93C5FD" fontSize="11" fontFamily="monospace" textAnchor="middle">b</text>

      <polygon points="115,200 130,208 130,192" fill="#6EE7B7" />
      <circle cx="145" cy="200" r="30" fill="#0D2A1A" stroke="#6EE7B7" strokeWidth="1.5" filter="url(#bgGlow)" />
      <text x="145" y="205" fill="#6EE7B7" fontSize="12" fontFamily="monospace" textAnchor="middle">q₀</text>

      <circle cx="335" cy="200" r="30" fill="#0D1F3A" stroke="#93C5FD" strokeWidth="1.5" />
      <text x="335" y="205" fill="#93C5FD" fontSize="12" fontFamily="monospace" textAnchor="middle">q₁</text>

      <circle cx="535" cy="200" r="30" fill="#0D1F3A" stroke="#93C5FD" strokeWidth="1.5" />
      <text x="535" y="205" fill="#93C5FD" fontSize="12" fontFamily="monospace" textAnchor="middle">q₂</text>

      <circle cx="670" cy="200" r="30" fill="#0D2A1A" stroke="#6EE7B7" strokeWidth="1.5" filter="url(#bgGlow)" />
      <circle cx="670" cy="200" r="24" fill="none" stroke="#6EE7B7" strokeWidth="1" />
      <text x="670" y="205" fill="#6EE7B7" fontSize="12" fontFamily="monospace" textAnchor="middle">q₃</text>

      <circle cx="335" cy="380" r="30" fill="#0D1F3A" stroke="#93C5FD" strokeWidth="1.5" />
      <text x="335" y="385" fill="#93C5FD" fontSize="12" fontFamily="monospace" textAnchor="middle">q₄</text>

      <circle cx="420" cy="380" r="30" fill="#2A0D0D" stroke="#FCA5A5" strokeWidth="1.5" />
      <text x="420" y="385" fill="#FCA5A5" fontSize="12" fontFamily="monospace" textAnchor="middle">qₑ</text>

      {Array.from({ length: 18 }, (_, r) =>
        Array.from({ length: 24 }, (_, c) => (
          <circle key={`${r}-${c}`} cx={c * 36 + 18} cy={r * 36 + 18} r={1} fill="#334155" />
        ))
      )}
    </svg>
  );
}

// ─── Floating particle dots (posições estáveis) ──────────────────────────────
const PARTICLES = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  x: seeded(i + 1) * 100,
  y: seeded(i + 51) * 100,
  size: seeded(i + 101) * 3 + 1,
  delay: seeded(i + 151) * 4,
  duration: seeded(i + 201) * 6 + 6,
  color: ['#6EE7B7', '#93C5FD', '#FCA5A5', '#FCD34D'][i % 4],
}));

function FloatingParticles() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden>
      {PARTICLES.map(p => (
        <div
          key={p.id}
          className="absolute rounded-full"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: p.size,
            height: p.size,
            background: p.color,
            opacity: 0.5,
            animation: `float-particle ${p.duration}s ${p.delay}s ease-in-out infinite alternate`,
          }}
        />
      ))}
    </div>
  );
}

// ─── Animated logo letters ────────────────────────────────────────────────────
const LOGO_COLORS = ['#6EE7B7', '#93C5FD', '#FCA5A5', '#FCD34D'];

function AnimatedLogo() {
  const title = 'AUTOMATA';
  const sub   = 'PUZZLE';
  return (
    <h1 className="text-center select-none" aria-label="Automata Puzzle">
      <span className="flex justify-center gap-[2px] mb-1" aria-hidden>
        {title.split('').map((ch, i) => (
          <span
            key={i}
            className="text-4xl sm:text-5xl font-black"
            style={{
              fontFamily: FONT_MONO,
              color: LOGO_COLORS[i % 4],
              display: 'inline-block',
              animation: `logo-letter 2s ${i * 0.07}s ease-in-out infinite alternate`,
              textShadow: `0 0 20px ${LOGO_COLORS[i % 4]}40`,
            }}
          >
            {ch}
          </span>
        ))}
      </span>
      <span className="flex justify-center gap-[3px]" aria-hidden>
        {sub.split('').map((ch, i) => (
          <span
            key={i}
            className="text-2xl sm:text-3xl font-black tracking-[0.2em]"
            style={{
              fontFamily: FONT_MONO,
              color: '#94A3B8',
              display: 'inline-block',
              animation: `logo-letter 2.5s ${0.56 + i * 0.09}s ease-in-out infinite alternate`,
            }}
          >
            {ch}
          </span>
        ))}
      </span>
    </h1>
  );
}

// ─── Typing tagline ───────────────────────────────────────────────────────────
const TAGLINES = [
  'Aprenda autômatos finitos.',
  'Um estado de cada vez.',
  'Domine a teoria.',
];

function TypingTagline() {
  const [lineIdx, setLineIdx]   = useState(0);
  const [charIdx, setCharIdx]   = useState(0);
  const [deleting, setDeleting] = useState(false);

  const current = TAGLINES[lineIdx];

  useEffect(() => {
    let delay = 55;
    let next: () => void;
    if (!deleting && charIdx < current.length) {
      next = () => setCharIdx(c => c + 1);
    } else if (!deleting) {
      delay = 2000;
      next = () => setDeleting(true);
    } else if (charIdx > 0) {
      delay = 28;
      next = () => setCharIdx(c => c - 1);
    } else {
      delay = 300;
      next = () => {
        setDeleting(false);
        setLineIdx(l => (l + 1) % TAGLINES.length);
      };
    }
    const t = setTimeout(next, delay);
    return () => clearTimeout(t);
  }, [charIdx, deleting, current.length]);

  return (
    <p
      className="text-sm sm:text-base text-center min-h-[1.5em]"
      style={{ fontFamily: FONT_MONO, color: '#94A3B8' }}
      aria-label={TAGLINES.join(' ')}
    >
      <span aria-hidden>{current.slice(0, charIdx)}</span>
      <span className="inline-block w-[2px] h-[1em] ml-0.5 align-middle animate-pulse"
            style={{ background: '#6EE7B7', verticalAlign: 'middle' }} aria-hidden />
    </p>
  );
}

// ─── Main MenuScreen ──────────────────────────────────────────────────────────
export function MenuScreen({ progress, onNavigate, onResetProgress }: Props) {
  const totalLevels = ALL_LEVELS.length;
  const completed   = countCompleted(progress, LEVEL_IDS);
  const hasProgress = completed > 0;
  const totalStars  = countStars(progress, LEVEL_IDS);
  const maxStars    = totalLevels * 3;

  const [entered, setEntered] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setEntered(true), 80);
    return () => clearTimeout(t);
  }, []);

  const smallButton = 'py-3 rounded-xl text-sm font-bold transition-all hover:scale-[1.03] active:scale-[0.97] flex flex-col items-center gap-1';
  const smallStyle = { fontFamily: FONT_MONO, background: '#0A0F1A', color: '#CBD5E1', border: '1px solid #334155' };

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-between overflow-hidden relative"
      style={{ background: COLOR.base, fontFamily: FONT_SANS }}
    >
      <AutomatonBg />
      <FloatingParticles />

      <div className="absolute inset-0 pointer-events-none"
           style={{ background: 'radial-gradient(ellipse 80% 60% at 50% 40%, transparent 0%, #020817cc 100%)' }} />
      <div className="absolute bottom-0 left-0 right-0 h-48 pointer-events-none"
           style={{ background: 'linear-gradient(to top, #020817 0%, transparent 100%)' }} />

      {/* ── Top badge ── */}
      <div
        className="relative z-10 mt-6 px-3 py-1 rounded-full border text-[11px] font-bold tracking-widest"
        style={{
          fontFamily: FONT_MONO,
          borderColor: '#334155',
          color: '#94A3B8',
          background: '#0A0F1A',
          opacity: entered ? 1 : 0,
          transition: 'opacity 0.6s ease',
        }}
      >
        BNCC · EF09CO03 · Autômatos Finitos
      </div>

      {/* ── Center content ── */}
      <div
        className="relative z-10 flex flex-col items-center gap-6 px-6 flex-1 justify-center"
        style={{
          transform: entered ? 'translateY(0)' : 'translateY(24px)',
          opacity: entered ? 1 : 0,
          transition: 'all 0.7s cubic-bezier(0.22,1,0.36,1)',
        }}
      >
        <div className="text-6xl" style={{ animation: 'robot-float 3s ease-in-out infinite' }} aria-hidden>
          🤖
        </div>

        <AnimatedLogo />
        <TypingTagline />

        {hasProgress && (
          <div
            className="w-full max-w-xs rounded-2xl border p-4 flex flex-col gap-2"
            style={{ borderColor: '#334155', background: '#0A0F1A' }}
          >
            <div className="flex justify-between items-center gap-2">
              <span className="text-xs text-slate-300" style={{ fontFamily: FONT_MONO }}>Progresso salvo</span>
              <span className="text-xs font-bold" style={{ fontFamily: FONT_MONO, color: '#6EE7B7' }}>
                {completed}/{totalLevels} fases · ⭐ {totalStars}/{maxStars}
              </span>
            </div>
            <ProgressBar
              value={completed}
              max={totalLevels}
              height={8}
              color="linear-gradient(90deg, #6EE7B7, #60A5FA, #F87171)"
              label="Fases concluídas"
            />

            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="self-end text-[11px] text-slate-400 hover:text-slate-200 underline underline-offset-2"
                style={{ fontFamily: FONT_MONO }}
              >
                Zerar progresso (novo jogador)
              </button>
            ) : (
              <div className="rounded-xl border border-red-900 bg-red-950/40 p-3 flex flex-col gap-2" role="alertdialog" aria-label="Confirmar">
                <p className="text-xs text-red-100" style={{ fontFamily: FONT_MONO }}>
                  Apagar fases e estrelas salvas neste navegador? Não dá para desfazer.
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
                    onClick={() => { onResetProgress(); setConfirmReset(false); }}
                    className="flex-1 py-2 rounded-lg bg-red-700 hover:bg-red-600 text-white text-xs font-bold"
                    style={{ fontFamily: FONT_MONO }}
                  >
                    Zerar
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="flex flex-col gap-3 w-full max-w-xs mt-2">
          <button
            type="button"
            onClick={() => onNavigate('worlds')}
            className="w-full py-4 rounded-2xl font-black text-lg transition-all hover:scale-[1.03] active:scale-[0.97]"
            style={{
              fontFamily: FONT_MONO,
              background: 'linear-gradient(135deg, #065F46 0%, #064E3B 100%)',
              color: '#6EE7B7',
              border: '2px solid #34D399',
              boxShadow: '0 0 32px #34D39944, 0 4px 16px #00000088',
            }}
          >
            {hasProgress ? '▶ CONTINUAR' : '▶ JOGAR'}
          </button>

          <div className="grid grid-cols-3 gap-2">
            <button type="button" onClick={() => onNavigate('flashcards')} className={smallButton} style={smallStyle}>
              <span className="text-lg" aria-hidden>📚</span>
              <span className="text-[11px]">Flashcards</span>
            </button>
            <button type="button" onClick={() => onNavigate('training')} className={smallButton} style={smallStyle}>
              <span className="text-lg" aria-hidden>🎯</span>
              <span className="text-[11px]">Treino</span>
            </button>
            <button type="button" onClick={() => onNavigate('achievements')} className={smallButton} style={smallStyle}>
              <span className="text-lg" aria-hidden>🏅</span>
              <span className="text-[11px]">Conquistas</span>
            </button>
          </div>
        </div>
      </div>

      {/* ── Footer ── */}
      <div
        className="relative z-10 pb-6 text-center"
        style={{ opacity: entered ? 1 : 0, transition: 'opacity 1s ease 0.5s' }}
      >
        <p className="text-[11px] text-slate-400" style={{ fontFamily: FONT_MONO }}>
          {WORLDS.length} mundos · {totalLevels} fases · Autômatos finitos
        </p>
      </div>
    </div>
  );
}
