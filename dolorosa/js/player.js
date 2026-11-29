// El móvil: tu mano de cartas. Pide a la tele lo que quieres jugar; la tele decide.
import { login, db, ref, set, update, onValue, serverTimestamp, onDisconnect, serverNow } from "./firebase.js";
import { DrawPad } from "./pad.js";
import * as R from "./rules.js";
import { CARDS, TYPES, TYPE_INFO, SPECIAL } from "./cards.js";
import { cardHTML } from "./cardview.js";
import { $, $$, esc, avatarHTML, sortedPlayers } from "./util.js";

const TITLE = "La Dolorosa";
const app = $("#app");
const params = new URLSearchParams(location.search);
let code = (params.get("room") || "").toUpperCase().replace(/[^A-Z]/g, "").slice(0, 4);
let me = null, state = null, G = null, unsub = null, presence = false;
let viewKey = "", sel = null, sending = 0, discardSel = new Set(), pad = null, lastTurnKey = "", toastTimer = null;

const roomPath = (p = "") => ref(db, `rooms/${code}${p ? "/" + p : ""}`);
const meP = () => state?.players?.[me.uid];
const nm = (u) => state?.players?.[u]?.name || "Alguien";

async function boot() {
  app.innerHTML = `<p class="loading">Entrando en el bar…</p>`;
  try { me = await login(); }
  catch (e) { app.innerHTML = `<div class="pcard-box"><p class="error">No he podido conectar. Revisa la conexión y recarga.</p></div>`; return; }
  code ? enterRoom() : showCodeForm();
}

function showCodeForm(err = "") {
  viewKey = "code";
  app.innerHTML = `<div class="pcard-box">
    <h1 class="logo small">${TITLE}</h1>
    <label>Código de la mesa <input id="code" maxlength="4" autocomplete="off" autocapitalize="characters" placeholder="ABCD"></label>
    ${err ? `<p class="error">${esc(err)}</p>` : ""}
    <button class="btn big" id="go">Entrar</button></div>`;
  $("#go").onclick = () => {
    const c = $("#code").value.toUpperCase().replace(/[^A-Z]/g, "");
    if (c.length !== 4) return;
    code = c; history.replaceState(null, "", `?room=${code}`); enterRoom();
  };
}

function enterRoom() {
  unsub?.();
  unsub = onValue(roomPath(), (snap) => {
    state = snap.val();
    if (!state?.host || state.game !== "dolorosa") { unsub?.(); unsub = null; showCodeForm("Esa mesa no existe o ya se ha cerrado."); return; }
    let g = null;
    if (state.g) { try { g = JSON.parse(state.g); } catch {} }
    // Una versión más vieja que la que ya tenemos (misma partida) no nos hace retroceder.
    if (g && G && g.gid === G.gid && g.rev < G.rev) g = G;
    G = g;
    render();
  }, () => showCodeForm("No se ha podido abrir la mesa."));
}

function hookPresence() {
  if (presence) return;
  presence = true;
  const conn = roomPath(`players/${me.uid}/connected`);
  onValue(ref(db, ".info/connected"), (s) => {
    if (s.val() !== true || !meP()) return;
    onDisconnect(conn).set(false);
    set(conn, true);
  });
}

function send(a, extra = {}) {
  const s = Math.max(Date.now(), (G?.ack?.[me.uid] || 0) + 1, sending + 1);
  sending = s;
  set(roomPath(`intents/${me.uid}`), { s, a, ...extra }).catch(() => toast("No llega al bar. ¿Hay cobertura?"));
  sel = null;
  render();
  if (navigator.vibrate) navigator.vibrate(15);
}
const waiting = () => sending && (G?.ack?.[me.uid] || 0) < sending;

function toast(msg) {
  let t = $("#toast");
  if (!t) { t = document.createElement("div"); t.id = "toast"; document.body.appendChild(t); }
  t.textContent = msg; t.classList.add("on");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => t.classList.remove("on"), 3200);
}

