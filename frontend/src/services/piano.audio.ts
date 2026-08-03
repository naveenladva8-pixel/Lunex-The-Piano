import { Howl, Howler } from 'howler';
import { PianoTheme } from '../types';

// Note frequencies for Web Audio API fallback
const NOTE_FREQUENCIES: Record<string, number> = {
  'C3': 130.81, 'C#3': 138.59, 'D3': 146.83, 'D#3': 155.56,
  'E3': 164.81, 'F3': 174.61, 'F#3': 185.00, 'G3': 196.00,
  'G#3': 207.65, 'A3': 220.00, 'A#3': 233.08, 'B3': 246.94,
  'C4': 261.63, 'C#4': 277.18, 'D4': 293.66, 'D#4': 311.13,
  'E4': 329.63, 'F4': 349.23, 'F#4': 369.99, 'G4': 392.00,
  'G#4': 415.30, 'A4': 440.00, 'A#4': 466.16, 'B4': 493.88,
  'C5': 523.25, 'C#5': 554.37, 'D5': 587.33, 'D#5': 622.25,
  'E5': 659.25, 'F5': 698.46, 'F#5': 739.99, 'G5': 783.99,
  'G#5': 830.61, 'A5': 880.00, 'A#5': 932.33, 'B5': 987.77,
};

class PianoAudioEngine {
  private audioContext: AudioContext | null = null;
  private activeNotes: Map<string, OscillatorNode[]> = new Map();
  private theme: PianoTheme = 'GRAND';
  private volume = 0.8;

  private getAudioContext(): AudioContext {
    if (!this.audioContext || this.audioContext.state === 'closed') {
      this.audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    return this.audioContext;
  }

  setTheme(theme: PianoTheme) {
    this.theme = theme;
  }

  setVolume(vol: number) {
    this.volume = vol;
    Howler.volume(vol);
  }

  private getOscillatorConfig(): { type: OscillatorType; harmonics: number[] } {
    switch (this.theme) {
      case 'CRYSTAL':
        return { type: 'sine', harmonics: [1, 0.3, 0.1] };
      case 'NEON_SYNTH':
        return { type: 'sawtooth', harmonics: [1, 0.5, 0.25] };
      case 'METALLIC_PURPLE':
      case 'ROSE_GOLD':
        return { type: 'triangle', harmonics: [1, 0.4, 0.15] };
      case 'VINTAGE':
        return { type: 'sine', harmonics: [1, 0.6, 0.3, 0.15] };
      default:
        return { type: 'sine', harmonics: [1, 0.5, 0.25, 0.1] };
    }
  }

  playNote(note: string) {
    const ctx = this.getAudioContext();
    if (ctx.state === 'suspended') ctx.resume();

    const frequency = NOTE_FREQUENCIES[note];
    if (!frequency) return;

    const { type, harmonics } = this.getOscillatorConfig();
    const gainNode = ctx.createGain();
    gainNode.connect(ctx.destination);

    const now = ctx.currentTime;
    const attack = 0.005;
    const decay = 0.1;
    const sustain = 0.7;
    const release = 1.5;

    gainNode.gain.setValueAtTime(0, now);
    gainNode.gain.linearRampToValueAtTime(this.volume, now + attack);
    gainNode.gain.exponentialRampToValueAtTime(this.volume * sustain, now + attack + decay);

    const oscillators: OscillatorNode[] = [];

    harmonics.forEach((amp, i) => {
      const osc = ctx.createOscillator();
      const harmGain = ctx.createGain();
      osc.type = i === 0 ? type : 'sine';
      osc.frequency.value = frequency * (i + 1);
      harmGain.gain.value = amp;
      osc.connect(harmGain);
      harmGain.connect(gainNode);
      osc.start(now);
      oscillators.push(osc);
    });

    this.activeNotes.set(note, oscillators);

    // Schedule release
    gainNode.gain.setValueAtTime(this.volume * sustain, now + 2);
    gainNode.gain.exponentialRampToValueAtTime(0.001, now + 2 + release);
    oscillators.forEach((osc) => osc.stop(now + 2 + release));

    return gainNode;
  }

  stopNote(note: string) {
    const oscillators = this.activeNotes.get(note);
    if (oscillators) {
      const ctx = this.getAudioContext();
      oscillators.forEach((osc) => {
        try { osc.stop(ctx.currentTime + 0.1); } catch {}
      });
      this.activeNotes.delete(note);
    }
  }

  async resume() {
    const ctx = this.getAudioContext();
    if (ctx.state === 'suspended') {
      await ctx.resume();
    }
  }
}

export const pianoAudio = new PianoAudioEngine();
