// La voz de Paco cantando las comandas: «¡Una de bravas!».
//  · Si existe una grabación en audio/voz/<código>.mp3 (lista en VOCES), suena esa.
//  · Si no, la voz del navegador en español de España (la de la tele o el ordenador), con algo de garra.
import { Sound } from "./sound.js";

/** Códigos de las frases grabadas (se rellena al generar las voces con ElevenLabs). */
export const VOCES = new Set([]);

let enabled = true, voice = null, speaking = false, queue = [];
const synth = typeof speechSynthesis !== "undefined" ? speechSynthesis : null;

function pickVoice() {
  if (!synth) return null;
  const vs = synth.getVoices().filter((v) => /^es(-|_)ES/i.test(v.lang) || v.lang === "es");
  if (!vs.length) return synth.getVoices().find((v) => /^es/i.test(v.lang)) || null;
  // Preferimos voz de hombre (Paco) y de buena calidad si la hay.
  const male = /jorge|pablo|alvaro|álvaro|diego|enrique|carlos|male|hombre|antonio|juan/i;
  return vs.find((v) => male.test(v.name) && /google|natural|neural|online/i.test(v.name))
    || vs.find((v) => male.test(v.name)) || vs.find((v) => /google|natural|neural/i.test(v.name)) || vs[0];
}
if (synth) { voice = pickVoice(); synth.onvoiceschanged = () => { voice = pickVoice(); }; }

export const Voz = {
  setEnabled(v) { enabled = !!v; if (!enabled) { queue = []; synth?.cancel(); } },
  get enabled() { return enabled; },
  get available() { return !!synth || VOCES.size > 0; },
  /** Grita una comanda. code: para buscar la grabación; text: lo que dice. */
  shout(text, code) {
    if (!enabled || !Sound.enabled || !text) return;
    if (queue.length > 1) queue.shift(); // si se acumulan, Paco se salta alguna
    queue.push({ text, code });
    if (!speaking) next();
  },
};

let tok = 0;
function finish(id) { if (id !== tok || !speaking) return; speaking = false; Sound.duck(1); setTimeout(next, 120); }
function next() {
  const it = queue.shift();
  if (!it) return;
  speaking = true;
  const id = ++tok, done = () => finish(id);
  Sound.duck(0.45);
  if (it.code && VOCES.has(it.code)) {
    const a = new Audio(`audio/voz/${it.code}.mp3`);
    a.onended = a.onerror = done;
    a.play().catch(done);
    return;
  }
  if (!synth) { done(); return; }
  const u = new SpeechSynthesisUtterance(it.text.replace(/pa la/g, "pa' la"));
  u.lang = "es-ES";
  if (voice) u.voice = voice;
  u.rate = 1.12; u.pitch = 0.9; u.volume = 1;
  u.onend = u.onerror = done;
  synth.speak(u);
  // Algunos navegadores de tele nunca disparan onend: red de seguridad.
  setTimeout(() => { if (speaking) done(); }, 1200 + it.text.length * 90);
}
