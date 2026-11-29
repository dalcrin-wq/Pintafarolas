// Simula miles de partidas con jugadores al azar para cazar cuelgues y estados imposibles.
import * as R from "../js/rules.js";
import { CARDS, ALL_IDS } from "../js/cards.js";

let seed = 1;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
const pick = (a) => a[Math.floor(rnd() * a.length)];

function check(G) {
  const seen = [...G.deck, ...G.discard, ...Object.values(G.hands).flat()];
  const T = G.table;
  for (const t of ["carne", "pescado", "verdura"]) {
    for (const x of T.cols[t]) { seen.push(x.id); if (x.p) seen.push(x.p); }
    if (T.burnt[t]) { seen.push(T.burnt[t].id); if (T.burnt[t].p) seen.push(T.burnt[t].p); }
    // columnas siempre no decrecientes
    const vs = T.cols[t].map((x) => CARDS[x.id].v);
    for (let i = 1; i < vs.length; i++) if (vs[i] < vs[i - 1]) throw new Error("columna decreciente");
  }
  for (const x of T.wine) { seen.push(x.id); if (x.p) seen.push(x.p); }
  seen.push(...T.cafes, ...T.cakes.map((x) => x.id), ...T.tips, ...T.misc);
  if (seen.length !== ALL_IDS.length || new Set(seen).size !== ALL_IDS.length) throw new Error(`cartas perdidas o duplicadas: ${seen.length}`);
}

const stats = { games: 0, rounds: 0, turns: 0, splits: 0, early: 0, maxRounds: 0, totals: [] };
for (let g = 0; g < 4000; g++) {
  const n = 3 + (g % 6);
  const uids = Array.from({ length: n }, (_, i) => "p" + i);
  const G = R.newGame(uids, { rnd });
  let guard = 0;
  while (G.phase !== "end") {
    if (++guard > 20000) throw new Error("bucle infinito");
    check(G);
    if (G.phase === "turn") {
      const u = R.current(G);
      stats.turns++;
      const legal = R.legalIds(G, u);
      if (R.canPass(G, u) && (!legal.length || rnd() < 0.3)) { R.pass(G, u); continue; }
      if (R.mustAsk(G, u) || (R.canAsk(G, u) && rnd() < 0.15)) { R.ask(G, u); continue; }
      if (!legal.length) throw new Error("sin jugadas, sin pasar y sin pedir: atasco");
      const id = pick(legal);
      const prem = R.premiumFits(id) ? G.hands[u].find((x) => CARDS[x].k === "premium") : null;
      const target = CARDS[id].k === "quemado" ? pick(["carne", "pescado", "verdura"].filter((t) => !G.table.burnt[t])) : undefined;
      R.play(G, u, { id, premium: prem && rnd() < 0.5 ? prem : undefined, target });
    } else if (G.phase === "bill") {
      for (const u of G.order) {
        const b = R.billIds(G, u);
        if (b.length && rnd() < 0.6) {
          const id = pick(b);
          R.billPlay(G, u, { id, target: CARDS[id].k === "medias" ? pick(R.splitTargets(G)) : undefined });
        } else R.billPass(G, u);
      }
      if (R.billDone(G)) {
        if (G.bill.split) stats.splits++;
        if (G.bill.early) stats.early++;
        R.resolve(G);
        stats.rounds++;
        stats.totals.push(G.result.total);
        const paid = G.result.payers.reduce((s, p) => s + p.amount, 0);
        if (paid !== G.result.total) throw new Error("lo pagado no cuadra con el total");
      }
    } else if (G.phase === "discard" || G.phase === "next") {
      const a = G.result.asker;
      R.discardAndNext(G, a, G.hands[a].filter(() => rnd() < 0.5), rnd);
    }
  }
  stats.games++;
  stats.maxRounds = Math.max(stats.maxRounds, G.round);
}
stats.totals.sort((a, b) => a - b);
const q = (p) => stats.totals[Math.floor(p * (stats.totals.length - 1))];
console.log({ games: stats.games, roundsPerGame: (stats.rounds / stats.games).toFixed(1), maxRounds: stats.maxRounds,
  turnsPerRound: (stats.turns / stats.rounds).toFixed(1), splits: stats.splits, early: stats.early,
  bill: { p10: q(0.1), median: q(0.5), p90: q(0.9), max: q(1) } });
