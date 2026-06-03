import type { Achievement } from '@/types';

export const ACHIEVEMENTS: Achievement[] = [
  {
    id: 'first_step',
    emoji: '🌱',
    title: 'Primeiro Passo',
    desc: 'Complete sua primeira fase',
    req: p => Object.keys(p).length >= 1,
  },
  {
    id: 'no_hints_5',
    emoji: '🧠',
    title: 'Sem Ajuda!',
    desc: 'Complete 5 fases sem usar dica',
    req: p => Object.values(p).filter(x => x.noHint).length >= 5,
  },
  {
    id: 'perfect_5',
    emoji: '⭐',
    title: 'Perfeicionista',
    desc: 'Consiga 3 estrelas em 5 fases',
    req: p => Object.values(p).filter(x => x.stars === 3).length >= 5,
  },
  {
    id: 'world1',
    emoji: '🔵',
    title: 'Mestre dos Estados',
    desc: 'Complete todo o Mundo 1',
    req: p => [1, 2, 3, 4, 5].every(id => p[id]?.completed),
  },
  {
    id: 'world2',
    emoji: '⚡',
    title: 'Mestre das Transições',
    desc: 'Complete todo o Mundo 2',
    req: p => [6, 7, 8, 9, 10].every(id => p[id]?.completed),
  },
  {
    id: 'world3',
    emoji: '🎯',
    title: 'Mestre dos Eventos',
    desc: 'Complete todo o Mundo 3',
    req: p => [11, 12, 13, 14, 15].every(id => p[id]?.completed),
  },
  {
    id: 'halfway',
    emoji: '🏅',
    title: 'Meio Caminho',
    desc: 'Complete 15 fases',
    req: p => Object.values(p).filter(x => x.completed).length >= 15,
  },
  {
    id: 'all_worlds',
    emoji: '🌍',
    title: 'Explorador de Mundos',
    desc: 'Complete todos os 6 mundos',
    req: p =>
      Object.values(p).filter(x => x.completed).length >= 30,
  },
  {
    id: 'champion',
    emoji: '🏆',
    title: 'Campeão dos Autômatos',
    desc: 'Complete todas as 30 fases',
    req: p => Object.values(p).filter(x => x.completed).length >= 30,
  },
  {
    id: 'star_collector',
    emoji: '💫',
    title: 'Colecionador de Estrelas',
    desc: 'Acumule 50 estrelas no total',
    req: p => Object.values(p).reduce((a, x) => a + (x.stars || 0), 0) >= 50,
  },
];
