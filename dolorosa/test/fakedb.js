// Firebase de mentira para probar sin red: un árbol en memoria compartido entre los iframes del arnés.
const top_ = window.top;
const S = (top_.__FAKE ||= { data: {}, subs: [], uidN: 0 });
const clone = (v) => (v === undefined ? null : JSON.parse(JSON.stringify(v)));
const parts = (p) => String(p).split("/").filter(Boolean);

function getAt(path) {
  let o = S.data;
  for (const k of parts(path)) { if (o == null || typeof o !== "object") return null; o = o[k]; }
  return o ?? null;
}
function prune(o) {
  if (o && typeof o === "object") { for (const k of Object.keys(o)) { o[k] = prune(o[k]); if (o[k] == null) delete o[k]; } if (!Object.keys(o).length) return null; }
  return o;
}
function setAt(path, val) {
  const ks = parts(path);
  if (!ks.length) { S.data = clone(val) || {}; return; }
  let o = S.data;
  for (const k of ks.slice(0, -1)) { if (o[k] == null || typeof o[k] !== "object") o[k] = {}; o = o[k]; }
  const v = clone(val);
  if (v == null) delete o[ks.at(-1)]; else o[ks.at(-1)] = v;
  S.data = prune(S.data) || {};
}
function notify(path) {
  const p = parts(path).join("/");
  for (const s of [...S.subs]) {
    const q = s.path;
    if (p.startsWith(q) || q.startsWith(p) || !q || !p) {
      // Con retraso al azar pero en orden, como Firebase.
      const snap = makeSnap(s.path);
      const at = Math.max(Date.now() + 5 + Math.random() * 25, (s.lastAt || 0) + 1);
      s.lastAt = at;
      setTimeout(() => { if (!s.dead) s.cb(snap); }, at - Date.now());
    }
  }
}
function makeSnap(path) { const v = clone(getAt(path)); return { val: () => v, exists: () => v != null }; }

export const db = {};
export const auth = {};
export const ref = (_db, path = "") => ({ path: parts(path).join("/") });
export const serverTimestamp = () => Date.now();
export const serverNow = () => Date.now();
export async function set(r, v) { setAt(r.path, v); notify(r.path); }
export async function update(r, obj) {
  for (const [k, v] of Object.entries(obj)) setAt(`${r.path}/${k}`, v);
  notify(r.path);
}
export async function get(r) { return makeSnap(r.path); }
export async function remove(r) { setAt(r.path, null); notify(r.path); }
export function onValue(r, cb) {
  if (r.path === ".info/connected") { setTimeout(() => cb({ val: () => true }), 10); return () => {}; }
  if (r.path === ".info/serverTimeOffset") { setTimeout(() => cb({ val: () => 0 }), 10); return () => {}; }
  const s = { path: r.path, cb };
  S.subs.push(s);
  setTimeout(() => cb(makeSnap(r.path)), 10);
  return () => { s.dead = true; S.subs.splice(S.subs.indexOf(s), 1); };
}
export const onDisconnect = () => ({ set() {} });
const myUid = new URLSearchParams(location.search).get("uid") || ("u" + (++S.uidN));
export async function login() { return { uid: myUid }; }

// Para la demo: acceso directo al árbol falso desde la página de arriba.
S.api = { set, update, get, ref };