/* ---------------- Vistas ---------------- */

function render() {
  const p = meP();
  let key;
  if (state.phase === "lobby") key = p ? "lobby" : "join";
  else if (!G || !G.order.includes(me.uid)) key = "locked";
  else key = "game";
  if (p) hookPresence();
  if (G?.err?.uid === me.uid && G.err.s === sending && G.err.shown !== true) { toast(G.err.msg); G.err.shown = true; }
  if (key !== viewKey) { viewKey = key; pad = null; ({ join: renderJoin, lobby: renderLobby, locked: renderLocked, game: () => {} })[key](); }
  if (key === "lobby") refreshLobby();
  if (key === "game") renderGame();
}

function renderJoin() {
  let saved = ""; try { saved = localStorage.getItem("ld_name") || ""; } catch {}
  app.innerHTML = `<div class="pcard-box">
    <h1 class="logo small">${TITLE}</h1>
    <p class="muted">Mesa <b>${code}</b>. Siéntate, que ya viene Paco.</p>
    <label>¿Cómo te llamas? <input id="name" maxlength="14" autocomplete="off" value="${esc(saved)}" placeholder="Tu nombre"></label>
    <button class="btn big" id="sit">Sentarme</button></div>`;
  const go = async () => {
    const name = $("#name").value.trim().slice(0, 14);
    if (!name) { $("#name").focus(); return; }
    try { localStorage.setItem("ld_name", name); } catch {}
    await set(roomPath(`players/${me.uid}`), { name, joinedAt: serverTimestamp(), connected: true });
  };
  $("#sit").onclick = go;
  $("#name").onkeydown = (e) => { if (e.key === "Enter") go(); };
}

function renderLobby() {
  app.innerHTML = `<div class="pcard-box lobby-box">
    <p class="muted">Ya estás en la mesa, <b>${esc(meP()?.name)}</b>. Mientras llegan los demás, dibuja tu cara: saldrá en la tele.</p>
    <canvas id="face" class="face-pad"></canvas>
    <div class="tools">${["#1b1b1b", "#c0392b", "#2e86de", "#f2c14e", "#17a34a", "#ffffff"].map((c, i) =>
      `<button class="swatch ${i ? "" : "on"}" data-c="${c}" style="background:${c}" aria-label="color"></button>`).join("")}
      <button class="tool" id="undo">↶</button><button class="tool" id="clear">🗑</button></div>
    <p id="lobby-msg" class="muted center"></p>
    <button class="btn big" id="start" hidden>Empezar la ruta</button>
    <button class="btn ghost" id="rules">Cómo se juega</button></div>`;
  pad = new DrawPad($("#face"), { size: 240 });
  pad.width = 7;
  if (meP()?.avatar) pad.setBase(meP().avatar);
  let t = null;
  pad.onChange = () => { clearTimeout(t); t = setTimeout(() => update(roomPath(`players/${me.uid}`), { avatar: pad.c.toDataURL("image/jpeg", 0.72) }), 600); };
  $$(".swatch").forEach((b) => b.onclick = () => { pad.color = b.dataset.c; pad.width = b.dataset.c === "#ffffff" ? 22 : 7; $$(".swatch").forEach((x) => x.classList.toggle("on", x === b)); });
  $("#undo").onclick = () => pad.undo();
  $("#clear").onclick = () => pad.clear();
  $("#start").onclick = () => send("start");
  $("#rules").onclick = showRules;
}
function refreshLobby() {
  const ps = sortedPlayers(state).filter((p) => p.connected !== false);
  const vip = ps[0]?.uid === me.uid;
  const ok = ps.length >= R.MIN_PLAYERS;
  const b = $("#start"); if (b) { b.hidden = !vip; b.disabled = !ok; }
  const m = $("#lobby-msg");
  if (m) m.textContent = ok ? (vip ? `Sois ${ps.length}. Tú decides cuándo se empieza.` : `Sois ${ps.length}. Esperando a que ${ps[0]?.name} empiece.`)
    : `Sois ${ps.length}. Hacen falta al menos ${R.MIN_PLAYERS}.`;
}

