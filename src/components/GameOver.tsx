import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Trophy, RotateCcw, Home, Award, Sparkles, ThumbsUp, CheckCircle, XCircle, ChevronRight, Share2 } from 'lucide-react';
import { GameMode, HighScore, Animal } from '../types';
import { ANIMALS } from '../data/animals';
import { audio } from '../utils/audio';

interface GameOverProps {
  score: number;
  mode: GameMode;
  answersHistory: { animalId: string; isCorrect: boolean; timeTaken: number }[];
  onRestartGame: () => void;
  onExitToMenu: () => void;
}

export default function GameOver({
  score,
  mode,
  answersHistory,
  onRestartGame,
  onExitToMenu
}: GameOverProps) {
  const [name, setName] = useState('');
  const [isSaved, setIsSaved] = useState(false);
  const [personalBest, setPersonalBest] = useState<number | null>(null);

  const correctAnswersCount = answersHistory.filter((item) => item.isCorrect).length;
  const totalQuestions = answersHistory.length;
  const accuracy = totalQuestions > 0 ? Math.round((correctAnswersCount / totalQuestions) * 100) : 0;

  useEffect(() => {
    // Play Game Over sound
    audio.playGameOver();

    // Check if score is a new personal best for this mode
    const rawScores = localStorage.getItem('tebak_hewan_highscores');
    if (rawScores) {
      try {
        const scores: HighScore[] = JSON.parse(rawScores);
        const modeScores = scores.filter((s) => s.mode === mode);
        if (modeScores.length > 0) {
          const maxScore = Math.max(...modeScores.map((s) => s.score));
          setPersonalBest(maxScore);
        } else {
          setPersonalBest(0);
        }
      } catch (e) {
        console.error(e);
      }
    } else {
      setPersonalBest(0);
    }
  }, [score, mode]);

  const handleSaveScore = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    audio.playClick();
    const newScore: HighScore = {
      name: name.trim(),
      score,
      mode,
      date: new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })
    };

    const rawScores = localStorage.getItem('tebak_hewan_highscores');
    let scores: HighScore[] = [];

    if (rawScores) {
      try {
        scores = JSON.parse(rawScores);
      } catch (e) {
        console.error(e);
      }
    }

    scores.push(newScore);
    localStorage.setItem('tebak_hewan_highscores', JSON.stringify(scores));
    setIsSaved(true);
    audio.playVictory();

    // Update personal best display
    const modeScores = scores.filter((s) => s.mode === mode);
    const maxScore = Math.max(...modeScores.map((s) => s.score));
    setPersonalBest(maxScore);
  };

  const getEncouragement = () => {
    if (accuracy >= 90) return { title: 'Luar Biasa!', text: 'Kamu adalah Ahli Satwa Sejati! Pengetahuanmu sungguh mengagumkan.', emoji: '👑' };
    if (accuracy >= 70) return { title: 'Hebat Sekali!', text: 'Pengetahuan hewanmu sangat luas! Tingkatkan lagi sedikit untuk skor sempurna.', emoji: '🌟' };
    if (accuracy >= 40) return { title: 'Cukup Baik!', text: 'Hasil yang lumayan! Mari bermain lagi untuk mengenal lebih banyak satwa.', emoji: '👍' };
    return { title: 'Ayo Coba Lagi!', text: 'Jangan berkecil hati! Semakin sering kamu bermain, semakin hafal nama-nama hewan.', emoji: '☘️' };
  };

  const motivation = getEncouragement();

  const handlePlayAgain = () => {
    audio.playClick();
    onRestartGame();
  };

  const handleMainMenu = () => {
    audio.playClick();
    onExitToMenu();
  };

  return (
    <div className="relative min-h-screen flex flex-col items-center bg-slate-50 text-slate-800 px-4 py-8 select-none font-sans overflow-y-auto">
      
      {/* Centered Card */}
      <div className="w-full max-w-md flex flex-col gap-6 z-10 my-auto">
        
        {/* Victory/Game Over Banner */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', damping: 12 }}
          className="bg-white rounded-[2rem] p-6 shadow-xl shadow-slate-200/40 border border-slate-200 text-center relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-indigo-500/10 to-transparent rounded-bl-full pointer-events-none" />
          
          <span className="text-5xl mb-2.5 block">{motivation.emoji}</span>
          <h2 className="text-2xl font-extrabold text-slate-800 tracking-tight leading-none mb-2">
            {motivation.title}
          </h2>
          <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-5">
            {motivation.text}
          </p>

          {/* Stats Grid */}
          <div className="grid grid-cols-3 gap-3 bg-slate-50 rounded-2xl p-4 border border-slate-200/50">
            <div className="flex flex-col">
              <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mb-1">SKOR AKHIR</span>
              <span className="text-lg font-black text-slate-800 flex items-center justify-center gap-0.5 leading-none">
                <Award className="w-4 h-4 text-indigo-600" /> {score}
              </span>
            </div>

            <div className="flex flex-col border-x border-slate-200">
              <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mb-1">BENAR</span>
              <span className="text-lg font-black text-emerald-600 leading-none">
                {correctAnswersCount} <span className="text-xxs text-slate-400 font-medium">/ {totalQuestions}</span>
              </span>
            </div>

            <div className="flex flex-col">
              <span className="text-[9px] text-slate-400 font-bold uppercase tracking-widest mb-1">AKURASI</span>
              <span className="text-lg font-black text-indigo-600 leading-none">
                {accuracy}%
              </span>
            </div>
          </div>

          {/* New Personal Best Badge */}
          {personalBest !== null && score > personalBest && (
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: [1.2, 1] }}
              className="mt-4 inline-flex items-center gap-1.5 bg-indigo-600 text-white px-4 py-1.5 rounded-full text-[10px] font-extrabold tracking-widest shadow-md"
            >
              <Sparkles className="w-3 h-3 fill-current" /> REKOR BARU TERCIPTA!
            </motion.div>
          )}
        </motion.div>

        {/* High Score Submission Form */}
        {!isSaved && score > 0 ? (
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200"
          >
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest mb-3 flex items-center gap-1.5">
              <Trophy className="w-4 h-4 text-amber-500 fill-amber-100" />
              <span>Simpan Rekor Skormu!</span>
            </h3>

            <form onSubmit={handleSaveScore} className="flex gap-2.5">
              <input
                id="player-name-input"
                type="text"
                maxLength={12}
                placeholder="Tulis namamu..."
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="flex-1 px-4 py-3 bg-slate-50 hover:bg-slate-50/80 focus:bg-white border border-slate-200 focus:border-indigo-600 focus:outline-none rounded-xl font-bold text-xs text-slate-800 placeholder-slate-400 transition-colors"
                required
              />
              <button
                id="submit-score-btn"
                type="submit"
                className="px-5 py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs uppercase tracking-wider rounded-xl shadow-sm cursor-pointer transition-transform active:scale-95 shrink-0"
              >
                Simpan
              </button>
            </form>
          </motion.div>
        ) : isSaved ? (
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-emerald-50 border border-emerald-100 rounded-2xl p-4 text-center flex items-center justify-center gap-2"
          >
            <CheckCircle className="w-4 h-4 text-emerald-600" />
            <span className="text-xs font-bold text-emerald-800">Skormu berhasil disimpan ke Papan Peringkat! 🎉</span>
          </motion.div>
        ) : null}

        {/* Educational Review: Answers History */}
        {answersHistory.length > 0 && (
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="bg-white rounded-[2rem] p-5 shadow-sm border border-slate-200 flex flex-col"
          >
            <h3 className="text-[9px] font-bold text-slate-400 uppercase tracking-widest mb-3 text-left">
              📋 DAFTAR JAWABAN &amp; ULASAN
            </h3>

            <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
              {answersHistory.map((historyItem, idx) => {
                const animal = ANIMALS.find((a) => a.id === historyItem.animalId);
                if (!animal) return null;

                return (
                  <div
                    key={idx}
                    className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl border border-slate-200/50"
                  >
                    <div className="flex items-center gap-3">
                      <div className="text-3xl select-none filter drop-shadow-xs">{animal.emoji}</div>
                      <div className="text-left">
                        <div className="font-bold text-xs text-slate-800">{animal.name}</div>
                        <div className="text-[9px] uppercase tracking-wider text-slate-400 font-sans mt-0.5">
                          Eng: {animal.englishName} • {animal.category}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-xxs font-mono text-slate-400">{historyItem.timeTaken}s</span>
                      {historyItem.isCorrect ? (
                        <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                      ) : (
                        <XCircle className="w-4 h-4 text-rose-500 shrink-0" />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* Navigation Action Buttons */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="grid grid-cols-2 gap-4"
        >
          <button
            id="replay-btn"
            onClick={handlePlayAgain}
            className="py-4 px-6 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl font-bold text-sm uppercase tracking-wider shadow-lg shadow-slate-300 cursor-pointer flex items-center justify-center gap-2 transition-transform active:scale-98"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Main Lagi</span>
          </button>

          <button
            id="home-btn"
            onClick={handleMainMenu}
            className="py-4 px-6 bg-white hover:bg-slate-50 text-slate-800 rounded-2xl font-bold text-sm uppercase tracking-wider shadow-sm border border-slate-200 cursor-pointer flex items-center justify-center gap-2 transition-all active:scale-98"
          >
            <Home className="w-4 h-4 text-indigo-600" />
            <span>Menu Utama</span>
          </button>
        </motion.div>

      </div>

    </div>
  );
}
