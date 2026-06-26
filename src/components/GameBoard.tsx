import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Heart, Clock, Sparkles, Undo2, RotateCcw, HelpCircle, Check, X, Volume2, VolumeX } from 'lucide-react';
import { GameMode, Animal } from '../types';
import { getOptionsForAnimal, scrambleWord } from '../data/animals';
import { audio } from '../utils/audio';

interface GameBoardProps {
  mode: GameMode;
  questions: Animal[];
  onGameFinished: (finalScore: number, answersHistory: any[]) => void;
  onExitToMenu: () => void;
  soundMuted: boolean;
  onToggleSound: () => void;
}

export default function GameBoard({
  mode,
  questions,
  onGameFinished,
  onExitToMenu,
  soundMuted,
  onToggleSound
}: GameBoardProps) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const currentAnimal = questions[currentIdx];

  // Game Stats
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [lives, setLives] = useState(3);
  const [timeRemaining, setTimeRemaining] = useState(15); // 15 seconds per question

  // Answer States
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswerRevealed, setIsAnswerRevealed] = useState(false);
  const [isCorrectAnswer, setIsCorrectAnswer] = useState(false);

  // Multiple Choice Options
  const [options, setOptions] = useState<string[]>([]);

  // Susun Huruf (Scrambled Letters) States
  const [scrambledPool, setScrambledPool] = useState<{ id: string; char: string; used: boolean }[]>([]);
  const [placedLetters, setPlacedLetters] = useState<{ poolId: string; char: string }[]>([]);
  const [shakeTarget, setShakeTarget] = useState(false);

  // Powerups / Hints
  const [hintUsed, setHintUsed] = useState(false);
  const [eliminatedOptions, setEliminatedOptions] = useState<string[]>([]);
  const [revealedIndexInScramble, setRevealedIndexInScramble] = useState<number[]>([]);

  // Timer Ref
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const isTransitioningRef = useRef(false);

  // History for final report
  const [history, setHistory] = useState<{ animalId: string; isCorrect: boolean; timeTaken: number }[]>([]);

  // Setup current question
  useEffect(() => {
    if (!currentAnimal) return;

    // Reset question-specific state
    setSelectedOption(null);
    setIsAnswerRevealed(false);
    setIsCorrectAnswer(false);
    setTimeRemaining(15);
    setHintUsed(false);
    setEliminatedOptions([]);
    setRevealedIndexInScramble([]);
    isTransitioningRef.current = false;

    if (mode === 'pilihan_ganda') {
      const generated = getOptionsForAnimal(currentAnimal);
      setOptions(generated);
    } else {
      // Susun Huruf setup
      const scrambled = scrambleWord(currentAnimal.name);
      setScrambledPool(
        scrambled.map((char, index) => ({
          id: `${currentAnimal.id}_${char}_${index}_${Math.random()}`,
          char,
          used: false
        }))
      );
      setPlacedLetters([]);
    }
  }, [currentIdx, currentAnimal, mode]);

  // Handle active game timer loop
  useEffect(() => {
    if (isAnswerRevealed || isGameOver()) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    timerRef.current = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          clearInterval(timerRef.current!);
          handleTimeOut();
          return 0;
        }

        // Play ticking clock sound
        audio.playTick(prev - 1);
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [currentIdx, isAnswerRevealed, lives]);

  const isGameOver = () => lives <= 0;

  // Handle Timeout
  const handleTimeOut = () => {
    if (isTransitioningRef.current) return;
    isTransitioningRef.current = true;

    audio.playIncorrect();
    setIsCorrectAnswer(false);
    setIsAnswerRevealed(true);
    setCombo(0);
    setLives((prev) => Math.max(0, prev - 1));

    // Record history
    setHistory((prev) => [
      ...prev,
      {
        animalId: currentAnimal.id,
        isCorrect: false,
        timeTaken: 15
      }
    ]);

    // Move to next after delay
    setTimeout(() => {
      goToNextQuestion(false);
    }, 3000);
  };

  // Check Multiple Choice Answer
  const handleOptionSelect = (optionName: string) => {
    if (isAnswerRevealed || isTransitioningRef.current) return;
    isTransitioningRef.current = true;

    setSelectedOption(optionName);
    const isCorrect = optionName.toLowerCase() === currentAnimal.name.toLowerCase();
    setIsCorrectAnswer(isCorrect);
    setIsAnswerRevealed(true);

    if (isCorrect) {
      audio.playCorrect();
      const timeTaken = 15 - timeRemaining;
      
      // Calculate Score
      const basePoints = 10;
      const speedBonus = Math.max(1, Math.floor(timeRemaining / 2));
      const comboBonus = Math.floor(combo * 1.5);
      const pointsEarned = basePoints + speedBonus + comboBonus;

      setScore((prev) => prev + pointsEarned);
      setCombo((prev) => prev + 1);

      setHistory((prev) => [
        ...prev,
        {
          animalId: currentAnimal.id,
          isCorrect: true,
          timeTaken
        }
      ]);
    } else {
      audio.playIncorrect();
      setCombo(0);
      setLives((prev) => Math.max(0, prev - 1));

      setHistory((prev) => [
        ...prev,
        {
          animalId: currentAnimal.id,
          isCorrect: false,
          timeTaken: 15 - timeRemaining
        }
      ]);
    }

    setTimeout(() => {
      goToNextQuestion(isCorrect);
    }, 2500);
  };

  // Susun Huruf: Add letter to placement
  const handleLetterClick = (poolItem: { id: string; char: string; used: boolean }) => {
    if (isAnswerRevealed || poolItem.used) return;

    audio.playClick();

    // Mark as used in pool
    setScrambledPool((prev) =>
      prev.map((item) => (item.id === poolItem.id ? { ...item, used: true } : item))
    );

    // Place letter
    const updatedPlaced = [...placedLetters, { poolId: poolItem.id, char: poolItem.char }];
    setPlacedLetters(updatedPlaced);

    // Auto verify once ALL letters are placed
    const cleanTargetLength = currentAnimal.name.toUpperCase().replace(/\s/g, '').length;
    if (updatedPlaced.length === cleanTargetLength) {
      verifyAnagramAnswer(updatedPlaced);
    }
  };

  // Susun Huruf: Remove placed letter
  const handleRemovePlacedLetter = (index: number) => {
    if (isAnswerRevealed) return;

    audio.playClick();
    const target = placedLetters[index];
    if (!target) return;

    // Put back to pool
    setScrambledPool((prev) =>
      prev.map((item) => (item.id === target.poolId ? { ...item, used: false } : item))
    );

    // Remove from placed
    setPlacedLetters((prev) => prev.filter((_, i) => i !== index));
  };

  // Susun Huruf: Undo last placed letter
  const handleUndoLetter = () => {
    if (placedLetters.length === 0 || isAnswerRevealed) return;
    handleRemovePlacedLetter(placedLetters.length - 1);
  };

  // Susun Huruf: Reset all letters
  const handleResetLetters = () => {
    if (placedLetters.length === 0 || isAnswerRevealed) return;
    audio.playClick();
    setScrambledPool((prev) => prev.map((item) => ({ ...item, used: false })));
    setPlacedLetters([]);
  };

  // Susun Huruf: Verification
  const verifyAnagramAnswer = (lettersToCheck: { poolId: string; char: string }[]) => {
    if (isTransitioningRef.current) return;

    const answerString = lettersToCheck.map((l) => l.char).join('');
    const targetString = currentAnimal.name.toUpperCase().replace(/\s/g, '');

    if (answerString === targetString) {
      isTransitioningRef.current = true;
      setIsCorrectAnswer(true);
      setIsAnswerRevealed(true);
      audio.playCorrect();

      const timeTaken = 15 - timeRemaining;
      const basePoints = 15; // Susun Huruf is harder
      const speedBonus = Math.max(1, Math.floor(timeRemaining / 1.5));
      const comboBonus = Math.floor(combo * 2);
      const pointsEarned = basePoints + speedBonus + comboBonus;

      setScore((prev) => prev + pointsEarned);
      setCombo((prev) => prev + 1);

      setHistory((prev) => [
        ...prev,
        {
          animalId: currentAnimal.id,
          isCorrect: true,
          timeTaken
        }
      ]);

      setTimeout(() => {
        goToNextQuestion(true);
      }, 2500);
    } else {
      // Incorrect guess but time is still running
      audio.playIncorrect();
      setShakeTarget(true);
      setTimeout(() => setShakeTarget(false), 500);

      // Flash incorrect animation, then clear so they can try again!
      // But they lose 1 second of time as a soft penalty.
      setTimeRemaining((t) => Math.max(1, t - 2));
      
      // Clear placed letters to let them retry
      setScrambledPool((prev) => prev.map((item) => ({ ...item, used: false })));
      setPlacedLetters([]);
    }
  };

  // Move to next question or complete game
  const goToNextQuestion = (lastWasCorrect: boolean) => {
    const nextIdx = currentIdx + 1;

    // Check if game over conditions are met
    // (If lives <= 0, game over handles itself immediately. If we are at the last question, we finish)
    if (lives <= (lastWasCorrect ? 0 : 1) || nextIdx >= questions.length) {
      if (timerRef.current) clearInterval(timerRef.current);
      // Ensure we pass final updated lives/score correctly
      const finalLives = lastWasCorrect ? lives : Math.max(0, lives - 1);
      setTimeout(() => {
        onGameFinished(score, [
          ...history
        ]);
      }, 500);
    } else {
      setCurrentIdx(nextIdx);
    }
  };

  // Powerup / Hint handlers
  const usePowerup = () => {
    if (hintUsed || isAnswerRevealed) return;
    audio.playClick();
    setHintUsed(true);

    if (mode === 'pilihan_ganda') {
      // 50:50 powerup: Eliminate 2 wrong options
      const incorrectOptions = options.filter(
        (opt) => opt.toLowerCase() !== currentAnimal.name.toLowerCase()
      );
      const shuffledIncorrect = [...incorrectOptions].sort(() => 0.5 - Math.random());
      const toEliminate = shuffledIncorrect.slice(0, 2);
      setEliminatedOptions(toEliminate);
    } else {
      // Reveal the first letter of the scrambled word
      const targetString = currentAnimal.name.toUpperCase().replace(/\s/g, '');
      const firstChar = targetString[0];
      
      // Auto-place the first letter in correct position
      const correctPoolItem = scrambledPool.find((item) => item.char === firstChar && !item.used);
      if (correctPoolItem) {
        handleLetterClick(correctPoolItem);
      }
    }
  };

  return (
    <div className="relative min-h-screen flex flex-col items-center bg-slate-50 text-slate-800 overflow-hidden px-4 py-6 select-none font-sans">
      
      {/* Top Header / Stats Bar */}
      <div className="w-full max-w-md flex flex-col gap-3.5 z-10">
        
        {/* Row 1: Back to Menu & Sound */}
        <div className="flex items-center justify-between">
          <button
            id="exit-game-btn"
            onClick={() => {
              audio.playClick();
              if (window.confirm('Apakah kamu yakin ingin keluar ke Menu Utama? Kemajuan game saat ini akan hilang.')) {
                onExitToMenu();
              }
            }}
            className="px-4 py-2 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 rounded-full font-bold text-xs shadow-sm border border-slate-200 cursor-pointer transition-all active:scale-95"
          >
            ← Keluar
          </button>

          {/* Mode Indicator Badge */}
          <div className="px-3.5 py-1.5 bg-slate-200/80 text-slate-700 rounded-full font-bold text-[10px] uppercase tracking-widest border border-slate-300/30">
            {mode === 'pilihan_ganda' ? '🧩 PILIHAN GANDA' : '🔤 SUSUN HURUF'}
          </div>

          <button
            id="sound-toggle-game-btn"
            onClick={() => {
              onToggleSound();
              if (soundMuted) setTimeout(() => audio.playClick(), 50);
            }}
            className="p-2.5 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 rounded-full shadow-sm border border-slate-200 transition-all cursor-pointer"
          >
            {soundMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>
        </div>

        {/* Row 2: Score, Combo, Hearts, Progress */}
        <div className="grid grid-cols-3 items-center bg-white rounded-2xl p-4 shadow-sm border border-slate-200">
          
          {/* Score & Combo */}
          <div className="flex flex-col text-left">
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">SKOR</span>
            <div className="flex items-baseline gap-1 mt-0.5">
              <span className="text-2xl font-black text-slate-800 tracking-tight">{score}</span>
              <AnimatePresence>
                {combo > 1 && (
                  <motion.span
                    initial={{ scale: 0.5, opacity: 0 }}
                    animate={{ scale: [1.3, 1], opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="text-[9px] font-black text-indigo-600 flex items-center bg-indigo-50 px-1.5 py-0.5 rounded-md ml-1.5"
                  >
                    {combo}x 🔥
                  </motion.span>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Timer Display */}
          <div className="flex flex-col items-center justify-center relative">
            <div className="relative w-12 h-12 flex items-center justify-center">
              {/* Circular progress background */}
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="24"
                  cy="24"
                  r="20"
                  className="stroke-slate-100 fill-none"
                  strokeWidth="3.5"
                />
                <motion.circle
                  cx="24"
                  cy="24"
                  r="20"
                  className={`fill-none ${
                    timeRemaining > 8
                      ? 'stroke-indigo-600'
                      : timeRemaining > 4
                      ? 'stroke-amber-500'
                      : 'stroke-red-500'
                  }`}
                  strokeWidth="3.5"
                  strokeDasharray={`${2 * Math.PI * 20}`}
                  animate={{
                    strokeDashoffset: (1 - timeRemaining / 15) * (2 * Math.PI * 20)
                  }}
                  transition={{ ease: 'linear', duration: 1 }}
                />
              </svg>
              <div className="absolute flex flex-col items-center">
                <span className={`text-xs font-black tracking-tighter ${timeRemaining <= 5 ? 'text-red-500 animate-pulse' : 'text-slate-800'}`}>
                  {timeRemaining}s
                </span>
              </div>
            </div>
          </div>

          {/* Hearts / Lives */}
          <div className="flex flex-col items-end">
            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-1">NYAWA</span>
            <div className="flex gap-1">
              {[1, 2, 3].map((heartNum) => (
                <AnimatePresence key={heartNum}>
                  {lives >= heartNum ? (
                    <motion.div
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      exit={{ scale: [1.4, 0], opacity: 0, rotate: [0, 45] }}
                      transition={{ type: 'spring', stiffness: 300, damping: 15 }}
                    >
                      <Heart className="w-5 h-5 text-indigo-600 fill-indigo-600 filter drop-shadow-sm" />
                    </motion.div>
                  ) : (
                    <div className="w-5 h-5 flex items-center justify-center">
                      <Heart className="w-5 h-5 text-slate-200" />
                    </div>
                  )}
                </AnimatePresence>
              ))}
            </div>
          </div>

        </div>

        {/* Progress Text Tracker */}
        <div className="flex justify-between items-center px-1 text-[10px] uppercase tracking-wider text-slate-400 font-bold">
          <span>Tebakan Ke: <span className="text-slate-700 font-black">{currentIdx + 1}</span> / {questions.length}</span>
          <span>Sisa Nyawa: <span className="text-indigo-600 font-black">{lives}</span></span>
        </div>

      </div>

      {/* Main Question Card Area */}
      <div className="w-full max-w-md my-auto py-4 z-10 flex flex-col items-center justify-center">
        
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIdx}
            initial={{ x: 100, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: -100, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 200, damping: 20 }}
            className={`w-full bg-white rounded-[2rem] p-6 shadow-xl shadow-slate-100/40 border flex flex-col items-center text-center relative ${
              isAnswerRevealed
                ? isCorrectAnswer
                  ? 'border-emerald-500 bg-emerald-50/10'
                  : 'border-rose-500 bg-rose-50/10'
                : 'border-slate-200'
            }`}
          >
            
            {/* Category Tag */}
            <div className="px-3 py-1 bg-slate-100 rounded-full text-[9px] font-bold tracking-widest text-slate-500 uppercase border border-slate-200/50 mb-4">
              🌴 {currentAnimal?.category}
            </div>

            {/* Main Visual Clue (Big Emoji Box) */}
            <div className="relative mb-5">
              <motion.div
                animate={isAnswerRevealed ? {
                  scale: [1, 1.15, 1],
                  rotate: isCorrectAnswer ? [0, 10, -10, 0] : [0, -5, 5, 0]
                } : {}}
                transition={{ duration: 0.5 }}
                className={`w-28 h-28 md:w-32 md:h-32 rounded-[2rem] flex items-center justify-center shadow-sm text-7xl select-none relative z-10 border ${
                  isAnswerRevealed
                    ? isCorrectAnswer
                      ? 'bg-emerald-50 border-emerald-100'
                      : 'bg-rose-50 border-rose-100'
                    : 'bg-slate-50 border-slate-100'
                }`}
              >
                {currentAnimal?.emoji}
              </motion.div>

              {/* Decorative sparkles on correct answer */}
              {isAnswerRevealed && isCorrectAnswer && (
                <div className="absolute inset-0 z-0">
                  <motion.span animate={{ scale: [0.5, 1.5, 0], opacity: [0, 1, 0], x: [-15, -45], y: [-15, -35] }} transition={{ duration: 0.8 }} className="absolute text-xl">✨</motion.span>
                  <motion.span animate={{ scale: [0.5, 1.5, 0], opacity: [0, 1, 0], x: [15, 45], y: [-15, -35] }} transition={{ duration: 0.8 }} className="absolute text-xl">✨</motion.span>
                  <motion.span animate={{ scale: [0.5, 1.5, 0], opacity: [0, 1, 0], x: [-20, -50], y: [15, 35] }} transition={{ duration: 0.8 }} className="absolute text-xl">✨</motion.span>
                  <motion.span animate={{ scale: [0.5, 1.5, 0], opacity: [0, 1, 0], x: [20, 50], y: [15, 35] }} transition={{ duration: 0.8 }} className="absolute text-xl">✨</motion.span>
                </div>
              )}
            </div>

            {/* Clue Riddle Clue Text */}
            <div className="bg-slate-50 rounded-2xl p-4.5 border border-slate-200/50 w-full mb-6 text-left">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-1">PETUNJUK HEWAN</span>
              <p className="text-sm md:text-base text-slate-700 font-bold leading-relaxed font-sans">
                "{currentAnimal?.hint}"
              </p>
            </div>

            {/* Answer Display (When Revealed) */}
            <AnimatePresence>
              {isAnswerRevealed && (
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0 }}
                  className="mb-4 text-center z-10"
                >
                  <div className={`flex items-center justify-center gap-1.5 font-sans font-extrabold text-sm ${isCorrectAnswer ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {isCorrectAnswer ? (
                      <>
                        <Check className="w-4 h-4 stroke-[3px]" />
                        <span>JAWABAN TEPAT!</span>
                      </>
                    ) : (
                      <>
                        <X className="w-4 h-4 stroke-[3px]" />
                        <span>WAKTU HABIS / SALAH!</span>
                      </>
                    )}
                  </div>
                  <div className="text-2xl font-extrabold tracking-tight text-slate-800 mt-1">
                    {currentAnimal.name} <span className="text-xs font-semibold text-slate-400 font-sans italic">({currentAnimal.englishName})</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* INTERACTIVE CONTROLS SECTION */}
            <div className="w-full z-10 mt-2">
              
              {/* GAMEPLAY MODE 1: PILIHAN GANDA */}
              {mode === 'pilihan_ganda' && (
                <div className="grid grid-cols-2 gap-3 w-full">
                  {options.map((option, idx) => {
                    const isSelected = selectedOption === option;
                    const isCorrectOption = option.toLowerCase() === currentAnimal.name.toLowerCase();
                    const isEliminated = eliminatedOptions.includes(option);

                    let btnClass = "bg-white hover:bg-slate-50 text-slate-800 border-slate-200 hover:border-indigo-600/50";
                    if (isAnswerRevealed) {
                      if (isCorrectOption) {
                        btnClass = "bg-emerald-500 text-white border-emerald-600 shadow-md shadow-emerald-100";
                      } else if (isSelected) {
                        btnClass = "bg-rose-500 text-white border-rose-600 shadow-md shadow-rose-100";
                      } else {
                        btnClass = "bg-slate-100 text-slate-400 border-slate-200 opacity-60";
                      }
                    } else if (isEliminated) {
                      btnClass = "bg-slate-50 text-slate-300 border-slate-100 opacity-20 pointer-events-none";
                    }

                    return (
                      <button
                        key={idx}
                        id={`option-${idx}`}
                        disabled={isAnswerRevealed || isEliminated}
                        onClick={() => handleOptionSelect(option)}
                        className={`py-4 px-3 rounded-2xl border font-bold text-xs md:text-sm shadow-sm transition-all text-center flex items-center justify-center cursor-pointer min-h-[58px] ${btnClass} ${
                          !isAnswerRevealed && !isEliminated ? 'hover:-translate-y-0.5 active:translate-y-0 active:scale-98' : ''
                        }`}
                      >
                        {isAnswerRevealed && isCorrectOption && <Check className="w-3.5 h-3.5 mr-1 shrink-0" />}
                        {isAnswerRevealed && isSelected && !isCorrectOption && <X className="w-3.5 h-3.5 mr-1 shrink-0" />}
                        <span>{option}</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* GAMEPLAY MODE 2: SUSUN HURUF */}
              {mode === 'susun_huruf' && (
                <div className="flex flex-col items-center w-full gap-5">
                  
                  {/* Targets Slots */}
                  <div
                    className={`flex flex-wrap justify-center gap-1.5 min-h-[50px] w-full p-2 bg-slate-50 rounded-2xl border border-slate-200 ${
                      shakeTarget ? 'animate-shake' : ''
                    }`}
                  >
                    {currentAnimal.name
                      .replace(/\s/g, '')
                      .split('')
                      .map((_, i) => {
                        const placed = placedLetters[i];
                        return (
                          <motion.div
                            key={i}
                            layoutId={placed ? placed.poolId : `slot_${i}`}
                            onClick={() => placed && handleRemovePlacedLetter(i)}
                            className={`w-9 h-11 md:w-10 md:h-12 rounded-xl border flex items-center justify-center font-sans font-extrabold text-lg md:text-xl transition-all shadow-sm cursor-pointer ${
                              placed
                                ? isAnswerRevealed
                                  ? isCorrectAnswer
                                    ? 'bg-emerald-500 border-emerald-600 text-white shadow-md shadow-emerald-100'
                                    : 'bg-rose-500 border-rose-600 text-white shadow-md shadow-rose-100'
                                  : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-800 hover:-translate-y-0.5'
                                : 'border-dashed border-slate-300 bg-white text-transparent'
                            }`}
                          >
                            {placed?.char || ''}
                          </motion.div>
                        );
                      })}
                  </div>

                  {/* Scrambled Character Pools */}
                  <div className="flex flex-wrap justify-center gap-2 max-w-sm mt-1">
                    {scrambledPool.map((item) => (
                      <motion.button
                        key={item.id}
                        disabled={item.used || isAnswerRevealed}
                        onClick={() => handleLetterClick(item)}
                        className={`w-9 h-11 md:w-10 md:h-12 rounded-xl flex items-center justify-center font-sans font-extrabold text-lg shadow-sm cursor-pointer transition-all border ${
                          item.used
                            ? 'bg-slate-100 border-slate-200 text-slate-300 pointer-events-none scale-90 translate-y-0.5 shadow-none'
                            : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700 active:scale-95'
                        }`}
                      >
                        {item.char}
                      </motion.button>
                    ))}
                  </div>

                  {/* Helpers Rows (Undo, Reset) */}
                  <div className="flex justify-center gap-2.5 w-full mt-1.5">
                    <button
                      id="undo-btn"
                      disabled={placedLetters.length === 0 || isAnswerRevealed}
                      onClick={handleUndoLetter}
                      className="px-4 py-2 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-700 rounded-xl font-bold text-xs flex items-center gap-1 shadow-sm border border-slate-200 cursor-pointer disabled:pointer-events-none transition-all"
                    >
                      <Undo2 className="w-3.5 h-3.5" />
                      Hapus Satu
                    </button>

                    <button
                      id="reset-btn"
                      disabled={placedLetters.length === 0 || isAnswerRevealed}
                      onClick={handleResetLetters}
                      className="px-4 py-2 bg-slate-100 hover:bg-slate-200 disabled:opacity-40 text-slate-700 rounded-xl font-bold text-xs flex items-center gap-1 shadow-sm border border-slate-200 cursor-pointer disabled:pointer-events-none transition-all"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Ulang Semua
                    </button>
                  </div>

                </div>
              )}

            </div>

          </motion.div>
        </AnimatePresence>

      </div>

      {/* Powerups & Hints Area */}
      <div className="w-full max-w-md mt-auto z-10">
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-sm flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-slate-50 border border-slate-200 rounded-xl">
              <HelpCircle className="w-5 h-5 text-slate-400" />
            </div>
            <div className="text-left">
              <div className="font-bold text-xs text-slate-800">Butuh Bantuan?</div>
              <div className="text-xxs text-slate-400 font-semibold uppercase mt-0.5">Sekali per hewan</div>
            </div>
          </div>

          <button
            id="hint-powerup-btn"
            disabled={hintUsed || isAnswerRevealed}
            onClick={usePowerup}
            className={`py-2.5 px-4 rounded-xl font-bold text-[10px] uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer border ${
              hintUsed || isAnswerRevealed
                ? 'bg-slate-50 border-slate-100 text-slate-400 shadow-none cursor-not-allowed'
                : 'bg-slate-900 hover:bg-slate-800 border-slate-950 text-white shadow-sm active:scale-95'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>{mode === 'pilihan_ganda' ? 'Eliminasi 50:50' : 'Buka Huruf Depan'}</span>
          </button>
        </div>
      </div>

    </div>
  );
}
