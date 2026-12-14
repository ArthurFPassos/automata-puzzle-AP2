import { useCallback, useState } from 'react';
import type { Achievement, Screen } from '@/types';
import { ALL_LEVELS, getLevelsByWorld } from '@/data/levels';
import { WORLDS } from '@/data/worlds';
import { ACHIEVEMENTS, unlockedAchievementIds } from '@/data/achievements';
import { MenuScreen }             from '@/screens/MenuScreen';
import { SplashScreen }           from '@/screens/SplashScreen';
import { LevelScreen }            from '@/screens/LevelScreen';
import { GameScreen }             from '@/screens/GameScreen';
import { AchievementsScreen }     from '@/screens/AchievementsScreen';
import { FlashcardLibraryScreen } from '@/screens/FlashcardLibraryScreen';
import { TrainingModeScreen }     from '@/screens/TrainingModeScreen';
import { AchievementPopup }       from '@/components/AchievementPopup';
import { useProgress }            from '@/hooks/useProgress';
import { mergeLevelResult }       from '@/utils/progress';
import { isLevelUnlocked, nextLevelOf } from '@/utils/unlock';

export default function App() {
  const [screen, setScreen]   = useState<Screen>('menu');
  const [history, setHistory] = useState<Screen[]>([]);
  const [activeWorldId, setActiveWorldId] = useState(WORLDS[0].id);
  const [activeLevelId, setActiveLevelId] = useState<number | null>(null);
  const [runId, setRunId] = useState(0); // muda para reiniciar a mesma fase
  const [popups, setPopups] = useState<Achievement[]>([]);
  const { progress, completeLevel, resetProgress } = useProgress();

  const activeLevel = ALL_LEVELS.find(l => l.id === activeLevelId) ?? null;
  const activeWorld = WORLDS.find(w => w.id === activeWorldId) ?? WORLDS[0];

  // ── Navegação com histórico: "←" volta para a tela de onde o aluno veio ──
  const navigate = (to: Screen) => {
    if (to === screen) return;
    setHistory([...history, screen]);
    setScreen(to);
  };

  const goBack = () => {
    setScreen(history[history.length - 1] ?? 'menu');
    setHistory(history.slice(0, -1));
  };

  const handleSelectWorld = (worldId: number) => {
    setActiveWorldId(worldId);
    navigate('levels');
  };

  const handleSelectLevel = (levelId: number) => {
    setActiveLevelId(levelId);
    navigate('game');
  };

  // Salva assim que a fase é concluída e anuncia conquistas novas.
  const handleComplete = (levelId: number, score: number, stars: number, noHint: boolean) => {
    const before = new Set(unlockedAchievementIds(progress));
    const after = mergeLevelResult(progress, levelId, { completed: true, score, stars, noHint });
    const fresh = ACHIEVEMENTS.filter(a => a.req(after) && !before.has(a.id));
    completeLevel(levelId, score, stars, noHint);
    if (fresh.length > 0) setPopups(prev => [...prev, ...fresh]);
  };

  const nextLevel = activeLevel ? nextLevelOf(activeLevel.id) : null;
  const canGoNext = !!nextLevel && isLevelUnlocked(nextLevel, progress);

  const handleNext = () => {
    if (!nextLevel) return;
    setActiveWorldId(nextLevel.world);
    setActiveLevelId(nextLevel.id);
    setRunId(r => r + 1);
  };

  const dismissPopup = useCallback(() => setPopups(prev => prev.slice(1)), []);

  return (
    <>
      {screen === 'menu' && (
        <MenuScreen
          progress={progress}
          onNavigate={navigate}
          onResetProgress={resetProgress}
        />
      )}
      {screen === 'worlds' && (
        <SplashScreen
          worlds={WORLDS}
          progress={progress}
          onSelectWorld={handleSelectWorld}
          onNavigate={navigate}
          onBack={goBack}
        />
      )}
      {screen === 'levels' && (
        <LevelScreen
          world={activeWorld}
          levels={getLevelsByWorld(activeWorldId)}
          progress={progress}
          onSelectLevel={handleSelectLevel}
          onBack={goBack}
        />
      )}
      {screen === 'game' && activeLevel && (
        <GameScreen
          key={`${activeLevel.id}-${runId}`}
          level={activeLevel}
          world={WORLDS.find(w => w.id === activeLevel.world) ?? activeWorld}
          onComplete={handleComplete}
          onNext={canGoNext ? handleNext : undefined}
          onReplay={() => setRunId(r => r + 1)}
          onBack={goBack}
        />
      )}
      {screen === 'achievements' && (
        <AchievementsScreen progress={progress} onBack={goBack} />
      )}
      {screen === 'flashcards' && (
        <FlashcardLibraryScreen onNavigate={navigate} onBack={goBack} />
      )}
      {screen === 'training' && (
        <TrainingModeScreen onBack={goBack} />
      )}

      {popups[0] && (
        <AchievementPopup key={popups[0].id} achievement={popups[0]} onDone={dismissPopup} />
      )}
    </>
  );
}
