// Partida entera con bots: la tele de verdad + N móviles de verdad, con Firebase falso.
// Uso: node test/bots.mjs [jugadores] [segundos máx] [carpeta de salida]
import puppeteer from "/opt/npm-tools/node_modules/puppeteer/lib/puppeteer/puppeteer.js";
import fs from "fs";

const N = Number(process.argv[2] || 4), MAX = Number(process.argv[3] || 420) * 1000, OUT = process.argv[4] || "/tmp/ld";
fs.mkdirSync(`${OUT}/frames`, { recursive: true });
const NAMES = ["Diego", "Laura", "Pau", "Marta", "Jordi", "Rosa", "Nil", "Aina"];
const browser = await puppeteer.launch({
  executablePath: "/usr/bin/google-chrome", headless: "new",
  args: ["--no-sandbox", "--autoplay-policy=no-user-gesture-required", "--window-size=1920,1080"],
});
const page = await browser.newPage();
await page.setViewport({ width: 1920, height: 1080 });
const errors = [];
page.on("console", (m) => { if (m.type() === "error" || m.type() === "warning") errors.push(`[${m.type()}] ${m.text()}`); });
page.on("pageerror", (e) => errors.push(`[pageerror] ${e.message}`));
// Sin servidor: el propio navegador sirve los archivos del repo desde disco.
const ROOT = new URL("../..", import.meta.url).pathname;
const TYPES = { html: "text/html", js: "text/javascript", mjs: "text/javascript", css: "text/css", mp3: "audio/mpeg", woff2: "font/woff2", png: "image/png", svg: "image/svg+xml", json: "application/json" };
await page.setRequestInterception(true);
page.on("request", (req) => {
  const u = new URL(req.url());
  if (u.hostname !== "ld.test") return req.abort();
  if (u.pathname.endsWith("favicon.ico")) return req.respond({ status: 204, body: "" });
  const f = ROOT + decodeURIComponent(u.pathname).replace(/^\/Pintafarolas\//, "");
  try { req.respond({ status: 200, contentType: TYPES[f.split(".").pop()] || "application/octet-stream", body: fs.readFileSync(f) }); }
  catch { req.respond({ status: 404, body: "no" }); }
});
await page.goto("http://ld.test/Pintafarolas/dolorosa/harness.html", { waitUntil: "load" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const hostF = () => page.frames().find((f) => f.url().includes("demo-host"));
const phoneF = (i) => page.frames().find((f) => f.url().includes(`uid=P${i}&`));
let shot = 0;
const snap = async (name) => page.screenshot({ path: `${OUT}/${name}.png` });
let recording = true;
(async () => { while (recording) { try { await page.screenshot({ path: `${OUT}/frames/f${String(shot++).padStart(5, "0")}.jpg`, type: "jpeg", quality: 70 }); } catch {} await sleep(350); } })();

await sleep(1500);
await snap("01-menu");
await hostF().click("#play");
await hostF().waitForSelector(".room-code span");
const code = await hostF().$eval(".room-code span", (e) => e.textContent);
console.log("sala", code);
await page.evaluate((n, c) => window.addPhones(n, c), N, code);
await sleep(2500);
for (let i = 0; i < N; i++) {
  const f = phoneF(i);
  await f.waitForSelector("#name");
  await f.$eval("#name", (e) => { e.value = ""; });
  await f.type("#name", NAMES[i], { delay: 20 });
  await f.$eval("#sit", (e) => e.click());
  await sleep(500);
}
await sleep(1200);
// Dibujar caras con el ratón (coordenadas de la página: el iframe está escalado a 0,6)
for (let i = 0; i < N; i++) {
  const f = phoneF(i);
  const el = await f.waitForSelector("#face", { timeout: 6000 }).catch(async (e) => { await snap("err-face"); console.log(errors.join("\n")); throw e; });
  const fb = await (await page.$(`#p${i}`)).boundingBox();
  const r = await f.$eval("#face", (e) => { const b = e.getBoundingClientRect(); return { x: b.x, y: b.y, w: b.width, h: b.height }; });
  const box = { x: fb.x + r.x * 0.6, y: fb.y + r.y * 0.6, width: r.w * 0.6, height: r.h * 0.6 };
  const cx = box.x + box.width / 2, cy = box.y + box.height / 2, rr = box.width * 0.3;
  const stroke = async (pts) => { await page.mouse.move(pts[0][0], pts[0][1]); await page.mouse.down(); for (const p of pts.slice(1)) await page.mouse.move(p[0], p[1], { steps: 3 }); await page.mouse.up(); };
  await stroke(Array.from({ length: 22 }, (_, k) => [cx + rr * Math.cos(k / 3.3), cy + rr * Math.sin(k / 3.3)]));
  await stroke([[cx - rr * 0.4, cy - rr * 0.2], [cx - rr * 0.35, cy - rr * 0.25]]);
  await stroke([[cx + rr * 0.4, cy - rr * 0.2], [cx + rr * 0.35, cy - rr * 0.25]]);
  await stroke([[cx - rr * 0.45, cy + rr * 0.3], [cx, cy + rr * (0.4 + i * 0.12)], [cx + rr * 0.45, cy + rr * 0.3]]);
}
await sleep(1500);
await snap("02-lobby");
await phoneF(0).$eval("#start", (e) => e.click());
await sleep(3000);
await snap("03-game-start");

const bot = () => {
  const q = (s) => document.querySelector(s);
  const all = (s) => [...document.querySelectorAll(s)];
  const sh = q(".sheet.card-sheet");
  if (sh) {
    const b = all("[data-go]").at(Math.random() < 0.3 ? -1 : 0) || q("[data-burn]") || q("[data-medias]");
    if (b) { b.click(); return "go"; }
    q("[data-close]").click(); return "close";
  }
  if (q("#discard")) {
    if (!window.__d) { window.__d = 1; all(".hcard").slice(0, Math.floor(Math.random() * 3)).forEach((c) => c.click()); return "pick-discard"; }
    window.__d = 0; q("#discard").click(); return "discard";
  }
  if (q("#bpass")) {
    const ok = all(".hcard.ok");
    if (ok.length && Math.random() < 0.6) { ok[0].click(); return "bill-card"; }
    if (Math.random() < 0.5) { q("#bpass").click(); return "bpass"; }
    return "";
  }
  const ask = q("#ask");
  if (ask && !ask.disabled && (ask.classList.contains("danger") || Math.random() < 0.1)) { ask.click(); return "ask"; }
  const pass = q("#pass");
  if (pass && !pass.disabled && Math.random() < 0.3) { pass.click(); return "pass"; }
  const ok = all(".hcard.ok").filter((c) => !c.querySelector(".k-premium"));
  if (ok.length && q(".banner.mine")) { ok[Math.floor(Math.random() * ok.length)].click(); return "pick"; }
  if (q("#again")) return "end";
  return "";
};

const t0 = Date.now();
const seen = new Set();
let ended = false, lastSeq = -1, lastMove = Date.now();
while (Date.now() - t0 < MAX) {
  for (let i = 0; i < N; i++) {
    try { const r = await phoneF(i).evaluate(bot); if (r === "end") ended = true; } catch (e) { errors.push("bot " + e.message); }
  }
  const st = await hostF().evaluate(() => {
    const G = window.__dolorosa?.G;
    return { phase: G?.phase, round: G?.round, seq: G?.seq, view: document.querySelector("#stage")?.className,
      ticket: !!document.querySelector(".overlay.on"), bill: !!document.querySelector("#billbar:not([hidden])"),
      cols: G ? Object.values(G.table.cols).map((c) => c.length) : null };
  });
  const tag = st.ticket ? "ticket" : st.bill ? "bill" : st.view;
  const key = `${tag}|${st.round}`;
  if (!seen.has(tag) || (tag === "s-game" && st.cols && st.cols.reduce((a, b) => a + b, 0) >= 7 && !seen.has("full"))) {
    if (tag === "s-game" && st.cols && st.cols.reduce((a, b) => a + b, 0) >= 7) seen.add("full");
    seen.add(tag);
    await snap(`10-${tag}-r${st.round}`);
    for (let i = 0; i < Math.min(N, 2); i++) {
      // A tamaño real, un momento por encima de todo.
      await page.evaluate((k) => { const e = document.getElementById("p" + k); e.dataset.t = e.style.cssText; e.style.transform = "none"; e.style.zIndex = 9; e.style.left = "700px"; e.style.top = "100px"; }, i);
      await sleep(150);
      const el = await page.$(`#p${i}`);
      await el.screenshot({ path: `${OUT}/20-phone${i}-${tag}-r${st.round}.png` });
      await page.evaluate((k) => { const e = document.getElementById("p" + k); e.style.cssText = e.dataset.t; }, i);
    }
  }
  if (st.seq !== lastSeq) { lastSeq = st.seq; lastMove = Date.now(); }
  else if (Date.now() - lastMove > 20000) {
    lastMove = Date.now();
    const hg = await hostF().evaluate(() => { const G = window.__dolorosa.G; return { rev: G.rev, turn: G.order[G.turn], phase: G.phase, plays: G.plays }; });
    console.log("ATASCO host", JSON.stringify(hg));
    for (let i = 0; i < N; i++) console.log(" móvil", i, await phoneF(i).evaluate(() => JSON.stringify({ rev: window.__p.G?.rev, turn: window.__p.G?.order[window.__p.G?.turn], banner: document.querySelector(".banner")?.textContent,
      ok: [...document.querySelectorAll(".hcard.ok")].length, ask: document.querySelector("#ask")?.disabled, hand: Object.values(window.__p.G?.hands || {}).map((h) => h.length).join(",") })).catch((e) => e.message));
    await snap("stuck-" + st.seq);
  }
  if (st.view === "s-end") { await sleep(2500); await snap("30-end"); ended = true; break; }
  await sleep(650);
}
recording = false;
const G = await hostF().evaluate(() => window.__dolorosa.G);
console.log("fin:", ended, "rondas:", G.round, "fase:", G.phase, "ahorros:", JSON.stringify(G.savings), "historia:", G.history.length);
console.log("errores:", errors.length ? "\n" + [...new Set(errors)].slice(0, 30).join("\n") : "ninguno");
await browser.close();
