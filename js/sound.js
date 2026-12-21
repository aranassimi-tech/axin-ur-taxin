// Axin' ur Taxin' sound effects, made in code with Web Audio. Sol (Sound Designer).
// API: AX.SFX.play(name), AX.SFX.setOn(bool), AX.SFX.on (localStorage 'ax_sound', default on), AX.SFX.names.
// One AudioContext, created and resumed on the first user tap. Everything fails silently.
(function () {
const AX = window.AX = window.AX || {};
const KEY = 'ax_sound', VOL = 0.3;   // master volume: quiet by default, phone speakers
let on = true;
try { on = localStorage.getItem(KEY) !== '0'; } catch (e) {}
let ctx = null, out = null, noiseBuf = null;
const lastAt = {};   // per-name throttle so nothing can machine-gun

function init() {
  if (ctx) return ctx;
  try {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    ctx = new AC();
    // master: gain -> soft lowpass (no shrill edges) -> compressor (no spikes) -> speakers
    const g = ctx.createGain(); g.gain.value = VOL;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 5200; lp.Q.value = 0.5;
    const cp = ctx.createDynamicsCompressor(); cp.threshold.value = -14; cp.knee.value = 8; cp.ratio.value = 6; cp.attack.value = 0.003; cp.release.value = 0.15;
    g.connect(lp); lp.connect(cp); cp.connect(ctx.destination); out = g;
    // one shared 0.5 s noise buffer, reused by every paper/stamp sound
    const n = Math.floor(ctx.sampleRate * 0.5); noiseBuf = ctx.createBuffer(1, n, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0); for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1;
  } catch (e) { ctx = null; }
  return ctx;
}
function unlock() {
  if (!init()) return;
  try {
    if (ctx.state === 'suspended') ctx.resume();
    const b = ctx.createBufferSource(); b.buffer = ctx.createBuffer(1, 1, 22050); b.connect(ctx.destination); b.start(0);   // iOS wake-up
  } catch (e) {}
  if (ctx.state === 'running') ['pointerdown', 'touchend', 'keydown'].forEach(t => removeEventListener(t, unlock, true));
}
['pointerdown', 'touchend', 'keydown'].forEach(t => addEventListener(t, unlock, true));
document.addEventListener('visibilitychange', () => {
  if (!ctx) return;
  try { document.hidden ? ctx.suspend() : ctx.resume(); } catch (e) {}
});

// ---------- building blocks (every node is stopped and dropped after use) ----------
// tone: oscillator with a quick attack and exponential decay; f2 = optional pitch glide target
function tone(type, f, t, dur, vol, f2) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t);
  if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.006);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(out); o.start(t); o.stop(t + dur + 0.02);
}
// noise: shared noise buffer through one filter; fq2 = optional filter sweep target
function noise(t, dur, vol, ftype, fq, q, fq2, atk) {
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = noiseBuf; s.loop = true;
  f.type = ftype; f.frequency.setValueAtTime(fq, t); f.Q.value = q || 1;
  if (fq2) f.frequency.exponentialRampToValueAtTime(fq2, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + (atk || 0.004));
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g); g.connect(out); s.start(t, Math.random() * 0.3); s.stop(t + dur + 0.02);
}
// a rubber stamp hitting paper on a desk: low body (felt on phones via the 200 Hz layer) + papery "chk"
function thunk(t, pitch, vol) {
  tone('sine', 150 * pitch, t, 0.12, 0.9 * vol, 55 * pitch);
  tone('triangle', 240 * pitch, t, 0.07, 0.5 * vol, 120 * pitch);
  noise(t, 0.06, 0.7 * vol, 'bandpass', 900 * pitch, 1.2, 400 * pitch);
}
const NOTE = n => 440 * Math.pow(2, (n - 69) / 12);   // MIDI note -> Hz

