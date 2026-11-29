// Sonido de la tele.
//  · Muestras: los efectos de Garabatrola (../audio/sfx), que son de casa.
//  · Sintetizados con Web Audio: corcho, cisterna, caja registradora, matasuegras, chisporroteo,
//    cucharilla en la taza y el «fiuuu» del cambio de sentido.
//  · Música: rumba flamenca propia (tools/rumba.py) y murmullo de bar (tools/murmullo.py), en bucle sin corte.
const BASE = "../audio/";
const SAMPLES = {
  pop: ["pop-1", "pop-2"], tic: ["tic-1", "tic-2"], entrega: ["entrega"], fanfarria: ["fanfarria"],
  redoble: ["redoble"], aplausos: ["aplausos-1", "aplausos-2"], ovacion: ["ovacion"], jugar: ["jugar"],
  click: ["click"], entra: ["entra-1", "entra-2"], picado: ["picado-1", "picado-2", "picado-3"], puntos: ["puntos"],
  fallo: ["fallo"], acierto: ["acierto"], revelar: ["revelar"],
};
const VOL = { pop: 0.5, tic: 0.5, entrega: 0.5, fanfarria: 0.7, redoble: 0.75, aplausos: 0.8, ovacion: 0.9, jugar: 0.8,
  click: 0.5, entra: 0.6, picado: 0.7, puntos: 0.35, fallo: 0.6, acierto: 0.6, revelar: 0.6 };

let ctx = null, out = null, enabled = true, musicOn = true, scene = "menu";
const buf = {}, loading = {};

function ac() {
  if (ctx) return ctx;
  const A = window.AudioContext || window.webkitAudioContext;
  if (!A) return null;
  ctx = new A(); out = ctx.createGain(); out.gain.value = 0.9; out.connect(ctx.destination);
  return ctx;
}
function load(f) {
  const c = ac(); if (!c || loading[f]) return loading[f];
  loading[f] = fetch(`${BASE}sfx/${f}.mp3`).then((r) => r.arrayBuffer())
    .then((b) => new Promise((ok, ko) => c.decodeAudioData(b, ok, ko))).then((b) => { buf[f] = b; }).catch(() => {});
  return loading[f];
}
const pickFile = (n) => { const l = SAMPLES[n]; return l[Math.floor(Math.random() * l.length)]; };

function noise(c, secs) {
  const b = c.createBuffer(1, Math.ceil(c.sampleRate * secs), c.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  const s = c.createBufferSource(); s.buffer = b; return s;
}
function env(g, t, a, peak, d) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + a);
  g.gain.exponentialRampToValueAtTime(0.0001, t + a + d);
}
function tone(c, type, f0, f1, t, dur, peak = 0.3) {
  const o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t);
  if (f1) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  env(g, t, 0.01, peak, dur); o.connect(g).connect(out); o.start(t); o.stop(t + dur + 0.05);
}

