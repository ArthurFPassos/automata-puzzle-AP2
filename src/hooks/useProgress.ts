import { useCallback, useEffect, useState } from 'react';
import type { ProgressMap } from '@/types';
import { LEVEL_IDS } from '@/data/levels';
import { loadLevelProgress, mergeLevelResult, saveLevelProgress } from '@/utils/progress';

export function useProgress() {
  const [progress, setProgress] = useState<ProgressMap>(() => loadLevelProgress(LEVEL_IDS));

  // grava fora do "updater" do setState (que o React pode chamar duas vezes)
  useEffect(() => {
    saveLevelProgress(progress);
  }, [progress]);

  const completeLevel = useCallback(
    (levelId: number, score: number, stars: number, noHint: boolean) => {
      setProgress(prev => mergeLevelResult(prev, levelId, { completed: true, score, stars, noHint }));
    },
    [],
  );

  const resetProgress = useCallback(() => setProgress({}), []);

  return { progress, completeLevel, resetProgress };
}
