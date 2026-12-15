// Bunyi chiptune sederhana dengan WebAudio. Tidak ada file audio eksternal.
let ctx = null, master = null, musicOn = true, musicTimer = null, step = 0;

export function initAudio() {
  if (ctx) return;
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
    master = ctx.createGain();
    master.gain.value = 0.18;
    master.connect(ctx.destination);
    startMusic();
  } catch { ctx = null; }
}

function tone(freq, dur, type = 'square', vol = 0.3, when = 0) {
  if (!ctx) return;
  const t = ctx.currentTime + when;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  o.connect(g); g.connect(master);
  o.start(t); o.stop(t + dur + 0.02);
}

export const sfx = {
  blip: () => tone(660 + Math.random() * 120, 0.04, 'square', 0.08),
  select: () => { tone(523, 0.06); tone(784, 0.08, 'square', 0.3, 0.06); },
  card: () => [523, 659, 784, 1046].forEach((f, i) => tone(f, 0.12, 'square', 0.25, i * 0.07)),
  fact: () => { tone(784, 0.08, 'triangle', 0.4); tone(1175, 0.14, 'triangle', 0.4, 0.08); },
  opinion: () => { tone(330, 0.12, 'sawtooth', 0.2); tone(262, 0.16, 'sawtooth', 0.2, 0.1); },
  bad: () => tone(140, 0.3, 'sawtooth', 0.3),
  chapter: () => [392, 523, 659, 784, 659, 784, 1046].forEach((f, i) => tone(f, 0.16, 'square', 0.25, i * 0.11)),
  step: () => tone(90 + Math.random() * 20, 0.03, 'triangle', 0.12),
};

// Pentatonik ala lagu daerah pesisir, diulang pelan
const MELODY = [0, 2, 4, 7, 9, 7, 4, 2, 0, 4, 7, 12, 9, 7, 4, -1, 2, 4, 2, 0, -3, 0, 2, -1, 0, 2, 4, 7, 4, 2, 0, -1];
const BASS = [0, 0, -5, -5, -3, -3, -5, -5];
function startMusic() {
  if (musicTimer) return;
  musicTimer = setInterval(() => {
    if (!ctx || !musicOn || document.hidden) return;
    const n = MELODY[step % MELODY.length];
    if (n >= 0) tone(392 * 2 ** (n / 12), 0.2, 'square', 0.06);
    if (step % 4 === 0) tone(98 * 2 ** (BASS[(step / 4) % BASS.length] / 12), 0.4, 'triangle', 0.18);
    step++;
  }, 230);
}

export function toggleMusic() {
  musicOn = !musicOn;
  return musicOn;
}
