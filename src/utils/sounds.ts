// Web Audio API — generates tones without external audio files

let ctx: AudioContext | null = null;

function getCtx(): AudioContext {
  if (!ctx) {
    ctx = new AudioContext();
  }
  return ctx;
}

function tone(
  freq: number,
  startTime: number,
  duration: number,
  gain = 0.3,
  type: OscillatorType = 'sine',
): void {
  const ac = getCtx();
  const osc = ac.createOscillator();
  const g = ac.createGain();
  osc.connect(g);
  g.connect(ac.destination);
  osc.type = type;
  osc.frequency.setValueAtTime(freq, startTime);
  g.gain.setValueAtTime(gain, startTime);
  g.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
  osc.start(startTime);
  osc.stop(startTime + duration);
}

function now(): number {
  return getCtx().currentTime;
}

/** 答对音效：上升双音阶 */
export function playCorrect(): void {
  try {
    const t = now();
    tone(523, t, 0.08, 0.25);       // C5
    tone(659, t + 0.08, 0.12, 0.25); // E5
  } catch {
    // AudioContext may be blocked before user interaction — silent fail
  }
}

/** 答错音效：下降单音 */
export function playWrong(): void {
  try {
    const t = now();
    tone(300, t, 0.1, 0.2, 'sawtooth');
    tone(200, t + 0.1, 0.15, 0.15, 'sawtooth');
  } catch {
    // silent fail
  }
}

/** 集齐全套音效：双音和弦 */
export function playSetComplete(): void {
  try {
    const t = now();
    tone(523, t, 0.3, 0.3);        // C5
    tone(659, t, 0.3, 0.3);        // E5
    tone(784, t, 0.3, 0.3);        // G5
    tone(1047, t + 0.15, 0.4, 0.2); // C6
  } catch {
    // silent fail
  }
}

/** 升级音效：短旋律 */
export function playLevelUp(): void {
  try {
    const t = now();
    tone(523, t, 0.1, 0.2);
    tone(659, t + 0.1, 0.1, 0.2);
    tone(784, t + 0.2, 0.1, 0.2);
    tone(1047, t + 0.3, 0.3, 0.3);
  } catch {
    // silent fail
  }
}

/** 成就解锁音效 */
export function playAchievement(): void {
  try {
    const t = now();
    tone(880, t, 0.08, 0.2);
    tone(1108, t + 0.1, 0.08, 0.2);
    tone(1318, t + 0.2, 0.2, 0.25);
  } catch {
    // silent fail
  }
}
