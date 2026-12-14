import { useState } from 'react';
import { FLASHCARDS } from '@/data/flashcards';
import { WORLDS } from '@/data/worlds';
import type { Screen } from '@/types';
import { FONT_MONO, FONT_SANS, COLOR } from '@/styles/tokens';

interface Props {
  onNavigate: (s: Screen) => void;
  onBack: () => void;
}

export function FlashcardLibraryScreen({ onNavigate, onBack }: Props) {
  const [filterWorld, setFilterWorld] = useState<number | 'all'>('all');
  const [flipped, setFlipped] = useState<Set<string>>(() => new Set());

  const cards = filterWorld === 'all'
    ? FLASHCARDS
    : FLASHCARDS.filter(f => f.world === filterWorld);

  const toggleFlip = (id: string) =>
    setFlipped(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });

  const filterButton = (active: boolean, color: string) => ({
    fontFamily: FONT_MONO,
    borderColor: active ? color : COLOR.borderMid,
    background: active ? `${color}22` : COLOR.card2,
    color: active ? color : '#CBD5E1',
  });

  return (
    <div className="min-h-screen" style={{ background: COLOR.base, fontFamily: FONT_SANS }}>
      <div className="sticky top-0 z-10 px-4 pt-4 pb-3 border-b" style={{ borderColor: COLOR.border, background: COLOR.base }}>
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
          <div>
            <h1 className="text-white font-black text-lg" style={{ fontFamily: FONT_MONO }}>📚 Biblioteca de Flashcards</h1>
            <p className="text-slate-300 text-xs" style={{ fontFamily: FONT_MONO }}>{cards.length} cartões</p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('training')}
            className="ml-auto px-4 py-2 rounded-xl font-black text-xs transition-all hover:scale-105"
            style={{ fontFamily: FONT_MONO, background: 'linear-gradient(135deg,#6EE7B7,#34D399)', color: '#020817' }}
          >
            🎯 MODO TREINO
          </button>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1" role="group" aria-label="Filtrar por mundo">
          <button
            type="button"
            onClick={() => setFilterWorld('all')}
            aria-pressed={filterWorld === 'all'}
            className="px-3 py-1.5 rounded-lg border text-xs font-bold shrink-0 transition-all"
            style={filterButton(filterWorld === 'all', '#6EE7B7')}
          >
            Todos ({FLASHCARDS.length})
          </button>
          {WORLDS.map(w => (
            <button
              type="button"
              key={w.id}
              onClick={() => setFilterWorld(w.id)}
              aria-pressed={filterWorld === w.id}
              className="px-3 py-1.5 rounded-lg border text-xs font-bold shrink-0 transition-all"
              style={filterButton(filterWorld === w.id, w.color)}
            >
              {w.emoji} {w.subtitle} ({FLASHCARDS.filter(f => f.world === w.id).length})
            </button>
          ))}
        </div>
      </div>

      <ul className="p-4 flex flex-col gap-3 max-w-2xl mx-auto">
        {cards.map(card => {
          const isFlipped = flipped.has(card.id);
          const world = WORLDS.find(w => w.id === card.world) ?? WORLDS[0];
          return (
            <li key={card.id}>
              <button
                type="button"
                onClick={() => toggleFlip(card.id)}
                aria-expanded={isFlipped}
                className="w-full text-left rounded-2xl border p-4 transition-all hover:scale-[1.01] active:scale-[0.99]"
                style={{
                  borderColor: isFlipped ? world.color : COLOR.borderMid,
                  background: isFlipped ? `${world.color}11` : COLOR.card,
                }}
              >
                <span className="flex items-start justify-between gap-3 mb-2">
                  <span className="flex flex-wrap gap-1.5">
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-full"
                          style={{ fontFamily: FONT_MONO, background: `${world.color}22`, color: world.color }}>
                      {world.emoji} {world.subtitle}
                    </span>
                    {card.extra && (
                      <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-800 text-slate-200"
                            style={{ fontFamily: FONT_MONO }}>
                        Aprofundamento (opcional)
                      </span>
                    )}
                  </span>
                  <span className="text-[11px] text-slate-400 shrink-0" style={{ fontFamily: FONT_MONO }}>
                    {isFlipped ? 'toque para ver a frente' : 'toque para virar'}
                  </span>
                </span>

                {!isFlipped ? (
                  // frente: só o termo (o exemplo ficaria entregando a resposta)
                  <span className="block text-white font-black text-base leading-tight" style={{ fontFamily: FONT_MONO }}>
                    {card.term}
                  </span>
                ) : (
                  <span className="block">
                    <span className="block text-slate-400 text-xs mb-1" style={{ fontFamily: FONT_MONO }}>{card.term}</span>
                    <span className="block text-slate-100 text-sm leading-relaxed">{card.definition}</span>
                    {card.example && (
                      <span className="block mt-2 px-3 py-2 rounded-lg"
                            style={{ background: `${world.color}15`, borderLeft: `3px solid ${world.color}` }}>
                        <span className="block text-slate-200 text-xs whitespace-pre-wrap" style={{ fontFamily: FONT_MONO }}>
                          {card.example}
                        </span>
                      </span>
                    )}
                  </span>
                )}
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