// ---------- the sounds (times in seconds from now; all peaks <= 1.4 before the 0.3 master) ----------
const SOUNDS = {
  // APPROVE: one firm, warm thunk. Same weight whether the stamp is right or wrong (correctness stays hidden).
  stamp_ok: t => { thunk(t, 1, 1.5); noise(t + 0.05, 0.08, 0.15, 'lowpass', 600); },
  // RETURN: a double ka-chunk, a little lower and drier; reads as "sent back", not as an error buzzer
  stamp_no: t => { thunk(t, 0.85, 0.7); thunk(t + 0.09, 0.75, 0.8); },
  // new form slides up: a soft papery swish, filter rising
  paper: t => { noise(t, 0.26, 0.6, 'bandpass', 700, 0.9, 2600, 0.05); },
  // rulebook page turn: quick bright riffle with a falling edge
  flip: t => { noise(t, 0.14, 0.6, 'highpass', 2400, 0.7, 1200, 0.02); noise(t + 0.03, 0.09, 0.3, 'bandpass', 1600, 1.5); },
  // boss sticky note: a peel "pfft" then a wry two-note "ahem" (G4 up to C5) on a soft triangle
  sticky: t => { noise(t, 0.07, 0.2, 'bandpass', 3000, 2, 1500); tone('triangle', NOTE(67), t + 0.08, 0.12, 0.3); tone('triangle', NOTE(72), t + 0.2, 0.2, 0.3); },
  // 17:00: a desk bell, inharmonic partials on E5 with a long gentle ring (~1.4 s)
  bell: t => { const f = NOTE(76); tone('sine', f, t, 1.4, 0.4); tone('sine', f * 2.76, t, 0.6, 0.1); tone('sine', f * 5.4, t, 0.25, 0.04); tone('triangle', f / 2, t, 0.3, 0.08); },
  // last-minute clock warning: a dry tick-tock pair (woodblock clicks, ~0.35 s)
  tick: t => { tone('triangle', 1400, t, 0.03, 0.25); noise(t, 0.02, 0.2, 'highpass', 3000); tone('triangle', 1050, t + 0.25, 0.03, 0.2); noise(t + 0.25, 0.02, 0.15, 'highpass', 2500); },
  // clean day: little rising arpeggio C5 E5 G5 C6, rounded triangle (~0.55 s)
  good: t => { [72, 76, 79, 84].forEach((n, i) => tone('triangle', NOTE(n), t + i * 0.08, i == 3 ? 0.3 : 0.14, 0.28)); },
  // mistake found / audit lands: a deflating "hmm-mm", D4 sliding down to B3, then A3 with a slight sag (~0.5 s)
  bad: t => { tone('square', NOTE(62), t, 0.18, 0.09, NOTE(59)); tone('triangle', NOTE(62), t, 0.18, 0.25, NOTE(59)); tone('triangle', NOTE(57), t + 0.2, 0.3, 0.25, NOTE(55)); },
  // RETURN with no row flagged: a soft dry "tk", like a fingernail on the desk (~30 ms); quiet, no error buzz
  tk: t => { tone('triangle', 820, t, 0.03, 0.14, 600); noise(t, 0.018, 0.12, 'bandpass', 2200, 1.4); },
  // fired: three slow plinks stepping down (E4, C4, A3), then the cardboard box dropping on the desk (~1.3 s)
  fired: t => { [64, 60, 57].forEach((n, i) => tone('triangle', NOTE(n), t + i * 0.22, 0.3, 0.26)); thunk(t + 0.8, 0.6, 1); noise(t + 0.8, 0.35, 0.18, 'lowpass', 500, 0.7, 200); },
  // pay sheet count tick: a small coin clink (~0.12 s), sine body + a quiet ring a twelfth up and a tiny metal "t".
  // Coins in a quick run (< 0.35 s apart) climb a major pentatonic from A5 (5 steps, then hold), so 8 in a row
  // sound like a little count-up rather than one note hammered; a pause resets it. +-8 cents of wobble per coin.
  coin: t => {
    const run = coinAt != null && t - coinAt < 0.35; coinAt = t; coinStep = run ? Math.min(coinStep + 1, 5) : 0;
    const f = NOTE(81 + [0, 2, 4, 7, 9, 12][coinStep]) * Math.pow(2, (Math.random() - 0.5) * 16 / 1200);
    tone('sine', f, t, 0.12, 0.22); tone('sine', f * 2.98, t, 0.05, 0.05); tone('triangle', f * 1.5, t + 0.018, 0.07, 0.06);
    noise(t, 0.012, 0.08, 'highpass', 4000);
  },
  // end of the count: a purse/cash-box close. A short slide (falling filtered noise), a clasp "clk-clk",
  // then a soft two-note settle E6 over C6 (~0.55 s). Pleased, not a fanfare.
  cash: t => {
    noise(t, 0.09, 0.25, 'bandpass', 1800, 1, 700, 0.02);
    tone('triangle', 1900, t + 0.09, 0.025, 0.2, 1300); noise(t + 0.09, 0.015, 0.18, 'highpass', 3500);
    tone('sine', 300, t + 0.09, 0.08, 0.35, 140);   // a little body so the clasp lands
    tone('triangle', 1500, t + 0.13, 0.025, 0.14, 1100); noise(t + 0.13, 0.012, 0.12, 'highpass', 3500);
    tone('sine', NOTE(84), t + 0.18, 0.35, 0.2); tone('sine', NOTE(88), t + 0.2, 0.4, 0.16); tone('sine', NOTE(84) * 2.76, t + 0.18, 0.1, 0.03);
  },
  // balance ends below zero: a soft low thud (an empty purse put down) and a sagging low hum, G2-ish (~0.45 s)
  broke: t => {
    tone('sine', 120, t, 0.22, 0.6, 48); tone('triangle', 190, t, 0.08, 0.25, 90); noise(t, 0.1, 0.25, 'lowpass', 400, 0.7, 150);
    tone('triangle', NOTE(43), t + 0.1, 0.35, 0.22, NOTE(41));
  },
  // hungry morning (skipped food): a comic tummy rumble (~0.6 s). A soft lowpassed noise growl under three
  // little triangle "blorps" gliding up, down, up (140-260 Hz, audible on phone speakers), ending in a sagging sine "mrrr".
  rumble: t => {
    noise(t, 0.6, 0.18, 'lowpass', 320, 1.5, 140, 0.12);
    tone('triangle', 140, t + 0.02, 0.12, 0.3, 220); tone('triangle', 210, t + 0.15, 0.13, 0.26, 125);
    tone('triangle', 170, t + 0.3, 0.1, 0.2, 260); tone('sine', 120, t + 0.38, 0.24, 0.35, 72);
  },
  // shop purchase: one coin dropped on the counter (a fixed clink, no run climb) then a little shop bell,
  // G5 rising to D6 with a soft inharmonic ring (~0.4 s). Brighter and rising, unlike 'cash' (clasp + settle).
  buy: t => {
    tone('sine', 1568, t, 0.06, 0.16); tone('sine', 1568 * 2.98, t, 0.03, 0.04); noise(t, 0.01, 0.07, 'highpass', 4000);
    tone('sine', NOTE(79), t + 0.07, 0.2, 0.2); tone('sine', NOTE(79) * 2.76, t + 0.07, 0.08, 0.04);
    tone('sine', NOTE(86), t + 0.15, 0.28, 0.2); tone('sine', NOTE(86) * 2.76, t + 0.15, 0.1, 0.04);
  },
  // mug tapped: a soft tea sip (~0.3 s). An airy slurp (bandpass noise sweeping up 600 -> 2000 Hz, gentle attack)
  // then a tiny round "glk" swallow (sine 320 -> 190 Hz). Quiet, polite, not wet.
  sip: t => {
    noise(t, 0.17, 0.22, 'bandpass', 600, 2.5, 2000, 0.05);
    tone('sine', 320, t + 0.2, 0.07, 0.25, 190); tone('triangle', 480, t + 0.2, 0.04, 0.06, 300);
  }
};
let coinAt = null, coinStep = 0;   // coin run state (pitch climbs within a quick run)
const GAP = {tk: 0.08, tick: 0.2, paper: 0.15, flip: 0.08, bell: 1, fired: 1.5, coin: 0.045, cash: 0.6, broke: 0.8, rumble: 2, buy: 0.25, sip: 0.5};   // min seconds between repeats of one name

function play(name) {
  if (!on) return;
  const fn = SOUNDS[name]; if (!fn) return;
  try {
    if (!ctx || ctx.state !== 'running') return;   // locked until the first tap: skip, don't queue
    const now = ctx.currentTime, gap = GAP[name] || 0.05;
    if (lastAt[name] != null && now - lastAt[name] < gap) return;
    lastAt[name] = now;
    fn(now + 0.005);
  } catch (e) {}
}
function setOn(b) {
  on = !!b;
  try { localStorage.setItem(KEY, on ? '1' : '0'); } catch (e) {}
  if (on) unlock();
}

AX.SFX = {play, setOn, names: Object.keys(SOUNDS)};
Object.defineProperty(AX.SFX, 'on', {get: () => on, enumerable: true});
})();
