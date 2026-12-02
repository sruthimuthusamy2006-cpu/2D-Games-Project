import { SOUND_PROFILES } from '../assets/sounds/soundProfiles';

/**
 * Offline Web Audio synthesizer for music and sound effects.
 * Uses pure Web Audio API oscillators & filters — zero external audio dependencies.
 */
class AudioController {
  constructor() {
    this.ctx = null;
    this.musicEnabled = true;
    this.sfxEnabled = true;
    this.musicVolume = 0.4;
    this.sfxVolume = 0.65;
    this.musicNodes = null;
    this.musicInterval = null;
    this.isMusicPlaying = false;
  }

  ensureContext() {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  applySettings(settings = {}) {
    if (typeof settings.musicEnabled === 'boolean') this.musicEnabled = settings.musicEnabled;
    if (typeof settings.sfxEnabled === 'boolean') this.sfxEnabled = settings.sfxEnabled;
    if (typeof settings.musicVolume === 'number') this.musicVolume = settings.musicVolume;
    if (typeof settings.sfxVolume === 'number') this.sfxVolume = settings.sfxVolume;

    if (this.musicNodes && this.musicNodes.masterGain && this.ctx) {
      const target = this.musicEnabled ? this.musicVolume * 0.14 : 0;
      this.musicNodes.masterGain.gain.setTargetAtTime(target, this.ctx.currentTime, 0.08);
    }
    if (this.musicEnabled && !this.isMusicPlaying && this.ctx) {
      this.startMusic();
    } else if (!this.musicEnabled && this.isMusicPlaying) {
      this.stopMusic();
    }
  }

  playSfx(name) {
    if (!this.sfxEnabled) return;
    const profile = SOUND_PROFILES[name];
    if (!profile) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const step = profile.duration / profile.freqs.length;

    profile.freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = profile.type;
      osc.frequency.setValueAtTime(freq, now + idx * step);

      const peak = profile.gain * this.sfxVolume;
      gain.gain.setValueAtTime(0.0001, now + idx * step);
      gain.gain.exponentialRampToValueAtTime(Math.max(0.001, peak), now + idx * step + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + (idx + 1) * step);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * step);
      osc.stop(now + (idx + 1) * step + 0.01);
    });
  }

  startMusic() {
    if (!this.musicEnabled || this.isMusicPlaying) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    try {
      const masterGain = ctx.createGain();
      masterGain.gain.setValueAtTime(this.musicVolume * 0.14, ctx.currentTime);
      masterGain.connect(ctx.destination);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(360, ctx.currentTime);
      filter.connect(masterGain);

      const bass = ctx.createOscillator();
      bass.type = 'triangle';
      bass.frequency.setValueAtTime(55, ctx.currentTime);
      bass.connect(filter);
      bass.start();

      const pad = ctx.createOscillator();
      pad.type = 'sine';
      pad.frequency.setValueAtTime(110, ctx.currentTime);
      const padGain = ctx.createGain();
      padGain.gain.setValueAtTime(0.45, ctx.currentTime);
      pad.connect(padGain);
      padGain.connect(filter);
      pad.start();

      const progression = [
        [55, 110],
        [65.41, 130.81],
        [49, 98],
        [61.74, 123.47],
      ];
      let stepIdx = 0;

      this.musicInterval = window.setInterval(() => {
        if (!this.ctx || !this.musicEnabled) return;
        stepIdx = (stepIdx + 1) % progression.length;
        const [bFreq, pFreq] = progression[stepIdx];
        const t = this.ctx.currentTime;
        bass.frequency.setTargetAtTime(bFreq, t, 0.35);
        pad.frequency.setTargetAtTime(pFreq, t, 0.35);
      }, 3600);

      this.musicNodes = { masterGain, filter, bass, pad };
      this.isMusicPlaying = true;
    } catch {
      // Ignore audio errors if blocked by browser autoplay policy
    }
  }

  stopMusic() {
    if (this.musicInterval) {
      clearInterval(this.musicInterval);
      this.musicInterval = null;
    }
    if (this.musicNodes) {
      try {
        this.musicNodes.bass.stop();
        this.musicNodes.pad.stop();
      } catch {
        // Ignore already stopped oscillators
      }
      this.musicNodes = null;
    }
    this.isMusicPlaying = false;
  }
}

export const audioController = new AudioController();
