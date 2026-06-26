import React, { useState, useEffect } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { GameMode, Animal } from './types';
import { getRandomAnimals } from './data/animals';
import { audio } from './utils/audio';

import MainMenu from './components/MainMenu';
import GameBoard from './components/GameBoard';
import GameOver from './components/GameOver';

type GameStage = 'menu' | 'playing' | 'gameover';

export default function App() {
  const [stage, setStage] = useState<GameStage>('menu');
  const [mode, setMode] = useState<GameMode>('pilihan_ganda');
  const [questions, setQuestions] = useState<Animal[]>([]);
  const [soundMuted, setSoundMuted] = useState(false);
  
  // Post-game summaries
  const [finalScore, setFinalScore] = useState(0);
  const [answersHistory, setAnswersHistory] = useState<{ animalId: string; isCorrect: boolean; timeTaken: number }[]>([]);

  // Sync mute setting from localStorage on load
  useEffect(() => {
    const savedMuted = localStorage.getItem('tebak_hewan_muted');
    if (savedMuted === 'true') {
      setSoundMuted(true);
      audio.setMuted(true);
    } else {
      setSoundMuted(false);
      audio.setMuted(false);
    }
  }, []);

  // Handle sound toggle
  const handleToggleSound = () => {
    const nextState = !soundMuted;
    setSoundMuted(nextState);
    audio.setMuted(nextState);
    localStorage.setItem('tebak_hewan_muted', String(nextState));
  };

  // Start new game
  const handleStartGame = (selectedMode: GameMode) => {
    setMode(selectedMode);
    // Get 10 random animals for this game
    const selectedQuestions = getRandomAnimals(10);
    setQuestions(selectedQuestions);
    setStage('playing');
  };

  // Handle active game completion
  const handleGameFinished = (score: number, history: any[]) => {
    setFinalScore(score);
    setAnswersHistory(history);
    setStage('gameover');
  };

  // Reset/Replay
  const handleRestartGame = () => {
    const selectedQuestions = getRandomAnimals(10);
    setQuestions(selectedQuestions);
    setStage('playing');
  };

  // Go back to Menu
  const handleExitToMenu = () => {
    setStage('menu');
  };

  return (
    <div className="w-full min-h-screen bg-amber-50">
      <AnimatePresence mode="wait">
        {stage === 'menu' && (
          <motion.div
            key="menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="w-full h-full"
          >
            <MainMenu
              onStartGame={handleStartGame}
              soundMuted={soundMuted}
              onToggleSound={handleToggleSound}
            />
          </motion.div>
        )}

        {stage === 'playing' && (
          <motion.div
            key="playing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="w-full h-full"
          >
            <GameBoard
              mode={mode}
              questions={questions}
              onGameFinished={handleGameFinished}
              onExitToMenu={handleExitToMenu}
              soundMuted={soundMuted}
              onToggleSound={handleToggleSound}
            />
          </motion.div>
        )}

        {stage === 'gameover' && (
          <motion.div
            key="gameover"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="w-full h-full"
          >
            <GameOver
              score={finalScore}
              mode={mode}
              answersHistory={answersHistory}
              onRestartGame={handleRestartGame}
              onExitToMenu={handleExitToMenu}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
