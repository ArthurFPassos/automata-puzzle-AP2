import { useState, useCallback } from 'react';
import type { ProgressMap, LevelProgress } from '@/types';
import { loadProgress, saveProgress, mergeProgress } from '@/utils/progress';

export function useProgress() {
  const [progress, setProgress] = useState<ProgressMap>(loadProgress);

  const completeLevel = useCallback(
    (levelId: number, entry: LevelProgress): ProgressMap => {
      let next: ProgressMap = {};
      setProgress(prev => {
        next = mergeProgress(prev, levelId, entry);
        saveProgress(next);
        return next;
      });
      return next;
    },
    [],
  );

  const resetProgress = useCallback(() => {
    setProgress({});
    saveProgress({});
  }, []);

  return { progress, completeLevel, resetProgress };
}
