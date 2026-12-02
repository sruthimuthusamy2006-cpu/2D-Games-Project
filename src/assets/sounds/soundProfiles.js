/**
 * Original procedural Web Audio synth profiles for offline sound effects & ambient music.
 */

export const SOUND_PROFILES = {
  click: { type: 'triangle', freqs: [620, 780], duration: 0.06, gain: 0.14 },
  powerOn: { type: 'sine', freqs: [320, 540, 760], duration: 0.14, gain: 0.18 },
  powerOff: { type: 'sine', freqs: [520, 300, 180], duration: 0.14, gain: 0.16 },
  batteryWarn: { type: 'sawtooth', freqs: [440, 330], duration: 0.22, gain: 0.12 },
  emergencyAlert: { type: 'square', freqs: [880, 620, 880], duration: 0.3, gain: 0.11 },
  generatorPulse: { type: 'sawtooth', freqs: [110, 140], duration: 0.24, gain: 0.14 },
  emergencyReserve: { type: 'triangle', freqs: [440, 660, 990], duration: 0.28, gain: 0.2 },
  victory: { type: 'triangle', freqs: [523.25, 659.25, 783.99, 1046.5], duration: 0.55, gain: 0.22 },
  gameOver: { type: 'sawtooth', freqs: [320, 260, 190, 130], duration: 0.65, gain: 0.18 },
};
