import { useState, useCallback } from 'react';
import type { Screen, Achievement } from '@/types';
import { ACHIEVEMENTS } from '@/data/achievements';
import { useProgress } from '@/hooks/useProgress';
import { totalStars, totalCompleted } from '@/utils/progress';
import { AchievementPopup } from '@/components/AchievementPopup';
import { SplashScreen }      from '@/screens/SplashScreen';
import { WorldScreen }        from '@/screens/WorldScreen';
import { LevelScreen }        from '@/screens/LevelScreen';
import { GameScreen }         from '@/screens/GameScreen';
import { AchievementsScreen } from '@/screens/AchievementsScreen';
import { GDDScreen }          from '@/screens/GDDScreen';

export default function App() {
  const { progress, completeLevel } = useProgress();

  const [screen,        setScreen]        = useState<Screen>('splash');
  const [selectedWorld, setSelectedWorld] = useState<number>(1);
  const [selectedLevel, setSelectedLevel] = useState<number>(1);
  const [achPopup,      setAchPopup]      = useState<Achievement | null>(null);

  const goTo = useCallback((s: Screen) => setScreen(s), []);

  const selectWorld = useCallback((id: number) => {
    setSelectedWorld(id);
    goTo('levels');
  }, [goTo]);

  const selectLevel = useCallback((id: number) => {
    setSelectedLevel(id);
    goTo('game');
  }, [goTo]);

  const handleComplete = useCallback(
    (id: number, stars: number, score: number, noHint: boolean) => {
      const updated = completeLevel(id, { completed: true, stars, score, noHint });
      const newAch = ACHIEVEMENTS.find(
        a => !a.req(progress) && a.req(updated),
      );
      if (newAch) {
        setTimeout(() => setAchPopup(newAch), 1600);
      }
    },
    [completeLevel, progress],
  );

  return (
    <div className="max-w-md mx-auto min-h-screen relative">
      {achPopup && (
        <AchievementPopup
          achievement={achPopup}
          onDone={() => setAchPopup(null)}
        />
      )}

      {screen === 'splash' && (
        <SplashScreen
          onPlay={() => goTo('worlds')}
          totalStars={totalStars(progress)}
          totalCompleted={totalCompleted(progress)}
        />
      )}
      {screen === 'worlds' && (
        <WorldScreen
          progress={progress}
          onSelectWorld={selectWorld}
          onBack={() => goTo('splash')}
          onAchievements={() => goTo('achievements')}
          onGDD={() => goTo('gdd')}
        />
      )}
      {screen === 'levels' && (
        <LevelScreen
          worldId={selectedWorld}
          progress={progress}
          onSelectLevel={selectLevel}
          onBack={() => goTo('worlds')}
        />
      )}
      {screen === 'game' && (
        <GameScreen
          levelId={selectedLevel}
          progress={progress}
          onComplete={handleComplete}
          onBack={() => goTo('levels')}
        />
      )}
      {screen === 'achievements' && (
        <AchievementsScreen
          progress={progress}
          onBack={() => goTo('worlds')}
        />
      )}
      {screen === 'gdd' && (
        <GDDScreen
          onBack={() => goTo('worlds')}
        />
      )}
    </div>
  );
}
