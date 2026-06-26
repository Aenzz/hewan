// Web Audio API Synthesizer for Retro Arcade Sound Effects
class AudioManager {
  private ctx: AudioContext | null = null;
  private muted: boolean = false;

  constructor() {
    // AudioContext is initialized lazily on first user interaction due to browser policies
  }

  private init() {
    if (!this.ctx) {
      const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
      if (AudioContextClass) {
        this.ctx = new AudioContextClass();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  setMuted(muted: boolean) {
    this.muted = muted;
  }

  isMuted() {
    return this.muted;
  }

  playClick() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(400, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(800, this.ctx.currentTime + 0.08);

    gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.08);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + 0.08);
  }

  playCorrect() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    
    // Play a bright, happy major ascending arpeggio
    const playNote = (freq: number, startDelay: number, duration: number) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + startDelay);
      
      gain.gain.setValueAtTime(0, now + startDelay);
      gain.gain.linearRampToValueAtTime(0.15, now + startDelay + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.01, now + startDelay + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now + startDelay);
      osc.stop(now + startDelay + duration);
    };

    playNote(523.25, 0, 0.15);      // C5
    playNote(659.25, 0.08, 0.15);   // E5
    playNote(783.99, 0.16, 0.15);   // G5
    playNote(1046.50, 0.24, 0.3);   // C6
  }

  playIncorrect() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;

    // Deep, buzzy descending tone
    const osc1 = this.ctx.createOscillator();
    const osc2 = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc1.type = 'sawtooth';
    osc1.frequency.setValueAtTime(150, now);
    osc1.frequency.linearRampToValueAtTime(80, now + 0.35);

    // Detuned second oscillator for classic dirty low buzzer
    osc2.type = 'sawtooth';
    osc2.frequency.setValueAtTime(147, now);
    osc2.frequency.linearRampToValueAtTime(77, now + 0.35);

    gain.gain.setValueAtTime(0.15, now);
    gain.gain.exponentialRampToValueAtTime(0.01, now + 0.35);

    osc1.connect(gain);
    osc2.connect(gain);
    gain.connect(this.ctx.destination);

    osc1.start();
    osc2.start();
    osc1.stop(now + 0.35);
    osc2.stop(now + 0.35);
  }

  playTick(secondsRemaining: number) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    // High pitch when time is running out (< 5 seconds)
    const isUrgent = secondsRemaining <= 5;
    const freq = isUrgent ? 1000 : 600;
    const volume = isUrgent ? 0.15 : 0.08;
    const duration = isUrgent ? 0.05 : 0.03;

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

    gain.gain.setValueAtTime(volume, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  playGameOver() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;

    // Sad descending minor progression
    const playNote = (freq: number, startDelay: number, duration: number) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now + startDelay);
      
      gain.gain.setValueAtTime(0.12, now + startDelay);
      gain.gain.exponentialRampToValueAtTime(0.001, now + startDelay + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now + startDelay);
      osc.stop(now + startDelay + duration);
    };

    playNote(392.00, 0, 0.25);     // G4
    playNote(349.23, 0.2, 0.25);   // F4
    playNote(311.13, 0.4, 0.3);    // Eb4
    playNote(261.63, 0.65, 0.6);   // C4 (Sad finish)
  }

  playVictory() {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;

    // Upbeat victorious fanfare
    const playNote = (freq: number, startDelay: number, duration: number) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + startDelay);
      
      gain.gain.setValueAtTime(0, now + startDelay);
      gain.gain.linearRampToValueAtTime(0.15, now + startDelay + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.01, now + startDelay + duration);

      osc.connect(gain);
      gain.connect(this.ctx.destination);

      osc.start(now + startDelay);
      osc.stop(now + startDelay + duration);
    };

    playNote(261.63, 0, 0.1);      // C4
    playNote(329.63, 0.08, 0.1);   // E4
    playNote(392.00, 0.16, 0.1);   // G4
    playNote(523.25, 0.24, 0.15);  // C5
    playNote(392.00, 0.36, 0.1);   // G4
    playNote(523.25, 0.44, 0.4);   // C5 (Hold)
  }
}

export const audio = new AudioManager();
export default audio;