function renderLocked() {
  app.innerHTML = `<div class="pcard-box"><h1 class="logo small">${TITLE}</h1>
    <p>Esta ruta de bares ya ha empezado sin ti. Espera a la siguiente: Paco te guarda una silla.</p></div>`;
}

function showRules() {
  const d = document.createElement("div");
  d.className = "sheet on";
  d.innerHTML = `<div class="sheet-in rules">
    <h2>Cómo se juega</h2>
    <p>Cada ronda es un bar. En tu turno juegas <b>una</b> carta. No se roba durante el bar.</p>
    <p><b>Tapas</b>: carne, pescado y verdura van a su columna y cada una vale igual o más que la última.</p>
    <p><b>Vino</b>: siempre se puede. Van de 4 en 4 y el grupo dobla con cada botella: 30, 60, 120, 240 €.</p>
    <p><b>Café</b>: con las tres columnas empezadas. Luego ya solo café o baño.</p>
    <p><b>Pedir la cuenta</b>: si no puedes jugar, obligado (y tiras tu mano). Si ya se han jugado tantas cartas como jugadores, puedes pedirla tú: pagas, pero ganas una carta más para siempre y descartas las que quieras.</p>
    <p><b>Baño</b>: te vas hasta tu turno; si piden la cuenta, no estabas. <b>Cumple</b>: +40 €, puedes pasar y no pagas. <b>Quemado</b>: cierra una columna y resta. <b>Premium</b>: dobla la carta que acompaña. <b>Cambio de sentido</b>: la ronda va al revés.</p>
    <p>Con la cuenta pedida: <b>propina</b> (cualquiera, suma la tapa más barata), <b>a medias</b> y <b>a pachas</b> (solo quien la pidió).</p>
    <p>Cuando alguien se queda sin ahorros, gana quien más tenga.</p>
    <button class="btn" id="close-rules">Entendido</button></div>`;
  document.body.appendChild(d);
  d.querySelector("#close-rules").onclick = () => d.remove();
  d.onclick = (e) => { if (e.target === d) d.remove(); };
}

/* ---------------- La partida ---------------- */

/** Por qué no se puede jugar una carta (para explicarlo en el móvil). */
function whyNot(id) {
  const c = CARDS[id], T = G.table, u = me.uid;
  if (G.phase === "bill") {
    if (["propina", "medias", "pachas"].includes(c.k)) {
      if (G.banyo[u]) return "Estás en el baño: desde ahí no se juega.";
      if (G.bill.passed[u]) return "Ya has dicho «nada más».";
      if (c.k !== "propina" && u !== G.bill.asker) return "Solo puede jugarla quien ha pedido la cuenta.";
      if (c.k !== "propina" && G.bill.split) return "Ya se ha repartido la cuenta.";
      if (c.k === "medias" && !R.splitTargets(G).length) return "No hay nadie con quien ir a medias.";
      return "";
    }
    return "Con la cuenta pedida solo valen propina, a medias y a pachas.";
  }
  if (G.phase !== "turn") return "Espera al bar siguiente.";
  if (R.current(G) !== u) return `Ahora le toca a ${nm(R.current(G))}.`;
  if (["propina", "medias", "pachas"].includes(c.k)) return "Esta solo vale cuando alguien ha pedido la cuenta.";
  if (R.canPlayCard(G, u, id)) return "";
  if (c.k === "premium") return "La premium va pegada a otra carta: toca el plato, el vino o el quemado y elige «con premium».";
  if (T.cafe && c.k !== "cafe" && c.k !== "banyo") return "Después del café solo se pide café o se va uno al baño.";
  if (c.k === "tapa") {
    if (T.burnt[c.t]) return `La columna de ${TYPE_INFO[c.t].label.toLowerCase()} está quemada.`;
    const col = T.cols[c.t];
    const top = col.length ? CARDS[col[col.length - 1].id].v : 0;
    if (c.v < top) return `En ${TYPE_INFO[c.t].label.toLowerCase()} va por ${top} €: esta tiene que valer ${top} € o más.`;
  }
  if (c.k === "cafe") return "Para el café tiene que haber carne, pescado y verdura en la mesa.";
  if (c.k === "cumple") return "Tu cumple ya lo estás celebrando.";
  if (c.k === "quemado") return "Ya no quedan columnas por quemar.";
  return R.canPlayCard(G, u, id) ? "" : "Ahora no se puede.";
}

