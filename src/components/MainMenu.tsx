import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Trophy, Volume2, VolumeX, Gamepad2, Info, ArrowRight, Sparkles, Award } from 'lucide-react';
import { GameMode, HighScore } from '../types';
import { audio } from '../utils/audio';

interface MainMenuProps {
  onStartGame: (mode: GameMode) => void;
  soundMuted: boolean;
  onToggleSound: () => void;
}

const ANIMATED_BACKGROUND_EMOJIS = ['🦁', '🐘', '🦒', '🐯', '🐼', '🐨', '🦊', '🐸', '🐙', '🦋', '🐵', '🦉'];

export default function MainMenu({ onStartGame, soundMuted, onToggleSound }: MainMenuProps) {
  const [showInstructions, setShowInstructions] = useState(false);
  const [showHighScores, setShowHighScores] = useState(false);
  const [highScores, setHighScores] = useState<HighScore[]>([]);
  const [floatingEmojis, setFloatingEmojis] = useState<{ id: number; emoji: string; left: number; delay: number; duration: number; size: number }[]>([]);

  useEffect(() => {
    // Load high scores
    const scores = localStorage.getItem('tebak_hewan_highscores');
    if (scores) {
      try {
        setHighScores(JSON.parse(scores));
      } catch (e) {
        console.error(e);
      }
    }

    // Generate floating emojis for background
    const items = Array.from({ length: 15 }).map((_, i) => ({
      id: i,
      emoji: ANIMATED_BACKGROUND_EMOJIS[Math.floor(Math.random() * ANIMATED_BACKGROUND_EMOJIS.length)],
      left: Math.random() * 100, // percentage
      delay: Math.random() * 5,
      duration: 10 + Math.random() * 15, // seconds
      size: 20 + Math.random() * 30 // pixels
    }));
    setFloatingEmojis(items);
  }, []);

  const handleModeSelect = (mode: GameMode) => {
    audio.playClick();
    onStartGame(mode);
  };

  const handleBtnClick = () => {
    audio.playClick();
  };

  return (
    <div className="relative min-h-screen flex flex-col items-center justify-between bg-slate-50 text-slate-800 overflow-hidden px-4 py-8 select-none">
      
      {/* Floating Emojis Background */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
        {floatingEmojis.map((item) => (
          <motion.div
            key={item.id}
            className="absolute opacity-10 select-none"
            style={{
              left: `${item.left}%`,
              bottom: '-10%',
              fontSize: `${item.size}px`
            }}
            initial={{ y: 0, opacity: 0 }}
            animate={{
              y: '-120vh',
              opacity: [0, 0.08, 0.08, 0],
              rotate: [0, 45, -45, 360]
            }}
            transition={{
              duration: item.duration,
              repeat: Infinity,
              delay: item.delay,
              ease: 'linear'
            }}
          >
            {item.emoji}
          </motion.div>
        ))}
      </div>

      {/* Top Utility Bar */}
      <div className="w-full max-w-md flex justify-between items-center z-10">
        <div className="flex items-center space-x-2 bg-white px-4 py-2 rounded-full border border-slate-200 shadow-sm">
          <span className="flex h-2 w-2 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-indigo-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-indigo-500"></span>
          </span>
          <span className="text-xxs font-black text-slate-400 uppercase tracking-[0.15em] font-sans">Professional Ed.</span>
        </div>

        <button
          id="sound-toggle-btn"
          onClick={() => {
            onToggleSound();
            // brief click feedback if unmuting
            if (soundMuted) setTimeout(() => audio.playClick(), 50);
          }}
          className="p-3 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-900 rounded-full shadow-sm border border-slate-200 transition-all duration-200 hover:scale-105 active:scale-95 cursor-pointer"
          aria-label="Toggle Sound"
        >
          {soundMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
        </button>
      </div>

      {/* Hero Section */}
      <div className="w-full max-w-md flex flex-col items-center justify-center text-center my-auto z-10">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', damping: 15, stiffness: 100 }}
          className="relative mb-6"
        >
          <div className="absolute -top-6 -right-6 bg-indigo-600 text-white px-3.5 py-1.5 rounded-full text-[10px] font-extrabold uppercase tracking-widest shadow-lg shadow-indigo-100 flex items-center gap-1 z-10 border-2 border-white">
            <Sparkles className="w-3 h-3 fill-current" /> TEBAK & PELAJARI
          </div>
          
          <div className="w-28 h-28 md:w-32 md:h-32 bg-white rounded-[2rem] border border-slate-200 flex items-center justify-center shadow-xl shadow-slate-200/50 transform hover:rotate-6 transition-transform duration-300">
            <span className="text-6xl md:text-7xl select-none filter drop-shadow">🦁</span>
          </div>
        </motion.div>

        <motion.h1
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="text-4xl font-extrabold tracking-tight text-slate-800 leading-tight"
        >
          FAUNA<span className="text-indigo-600">QUEST</span>
        </motion.h1>

        <motion.p
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.2 }}
          className="text-xs font-semibold text-slate-400 uppercase tracking-[0.2em] mt-2 font-sans max-w-xs"
        >
          Uji pengetahuan dunia hewanmu secara cepat dalam batas waktu yang menegangkan!
        </motion.p>

        {/* Action Buttons */}
        <motion.div
          initial={{ y: 30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="w-full mt-8 space-y-4 px-2"
        >
          <button
            id="play-multiple-choice"
            onClick={() => handleModeSelect('pilihan_ganda')}
            className="w-full py-4 px-5 bg-white hover:bg-slate-50 text-slate-800 rounded-2xl shadow-md border border-slate-200 hover:border-indigo-600/50 transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-between group cursor-pointer"
          >
            <div className="flex items-center text-left">
              <span className="p-3 bg-indigo-50 text-indigo-600 rounded-xl mr-4 group-hover:scale-110 transition-transform">
                <Gamepad2 className="w-5 h-5" />
              </span>
              <div>
                <div className="font-bold text-slate-800 text-sm">Pilihan Ganda</div>
                <div className="text-xxs text-slate-400 uppercase tracking-wider mt-0.5">Tebak dari 4 jawaban, cepat dan seru!</div>
              </div>
            </div>
            <ArrowRight className="w-5 h-5 text-indigo-600 group-hover:translate-x-1 transition-transform" />
          </button>

          <button
            id="play-anagram"
            onClick={() => handleModeSelect('susun_huruf')}
            className="w-full py-4 px-5 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl shadow-lg shadow-slate-300 transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-between group cursor-pointer"
          >
            <div className="flex items-center text-left">
              <span className="p-3 bg-slate-800 text-slate-300 rounded-xl mr-4 group-hover:scale-110 transition-transform">
                <span className="text-sm font-black tracking-widest leading-none block">A-B-C</span>
              </span>
              <div>
                <div className="font-bold text-white text-sm">Susun Huruf</div>
                <div className="text-xxs text-slate-400 uppercase tracking-wider mt-0.5">Pecahkan huruf acak menjadi kata utuh!</div>
              </div>
            </div>
            <ArrowRight className="w-5 h-5 text-white/80 group-hover:translate-x-1 transition-transform" />
          </button>

          {/* Secondary Buttons Row */}
          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              id="trophy-btn"
              onClick={() => {
                handleBtnClick();
                setShowHighScores(true);
              }}
              className="py-3.5 px-4 bg-white hover:bg-slate-50 text-slate-700 rounded-xl font-bold text-xs shadow-sm border border-slate-200 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Trophy className="w-4 h-4 text-amber-500 fill-amber-100" />
              <span>Skor Terbaik</span>
            </button>

            <button
              id="info-btn"
              onClick={() => {
                handleBtnClick();
                setShowInstructions(true);
              }}
              className="py-3.5 px-4 bg-white hover:bg-slate-50 text-slate-700 rounded-xl font-bold text-xs shadow-sm border border-slate-200 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Info className="w-4 h-4 text-indigo-500" />
              <span>Cara Main</span>
            </button>
          </div>
        </motion.div>
      </div>

      {/* Footer License */}
      <div className="text-center text-[10px] uppercase tracking-widest font-bold text-slate-400 z-10 mt-6 font-sans">
        © 2026 FAUNAQUEST • Dioptimalkan untuk GitHub Pages
      </div>

      {/* Modal Cara Main */}
      <AnimatePresence>
        {showInstructions && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center p-4 z-50"
            onClick={() => {
              handleBtnClick();
              setShowInstructions(false);
            }}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-[2rem] border border-slate-200 shadow-2xl p-6 w-full max-w-sm text-slate-800 text-left relative overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-indigo-500/10 to-transparent rounded-bl-full pointer-events-none" />
              <h3 className="text-lg font-extrabold text-slate-800 mb-4 flex items-center gap-2">
                <Info className="w-5 h-5 text-indigo-600" /> Cara Bermain 🎮
              </h3>

              <div className="space-y-4 text-xs font-medium leading-relaxed text-slate-600 font-sans">
                <div className="flex gap-3">
                  <div className="w-6 h-6 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center font-bold text-xxs shrink-0 mt-0.5">1</div>
                  <p>Pilih salah satu mode game: <strong>Pilihan Ganda</strong> atau <strong>Susun Huruf</strong>.</p>
                </div>
                <div className="flex gap-3">
                  <div className="w-6 h-6 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center font-bold text-xxs shrink-0 mt-0.5">2</div>
                  <p>Lihat petunjuk teks dan emoji misterius, lalu tebak nama hewan tersebut sebelum <strong>waktu habis (15 detik)</strong>!</p>
                </div>
                <div className="flex gap-3">
                  <div className="w-6 h-6 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center font-bold text-xxs shrink-0 mt-0.5">3</div>
                  <p>Setiap jawaban yang benar memberikan poin. Kumpulkan <strong>Combo Beruntun</strong> untuk mendapatkan bonus poin berlipat ganda!</p>
                </div>
                <div className="flex gap-3">
                  <div className="w-6 h-6 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center font-bold text-xxs shrink-0 mt-0.5">4</div>
                  <p>Kamu memulai dengan <strong>3 Nyawa ❤️</strong>. Menjawab salah atau kehabisan waktu akan mengurangi 1 nyawa. Tembus skor setinggi mungkin!</p>
                </div>
              </div>

              <button
                id="close-instructions-btn"
                onClick={() => {
                  handleBtnClick();
                  setShowInstructions(false);
                }}
                className="w-full mt-6 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold text-xs uppercase tracking-wider transition-all shadow-md cursor-pointer text-center"
              >
                Paham, Siap Bermain!
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal High Scores */}
      <AnimatePresence>
        {showHighScores && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center p-4 z-50"
            onClick={() => {
              handleBtnClick();
              setShowHighScores(false);
            }}
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-[2rem] border border-slate-200 shadow-2xl p-6 w-full max-w-sm text-slate-800 text-left relative overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-lg font-extrabold text-slate-800 mb-4 flex items-center gap-2">
                <Trophy className="w-5 h-5 text-amber-500" /> Skor Tertinggi 🏆
              </h3>

              <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                {highScores.length === 0 ? (
                  <div className="text-center py-6 text-slate-400 text-xs font-semibold uppercase tracking-wider italic font-sans">
                    Belum ada skor tersimpan.
                  </div>
                ) : (
                  highScores
                    .sort((a, b) => b.score - a.score)
                    .slice(0, 5)
                    .map((item, index) => (
                      <div
                        key={index}
                        className={`flex items-center justify-between p-3 rounded-xl border ${
                          index === 0
                            ? 'bg-indigo-50 border-indigo-100'
                            : 'bg-slate-50 border-slate-100'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${
                            index === 0 ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-600'
                          }`}>
                            {index + 1}
                          </div>
                          <div>
                            <div className="font-bold text-xs text-slate-800">{item.name}</div>
                            <div className="text-[9px] uppercase tracking-wider text-slate-400 font-sans mt-0.5">
                              {item.mode === 'pilihan_ganda' ? 'Pilihan Ganda' : 'Susun Huruf'} • {item.date}
                            </div>
                          </div>
                        </div>
                        <div className="flex items-center gap-1 font-mono font-bold text-sm text-indigo-600">
                          <span>{item.score}</span>
                        </div>
                      </div>
                    ))
                )}
              </div>

              <button
                id="close-highscores-btn"
                onClick={() => {
                  handleBtnClick();
                  setShowHighScores(false);
                }}
                className="w-full mt-6 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold text-xs uppercase tracking-wider transition-all shadow-md cursor-pointer text-center"
              >
                Tutup
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
