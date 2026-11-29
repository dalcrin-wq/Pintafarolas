// La tele: la mesa del bar. Es el árbitro: recibe lo que piden los móviles, aplica las reglas y lo enseña.
import { login, db, ref, set, update, get, onValue, remove, serverTimestamp, serverNow } from "./firebase.js";
import { esLigero, ponLigero } from "./ligero.js";
import * as R from "./rules.js";
import { CARDS, TYPES, TYPE_INFO } from "./cards.js";
import { cardHTML, backHTML } from "./cardview.js";
import { Sound } from "./sound.js";
import { line } from "./paco.js";
import { Voz } from "./voz.js";
import { VERSION } from "./version.js";
import { $, $$, esc, randCode, avatarHTML, sortedPlayers, sleep } from "./util.js";

const TITLE = "La Dolorosa";
const BILL_WINDOW = 12000;   // ms para propinas y jugarretas tras pedir la cuenta
const BILL_EXTEND = 6000;    // cada jugarreta da este margen más
const DISCARD_WAIT = 30000;  // lo que esperamos a que quien pagó descarte
const AWAY_WAIT = 9000;      // si quien tiene el turno está desconectado, juega Paco por él
const FORCED_WAIT = 25000;   // si está obligado a pedir la cuenta y no la pide

const app = $("#app");
const stage = () => $("#stage");
let me = null, code = null, roomRef = null, state = null, unsub = null;
let G = null;              // la partida (la tele manda)
let view = "";             // pantalla actual
let shownSeq = 0;          // último evento ya animado
let busy = false;          // animando el ticket: no se pasa de bar todavía
let ticketDoneFor = 0, pendingDiscard = null, phaseSince = Date.now(), turnSince = Date.now(), turnKey = "", nagged = "";
let settings = loadSettings();

function loadSettings() {
  try { return { sound: true, music: true, voz: true, ambiente: true, ...JSON.parse(localStorage.getItem("ld_settings") || "{}") }; } catch { return { sound: true, music: true, voz: true, ambiente: true }; }
}
function saveSettings() { try { localStorage.setItem("ld_settings", JSON.stringify(settings)); } catch {} }

/* ---------------- Escenario a escala ---------------- */

function fit() {
  const s = stage(); if (!s) return;
  const k = Math.min(innerWidth / 1920, innerHeight / 1080);
  s.style.transform = `translate(${(innerWidth - 1920 * k) / 2}px, ${(innerHeight - 1080 * k) / 2}px) scale(${k})`;
  s.dataset.k = k;
}
addEventListener("resize", fit);
const K = () => Number(stage()?.dataset.k || 1);
/** Posición de un elemento en coordenadas del escenario. */
function pos(el) {
  const r = el.getBoundingClientRect(), s = stage().getBoundingClientRect(), k = K();
  return { x: (r.left - s.left) / k, y: (r.top - s.top) / k, w: r.width / k, h: r.height / k };
}

/* ---------------- Sonido y mando ---------------- */