function renderGame() {
  const u = me.uid, T = G.table;
  const myTurn = G.phase === "turn" && R.current(G) === u;
  const tk = `${G.round}|${G.phase}|${myTurn}`;
  if (myTurn && tk !== lastTurnKey && navigator.vibrate) navigator.vibrate([60, 40, 60]);
  lastTurnKey = tk;
  const hand = G.hands[u] || [];
  if (sel && !hand.includes(sel)) sel = null;
  const legal = new Set(G.phase === "bill" ? R.billIds(G, u) : R.legalIds(G, u));
  const { total } = R.billLines(G);
  const busy = waiting();

  // Estado de arriba
  let banner = "", bcls = "";
  const showResult = G.result && (G.phase === "next" || G.phase === "discard" || G.phase === "end");
  if (G.phase === "turn") {
    if (G.banyo[u]) { banner = "🚽 Estás en el baño. Vuelves cuando te toque."; bcls = "wc"; }
    else if (myTurn) { banner = R.mustAsk(G, u) ? "No puedes pedir nada: te toca pedir la cuenta" : G.cumple[u] ? "🎂 Te toca (puedes pasar: es tu cumple)" : "¡Te toca! Pide algo"; bcls = "mine"; }
    else banner = `Le toca a ${esc(nm(R.current(G)))}${G.cumple[u] ? " · 🎂 es tu cumple: hoy no pagas" : ""}`;
  } else if (G.phase === "bill") {
    const a = G.bill.asker;
    banner = a === u ? `🧾 Has pedido la cuenta: ${total} €` : `🧾 ${esc(nm(a))} pide la cuenta: ${total} €`;
    bcls = "bill";
  } else if (showResult) {
    const mine = G.result.payers.find((p) => p.uid === u);
    banner = mine ? `💸 Pagas ${mine.amount} €` : `😇 Hoy invita ${esc(nm(G.result.asker))}`;
    bcls = mine ? "paid" : "free";
  }

  const colChip = (t) => {
    const col = T.cols[t];
    const top = col.length ? CARDS[col[col.length - 1].id].v : null;
    return `<div class="chip t-${t} ${T.burnt[t] ? "burnt" : ""}"><span>${TYPE_INFO[t].em}</span><b>${T.burnt[t] ? "🔥" : top != null ? `${top}€+` : "libre"}</b></div>`;
  };

  let actions = "";
  if (G.phase === "turn" && myTurn && !G.banyo[u]) {
    const can = R.canAsk(G, u), must = R.mustAsk(G, u);
    const early = G.plays < R.N(G);
    actions = `<div class="actions">
      ${R.canPass(G, u) ? `<button class="btn ghost" id="pass" ${busy ? "disabled" : ""}>Paso (es mi cumple)</button>` : ""}
      <button class="btn ${must ? "big danger" : "ghost"}" id="ask" ${!can || busy ? "disabled" : ""}>Pedir la cuenta · ${total} €</button>
      <p class="ask-note">${must ? (early ? "Te toca pedirla y, como es pronto, tirarás tu mano." : "Te toca pedirla. Al menos ganas una carta más.")
        : can ? "Si la pides ahora pagas tú, pero ganas +1 carta para siempre." : `Podrás pedirla cuando se hayan jugado ${R.N(G)} cartas (van ${G.plays}).`}</p>
    </div>`;
  } else if (G.phase === "bill" && !G.banyo[u]) {
    const left = Math.max(0, Math.ceil(((G.billDeadline || 0) - serverNow()) / 1000));
    actions = G.bill.passed[u] ? `<p class="muted center">Esperando a los demás… (${left} s)</p>`
      : `<div class="actions"><button class="btn big" id="bpass" ${busy ? "disabled" : ""}>Nada más</button><p class="ask-note">${legal.size ? "Puedes jugar las cartas que brillan." : "No tienes nada que jugar ahora."} Quedan ${left} s.</p></div>`;
  } else if (G.phase === "discard" && G.result.asker === u) {
    actions = `<div class="actions"><p class="ask-note">Has pedido la cuenta a tiempo: <b>tu mano crece a ${R.HAND + G.tokens[u]}</b>. Toca las cartas que quieras tirar y te las cambio.</p>
      <button class="btn big" id="discard" ${busy ? "disabled" : ""}>${discardSel.size ? `Tirar ${discardSel.size} y seguir` : "Me las quedo todas"}</button></div>`;
  } else if (G.phase === "end") {
    const rank = G.ranking || [];
    const pos = rank.indexOf(u) + 1;
    const vip = sortedPlayers(state).find((p) => G.order.includes(p.uid))?.uid === u;
    actions = `<div class="actions"><p class="end-me">${pos === 1 ? "🏆 ¡Has ganado! Nadie sabe cómo." : `Has quedado ${pos}.º`} · ${G.savings[u]} €</p>
      ${vip ? `<button class="btn big" id="again">Otra ruta, mismos amigos</button>` : `<p class="muted center">El primero que llegó puede empezar otra ruta.</p>`}</div>`;
  }

  const discarding = G.phase === "discard" && G.result.asker === u;
  app.innerHTML = `<div class="game ${bcls ? "b-" + bcls : ""}">
    <header class="me-bar">${avatarHTML(meP(), "tiny")}<b>${esc(meP()?.name)}</b>
      <span class="money ${G.savings[u] < 200 ? "low" : ""}">${G.savings[u]} €</span>
      ${G.tokens[u] ? `<span class="tok">✋ ${R.HAND + G.tokens[u]}</span>` : ""}
      <button class="tool small" id="help" aria-label="Reglas">?</button></header>
    <div class="banner ${bcls}">${banner}</div>
    <div class="mini-table">${TYPES.map(colChip).join("")}
      <div class="chip vino"><span>🍷</span><b>${T.wine.length}</b></div>
      ${T.cafe ? `<div class="chip cafe"><span>☕</span><b>${T.cafes.length}</b></div>` : ""}
      <div class="chip total"><span>🧾</span><b>${total} €</b></div></div>
    ${G.phase === "turn" ? `<p class="plays">${G.plays} de ${R.N(G)} cartas jugadas en ${esc(G.bar)} · la ronda va ${G.dir === 1 ? "→" : "←"}</p>` : `<p class="plays">${esc(G.bar)}</p>`}
    <div class="hand ${discarding ? "discarding" : ""}">${hand.map((id) => {
      const ok = legal.has(id) || (G.phase === "turn" && myTurn && CARDS[id].k === "premium" && hand.some((x) => legal.has(x) && R.premiumFits(x)));
      const cls = discarding ? (discardSel.has(id) ? "tossed" : "") : (ok && !busy ? "ok" : (myTurn || G.phase === "bill") ? "no" : "");
      return `<button class="hcard ${cls}" data-id="${id}">${cardHTML(id)}</button>`;
    }).join("") || `<p class="muted center">Sin cartas. Como tu cartera, dentro de poco.</p>`}</div>
    ${actions}
  </div>`;

  $$(".hcard").forEach((b) => b.onclick = () => {
    const id = b.dataset.id;
    if (discarding) { discardSel.has(id) ? discardSel.delete(id) : discardSel.add(id); renderGame(); return; }
    sel = id; renderSheet();
  });
  $("#ask")?.addEventListener("click", () => send("ask"));
  $("#pass")?.addEventListener("click", () => send("pass"));
  $("#bpass")?.addEventListener("click", () => send("bpass"));
  $("#discard")?.addEventListener("click", () => { send("discard", { ids: [...discardSel] }); discardSel = new Set(); });
  $("#again")?.addEventListener("click", () => send("again"));
  $("#help").onclick = showRules;
  if (G.phase !== "discard") discardSel = new Set();
  if (sel) renderSheet();
}

