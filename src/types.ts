export type GameMode = 'pilihan_ganda' | 'susun_huruf';

export interface Animal {
  id: string;
  name: string; // Indonesian name, e.g., 'Gajah'
  englishName: string; // English name, e.g., 'Elephant'
  emoji: string; // Emoji character, e.g., '🐘'
  category: 'Mamalia' | 'Burung' | 'Reptil & Amfibi' | 'Hewan Laut' | 'Serangga';
  hint: string; // Interactive clue in Indonesian
  scrambledHint?: string;
}

export interface GameState {
  score: number;
  combo: number;
  lives: number;
  currentQuestionIndex: number;
  timeRemaining: number;
  isGameOver: boolean;
  isVictory: boolean;
  answersHistory: {
    animalId: string;
    isCorrect: boolean;
    timeTaken: number;
  }[];
}

export interface HighScore {
  name: string;
  score: number;
  mode: GameMode;
  date: string;
}
