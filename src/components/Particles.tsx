import { seeded } from '@/lib/random';

interface Props {
  count?: number;
  color?: string;
}

/** Partículas decorativas; posições pseudoaleatórias estáveis (não mudam a cada render). */
export function Particles({ count = 14, color = '#60A5FA' }: Props) {
  const particles = Array.from({ length: count }, (_, i) => ({
    id: i,
    x: seeded(i + 1) * 100,
    y: seeded(i + 101) * 100,
    size: seeded(i + 201) * 110 + 30,
    dur: seeded(i + 301) * 4 + 3,
    delay: seeded(i + 401) * 4,
  }));

  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none" aria-hidden>
      {particles.map(p => (
        <div
          key={p.id}
          className="absolute rounded-full"
          style={{
            left: `${p.x}%`,
            top: `${p.y}%`,
            width: p.size,
            height: p.size,
            background: color,
            animation: `pulse-particle ${p.dur}s ${p.delay}s ease-in-out infinite`,
          }}
        />
      ))}
    </div>
  );
}
