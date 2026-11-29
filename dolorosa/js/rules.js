// Motor de reglas de La Dolorosa. Puro: no toca ni pantalla ni base de datos.
// La tele lo ejecuta (es el árbitro); los móviles lo usan para saber qué cartas se pueden jugar.
//
// Resumen de reglas (las de «La Cuenta»):
//  · Cada ronda es un bar. En tu turno juegas UNA carta; no se roba durante la ronda.
//  · Tapas: tres columnas (carne, pescado, verdura). Una tapa nueva vale igual o más que la última de su columna.
//  · Vino: siempre. Se agrupa de 4 en 4 y el grupo vale 30, 60, 120 o 240 € según lleve 1, 2, 3 o 4 botellas.
//  · Café: solo con las tres columnas empezadas. Después solo café o baño (y lo de después de la cuenta).
//  · Quemado: cierra una columna y resta su valor (o la deja a cero). Premium: dobla la carta que acompaña.
//  · Baño: te vas hasta tu próximo turno: nadie te elige, no pagas, no juegas.
//  · Cumple: suma 40 €; el resto del bar puedes pasar y no pagas ni pides la cuenta.
//  · Pedir la cuenta: obligado si no puedes jugar; voluntario si ya se han jugado tantas cartas como jugadores.
//  · Tras pedirla: propinas (cualquiera), a medias / a pachas (solo quien la pidió).
//  · Paga quien la pide. Si la pidió «a tiempo» (ya iban tantas cartas como jugadores), gana +1 carta de mano
//    para siempre y descarta las que quiera; si la pidió antes, por obligación, tira toda su mano.
//  · Todos reponen hasta 5 + fichas. La partida acaba cuando alguien se queda sin ahorros: gana quien más tiene.

import { CARDS, TYPES, ALL_IDS, BARES } from "./cards.js";

export const HAND = 5;
export const MAX_TOKENS = 2; // la ficha de aumento: +1 por una cara, +2 por la otra
export const MIN_PLAYERS = 3;
export const MAX_PLAYERS = 8;
export const SAVINGS = { 2: 800, 3: 900, 4: 1000, 5: 1100, 6: 1200, 7: 1300, 8: 1400 };

const C = (id) => CARDS[id];

