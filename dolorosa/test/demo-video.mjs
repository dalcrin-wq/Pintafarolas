// Graba demo.html (la partida que se juega sola) para ver que funciona y sacar un vídeo.
import puppeteer from "/opt/npm-tools/node_modules/puppeteer/lib/puppeteer/puppeteer.js";
import fs from "fs";
const ROOT = new URL("../..", import.meta.url).pathname;
const OUT = process.argv[2] || "/tmp/demo", SECS = Number(process.argv[3] || 300), VEL = process.argv[4] || "1";
fs.mkdirSync(`${OUT}/frames`, { recursive: true });
const T = { html: "text/html", js: "text/javascript", css: "text/css", mp3: "audio/mpeg", woff2: "font/woff2", svg: "image/svg+xml" };
const b = await puppeteer.launch({ executablePath: "/usr/bin/google-chrome", headless: "new", args: ["--no-sandbox", "--autoplay-policy=no-user-gesture-required"] });
const p = await b.newPage();
await p.setViewport({ width: 1280, height: 720 });
const errs = [];
p.on("pageerror", (e) => errs.push(e.message));
p.on("console", (m) => { if (m.type() === "error") errs.push(m.text()); });
await p.setRequestInterception(true);
p.on("request", (r) => { const u = new URL(r.url()); if (u.hostname !== "x.test") return r.abort();
  const f = ROOT + decodeURIComponent(u.pathname).replace(/^\/Pintafarolas\//, "");
  try { r.respond({ status: 200, contentType: T[f.split(".").pop()] || "application/octet-stream", body: fs.readFileSync(f) }); } catch { r.respond({ status: 404, body: "" }); } });
await p.goto(`http://x.test/Pintafarolas/dolorosa/demo.html?vel=${VEL}`);
const t0 = Date.now(); let n = 0, rounds = -1;
while (Date.now() - t0 < SECS * 1000) {
  await p.screenshot({ path: `${OUT}/frames/f${String(n++).padStart(5, "0")}.jpg`, type: "jpeg", quality: 72 }).catch(() => {});
  await new Promise((r) => setTimeout(r, 250));
  if (n % 40 === 0) {
    const st = await p.evaluate(() => { const G = document.getElementById("host").contentWindow.__dolorosa?.G; return G ? `${G.phase} bar ${G.round}` : "sin partida"; }).catch(() => "?");
    console.log(Math.round((Date.now() - t0) / 1000) + "s", st);
  }
}
console.log("fotogramas", n, "errores:", errs.length ? [...new Set(errs)].slice(0, 10).join("\n") : "ninguno");
await b.close();
