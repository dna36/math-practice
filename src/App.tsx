import { useState } from 'react';
import { HomeScreen } from './components/HomeScreen';
import { PracticeScreen } from './components/PracticeScreen';
import { CardCollection } from './components/CardCollection';
import { CardDrawAnimation } from './components/CardDrawAnimation';
import { usePracticeSession } from './hooks/usePracticeSession';
import './App.css';

type View = 'home' | 'practice' | 'collection';

function App() {
  const [view, setView] = useState<View>('home');
  const [showCardDraw, setShowCardDraw] = useState<string | null>(null);
  const [showCollection, setShowCollection] = useState(false);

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
  } = usePracticeSession();

  const handleStart = () => {
    startSession();
    setView('practice');
  };

  const handleQuit = () => {
    resetSession();
    setView('home');
  };

  const handleComplete = () => {
    // Card was drawn in the hook, check if new card
    const lastCardId = Object.keys(user.cards).sort()[Object.keys(user.cards).length - 1];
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
        />
        {showCollection && (
          <CardCollection
            user={user}
            onClose={() => setShowCollection(false)}
            newCardId={showCardDraw}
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
      />
      {showCollection && (
        <CardCollection
          user={user}
          onClose={() => setShowCollection(false)}
          newCardId={null}
        />
      )}
    </>
  );
}

export default App;
