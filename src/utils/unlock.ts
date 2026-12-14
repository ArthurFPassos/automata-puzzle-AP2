import type { Level, ProgressMap } from '@/types';
import { ALL_LEVELS, getLevelsByWorld } from '@/data/levels';
import { WORLDS } from '@/data/worlds';

/** Um mundo abre quando todas as fases do mundo anterior foram concluídas. */
export function isWorldUnlocked(worldId: number, progress: ProgressMap): boolean {
  const index = WORLDS.findIndex(w => w.id === worldId);
  if (index <= 0) return true;
  return getLevelsByWorld(WORLDS[index - 1].id).every(l => progress[l.id]?.completed);
}

/** Uma fase abre quando o mundo está aberto e a fase anterior do mesmo mundo foi concluída. */
export function isLevelUnlocked(level: Level, progress: ProgressMap): boolean {
  if (!isWorldUnlocked(level.world, progress)) return false;
  const levels = getLevelsByWorld(level.world);
  const index = levels.findIndex(l => l.id === level.id);
  return index <= 0 || !!progress[levels[index - 1].id]?.completed;
}

export function nextLevelOf(levelId: number): Level | null {
  const index = ALL_LEVELS.findIndex(l => l.id === levelId);
  return index >= 0 ? ALL_LEVELS[index + 1] ?? null : null;
}