function renderSheet() {
  $(".sheet.card-sheet")?.remove();
  if (!sel) return;
  const id = sel, c = CARDS[id], u = me.uid;
  const why = whyNot(id);
  const hand = G.hands[u] || [];
  const prem = hand.find((x) => CARDS[x].k === "premium");
  const busy = waiting();
  let btns = "";
  if (!why && !busy) {
    if (G.phase === "bill") {
      if (c.k === "medias") btns = `<p class="muted">¿Con quién vas a medias?</p>` + R.splitTargets(G).map((t) => `<button class="btn" data-medias="${t}">${esc(nm(t))}</button>`).join("");
      else btns = `<button class="btn big" data-go>Jugar ${esc(SPECIAL[c.k].label.toLowerCase())}</button>`;
    } else if (c.k === "quemado") {
      const free = TYPES.filter((t) => !G.table.burnt[t]);
      btns = `<p class="muted">¿Qué columna se quema?</p>` + free.map((t) => `<button class="btn t-${t}-btn" data-burn="${t}">${TYPE_INFO[t].em} ${TYPE_INFO[t].label}</button>`).join("")
        + (prem && !c.cero ? `<p class="muted">o con premium (resta el doble):</p>` + free.map((t) => `<button class="btn ghost" data-burn="${t}" data-prem="1">⭐ ${TYPE_INFO[t].label}</button>`).join("") : "");
    } else {
      btns = `<button class="btn big" data-go>${c.k === "tapa" || c.k === "vino" || c.k === "cafe" ? "¡Pedir esto!" : "Jugar"}</button>`;
      if (prem && R.premiumFits(id)) btns += `<button class="btn ghost" data-go data-prem="1">Con premium ⭐ (vale el doble)</button>`;
    }
  }
  const d = document.createElement("div");
  d.className = "sheet card-sheet on";
  d.innerHTML = `<div class="sheet-in">
    <div class="sheet-card">${cardHTML(id, { rule: c.k !== "tapa" })}</div>
    ${why ? `<p class="why">${esc(why)}</p>` : ""}
    <div class="sheet-btns">${btns}<button class="btn ghost" data-close>Cerrar</button></div></div>`;
  document.body.appendChild(d);
  const close = () => { sel = null; d.remove(); };
  d.onclick = (e) => { if (e.target === d) close(); };
  d.querySelector("[data-close]").onclick = close;
  d.querySelectorAll("[data-go]").forEach((b) => b.onclick = () => {
    d.remove();
    if (G.phase === "bill") send("bplay", { id });
    else send("play", { id, p: b.dataset.prem ? prem : null });
  });
  d.querySelectorAll("[data-burn]").forEach((b) => b.onclick = () => { d.remove(); send("play", { id, t: b.dataset.burn, p: b.dataset.prem ? prem : null }); });
  d.querySelectorAll("[data-medias]").forEach((b) => b.onclick = () => { d.remove(); send("bplay", { id, t: b.dataset.medias }); });
}

// La cuenta atrás de la cuenta se mueve sola.
setInterval(() => { if (viewKey === "game" && G?.phase === "bill" && !sel) renderGame(); }, 1000);

window.__p = { get G() { return G; } };
boot();
