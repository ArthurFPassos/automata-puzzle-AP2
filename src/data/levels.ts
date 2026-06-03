import type { Level } from '@/types';
import { world1, world2 } from './levels-w1-w2';
import { world3, world4 } from './levels-w3-w4';
import { world5, world6 } from './levels-w5-w6';

export const LEVELS: Level[] = [
  ...world1,
  ...world2,
  ...world3,
  ...world4,
  ...world5,
  ...world6,
];

export const getLevelsForWorld = (worldId: number): Level[] =>
  LEVELS.filter(l => l.world === worldId);

export const getLevel = (id: number): Level | undefined =>
  LEVELS.find(l => l.id === id);
