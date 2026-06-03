import type { World } from '@/types';

export const WORLDS: World[] = [
  { id: 1, name: 'Mundo 1', subtitle: 'Estados',        emoji: '🔵', color: '#6EE7B7', glow: 'rgba(110,231,183,0.22)', accent: '#34D399' },
  { id: 2, name: 'Mundo 2', subtitle: 'Transições',     emoji: '⚡', color: '#93C5FD', glow: 'rgba(147,197,253,0.22)', accent: '#60A5FA' },
  { id: 3, name: 'Mundo 3', subtitle: 'Eventos',        emoji: '🎯', color: '#FDE68A', glow: 'rgba(253,230,138,0.22)', accent: '#FBBF24' },
  { id: 4, name: 'Mundo 4', subtitle: 'Reconhecimento', emoji: '🔗', color: '#F9A8D4', glow: 'rgba(249,168,212,0.22)', accent: '#F472B6' },
  { id: 5, name: 'Mundo 5', subtitle: 'Linguagens',     emoji: '📖', color: '#C4B5FD', glow: 'rgba(196,181,253,0.22)', accent: '#A78BFA' },
  { id: 6, name: 'Mundo 6', subtitle: 'Desafios Finais',emoji: '🏆', color: '#FCA5A5', glow: 'rgba(252,165,165,0.22)', accent: '#F87171' },
];

export const getWorld = (id: number): World | undefined =>
  WORLDS.find(w => w.id === id);