function shuffle(a, rnd = Math.random) {
  a = [...a];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/* ---------------- Preparación ---------------- */

export function newGame(uids, { rnd = Math.random, savings } = {}) {
  const G = {
    v: 1, order: [...uids], dir: 1, turn: 0, round: 0, bar: "",
    deck: shuffle(ALL_IDS, rnd), discard: [], hands: {}, savings: {}, tokens: {}, stats: {},
    phase: "turn", seq: 0, last: null, result: null, history: [],
  };
  const start = savings ?? SAVINGS[uids.length] ?? 1000;
  for (const u of uids) {
    G.hands[u] = []; G.savings[u] = start; G.tokens[u] = 0;
    G.stats[u] = { bills: 0, paid: 0, banyo: 0, vinos: 0, cafes: 0, cumples: 0, propinas: 0, cortes: 0, quemados: 0, gratis: 0 };
  }
  G.start = start;
  newRound(G, Math.floor(rnd() * uids.length), rnd);
  return G;
}

function draw(G, rnd) {
  if (!G.deck.length) { G.deck = shuffle(G.discard, rnd); G.discard = []; }
  return G.deck.pop();
}

function refill(G, u, rnd) {
  const max = HAND + (G.tokens[u] || 0);
  while (G.hands[u].length < max && (G.deck.length || G.discard.length)) G.hands[u].push(draw(G, rnd));
}

function clearTable(G) {
  const t = G.table;
  if (t) {
    for (const k of TYPES) for (const x of t.cols[k]) G.discard.push(x.id, ...(x.p ? [x.p] : []));
    for (const k of TYPES) if (t.burnt[k]) G.discard.push(t.burnt[k].id, ...(t.burnt[k].p ? [t.burnt[k].p] : []));
    for (const x of t.wine) G.discard.push(x.id, ...(x.p ? [x.p] : []));
    G.discard.push(...t.cafes, ...t.cakes.map((x) => x.id), ...t.tips, ...t.misc);
  }
  G.table = {
    cols: { carne: [], pescado: [], verdura: [] }, burnt: { carne: null, pescado: null, verdura: null },
    wine: [], cafes: [], cakes: [], tips: [], misc: [], cafe: false,
  };
  G.banyo = {}; G.cumple = {}; G.plays = 0; G.bill = null; G.dir = 1;
}

function newRound(G, starter, rnd = Math.random) {
  clearTable(G);
  G.round++;
  G.bar = BARES[(G.round - 1) % BARES.length];
  for (const u of G.order) refill(G, u, rnd);
  G.turn = starter;
  G.phase = "turn";
  G.result = null;
  // Si quien abre no puede jugar nada, tira la mano y vuelve a robar (lo dicen las reglas).
  for (let i = 0; i < 6; i++) {
    const u = G.order[G.turn];
    if (legalIds(G, u).length) break;
    G.discard.push(...G.hands[u]); G.hands[u] = []; refill(G, u, rnd);
  }
}

/* ---------------- Consultas ---------------- */

export const current = (G) => G.order[G.turn];
export const N = (G) => G.order.length;

const topValue = (G, t) => { const col = G.table.cols[t]; return col.length ? C(col[col.length - 1].id).v : -Infinity; };

/** ¿Se puede jugar esta carta como carta principal del turno? (target = columna para el quemado) */
export function canPlayCard(G, u, id, target) {
  const c = C(id);
  if (!c || G.phase !== "turn" || current(G) !== u || G.banyo[u]) return false;
  const T = G.table;
  switch (c.k) {
    case "tapa": return !T.cafe && !T.burnt[c.t] && c.v >= topValue(G, c.t);
    case "vino": return !T.cafe;
    case "cafe": return TYPES.every((t) => T.cols[t].length > 0);
    case "quemado":
      if (T.cafe) return false;
      return target ? TYPES.includes(target) && !T.burnt[target] : TYPES.some((t) => !T.burnt[t]);
    case "banyo": return true;
    case "cumple": return !T.cafe && !G.cumple[u];
    case "sentido": return !T.cafe;
    default: return false; // premium solo acompañando; propina / medias / pachas, tras la cuenta
  }
}

/** ¿Puede una Premium acompañar a esta carta? */
export const premiumFits = (id) => { const c = C(id); return !!c && (c.k === "tapa" || c.k === "vino" || (c.k === "quemado" && !c.cero)); };

/** Ids de la mano que se pueden jugar ahora mismo (en turno). */
export function legalIds(G, u) {
  if (G.phase !== "turn" || current(G) !== u) return [];
  return (G.hands[u] || []).filter((id) => canPlayCard(G, u, id));
}

const everyoneParty = (G) => G.order.every((u) => G.cumple[u] || G.banyo[u]);

export function canAsk(G, u) {
  if (G.phase !== "turn" || current(G) !== u) return false;
  if (G.cumple[u] && !everyoneParty(G)) return false;
  return G.plays >= N(G) || legalIds(G, u).length === 0;
}
export const mustAsk = (G, u) => G.phase === "turn" && current(G) === u && legalIds(G, u).length === 0 && (!G.cumple[u] || everyoneParty(G));
export const canPass = (G, u) => G.phase === "turn" && current(G) === u && !!G.cumple[u] && !everyoneParty(G);

/** En la fase de cuenta: qué cartas de la mano puede jugar u. */
export function billIds(G, u) {
  if (G.phase !== "bill" || G.banyo[u] || G.bill.passed[u]) return [];
  return (G.hands[u] || []).filter((id) => {
    const c = C(id);
    if (c.k === "propina") return true;
    if ((c.k === "medias" || c.k === "pachas") && u === G.bill.asker && !G.bill.split) return c.k === "pachas" || splitTargets(G).length > 0;
    return false;
  });
}
export const splitTargets = (G) => G.order.filter((u) => u !== G.bill.asker && !G.banyo[u] && !G.cumple[u]);

/* ---------------- La cuenta en euros ---------------- */

export const WINE_GROUP = 4;
export const WINE_TOTALS = [30, 60, 120, 240];
/** Lo que añade la botella i-ésima (el grupo dobla: 30 → 60 → 120 → 240). */
export const wineCost = (i) => { const p = i % WINE_GROUP; return WINE_TOTALS[p] - (p ? WINE_TOTALS[p - 1] : 0); };

/** Líneas del ticket y total. */
export function billLines(G) {
  const T = G.table, lines = [];
  for (const t of TYPES) {
    let sub = 0;
    for (const x of T.cols[t]) {
      const v = C(x.id).v * (x.p ? 2 : 1);
      lines.push({ kind: "tapa", t, id: x.id, label: C(x.id).name + (x.p ? " (premium)" : ""), amount: v });
      sub += v;
    }
    const b = T.burnt[t];
    if (b) {
      const bc = C(b.id);
      if (bc.cero) { lines.push({ kind: "quemado", t, id: b.id, label: `Quemado entero: invita la casa`, amount: -sub }); sub = 0; }
      else {
        let v = bc.v * (b.p ? 2 : 1);
        if (sub + v < 0) v = -sub;
        lines.push({ kind: "quemado", t, id: b.id, label: `Plato quemado${b.p ? " (premium)" : ""}`, amount: v });
        sub += v;
      }
    }
  }
  for (let g = 0; g * WINE_GROUP < T.wine.length; g++) {
    const grp = T.wine.slice(g * WINE_GROUP, (g + 1) * WINE_GROUP);
    const amount = grp.reduce((s, x, j) => s + wineCost(j) * (x.p ? 2 : 1), 0);
    const prem = grp.filter((x) => x.p).length;
    lines.push({ kind: "vino", id: grp[0].id, label: `Vino, ${grp.length} botella${grp.length > 1 ? "s" : ""}${prem ? " (con premium)" : ""}`, amount });
  }
  T.cafes.forEach((id) => lines.push({ kind: "cafe", id, label: C(id).name, amount: C(id).v }));
  T.cakes.forEach((x) => lines.push({ kind: "cumple", id: x.id, uid: x.uid, label: "Tarta de cumpleaños", amount: 40 }));
  const tip = cheapestTapa(G);
  T.tips.forEach((id) => lines.push({ kind: "propina", id, label: "Propina", amount: tip }));
  const total = lines.reduce((s, l) => s + l.amount, 0);
  return { lines, total: Math.max(0, total) };
}

export function cheapestTapa(G) {
  let m = Infinity;
  for (const t of TYPES) for (const x of G.table.cols[t]) m = Math.min(m, C(x.id).v);
  return m === Infinity ? 0 : m;
}

/* ---------------- Acciones ---------------- */

function ev(G, kind, extra = {}) {
  G.seq++;
  G.last = { seq: G.seq, kind, ...extra };
  return G.last;
}

function take(G, u, id) {
  const h = G.hands[u], i = h.indexOf(id);
  if (i < 0) throw new Error("Esa carta no está en tu mano");
  h.splice(i, 1);
}

function advance(G) {
  const n = N(G);
  G.turn = (G.turn + G.dir + n) % n;
  const u = current(G);
  if (G.banyo[u]) { delete G.banyo[u]; G.backFromWc = u; } else G.backFromWc = null;
}

/** Jugar una carta en tu turno. play = { id, premium?, target? } */
export function play(G, u, { id, premium, target } = {}) {
  if (!canPlayCard(G, u, id, target)) throw new Error("Esa carta no se puede jugar ahora");
  const c = C(id);
  if (premium) {
    if (!premiumFits(id) || C(premium)?.k !== "premium" || !G.hands[u].includes(premium)) throw new Error("Esa premium no cuadra");
  }
  take(G, u, id);
  if (premium) take(G, u, premium);
  const T = G.table;
  const st = G.stats[u];
  let e;
  switch (c.k) {
    case "tapa": T.cols[c.t].push({ id, p: premium || null }); e = ev(G, "tapa", { uid: u, id, premium: !!premium, t: c.t }); break;
    case "vino": T.wine.push({ id, p: premium || null }); st.vinos++; e = ev(G, "vino", { uid: u, id, premium: !!premium, n: T.wine.length }); break;
    case "cafe": T.cafes.push(id); T.cafe = true; st.cafes++; e = ev(G, "cafe", { uid: u, id, n: T.cafes.length }); break;
    case "quemado": {
      const t = target || TYPES.find((x) => !T.burnt[x]);
      T.burnt[t] = { id, p: premium || null }; st.quemados++;
      e = ev(G, "quemado", { uid: u, id, t, premium: !!premium }); break;
    }
    case "banyo": T.misc.push(id); G.banyo[u] = true; st.banyo++; e = ev(G, "banyo", { uid: u, id }); break;
    case "cumple": T.cakes.push({ id, uid: u }); G.cumple[u] = true; st.cumples++; e = ev(G, "cumple", { uid: u, id }); break;
    case "sentido": T.misc.push(id); G.dir = -G.dir; e = ev(G, "sentido", { uid: u, id, dir: G.dir }); break;
  }
  G.plays++;
  advance(G);
  return e;
}

/** Pasar (solo quien celebra su cumple). */
export function pass(G, u) {
  if (!canPass(G, u)) throw new Error("No puedes pasar");
  const e = ev(G, "pasa", { uid: u });
  advance(G);
  return e;
}

/** Pedir la cuenta. */
export function ask(G, u) {
  if (!canAsk(G, u)) throw new Error("Aún no puedes pedir la cuenta");
  G.phase = "bill";
  G.bill = { asker: u, early: G.plays < N(G), forced: legalIds(G, u).length === 0, passed: {}, split: null };
  return ev(G, "cuenta", { uid: u, early: G.bill.early, forced: G.bill.forced });
}

/** Cartas tras pedir la cuenta: propina, a medias (target = jugador), a pachas. */
export function billPlay(G, u, { id, target } = {}) {
  if (!billIds(G, u).includes(id)) throw new Error("Esa carta no se puede jugar ahora");
  const c = C(id);
  if (c.k === "medias" && !splitTargets(G).includes(target)) throw new Error("Con esa persona no puedes ir a medias");
  take(G, u, id);
  if (c.k === "propina") { G.table.tips.push(id); G.stats[u].propinas++; return ev(G, "propina", { uid: u, id }); }
  G.table.misc.push(id);
  G.stats[u].cortes++;
  G.bill.split = c.k === "medias" ? { kind: "medias", with: target } : { kind: "pachas" };
  return ev(G, c.k, { uid: u, id, target });
}

export function billPass(G, u) {
  if (G.phase !== "bill") return null;
  G.bill.passed[u] = true;
  return null;
}

/** ¿Ya ha dicho todo el mundo «nada más»? (los del baño no cuentan) */
export const billDone = (G) => G.phase === "bill" && G.order.every((u) => G.banyo[u] || G.bill.passed[u]);

/** Se cobra. Deja G en fase "discard" (si quien paga elige descartes), "next" o "end". */
export function resolve(G) {
  if (G.phase !== "bill") throw new Error("No hay cuenta que cobrar");
  const { lines, total } = billLines(G);
  const a = G.bill.asker;
  let payers;
  const sp = G.bill.split;
  if (sp?.kind === "medias") {
    const half = Math.floor(total / 2 / 5) * 5;
    payers = [{ uid: a, amount: total - half }, { uid: sp.with, amount: half }];
  } else if (sp?.kind === "pachas") {
    const who = G.order.filter((u) => u === a || (!G.banyo[u] && !G.cumple[u]));
    const each = Math.floor(total / who.length / 5) * 5;
    payers = who.map((u) => ({ uid: u, amount: u === a ? total - each * (who.length - 1) : each }));
  } else payers = [{ uid: a, amount: total }];
  for (const p of payers) {
    G.savings[p.uid] -= p.amount;
    G.stats[p.uid].paid += p.amount;
    G.stats[p.uid].bills++;
  }
  for (const u of G.order) if (!payers.some((p) => p.uid === u)) G.stats[u].gratis++;
  const reward = !G.bill.early;
  if (reward) G.tokens[a] = Math.min(MAX_TOKENS, (G.tokens[a] || 0) + 1);
  else { G.discard.push(...G.hands[a]); G.hands[a] = []; }
  G.result = { asker: a, total, lines, payers, split: sp, reward, early: G.bill.early, round: G.round, bar: G.bar,
    banyo: Object.keys(G.banyo), cumple: Object.keys(G.cumple) };
  G.history.push({ round: G.round, bar: G.bar, total, payers });
  const broke = G.order.filter((u) => G.savings[u] <= 0);
  if (broke.length) {
    G.phase = "end";
    G.ranking = [...G.order].sort((x, y) => G.savings[y] - G.savings[x] || G.stats[x].bills - G.stats[y].bills);
  } else {
    G.phase = reward && G.hands[a].length ? "discard" : "next";
  }
  return ev(G, "cobro", { uid: a, total });
}

/** Quien pagó (a tiempo) descarta las cartas que quiera y empieza el bar siguiente. */
export function discardAndNext(G, u, ids = [], rnd = Math.random) {
  if (G.phase === "discard") {
    if (u !== G.result.asker) throw new Error("Descarta quien ha pagado");
    for (const id of ids) if (G.hands[u].includes(id)) { take(G, u, id); G.discard.push(id); }
  } else if (G.phase !== "next") throw new Error("Aún no toca el bar siguiente");
  const starter = G.order.indexOf(G.result.asker);
  newRound(G, starter, rnd);
  return ev(G, "bar", { bar: G.bar, round: G.round });
}

/* ---------------- Para el final ---------------- */

export function awards(G) {
  const S = G.stats, us = G.order;
  const best = (f, dir = 1) => {
    let top = null, val = -Infinity;
    for (const u of us) { const v = f(S[u]) * dir; if (v > val) { val = v; top = u; } }
    return { uid: top, value: val * dir };
  };
  const out = [];
  const visa = best((s) => s.paid);
  if (visa.value > 0) out.push({ key: "visa", title: "Tarjeta Oro", text: "Quien más ha soltado en total", ...visa });
  const pis = best((s) => s.banyo);
  if (pis.value > 0) out.push({ key: "pis", title: "Vejiga de cristal", text: "Más viajes al baño justo a tiempo", ...pis });
  const somm = best((s) => s.vinos);
  if (somm.value > 0) out.push({ key: "vino", title: "Sumiller del pueblo", text: "Más botellas pedidas", ...somm });
  const gratis = best((s) => s.gratis);
  if (gratis.value > 0) out.push({ key: "gorron", title: "Gorrón profesional", text: "Más bares sin pagar ni un euro", ...gratis });
  const cumple = best((s) => s.cumples);
  if (cumple.value > 1) out.push({ key: "cumple", title: "Cumple todos los meses", text: "Más tartas de cumpleaños", ...cumple });
  return out;
}
