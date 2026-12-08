export type SfxName = 'jump' | 'coin' | 'gem' | 'stomp' | 'spring' | 'hurt' | 'complete' | 'gameover';

const MUTE_KEY = 'decodify.muted.v1';
const MUSIC_STEP_MS = 250;
const MUSIC_NOTES = [
  523.25, 659.25, 783.99, 659.25, 587.33, 698.46, 880, 698.46, 523.25, 659.25, 783.99, 1046.5,
  698.46, 880, 783.99, 659.25,
];
const MUSIC_BASS = [130.81, 146.83, 130.81, 146.83];

let audioContext: AudioContext | undefined;
let musicGain: GainNode | undefined;
let musicTimer: number | undefined;

export function isMuted(): boolean {
  try {
    return localStorage.getItem(MUTE_KEY) === '1';
  } catch {
    return false;
  }
}

export function setMuted(muted: boolean): void {
  try {
    localStorage.setItem(MUTE_KEY, muted ? '1' : '0');
  } catch {
    // Audio preference is optional when storage is unavailable.
  }
  updateMusicVolume();
}

export function toggleMute(): boolean {
  const muted = !isMuted();
  setMuted(muted);
  return muted;
}

export function playSfx(name: SfxName): void {
  if (isMuted() || typeof window === 'undefined') return;

  const context = getAudioContext();
  if (!context) return;
  resumeAudioContext(context);
  const now = context.currentTime;
  const tones: Record<SfxName, Array<[number, number, number]>> = {
    jump: [[330, 0, 0.09], [440, 0.07, 0.08]],
    coin: [[880, 0, 0.06], [1320, 0.06, 0.09]],
    gem: [[660, 0, 0.07], [990, 0.06, 0.08], [1320, 0.13, 0.12]],
    stomp: [[150, 0, 0.08], [90, 0.06, 0.1]],
    spring: [[220, 0, 0.08], [440, 0.07, 0.1], [660, 0.14, 0.12]],
    hurt: [[180, 0, 0.1], [120, 0.09, 0.14]],
    complete: [[523, 0, 0.12], [659, 0.12, 0.12], [784, 0.24, 0.18]],
    gameover: [[220, 0, 0.15], [165, 0.14, 0.15], [110, 0.28, 0.22]],
  };

  tones[name].forEach(([frequency, delay, duration]) => {
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.type = name === 'hurt' || name === 'gameover' ? 'sawtooth' : 'square';
    oscillator.frequency.setValueAtTime(frequency, now + delay);
    gain.gain.setValueAtTime(0.055, now + delay);
    gain.gain.exponentialRampToValueAtTime(0.001, now + delay + duration);
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.start(now + delay);
    oscillator.stop(now + delay + duration);
  });
}

export function startMusic(): void {
  if (typeof window === 'undefined' || musicTimer !== undefined) return;

  const context = getAudioContext();
  if (!context) return;
  resumeAudioContext(context);

  const gain = context.createGain();
  gain.gain.setValueAtTime(isMuted() ? 0 : 0.035, context.currentTime);
  gain.connect(context.destination);
  musicGain = gain;

  let step = 0;
  const playStep = (): void => {
    if (musicGain !== gain) return;

    if (context.state === 'running') {
      if (!isMuted()) {
        playMusicNote(context, gain, MUSIC_NOTES[step % MUSIC_NOTES.length], 0.19, 0.65);
        if (step % 4 === 0) {
          playMusicNote(context, gain, MUSIC_BASS[(step / 4) % MUSIC_BASS.length], 0.42, 0.28);
        }
      }
      step = (step + 1) % MUSIC_NOTES.length;
    }

    musicTimer = window.setTimeout(playStep, MUSIC_STEP_MS);
  };

  musicTimer = window.setTimeout(playStep, 80);
}

export function stopMusic(): void {
  if (musicTimer !== undefined) {
    window.clearTimeout(musicTimer);
    musicTimer = undefined;
  }
  musicGain?.disconnect();
  musicGain = undefined;
}

function getAudioContext(): AudioContext | undefined {
  if (audioContext && audioContext.state !== 'closed') return audioContext;

  const AudioContextClass =
    window.AudioContext ??
    (window as typeof window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextClass) return undefined;

  audioContext = new AudioContextClass();
  return audioContext;
}

function resumeAudioContext(context: AudioContext): void {
  if (context.state === 'suspended') {
    void context.resume().catch((error: unknown) => {
      console.warn('Could not resume game audio.', error);
    });
  }
}

function updateMusicVolume(): void {
  if (!musicGain || !audioContext || audioContext.state === 'closed') return;
  musicGain.gain.setTargetAtTime(isMuted() ? 0 : 0.035, audioContext.currentTime, 0.02);
}

function playMusicNote(
  context: AudioContext,
  output: GainNode,
  frequency: number,
  duration: number,
  volume: number,
): void {
  const now = context.currentTime;
  const oscillator = context.createOscillator();
  const envelope = context.createGain();
  oscillator.type = 'sine';
  oscillator.frequency.setValueAtTime(frequency, now);
  envelope.gain.setValueAtTime(0.0001, now);
  envelope.gain.linearRampToValueAtTime(volume, now + 0.018);
  envelope.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  oscillator.connect(envelope);
  envelope.connect(output);
  oscillator.start(now);
  oscillator.stop(now + duration);
}
