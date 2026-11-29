// Hoja de contactos con todas las cartas distintas, para revisar los dibujos.
import puppeteer from "/opt/npm-tools/node_modules/puppeteer/lib/puppeteer/puppeteer.js";
import fs from "fs";
const ROOT = new URL("../..", import.meta.url).pathname;
const OUT = process.argv[2] || "/tmp/sheet.png", W = Number(process.argv[3] || 220);
const b = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", headless: "new", args: ["--no-sandbox"] });
const p = await b.newPage();
await p.setViewport({ width: 1900, height: 1200 });
await p.setRequestInterception(true);
const T = { html: "text/html", js: "text/javascript", css: "text/css", woff2: "font/woff2" };
p.on("request", (r) => { const u = new URL(r.url()); const f = ROOT + u.pathname.replace(/^\/Pintafarolas\//, "");
  try { r.respond({ status: 200, contentType: T[f.split(".").pop()] || "text/plain", body: fs.readFileSync(f) }); } catch { r.respond({ status: 404, body: "" }); } });
fs.writeFileSync(ROOT + "dolorosa/t-sheet.html", `<!doctype html><html><head><meta charset="utf-8"><link rel="stylesheet" href="css/style.css">
<style>body{background:#d8c6a2;padding:16px;display:flex;flex-wrap:wrap;gap:14px;margin:0} .kard{--w:${W}px}</style></head><body>
<script type="module">import { CARDS } from "./js/cards.js"; import { cardHTML } from "./js/cardview.js";
const seen = new Set(); let h = "";
for (const c of Object.values(CARDS)) { const k = c.k + (c.k === "tapa" || c.k === "vino" || c.k === "cafe" ? c.name : ""); if (seen.has(k)) continue; seen.add(k); h += cardHTML(c.id); }
document.body.innerHTML = h; document.title = "ok";</script></body></html>`);
await p.goto("http://x.test/Pintafarolas/dolorosa/t-sheet.html");
await p.waitForFunction(() => document.title === "ok");
await new Promise((r) => setTimeout(r, 500));
await p.screenshot({ path: OUT, fullPage: true });
await b.close();
console.log("ok");
