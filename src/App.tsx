import { useState, useEffect, useRef } from 'react';
import { HomeScreen } from './components/HomeScreen';
import { PracticeScreen } from './components/PracticeScreen';
import { CardCollection } from './components/CardCollection';
import { CardDrawAnimation } from './components/CardDrawAnimation';
import { LevelUpAnimation } from './components/LevelUpAnimation';
import { AchievementUnlocked } from './components/AchievementUnlocked';
import { SettingsPanel } from './components/SettingsPanel';
import { usePracticeSession } from './hooks/usePracticeSession';
import { playCorrect, playWrong, playSetComplete } from './utils/sounds';
import { ALL_CARDS } from './engine/cardCollection';
import './App.css';

type View = 'home' | 'practice' | 'collection';

function App() {
  const [view, setView] = useState<View>('home');
  const [showCardDraw, setShowCardDraw] = useState<string | null>(null);
  const [showCollection, setShowCollection] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  const {
    session,
    user,
    startSession,
    submitAnswer,
    continueSession,
    resetSession,
    currentQuestion,
    currentVariant,
    progress,
    streakReward,
    todayCompleted,
    newLevel,
    newAchievements,
    clearLevelUp,
    clearAchievements,
    applyMysteryCard,
  } = usePracticeSession();

  const prevSessionState = useRef<string>('idle');

  // Play sound on answer feedback
  useEffect(() => {
    if (prevSessionState.current === 'practicing' && session.state === 'reviewing') {
      const q = session.questions[session.currentIndex];
      if (q) {
        const isCorrect = session.results[q.id] === true;
        if (isCorrect) {
          playCorrect();
        } else {
          playWrong();
        }
      }
    }
    prevSessionState.current = session.state;
  }, [session.state, session.results, session.questions, session.currentIndex]);

  // Play set complete sound when session ends
  const prevSessionStateComplete = useRef<string>('idle');
  useEffect(() => {
    if (prevSessionStateComplete.current !== 'complete' && session.state === 'complete') {
      const lastCardId = Object.keys(user.cards).sort().at(-1);
      if (lastCardId) {
        const card = ALL_CARDS[lastCardId];
        if (card) {
          // Check if this was a set completion
          const setIds = card.set === 'add'
            ? Object.keys(ALL_CARDS).filter(id => id.startsWith('add-'))
            : Object.keys(ALL_CARDS).filter(id => id.startsWith('mul-'));
          const allOwned = setIds.every(id => id in user.cards);
          if (allOwned) {
            setTimeout(playSetComplete, 500);
          }
        }
      }
    }
    prevSessionStateComplete.current = session.state;
  }, [session.state, user.cards]);

  const handleStart = () => {
    startSession();
    setView('practice');
  };

  const handleQuit = () => {
    resetSession();
    setView('home');
  };

  const handleComplete = () => {
    const lastCardId = Object.keys(user.cards).sort().at(-1);
    if (lastCardId) {
      setShowCardDraw(lastCardId);
    }
    setView('home');
  };

  const handleCardDrawDone = () => {
    setShowCardDraw(null);
  };

  const handleOpenCollection = () => {
    setShowCollection(true);
  };

  const handleResetFromSettings = () => {
    setShowSettings(false);
    setView('home');
    // Reload the page to reset all state
    window.location.reload();
  };

  const handleApplyMysteryCard = (cardId: string) => {
    applyMysteryCard(cardId);
  };

  // Level-up overlay
  if (newLevel !== null) {
    return (
      <>
        <LevelUpAnimation newLevel={newLevel} onDone={clearLevelUp} />
        <HomeScreen
          user={user}
          streakReward={streakReward}
          todayCompleted={todayCompleted}
          onStart={handleStart}
          onOpenCollection={handleOpenCollection}
          onOpenSettings={() => setShowSettings(true)}
        />
        {showCollection && (
          <CardCollection
            user={user}
            onClose={() => setShowCollection(false)}
            newCardId={null}
            onUseMysteryCard={handleApplyMysteryCard}
          />
        )}
        {showSettings && (
          <SettingsPanel
            onClose={() => setShowSettings(false)}
            onReset={handleResetFromSettings}
          />
        )}
      </>
    );
  }

  // Achievement overlay
  if (newAchievements.length > 0) {
    return (
      <>
        <AchievementUnlocked achievementIds={newAchievements} onDone={clearAchievements} />
        <HomeScreen
          user={user}
          streakReward={streakReward}
          todayCompleted={todayCompleted}
          onStart={handleStart}
          onOpenCollection={handleOpenCollection}
          onOpenSettings={() => setShowSettings(true)}
        />
        {showCollection && (
          <CardCollection
            user={user}
            onClose={() => setShowCollection(false)}
            newCardId={null}
            onUseMysteryCard={handleApplyMysteryCard}
          />
        )}
        {showSettings && (
          <SettingsPanel
            onClose={() => setShowSettings(false)}
            onReset={handleResetFromSettings}
          />
        )}
      </>
    );
  }

  // Card draw overlay
  if (showCardDraw) {
    return (
      <>
        <CardDrawAnimation cardId={showCardDraw} onDone={handleCardDrawDone} />
        <HomeScreen
          user={user}
          streakReward={streakReward}
          todayCompleted={todayCompleted}
          onStart={handleStart}
          onOpenCollection={handleOpenCollection}
          onOpenSettings={() => setShowSettings(true)}
        />
        {showCollection && (
          <CardCollection
            user={user}
            onClose={() => setShowCollection(false)}
            newCardId={showCardDraw}
            onUseMysteryCard={handleApplyMysteryCard}
          />
        )}
        {showSettings && (
          <SettingsPanel
            onClose={() => setShowSettings(false)}
            onReset={handleResetFromSettings}
          />
        )}
      </>
    );
  }

  if (view === 'practice') {
    const result = currentQuestion
      ? (session.results[currentQuestion.id] ?? null)
      : null;

    const isPaused = currentVariant?.isPaused ?? false;

    return (
      <PracticeScreen
        question={currentQuestion!}
        variantState={currentVariant}
        progress={progress}
        sessionState={session.state as 'practicing' | 'reviewing' | 'complete'}
        result={result}
        isPaused={isPaused}
        onAnswer={submitAnswer}
        onContinue={() => {
          if (session.state === 'complete') {
            handleComplete();
          } else {
            continueSession();
          }
        }}
        onQuit={handleQuit}
      />
    );
  }

  return (
    <>
      <HomeScreen
        user={user}
        streakReward={streakReward}
        todayCompleted={todayCompleted}
        onStart={handleStart}
        onOpenCollection={handleOpenCollection}
        onOpenSettings={() => setShowSettings(true)}
      />
      {showCollection && (
        <CardCollection
          user={user}
          onClose={() => setShowCollection(false)}
          newCardId={null}
          onUseMysteryCard={handleApplyMysteryCard}
        />
      )}
      {showSettings && (
        <SettingsPanel
          onClose={() => setShowSettings(false)}
          onReset={handleResetFromSettings}
        />
      )}
    </>
  );
}

export default App;