let unlocked = false;
function unlock() {
  if (unlocked) return;
  unlocked = true;
  Sound.unlock();
  $("#sound-hint")?.remove();
}
document.addEventListener("pointerdown", unlock);
function applySound() {
  Sound.setEnabled(settings.sound);
  Sound.setMusic(settings.music && settings.sound);
  Sound.setAmbient(settings.ambiente);
  Voz.setEnabled(settings.voz);
  const b = $("#mute");
  if (b) { b.textContent = settings.sound ? "🔊" : "🔇"; b.classList.toggle("off", !settings.sound); }
}
document.addEventListener("keydown", (e) => {
  unlock();
  if (e.key === "m" || e.key === "M") { settings.sound = !settings.sound; saveSettings(); applySound(); return; }
  if (!["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(e.key)) return;
  const items = [...document.querySelectorAll("#stage button")].filter((b) => !b.disabled && b.offsetParent !== null);
  if (!items.length) return;
  e.preventDefault();
  const i = items.indexOf(document.activeElement);
  const step = e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 1;
  items[i < 0 ? 0 : (i + step + items.length) % items.length].focus();
});
document.addEventListener("click", (e) => { const b = e.target.closest("button"); if (b && !b.disabled) Sound.play("click"); }, true);

/* ---------------- Paco ---------------- */

let pacoTimer = null;
function paco(key, vars, { hold = 6500, shout = false } = {}) {
  const txt = typeof key === "string" && !vars && key.includes(" ") ? key : line(key, vars);
  const b = $("#bubble");
  if (!b || !txt) return;
  b.textContent = txt;
  b.classList.toggle("shout", shout);
  b.parentElement.classList.remove("talk"); void b.offsetWidth; b.parentElement.classList.add("talk");
  clearTimeout(pacoTimer);
  pacoTimer = setTimeout(() => b.parentElement.classList.remove("talk"), hold);
}

/** Paco canta la comanda a la cocina (con voz) y, a veces, luego suelta su comentario. */
let followTimer = null;
function comanda(text, code, follow, vars, chance = 0.45) {
  clearTimeout(followTimer);
  paco(text, null, { shout: true, hold: 3200 });
  Voz.shout(text, code);
  if (follow && Math.random() < chance) followTimer = setTimeout(() => paco(follow, vars), 2600);
}
const SHOUT = {
  premium: "¡Y que sea de la buena!",
  quemado: "¡Se nos ha quemado! ¡Invita la casa!",
  banyo: "¡El baño, al fondo a la derecha!",
  cumple: "¡Cumpleaños feliz! ¡Tarta pa la mesa!",
  sentido: "¡Cambio de sentido!",
  cuenta: "¡La cuenta pa la mesa!",
  propina: "¡Boteeee!",
  medias: "¡A medias!",
  pachas: "¡A pachas, a pachas!",
  bar: "¡Pasen, pasen, que hay sitio!",
};

/* ---------------- Menú ---------------- */

function shell(inner, cls = "") {
  app.innerHTML = `<div id="stage" class="${cls}">${inner}
    <button id="mute" class="corner-btn" aria-label="Sonido">🔊</button>
    ${unlocked ? "" : `<button id="sound-hint" class="corner-btn hint-btn">Toca o pulsa una tecla para el sonido</button>`}
  </div>`;
  fit();
  $("#mute").onclick = (e) => { e.stopPropagation(); settings.sound = !settings.sound; saveSettings(); applySound(); };
  $("#sound-hint")?.addEventListener("click", unlock);
  applySound();
}

function showMenu() {
  view = "menu";
  Sound.scene("menu");
  shell(`
    <section class="menu">
      <div class="menu-sign">
        <p class="menu-pre">Ruta de bares para gente que no quiere pagar</p>
        <h1 class="logo">${TITLE}</h1>
        <p class="menu-tag">Aquí siempre invita otro.</p>
      </div>
      <div class="menu-btns">
        <button class="btn big" id="play">Abrir la mesa</button>
        <button class="btn" id="howto">Cómo se juega</button>
        <button class="btn ghost" id="settings">Ajustes</button>
      </div>
      <div class="menu-cards">${["c14", "c36", "c26", "c50", "c70", "c77"].map((id, i) => `<div class="mc mc${i}">${cardHTML(id)}</div>`).join("")}</div>
      <div class="paco menu-paco talk"><div class="paco-face">🤵</div><div class="bubble" id="bubble">${esc(line("bienvenida"))}</div></div>
      <p class="version">versión ${VERSION}${esLigero() ? " · modo ligero" : ""}</p>
    </section>`, "s-menu");
  $("#play").onclick = () => { unlock(); Sound.play("jugar"); createRoom(); };
  $("#howto").onclick = showHowto;
  $("#settings").onclick = showSettings;
  $("#play").focus();
}

function showHowto() {
  view = "howto";
  shell(`
    <section class="howto-page">
      <h2 class="title">Cómo se juega</h2>
      <div class="howto-grid">
        <div class="hw"><b>1</b><p>Cada ronda es un bar. En tu turno pides <em>una</em> carta de tu móvil. Durante el bar no se roba: lo que tienes es lo que hay.</p></div>
        <div class="hw"><b>2</b><p><span class="tc carne">Carne</span>, <span class="tc pescado">pescado</span> y <span class="tc verdura">verdura</span> van en su columna, y cada tapa nueva vale <em>igual o más</em> que la anterior.</p></div>
        <div class="hw"><b>3</b><p>El <span class="tc vino">vino</span> siempre entra. Las botellas van de 4 en 4 y cada una dobla el grupo: 30, 60, 120, 240 €.</p></div>
        <div class="hw"><b>4</b><p>Si no puedes pedir nada, <em>pides la cuenta y pagas</em>. Si ya se han jugado tantas cartas como sois, también puedes pedirla tú… y ganas una carta extra para siempre.</p></div>
        <div class="hw"><b>5</b><p>Especiales: baño, cumple, café, plato quemado, premium, cambio de sentido. Y con la cuenta pedida: propina, a medias, a pachas.</p></div>
        <div class="hw"><b>6</b><p>Cuando alguien se queda sin ahorros, se acaba la ruta. Gana quien más dinero conserve.</p></div>
      </div>
      <button class="btn" id="back">Volver</button>
    </section>`, "s-howto");
  $("#back").onclick = showMenu;
  $("#back").focus();
}

function showSettings() {
  view = "settings";
  const row = (key, label, on) => `<div class="set-row"><span>${label}</span>
    <button class="seg ${on ? "on" : ""}" data-key="${key}" data-v="1">Sí</button><button class="seg ${!on ? "on" : ""}" data-key="${key}" data-v="0">No</button></div>`;
  shell(`
    <section class="settings-page">
      <h2 class="title">Ajustes</h2>
      ${row("sound", "Sonido", settings.sound)}
      ${row("music", "Rumba de fondo", settings.music)}
      ${row("ambiente", "Murmullo del bar", settings.ambiente)}
      ${row("voz", "Paco canta las comandas", settings.voz)}
      ${row("ligero", "Modo ligero (para teles lentas)", esLigero())}
      <button class="btn" id="back">Volver</button>
    </section>`, "s-settings");
  $$(".seg").forEach((b) => b.onclick = () => {
    const on = b.dataset.v === "1";
    if (b.dataset.key === "ligero") ponLigero(on); else { settings[b.dataset.key] = on; saveSettings(); applySound(); }
    showSettings();
  });
  $("#back").onclick = showMenu;
  $("#back").focus();
}

/* ---------------- Sala ---------------- */

async function createRoom() {
  shell(`<p class="loading">Preparando la mesa…</p>`);
  try {
    me = me || await login();
    let c = null;
    for (let i = 0; i < 10 && !c; i++) {
      const t = randCode();
      if (!(await get(ref(db, `rooms/${t}/host`))).exists()) c = t;
    }
    if (!c) throw new Error("No encuentro un código libre");
    code = c;
    G = null; shownSeq = 0;
    await set(ref(db, `rooms/${code}`), { game: "dolorosa", host: me.uid, phase: "lobby", createdAt: serverTimestamp() });
    sessionStorage.setItem("ld_room", code);
    listen();
  } catch (e) {
    console.error(e);
    shell(`<section class="menu"><p class="error">No he podido abrir la mesa: ${esc(e.message)}</p><button class="btn" id="back">Volver</button></section>`);
    $("#back").onclick = showMenu;
  }
}

function listen() {
  unsub?.();
  roomRef = ref(db, `rooms/${code}`);
  unsub = onValue(roomRef, (snap) => {
    state = snap.val();
    if (!state) { code = null; G = null; showMenu(); return; }
    if (state.g && !G) { try { G = JSON.parse(state.g); shownSeq = G.seq; } catch {} }
    onState();
  });
}

function leave() {
  unsub?.(); unsub = null;
  if (roomRef) remove(roomRef).catch(() => {});
  state = null; code = null; roomRef = null; G = null;
  sessionStorage.removeItem("ld_room");
}

function joinURL() {
  const u = new URL("play.html", location.href);
  u.search = ""; u.hash = "";
  u.searchParams.set("room", code);
  return u.toString();
}

const players = () => sortedPlayers(state);
const pl = (uid) => state?.players?.[uid] || { name: "?" };
const nm = (uid) => pl(uid).name || "Alguien";

function onState() {
  if (state.phase === "lobby") {
    if (view !== "lobby") renderLobby();
    else renderLobbyPlayers();
    processIntents();
    return;
  }
  if (!G) return;
  processIntents();
  if (view !== "game" && view !== "end") renderGame();
  else if (view === "game") updateSeats();
}

function renderLobby() {
  view = "lobby";
  Sound.scene("sala");
  const url = joinURL();
  shell(`
    <section class="lobby">
      <div class="join-box">
        <p class="room-code">Mesa <span>${code}</span></p>
        <div class="qr" id="qr"></div>
        <p class="join-text">Apunta con la cámara o entra en<br><b>${esc(url.replace(/^https?:\/\//, ""))}</b></p>
      </div>
      <div class="lobby-side">
        <h2>En la mesa <small id="count"></small></h2>
        <div class="lobby-players" id="players"></div>
        <p class="lobby-status" id="lobby-status"></p>
        <div class="row">
          <button class="btn big" id="start">Empezar la ruta</button>
          <button class="btn ghost" id="exit">Cerrar la mesa</button>
        </div>
      </div>
      <div class="paco lobby-paco talk"><div class="paco-face">🤵</div><div class="bubble" id="bubble">${esc(line("sala"))}</div></div>
    </section>`, "s-lobby");
  const qr = window.qrcode(0, "M");
  qr.addData(url); qr.make();
  $("#qr").innerHTML = qr.createSvgTag({ cellSize: 8, margin: 2, scalable: true });
  $("#start").onclick = () => startGame();
  $("#exit").onclick = () => { leave(); showMenu(); };
  renderLobbyPlayers();
}

let knownLobby = new Set();
function renderLobbyPlayers() {
  const el = $("#players"); if (!el) return;
  const ps = players().filter((p) => p.connected !== false);
  el.innerHTML = ps.map((p) => `<div class="lp ${knownLobby.has(p.uid) ? "" : "new"}">${avatarHTML(p)}<b>${esc(p.name)}</b></div>`).join("")
    + Array.from({ length: Math.max(0, R.MIN_PLAYERS - ps.length) }, () => `<div class="lp empty"><div class="avatar empty">?</div><b>Silla libre</b></div>`).join("");
  ps.filter((p) => !knownLobby.has(p.uid)).forEach(() => Sound.play("entra"));
  knownLobby = new Set(ps.map((p) => p.uid));
  $("#count").textContent = `${ps.length} de ${R.MAX_PLAYERS}`;
  const ok = ps.length >= R.MIN_PLAYERS;
  $("#start").disabled = !ok;
  $("#lobby-status").textContent = ok ? "Cuando estéis todos, empezad (desde aquí o desde el móvil del primero que llegó)."
    : `Faltan ${R.MIN_PLAYERS - ps.length} para empezar. Se juega de ${R.MIN_PLAYERS} a ${R.MAX_PLAYERS}.`;
}

async function startGame(again = false) {
  const ps = players().filter((p) => p.connected !== false).slice(0, R.MAX_PLAYERS);
  if (ps.length < R.MIN_PLAYERS) return;
  G = R.newGame(ps.map((p) => p.uid));
  G.gid = Date.now();
  G.ack = ackFromIntents();
  shownSeq = G.seq;
  view = "";
  await update(roomRef, { phase: "game", g: JSON.stringify(G) });
  Sound.play("fanfarria");
  setTimeout(() => comanda(SHOUT.bar, "s-bar", "bar", { b: G.bar }, 1), 900);
}
// Al empezar, lo que hubiera pendiente en los buzones ya no vale.
function ackFromIntents() {
  const a = {};
  for (const [u, it] of Object.entries(state.intents || {})) a[u] = it?.s || 0;
  return a;
}

/* ---------------- Lo que piden los móviles ---------------- */

let writing = Promise.resolve();
function writeG() {
  G.rev = (G.rev || 0) + 1; // los móviles ignoran cualquier versión más vieja que la que ya tienen
  const s = JSON.stringify(G);
  writing = writing.then(() => update(roomRef, { g: s })).catch((e) => console.error(e));
  return writing;
}

function processIntents() {
  const its = state.intents || {};
  let changed = false;
  for (const [u, it] of Object.entries(its)) {
    if (!it || !it.s) continue;
    if (state.phase === "lobby") {
      // En la sala, el primero en llegar puede empezar desde su móvil.
      if (it.a === "start" && it.s > (lobbyAck[u] || 0)) {
        lobbyAck[u] = it.s;
        if (players()[0]?.uid === u) startGame();
      }
      continue;
    }
    G.ack = G.ack || {};
    if (it.s <= (G.ack[u] || 0)) continue;
    G.ack[u] = it.s;
    changed = true;
    try { handle(u, it); G.err = null; }
    catch (e) { G.err = { uid: u, s: it.s, msg: e.message }; }
  }
  if (changed) { writeG(); afterChange(); }
}
const lobbyAck = {};

function handle(u, it) {
  switch (it.a) {
    case "play": R.play(G, u, { id: it.id, premium: it.p || undefined, target: it.t || undefined }); break;
    case "ask": R.ask(G, u); G.billDeadline = serverNow() + BILL_WINDOW; break;
    case "pass": R.pass(G, u); break;
    case "bplay": R.billPlay(G, u, { id: it.id, target: it.t || undefined }); G.billDeadline = Math.max(G.billDeadline || 0, serverNow() + BILL_EXTEND); break;
    case "bpass": R.billPass(G, u); break;
    case "discard":
      if (G.phase !== "discard" || G.result?.asker !== u) throw new Error("Ahora no toca descartar");
      pendingDiscard = it.ids || [];
      break;
    case "again": if (G.phase === "end" && players()[0]?.uid === u) again(); break;
    default: throw new Error("No entiendo esa petición");
  }
}

/** Tras cada cambio: cobrar si toca y animar lo nuevo. */
function afterChange() {
  if (G.phase === "bill" && R.billDone(G)) { R.resolve(G); writeG(); }
  if (G.phase === "discard" && pendingDiscard && ticketDoneFor === G.result.round && !busy) {
    const ids = pendingDiscard; pendingDiscard = null;
    R.discardAndNext(G, G.result.asker, ids); writeG();
  }
  if (view === "game") animateNew();
}

/* ---------------- Reloj de la tele ---------------- */

setInterval(() => {
  if (!G || !state || state.phase !== "game" || view !== "game") return;
  const now = serverNow();
  let changed = false;
  if (G.phase === "turn") {
    const u = R.current(G);
    const key = `${G.seq}|${u}`;
    if (key !== turnKey) { turnKey = key; turnSince = Date.now(); }
    const idle = Date.now() - turnSince;
    const away = pl(u).connected === false;
    if (R.canPass(G, u) && !R.legalIds(G, u).length && idle > 1500) { R.pass(G, u); changed = true; }
    else if ((away && idle > AWAY_WAIT) || (R.mustAsk(G, u) && idle > FORCED_WAIT)) {
      paco("auto", { n: nm(u) });
      autoMove(u); changed = true;
    } else if (idle > 35000 && nagged !== key) { nagged = key; paco("espera", { n: nm(u) }); }
  } else if (G.phase === "bill") {
    for (const u of G.order) if (pl(u).connected === false) R.billPass(G, u);
    if (R.billDone(G) || now > (G.billDeadline || 0)) { R.resolve(G); changed = true; }
    updateBillBar();
  } else if ((G.phase === "next" || G.phase === "discard") && !busy && ticketDoneFor === G.result.round) {
    const waited = Date.now() - ticketDoneAt;
    const awayPayer = pl(G.result.asker).connected === false;
    if (G.phase === "next" && waited > 2500) { R.discardAndNext(G, G.result.asker, []); changed = true; }
    else if (G.phase === "discard" && (pendingDiscard || waited > DISCARD_WAIT || (awayPayer && waited > 3000))) {
      const ids = pendingDiscard || []; pendingDiscard = null;
      R.discardAndNext(G, G.result.asker, ids); changed = true;
    }
  }
  if (changed) { writeG(); animateNew(); }
}, 400);
let ticketDoneAt = 0;

/** Paco juega por quien no está: la tapa más barata, o vino, o lo que haya; o pide la cuenta. */
function autoMove(u) {
  if (R.mustAsk(G, u)) { R.ask(G, u); G.billDeadline = serverNow() + BILL_WINDOW; return; }
  if (R.canPass(G, u)) { R.pass(G, u); return; }
  const legal = R.legalIds(G, u).map((id) => CARDS[id]);
  const order = (c) => (c.k === "tapa" ? c.v : c.k === "vino" ? 45 : c.k === "banyo" ? 5 : 90);
  legal.sort((a, b) => order(a) - order(b));
  const c = legal[0];
  R.play(G, u, { id: c.id, target: c.k === "quemado" ? TYPES.find((t) => !G.table.burnt[t]) : undefined });
}

/* ---------------- La mesa ---------------- */

function renderGame() {
  if (G.phase === "end" && ticketDoneFor === G.result?.round) return renderEnd();
  view = "game";
  Sound.scene("bar");
  shell(`
    <div class="wall"></div><div class="table-top"></div>
    <header class="g-head">
      <div class="logo-s">${TITLE}</div>
      <div class="bar-sign"><small id="round"></small><b id="bar"></b></div>
    </header>
    <section class="cols">${TYPES.map((t) => `
      <div class="col t-${t}" data-t="${t}">
        <div class="col-head"><span>${TYPE_INFO[t].em} ${TYPE_INFO[t].label}</span><b class="col-sub"></b></div>
        <div class="col-stack"></div>
      </div>`).join("")}
    </section>
    <aside class="side">
      <div class="pizarra"><small>La dolorosa</small><b id="total">0 €</b><p id="hint"></p></div>
      <div class="vinos"><h3>🍷 Vinos</h3><div id="wine" class="wine-groups"></div></div>
      <div class="extras" id="extras"></div>
    </aside>
    <div class="paco game-paco"><div class="paco-face">🤵</div><div class="bubble" id="bubble"></div></div>
    <div class="dir" id="dir"></div>
    <footer class="seats" id="seats"></footer>
    <div class="billbar" id="billbar" hidden></div>
    <div class="overlay" id="overlay"></div>`, "s-game");
  drawTable();
  updateSeats();
  if (G.phase === "bill") showBillBar();
  if ((G.phase === "next" || G.phase === "discard" || G.phase === "end") && ticketDoneFor !== G.result?.round) playTicket();
}

function drawTable() {
  if (!$("#seats")) return;
  const T = G.table;
  $("#round").textContent = `Bar ${G.round}`;
  $("#bar").textContent = G.bar;
  for (const t of TYPES) {
    const col = $(`.col[data-t="${t}"]`);
    const stack = col.querySelector(".col-stack");
    const cards = T.cols[t];
    const n = cards.length + (T.burnt[t] ? 1 : 0);
    const H = 600, CH = 308;
    const step = n > 1 ? Math.min(64, (H - CH) / (n - 1)) : 0;
    let html = cards.map((x, i) => `<div class="slot" style="top:${i * step}px;z-index:${i}">${cardHTML(x.id, { premium: !!x.p, price: CARDS[x.id].v * (x.p ? 2 : 1) })}</div>`).join("");
    if (T.burnt[t]) html += `<div class="slot burnt" style="top:${cards.length * step + 10}px;z-index:50">${cardHTML(T.burnt[t].id, { premium: !!T.burnt[t].p })}<div class="smoke"></div></div>`;
    if (!n) html = `<div class="col-empty">${TYPE_INFO[t].em}<p>Sin pedir</p></div>`;
    stack.innerHTML = html;
    col.classList.toggle("closed", !!T.burnt[t] || T.cafe);
    const sub = R.billLines(G).lines.filter((l) => l.t === t).reduce((s, l) => s + l.amount, 0);
    col.querySelector(".col-sub").textContent = n ? `${sub} €` : "";
  }
  // Vinos de 4 en 4: cada botella enseña lo que vale ya el grupo (30, 60, 120, 240)
  const groups = [];
  T.wine.forEach((x, i) => { (groups[Math.floor(i / R.WINE_GROUP)] ||= []).push({ ...x, add: R.wineCost(i) * (x.p ? 2 : 1) }); });
  groups.forEach((g) => { let acc = 0; g.forEach((x) => { acc += x.add; x.price = acc; }); });
  $("#wine").innerHTML = groups.length ? groups.map((g) => `<div class="wg"><div class="wg-bottles">${g.map((x) => `<div class="bottle ${x.p ? "prem" : ""}" data-id="${x.id}"><span>🍾</span><b>${x.price}</b></div>`).join("")}</div><small>${g.at(-1).price} €</small></div>`).join("")
    : `<p class="muted">Ni una botella. Esta mesa es muy sana.</p>`;
  // Extras
  const ex = [];
  if (T.cafes.length) ex.push(`<div class="ex cafe">${T.cafes.map((id) => `<span data-id="${id}">☕</span>`).join("")}<small>${T.cafes.length} café${T.cafes.length > 1 ? "s" : ""} · ${T.cafes.length * 10} €</small></div>`);
  if (T.cakes.length) ex.push(`<div class="ex cake">${T.cakes.map((x) => `<span data-id="${x.id}">🎂</span>`).join("")}<small>Cumple de ${T.cakes.map((x) => esc(nm(x.uid))).join(", ")} · ${T.cakes.length * 40} €</small></div>`);
  if (T.tips.length) ex.push(`<div class="ex tip">${T.tips.map((id) => `<span data-id="${id}">💶</span>`).join("")}<small>Propina${T.tips.length > 1 ? "s" : ""} · ${T.tips.length * R.cheapestTapa(G)} €</small></div>`);
  $("#extras").innerHTML = ex.join("");
  // Pizarra
  const { total } = R.billLines(G);
  setTotal(total);
  const hint = $("#hint");
  if (G.phase === "bill") hint.textContent = "Cuenta pedida";
  else if (T.cafe) hint.textContent = "Con café: ya solo cafés o baño";
  else if (G.plays >= R.N(G)) hint.textContent = "Ya se puede pedir la cuenta";
  else hint.textContent = `${G.plays} de ${R.N(G)} cartas para poder pedirla`;
  const dir = $("#dir");
  dir.innerHTML = G.dir === 1 ? `La ronda va <b>→</b>` : `La ronda va <b>←</b>`;
  dir.classList.toggle("rev", G.dir === -1);
}

let shownTotal = 0, totalAnim = null;
function setTotal(v) {
  const el = $("#total"); if (!el) return;
  cancelAnimationFrame(totalAnim);
  const from = shownTotal, t0 = performance.now();
  const step = (t) => {
    const k = Math.min(1, (t - t0) / 600);
    const cur = Math.round(from + (v - from) * (1 - (1 - k) ** 3));
    el.textContent = `${cur} €`;
    if (k < 1) totalAnim = requestAnimationFrame(step); else shownTotal = v;
  };
  if (from !== v) { totalAnim = requestAnimationFrame(step); el.animate([{ transform: "scale(1.18) rotate(-2deg)" }, { transform: "none" }], { duration: 500 }); }
  else el.textContent = `${v} €`;
}

function updateSeats() {
  const el = $("#seats"); if (!el || !G) return;
  const cur = G.phase === "turn" ? R.current(G) : null;
  el.style.setProperty("--n", G.order.length);
  el.innerHTML = G.order.map((u) => {
    const p = pl(u), h = G.hands[u]?.length || 0, tk = G.tokens[u] || 0;
    const st = [];
    if (G.banyo[u]) st.push(`<span class="badge wc">🚽 en el baño</span>`);
    if (G.cumple[u]) st.push(`<span class="badge bd">🎂 cumple</span>`);
    if (p.connected === false) st.push(`<span class="badge off">📵 fuera</span>`);
    if (G.phase === "bill" && G.bill.asker === u) st.push(`<span class="badge bill">🧾 pide</span>`);
    const low = G.savings[u] < 200;
    return `<div class="seat ${u === cur ? "turn" : ""} ${G.banyo[u] ? "away" : ""}" data-uid="${u}">
      ${u === cur ? `<div class="turn-flag">Le toca</div>` : ""}
      ${avatarHTML(p)}
      <b class="s-name">${esc(p.name)}</b>
      <span class="s-money ${low ? "low" : ""}">${G.savings[u]} €</span>
      <div class="s-hand">${Array.from({ length: Math.min(h, 8) }, () => backHTML("mini")).join("")}<small>${h}${tk ? ` · máx ${R.HAND + tk}` : ""}</small></div>
      <div class="s-badges">${st.join("")}</div>
    </div>`;
  }).join("");
}

/* ---------------- Animaciones de cada jugada ---------------- */

function seatEl(u) { return $(`.seat[data-uid="${u}"]`); }

function fly(fromEl, toEl, { delay = 0 } = {}) {
  if (!fromEl || !toEl) return;
  const a = pos(fromEl), b = pos(toEl);
  const dx = a.x + a.w / 2 - (b.x + b.w / 2), dy = a.y + a.h / 2 - (b.y + b.h / 2);
  toEl.animate([
    { transform: `translate(${dx}px, ${dy}px) scale(.35) rotate(-25deg)`, opacity: 0.2 },
    { transform: `translate(${dx * 0.3}px, ${dy * 0.3 - 60}px) scale(1.12) rotate(6deg)`, opacity: 1, offset: 0.6 },
    { transform: "none", opacity: 1 },
  ], { duration: esLigero() ? 350 : 650, delay, easing: "cubic-bezier(.3,.7,.3,1)", fill: "backwards" });
}

function animateNew() {
  if (!G || view !== "game") return;
  const e = G.last;
  drawTable();
  updateSeats();
  if (!e || e.seq <= shownSeq) {
    if (G.phase === "bill") showBillBar();
    maybeTicket();
    return;
  }
  // Puede que se hayan juntado varios eventos (p. ej. pasar + cobrar): animamos el último.
  shownSeq = e.seq;
  const n = nm(e.uid), c = CARDS[e.id];
  const from = seatEl(e.uid);
  const find = (id) => $(`#stage [data-id="${id}"]`);
  switch (e.kind) {
    case "tapa": {
      const el = find(e.id)?.closest(".slot") || find(e.id);
      fly(from, el);
      Sound.play("carta");
      if (e.premium) { Sound.play("fanfarria", { at: 0.4, vol: 0.5 }); comanda(`${c.grito} ${SHOUT.premium}`, null, "premium", { n }, 0.6); }
      else comanda(c.grito, c.voz, c.v >= 60 ? "tapaCara" : c.v <= 10 ? "tapaBarata" : "tapa", { n, d: c.name });
      break;
    }
    case "vino":
      fly(from, find(e.id));
      Sound.play("corcho");
      comanda(c.grito + (e.premium ? ` ${SHOUT.premium}` : ""), e.premium ? null : c.voz, (e.n - 1) % R.WINE_GROUP === R.WINE_GROUP - 1 ? "vinoCaro" : "vino", { n }, (e.n - 1) % R.WINE_GROUP === R.WINE_GROUP - 1 ? 1 : 0.4);
      break;
    case "cafe":
      fly(from, find(e.id));
      Sound.play("cucharilla");
      comanda(c.grito, c.voz, e.n > 1 ? "cafeMas" : "cafe", { n }, e.n > 1 ? 0.4 : 0.9);
      break;
    case "quemado": {
      const el = find(e.id)?.closest(".slot");
      fly(from, el);
      Sound.play("chisporroteo");
      comanda(SHOUT.quemado, "s-quemado", CARDS[e.id].cero ? "quemadoCero" : "quemado", { n, d: TYPE_INFO[e.t].label.toLowerCase() }, 0.9);
      break;
    }
    case "banyo":
      Sound.play("cisterna");
      bigPop("🚽", `${n} se va al baño`);
      comanda(SHOUT.banyo, "s-banyo", "banyo", { n }, 0.9);
      break;
    case "cumple":
      fly(from, find(e.id));
      Sound.play("matasuegras"); Sound.play("aplausos", { at: 0.6, vol: 0.6 });
      bigPop("🎂", `¡Cumple de ${n}!`);
      comanda(SHOUT.cumple, "s-cumple", "cumple", { n }, 1);
      break;
    case "sentido":
      Sound.play("fiu");
      bigPop(G.dir === 1 ? "↻" : "↺", "Cambio de sentido");
      comanda(SHOUT.sentido, "s-sentido", "sentido", { n }, 0.5);
      break;
    case "pasa": Sound.play("pop"); paco("pasa", { n }); break;
    case "cuenta":
      Sound.play("caja");
      showBillBar();
      comanda(SHOUT.cuenta, "s-cuenta", e.forced && e.early ? "cuentaObligada" : "cuenta", { n }, 1);
      break;
    case "propina": fly(from, find(e.id)); Sound.play("campana"); comanda(SHOUT.propina, "s-propina", "propina", { n }, 0.6); updateBillBar(); break;
    case "medias": Sound.play("picado"); bigPop("✂️", `${n} y ${nm(e.target)} a medias`); comanda(SHOUT.medias, "s-medias", "medias", { n, o: nm(e.target) }, 1); break;
    case "pachas": Sound.play("picado"); bigPop("🤝", "¡A pachas!"); comanda(SHOUT.pachas, "s-pachas", "pachas", { n }, 1); break;
    case "cobro": hideBillBar(); playTicket(); return;
    case "bar":
      hideBillBar();
      shownTotal = 0; setTotal(0);
      Sound.play("entra");
      comanda(SHOUT.bar, "s-bar", "bar", { b: G.bar }, 1);
      bigPop("🍻", G.bar, "bar");
      break;
  }
  if (G.backFromWc && e.kind !== "banyo") setTimeout(() => paco("vuelta", { n: nm(G.backFromWc) }), 2600);
  if (G.phase === "turn") {
    const cu = seatEl(R.current(G));
    cu?.animate([{ transform: "translateY(0)" }, { transform: "translateY(-14px)" }, { transform: "translateY(0)" }], { duration: 500, delay: 300 });
    if (G.plays === R.N(G) && e.kind !== "bar") setTimeout(() => paco("puedePedir"), 2200);
  }
  maybeTicket();
}

function maybeTicket() {
  if ((G.phase === "next" || G.phase === "discard" || G.phase === "end") && ticketDoneFor !== G.result?.round && !busy) playTicket();
}

function bigPop(em, txt, cls = "") {
  const o = document.createElement("div");
  o.className = `bigpop ${cls}`;
  o.innerHTML = `<span>${em}</span><b>${esc(txt)}</b>`;
  stage().appendChild(o);
  o.animate([{ transform: "translate(-50%,-50%) scale(.3)", opacity: 0 }, { transform: "translate(-50%,-50%) scale(1.08)", opacity: 1, offset: 0.25 },
    { transform: "translate(-50%,-50%) scale(1)", opacity: 1, offset: 0.8 }, { transform: "translate(-50%,-50%) scale(.9)", opacity: 0 }],
  { duration: 2200, easing: "ease-out" }).onfinish = () => o.remove();
}

/* ---------------- La cuenta ---------------- */

function showBillBar() {
  const b = $("#billbar"); if (!b || G.phase !== "bill") return;
  b.hidden = false;
  const a = G.bill.asker;
  b.innerHTML = `<div class="bb-in">
    ${avatarHTML(pl(a))}
    <div><b>¡${esc(nm(a))} pide la cuenta!</b><p>Último momento: propinas para cualquiera; a medias o a pachas solo para ${esc(nm(a))}.</p></div>
    <div class="bb-time"><i id="bb-fill"></i></div>
  </div>`;
  updateBillBar();
}
function updateBillBar() {
  const f = $("#bb-fill"); if (!f || !G.billDeadline) return;
  const left = Math.max(0, G.billDeadline - serverNow());
  f.style.width = `${Math.min(100, (left / BILL_WINDOW) * 100)}%`;
}
function hideBillBar() { const b = $("#billbar"); if (b) b.hidden = true; }

async function playTicket() {
  if (busy || !G.result) return;
  busy = true;
  const res = G.result, round = res.round;
  const ov = $("#overlay");
  hideBillBar();
  // Muchas líneas: agrupamos tapas por tipo y vinos.
  let lines = res.lines;
  if (lines.length > 15) {
    const agg = [];
    for (const t of TYPES) {
      const ls = lines.filter((l) => l.t === t);
      const tap = ls.filter((l) => l.kind === "tapa");
      if (tap.length) agg.push({ label: `${TYPE_INFO[t].label} ×${tap.length}`, amount: tap.reduce((s, l) => s + l.amount, 0) });
      ls.filter((l) => l.kind === "quemado").forEach((l) => agg.push(l));
    }
    const vin = lines.filter((l) => l.kind === "vino");
    if (vin.length) agg.push({ label: `Vino ×${vin.length}`, amount: vin.reduce((s, l) => s + l.amount, 0) });
    lines.filter((l) => !["tapa", "quemado", "vino"].includes(l.kind)).forEach((l) => agg.push(l));
    lines = agg;
  }
  ov.innerHTML = `<div class="ticket-wrap">
    <div class="ticket">
      <div class="tk-head"><b>${esc(res.bar)}</b><small>Bar ${round} · Mesa de ${G.order.length}</small><small>Le atendió: Paco</small></div>
      <div class="tk-lines" id="tk-lines"></div>
      <div class="tk-total" id="tk-total"><span>TOTAL</span><b>… €</b></div>
      <p class="tk-foot">Gracias por su visita. Vuelva pronto (a otro bar).</p>
    </div>
    <div class="payers" id="payers"></div>
  </div>`;
  ov.classList.add("on");
  Sound.duck(0.35);
  await sleep(600);
  const box = $("#tk-lines");
  const gap = esLigero() ? 140 : Math.max(120, Math.min(300, 3200 / Math.max(1, lines.length)));
  for (const l of lines) {
    const d = document.createElement("div");
    d.className = `tk-line ${l.amount < 0 ? "neg" : ""}`;
    d.innerHTML = `<span>${esc(l.label)}</span><i></i><b>${l.amount} €</b>`;
    box.appendChild(d);
    box.scrollTop = box.scrollHeight;
    Sound.play("ticket");
    await sleep(gap);
  }
  await sleep(500);
  Sound.play("redoble");
  await sleep(1400);
  const tt = $("#tk-total b");
  tt.textContent = `${res.total} €`;
  $("#tk-total").animate([{ transform: "scale(1.5)" }, { transform: "scale(1)" }], { duration: 450, easing: "cubic-bezier(.2,1.6,.5,1)" });
  Sound.play("caja");
  await sleep(900);
  const pay = $("#payers");
  const n = nm(res.asker);
  for (const p of res.payers) {
    const d = document.createElement("div");
    d.className = "stamp";
    d.innerHTML = `${avatarHTML(pl(p.uid))}<div><small>Paga</small><b>${esc(nm(p.uid))}</b><em>−${p.amount} €</em></div>`;
    pay.appendChild(d);
    d.animate([{ transform: "scale(2.4) rotate(-12deg)", opacity: 0 }, { transform: "scale(1) rotate(-4deg)", opacity: 1 }], { duration: 380, easing: "cubic-bezier(.5,0,.6,1.4)", fill: "both" });
    Sound.play("picado", { vol: 0.8 });
    await sleep(700);
  }
  const notes = [];
  if (res.split?.kind === "medias") notes.push(`A medias entre ${esc(n)} y ${esc(nm(res.split.with))}.`);
  if (res.split?.kind === "pachas") notes.push("A pachas entre todos los presentes.");
  if (res.banyo.length) notes.push(`En el baño, casualmente: ${res.banyo.map((u) => esc(nm(u))).join(", ")}.`);
  if (res.cumple.length) notes.push(`De cumpleaños (no pagan): ${res.cumple.map((u) => esc(nm(u))).join(", ")}.`);
  notes.push(res.reward ? `${esc(n)} pidió la cuenta a tiempo: <b>+1 carta para siempre</b> y descarta las que quiera.`
    : `${esc(n)} la pidió antes de tiempo: <b>tira toda su mano</b>.`);
  const nt = document.createElement("div");
  nt.className = "pay-notes";
  nt.innerHTML = notes.map((x) => `<p>${x}</p>`).join("");
  pay.appendChild(nt);
  paco(res.total === 0 ? "gratis" : res.total >= 250 ? "cobroGrande" : res.total <= 90 ? "cobroPeque" : "cobroGrande", { n, m: res.total });
  updateSeats();
  await sleep(G.phase === "end" ? 3500 : 3000);
  ticketDoneFor = round;
  ticketDoneAt = Date.now();
  busy = false;
  Sound.duck(1);
  if (G.phase === "end") { Sound.play("ovacion"); paco("fin"); setTimeout(renderEnd, 600); return; }
  if (G.phase === "discard" && !pendingDiscard) {
    nt.insertAdjacentHTML("beforeend", `<p class="waiting">Esperando a que ${esc(n)} elija qué cartas tira…</p>`);
  }
  // Al bar siguiente lo lleva el reloj (o el descarte).
  const closeWhenNext = setInterval(() => {
    if (!G || G.round !== round) { clearInterval(closeWhenNext); ov.classList.remove("on"); ov.innerHTML = ""; }
  }, 200);
  afterChange();
}

/* ---------------- Final ---------------- */

function renderEnd() {
  view = "end";
  Sound.scene("fin");
  const rank = G.ranking || [...G.order].sort((a, b) => G.savings[b] - G.savings[a]);
  const top = rank.slice(0, 3);
  const podium = [top[1], top[0], top[2]].map((u, i) => u ? `<div class="pod p${[2, 1, 3][i]}">
      ${avatarHTML(pl(u))}<b>${esc(nm(u))}</b><span class="${G.savings[u] < 0 ? "neg" : ""}">${G.savings[u]} €</span><div class="step">${[2, 1, 3][i]}</div></div>` : `<div class="pod empty"></div>`).join("");
  const aw = R.awards(G);
  shell(`
    <section class="end">
      <h2 class="title">Fin de la ruta</h2>
      <p class="end-sub">${esc(nm(rank[0]))} vuelve a casa con la cartera más gorda. Los demás, con historias.</p>
      <div class="podium">${podium}</div>
      <div class="end-rest">${rank.slice(3).map((u, i) => `<div class="er"><b>${i + 4}.</b>${avatarHTML(pl(u), "tiny")}<span>${esc(nm(u))}</span><em class="${G.savings[u] < 0 ? "neg" : ""}">${G.savings[u]} €</em></div>`).join("")}</div>
      <div class="awards">${aw.map((a) => `<div class="aw">${avatarHTML(pl(a.uid), "tiny")}<div><b>${esc(a.title)}</b><small>${esc(nm(a.uid))} · ${esc(a.text)}</small></div></div>`).join("")}</div>
      <div class="row end-btns"><button class="btn big" id="again">Otra ruta, mismos amigos</button><button class="btn ghost" id="menu">Menú</button></div>
    </section>`, "s-end");
  $("#again").onclick = again;
  $("#menu").onclick = () => { leave(); showMenu(); };
  setTimeout(() => $("#again")?.focus(), 50);
  Sound.play("fanfarria");
}

async function again() {
  view = "";
  ticketDoneFor = 0; busy = false; pendingDiscard = null;
  await startGame(true);
}

/* ---------------- Arranque y actualización sola ---------------- */

async function boot() {
  shell(`<p class="loading">Abriendo el bar…</p>`);
  try { me = await login(); } catch (e) { console.error(e); }
  const saved = sessionStorage.getItem("ld_room");
  if (saved && me) {
    try {
      const s = await get(ref(db, `rooms/${saved}`));
      if (s.exists() && s.val().host === me.uid) { code = saved; listen(); return; }
    } catch {}
    sessionStorage.removeItem("ld_room");
  }
  showMenu();
}

// Cada dos minutos mira si hay versión nueva; recarga solo en momentos tranquilos.
setInterval(async () => {
  if (!["menu", "howto", "settings", "lobby", "end"].includes(view)) return;
  try {
    const t = await (await fetch(`js/version.js?t=${Date.now()}`, { cache: "no-store" })).text();
    const v = /VERSION\s*=\s*"([^"]+)"/.exec(t)?.[1];
    if (v && v !== VERSION) {
      await Promise.all(["index.html", "play.html", "css/style.css", "js/host.js", "js/player.js", "js/rules.js", "js/cards.js", "js/cardview.js", "js/paco.js", "js/sound.js", "js/voz.js", "js/art.js", "js/version.js"]
        .map((f) => fetch(f, { cache: "reload" }).catch(() => {})));
      location.reload();
    }
  } catch {}
}, 120000);

window.__dolorosa = { get G() { return G; }, get state() { return state; } };
boot();
