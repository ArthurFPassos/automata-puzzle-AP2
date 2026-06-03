import { useState, useEffect } from 'react';
import { Particles } from '@/components/Particles';
import { FONT_MONO, FONT_SANS } from '@/styles/tokens';

interface Props {
  onPlay:          () => void;
  totalStars:      number;
  totalCompleted:  number;
}

export function SplashScreen({ onPlay, totalStars, totalCompleted }: Props) {
  const [visible, setVisible] = useState(false);
  useEffect(() => { setTimeout(() => setVisible(true), 80); }, []);

  return (
    <div
      className="min-h-screen flex flex-col items-center justify-center
                 relative overflow-hidden"
      style={{
        background:
          'radial-gradient(ellipse at 60% 40%, #0F172A 0%, #020817 100%)',
      }}
    >
      <Particles count={18} color="#3B82F6" />

      {/* Grid decoration */}
      <svg className="absolute inset-0 w-full h-full opacity-[0.03] pointer-events-none">
        <defs>
          <pattern
            id="splashGrid" width={64} height={64}
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 64 0 L 0 0 0 64"
              fill="none" stroke="#60A5FA" strokeWidth={0.5}
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#splashGrid)" />
      </svg>

      {/* Content */}
      <div
        className={`relative z-10 flex flex-col items-center text-center
                    transition-all duration-700
                    ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}
      >
        {/* Logo */}
        <div className="relative mb-5">
          <div
            className="w-24 h-24 rounded-3xl flex items-center justify-center
                       text-5xl shadow-2xl"
            style={{
              background:
                'linear-gradient(135deg, #1D4ED8, #0F766E)',
              boxShadow: '0 0 60px rgba(59,130,246,0.4)',
            }}
          >
            🤖
          </div>
          <div
            className="absolute -top-1 -right-1 w-7 h-7 rounded-full
                       bg-emerald-400 flex items-center justify-center
                       text-xs font-black text-black"
          >
            Σ
          </div>
        </div>

        {/* Title */}
        <h1
          style={{
            fontFamily:   FONT_MONO,
            fontSize:     52,
            fontWeight:   900,
            color:        'white',
            lineHeight:   1,
            letterSpacing: -2,
            textShadow:   '0 0 50px rgba(96,165,250,0.5)',
          }}
        >
          AUTOMATA
        </h1>
        <h2
          style={{
            fontFamily:   FONT_MONO,
            fontSize:     36,
            fontWeight:   900,
            lineHeight:   1.1,
            letterSpacing: -1,
            background:
              'linear-gradient(90deg, #34D399, #60A5FA, #A78BFA)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor:  'transparent',
          }}
        >
          PUZZLE
        </h2>

        <p
          className="text-slate-400 mt-3 text-sm max-w-[260px]"
          style={{ fontFamily: FONT_SANS }}
        >
          Aprenda Autômatos Finitos de forma visual, interativa e divertida.
        </p>

        {/* Stats for returning players */}
        {totalCompleted > 0 && (
          <div className="mt-4 flex gap-4 text-center">
            <div className="px-4 py-2 rounded-xl border border-slate-800 bg-slate-900/50">
              <div className="text-yellow-400 text-lg font-black">
                ⭐ {totalStars}
              </div>
              <div className="text-slate-500 text-xs">estrelas</div>
            </div>
            <div className="px-4 py-2 rounded-xl border border-slate-800 bg-slate-900/50">
              <div className="text-blue-400 text-lg font-black">
                ✓ {totalCompleted}
              </div>
              <div className="text-slate-500 text-xs">fases</div>
            </div>
          </div>
        )}

        {/* CTA */}
        <button
          onClick={onPlay}
          className="mt-8 px-12 py-4 rounded-2xl font-black text-white text-xl
                     transition-all duration-200 hover:scale-105 active:scale-95"
          style={{
            fontFamily: FONT_MONO,
            background: 'linear-gradient(135deg, #1D4ED8, #0F766E)',
            boxShadow:  '0 4px 30px rgba(59,130,246,0.35)',
          }}
        >
          {totalCompleted > 0 ? '▶ CONTINUAR' : '▶ JOGAR'}
        </button>

        {/* Tags */}
        <div className="mt-6 flex flex-wrap gap-2 justify-center">
          {['30 Níveis', '6 Mundos', 'AFD · AFND', 'BNCC EF09CO03', '9º Ano'].map(
            tag => (
              <span
                key={tag}
                className="px-3 py-1 rounded-full text-xs border
                           border-slate-800 text-slate-500"
                style={{ fontFamily: FONT_MONO }}
              >
                {tag}
              </span>
            ),
          )}
        </div>
      </div>
    </div>
  );
}
