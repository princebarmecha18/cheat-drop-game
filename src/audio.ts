import type { RunStats } from "./types.ts";

const VOLUME_STORAGE_KEY = "passing_notes_sfx_volume_v1";

function loadSfxVolume(): number {
  try {
    const raw = localStorage.getItem(VOLUME_STORAGE_KEY);
    if (raw === null) return 1;
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? Math.max(0, Math.min(1, parsed)) : 1;
  } catch {
    return 1;
  }
}

function saveSfxVolume(vol: number): void {
  try {
    localStorage.setItem(VOLUME_STORAGE_KEY, String(vol));
  } catch {
    // ignore storage errors
  }
}

let audioCtx: AudioContext | null = null;
export let sfxVolume = loadSfxVolume();
let lastNonZeroVolume = sfxVolume > 0 ? sfxVolume : 1;
export let isMuted = sfxVolume === 0;

export function getSfxVolume(): number {
  return isMuted ? 0 : sfxVolume;
}

export function setSfxVolume(vol: number): void {
  const clamped = Math.max(0, Math.min(1, vol));
  sfxVolume = clamped;
  if (clamped > 0) {
    lastNonZeroVolume = clamped;
    isMuted = false;
  } else {
    isMuted = true;
  }
  saveSfxVolume(clamped);
}

export function setMuted(muted: boolean): void {
  isMuted = muted;
  if (!muted && sfxVolume === 0) {
    sfxVolume = lastNonZeroVolume;
    saveSfxVolume(sfxVolume);
  }
}

export function toggleMuted(): void {
  setMuted(!isMuted);
}

export function ensureAudio(): AudioContext | null {
  if (isMuted || sfxVolume <= 0) return null;
  if (!audioCtx) {
    const Ctx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

function playTone(
  freq: number,
  duration: number,
  type: OscillatorType = "sine",
  gainVal = 0.08,
  endFreq: number | null = null
): void {
  const ctx = ensureAudio();
  if (!ctx) return;
  const scaledGain = gainVal * sfxVolume;
  if (scaledGain <= 0.0005) return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);
  if (endFreq !== null) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), now + duration);
  }
  gain.gain.setValueAtTime(scaledGain, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + duration);
}

export const SFX = {
  writeTick: (): void => playTone(680, 0.04, "triangle", 0.04, 520),
  pickup: (): void => playTone(520, 0.08, "sine", 0.08, 780),
  throw: (): void => playTone(340, 0.12, "sine", 0.06, 170),
  catch: (): void => {
    playTone(523.25, 0.09, "triangle", 0.08);
    setTimeout(() => playTone(659.25, 0.14, "triangle", 0.08), 65);
  },
  confiscate: (): void => playTone(190, 0.18, "sawtooth", 0.07, 95),
  alertSting: (): void => {
    playTone(620, 0.09, "square", 0.06);
    setTimeout(() => playTone(860, 0.14, "square", 0.06), 80);
  },
  tagIn: (): void => {
    playTone(300, 0.14, "triangle", 0.08, 440);
    setTimeout(() => playTone(440, 0.2, "triangle", 0.08), 110);
  },
  caughtSting: (): void => {
    playTone(440, 0.18, "sawtooth", 0.1, 220);
    setTimeout(() => playTone(260, 0.35, "sawtooth", 0.1, 110), 140);
  },
  win: (): void => {
    playTone(523.25, 0.11, "triangle", 0.09);
    setTimeout(() => playTone(659.25, 0.11, "triangle", 0.09), 90);
    setTimeout(() => playTone(783.99, 0.24, "triangle", 0.1), 180);
  }
};

export function createInitialStats(): RunStats {
  return {
    throws: 0,
    directPasses: 0,
    decoysThrown: 0,
    confiscations: 0,
    crossings: 0,
    misses: 0,
    caughtReason: "None",
    peakAlertness: 0
  };
}