const SYNTH = {
  // Corcho: golpe grave con barrido hacia arriba y soplo.
  corcho(c, t) {
    tone(c, "sine", 180, 900, t, 0.09, 0.5);
    const n = noise(c, 0.25), f = c.createBiquadFilter(), g = c.createGain();
    f.type = "bandpass"; f.frequency.value = 2400; f.Q.value = 0.8;
    env(g, t + 0.03, 0.01, 0.18, 0.2); n.connect(f).connect(g).connect(out); n.start(t + 0.03);
    tone(c, "triangle", 1400, 1800, t + 0.18, 0.12, 0.05); // glu
  },
  // Cisterna: ruido que se va filtrando cada vez más grave, con burbujas.
  cisterna(c, t) {
    const n = noise(c, 2.2), f = c.createBiquadFilter(), g = c.createGain();
    f.type = "lowpass"; f.frequency.setValueAtTime(3500, t); f.frequency.exponentialRampToValueAtTime(260, t + 2);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.35, t + 0.15);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 2.1);
    n.connect(f).connect(g).connect(out); n.start(t);
    for (let i = 0; i < 7; i++) tone(c, "sine", 300 + Math.random() * 500, 900 + Math.random() * 600, t + 0.8 + i * 0.17, 0.07, 0.06);
  },
  // Caja registradora: dos timbres metálicos y el cajón.
  caja(c, t) {
    for (const [dt, f] of [[0, 2093], [0.11, 2637]]) {
      tone(c, "sine", f, 0, t + dt, 0.9, 0.22); tone(c, "sine", f * 2.76, 0, t + dt, 0.5, 0.06);
    }
    const n = noise(c, 0.3), fl = c.createBiquadFilter(), g = c.createGain();
    fl.type = "lowpass"; fl.frequency.value = 900; env(g, t + 0.3, 0.005, 0.35, 0.25);
    n.connect(fl).connect(g).connect(out); n.start(t + 0.3);
  },
  // Matasuegras de cumpleaños.
  matasuegras(c, t) {
    const o = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter();
    o.type = "sawtooth"; o.frequency.setValueAtTime(420, t); o.frequency.linearRampToValueAtTime(520, t + 0.12);
    o.frequency.setValueAtTime(520, t + 0.5); o.frequency.linearRampToValueAtTime(380, t + 0.75);
    f.type = "lowpass"; f.frequency.value = 2200;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.22, t + 0.05);
    g.gain.setValueAtTime(0.22, t + 0.6); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.8);
    o.connect(f).connect(g).connect(out); o.start(t); o.stop(t + 0.85);
  },
  // Chisporroteo de plato quemado.
  chisporroteo(c, t) {
    const n = noise(c, 1.4), f = c.createBiquadFilter(), g = c.createGain();
    f.type = "highpass"; f.frequency.value = 3000;
    g.gain.setValueAtTime(0.0001, t);
    for (let i = 0; i < 40; i++) { const tt = t + i * 0.033; g.gain.setValueAtTime(Math.random() * 0.35, tt); }
    g.gain.exponentialRampToValueAtTime(0.0001, t + 1.4);
    n.connect(f).connect(g).connect(out); n.start(t);
    tone(c, "sawtooth", 160, 60, t, 0.5, 0.08);
  },
  // Cucharilla contra la taza.
  cucharilla(c, t) { for (let i = 0; i < 3; i++) { tone(c, "sine", 3100 + i * 40, 0, t + i * 0.13, 0.25, 0.12); tone(c, "sine", 5200, 0, t + i * 0.13, 0.1, 0.04); } },
  // «Fiuuu» del cambio de sentido.
  fiu(c, t) { tone(c, "sine", 300, 1500, t, 0.25, 0.2); tone(c, "sine", 1500, 300, t + 0.27, 0.3, 0.2); },
  // Carta que cae en la mesa.
  carta(c, t) {
    const n = noise(c, 0.12), f = c.createBiquadFilter(), g = c.createGain();
    f.type = "bandpass"; f.frequency.value = 1800; f.Q.value = 0.6; env(g, t, 0.003, 0.4, 0.09);
    n.connect(f).connect(g).connect(out); n.start(t);
    tone(c, "sine", 140, 70, t, 0.08, 0.25);
  },
  // Campana del bote (cuando cae propina, en los bares se toca y se grita «¡bote!»).
  campana(c, t) {
    for (let i = 0; i < 2; i++) {
      const tt = t + i * 0.32;
      for (const [r, v, d] of [[1, 0.25, 1.6], [2.76, 0.12, 0.9], [5.4, 0.06, 0.5], [8.9, 0.03, 0.3]]) tone(c, "sine", 880 * r, 0, tt, d, v);
    }
  },
  // Moneda.
  moneda(c, t) { tone(c, "square", 988, 0, t, 0.08, 0.06); tone(c, "square", 1319, 0, t + 0.08, 0.3, 0.06); },
  // Ticket imprimiéndose (una línea).
  ticket(c, t) {
    const n = noise(c, 0.09), f = c.createBiquadFilter(), g = c.createGain();
    f.type = "bandpass"; f.frequency.value = 5200; f.Q.value = 3; env(g, t, 0.002, 0.2, 0.08);
    n.connect(f).connect(g).connect(out); n.start(t);
  },
};

/* ---------- Música y ambiente (bucles sin corte con Web Audio) ---------- */
// Rumba flamenca (tools/rumba.py, banco FluidR3) y murmullo de bar (tools/murmullo.py).
const TRACKS = { sala: "audio/rumba-sala.mp3", bar: "audio/rumba-bar.mp3", murmullo: "audio/murmullo.mp3" };
const loopBuf = {}, loopLoad = {};
function loadLoop(k) {
  const c = ac(); if (!c) return Promise.resolve(null);
  return (loopLoad[k] ||= fetch(TRACKS[k]).then((r) => r.arrayBuffer())
    .then((b) => new Promise((ok, ko) => c.decodeAudioData(b, ok, ko))).then((b) => (loopBuf[k] = b)).catch(() => null));
}
const lanes = { music: { gain: null, src: null, key: null, vol: 0.3 }, amb: { gain: null, src: null, key: null, vol: 0.22 } };
let ambOn = true, duckK = 1;
function laneGain(l) {
  if (!l.gain) { l.gain = ctx.createGain(); l.gain.gain.value = 0; l.gain.connect(out); }
  return l.gain;
}
function target(l, name) { return (name === "music" ? (musicOn ? l.vol : 0) : (ambOn ? l.vol : 0)) * (name === "music" ? duckK : 1); }
async function playLoop(name, key) {
  const c = ac(); if (!c) return;
  const l = lanes[name];
  if (l.key === key && l.src) { const g = laneGain(l); g.gain.setTargetAtTime(target(l, name), c.currentTime, 0.4); return; }
  l.key = key;
  const buf = key ? await loadLoop(key) : null;
  if (l.key !== key) return; // ha cambiado mientras cargaba
  const g = laneGain(l);
  const old = l.src;
  if (old) { const og = old._g; og.gain.setTargetAtTime(0, c.currentTime, 0.5); setTimeout(() => { try { old.stop(); } catch {} }, 2500); }
  l.src = null;
  if (!buf) return;
  const s = c.createBufferSource(), sg = c.createGain();
  s.buffer = buf; s.loop = true; s._g = sg;
  sg.gain.value = 0; sg.gain.setTargetAtTime(1, c.currentTime, 0.6);
  s.connect(sg).connect(g);
  s.start(0, name === "amb" ? Math.random() * buf.duration : 0);
  l.src = s;
  g.gain.setTargetAtTime(target(l, name), c.currentTime, 0.5);
}

export const Sound = {
  unlock() {
    const c = ac(); c?.resume?.();
    Object.values(SAMPLES).flat().forEach(load);
    Object.keys(TRACKS).forEach(loadLoop);
    this.scene(scene);
  },
  setEnabled(v) {
    enabled = !!v;
    if (out) out.gain.value = enabled ? 0.9 : 0;
  },
  get enabled() { return enabled; },
  setMusic(v) { musicOn = !!v; this.scene(scene); },
  get musicOn() { return musicOn; },
  setAmbient(v) { ambOn = !!v; this.scene(scene); },
  /** Qué suena de fondo: "menu" (rumba tranquila), "sala" (rumba tranquila + algo de gente), "bar" (rumba con palmas + bar lleno), "fin". */
  scene(name) {
    scene = name;
    if (!ctx) return;
    const m = { menu: "sala", sala: "sala", bar: "bar", fin: "bar" }[name] || null;
    // La música, de fondo y sin molestar; el bar, que se oiga.
    lanes.music.vol = { menu: 0.3, sala: 0.24, bar: 0.2, fin: 0.26 }[name] ?? 0.2;
    lanes.amb.vol = { sala: 0.2, bar: 0.36, fin: 0.28 }[name] ?? 0;
    playLoop("music", m);
    playLoop("amb", lanes.amb.vol ? "murmullo" : null);
  },
  /** Baja la música un rato (mientras habla Paco, el ticket…). v = 0..1 respecto a lo normal. */
  duck(v = 1) {
    duckK = v;
    const l = lanes.music;
    if (ctx && l.gain) l.gain.gain.setTargetAtTime(target(l, "music"), ctx.currentTime, 0.15);
  },
  play(name, { at = 0, vol = 1, rate = 1 } = {}) {
    if (!enabled) return;
    const c = ac(); if (!c) return;
    if (c.state === "suspended") c.resume();
    const t = c.currentTime + Math.max(0, at);
    if (SYNTH[name]) return SYNTH[name](c, t);
    if (!SAMPLES[name]) return;
    const f = pickFile(name), b = buf[f];
    if (!b) { load(f); return; }
    const s = c.createBufferSource(), g = c.createGain();
    s.buffer = b; s.playbackRate.value = rate; g.gain.value = (VOL[name] ?? 0.7) * vol;
    s.connect(g).connect(out); s.start(t);
  },
};
