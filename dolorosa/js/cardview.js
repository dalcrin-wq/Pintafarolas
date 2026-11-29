// Cómo se pinta una carta (igual en la tele y en el móvil).
import { CARDS, TYPE_INFO, SPECIAL } from "./cards.js";
import { esc } from "./util.js";
import { artFor } from "./art.js";

/** opts: { cls, price (precio a mostrar), premium (lleva premium encima), small, rule (texto de la regla) } */
export function cardHTML(id, opts = {}) {
  const c = CARDS[id];
  if (!c) return "";
  const cls = ["kard", `k-${c.k}`, c.t ? `t-${c.t}` : "", opts.cls || "", opts.premium ? "is-premium" : ""].join(" ");
  const data = `data-id="${id}"`;
  if (c.k === "tapa") {
    const T = TYPE_INFO[c.t];
    const v = opts.price ?? c.v;
    return `<div class="${cls}" ${data}>
      <div class="kard-top"><span class="kard-type">${T.label}</span><span class="kard-price">${v}<i>€</i></span></div>
      <div class="kard-art">${artFor(c) || `<span class="em">${c.em}</span>`}</div>
      <div class="kard-name">${esc(c.name)}</div>
      ${opts.premium ? `<div class="kard-star">⭐ x2</div>` : ""}
    </div>`;
  }
  const S = SPECIAL[c.k];
  let price = "";
  if (c.k === "cafe" || c.k === "cumple") price = `${c.v}<i>€</i>`;
  if (c.k === "quemado") price = c.cero ? "0<i>€</i>" : `${c.v}<i>€</i>`;
  if (c.k === "vino" && opts.price != null) price = `${opts.price}<i>€</i>`;
  const name = c.k === "vino" || c.k === "cafe" || c.k === "banyo" ? c.name : S.label;
  const sub = c.k === "vino" ? "Vino" : c.k === "cafe" ? "Café" : c.k === "banyo" ? "Al baño" : c.k === "quemado" ? (c.cero ? "Columna a cero" : "Resta") : "";
  return `<div class="${cls}" ${data}>
    <div class="kard-top"><span class="kard-type">${esc(sub || "Especial")}</span>${price ? `<span class="kard-price">${price}</span>` : ""}</div>
    <div class="kard-art">${artFor(c) || `<span class="em">${c.em}</span>`}</div>
    <div class="kard-name">${esc(name)}</div>
    ${opts.rule ? `<div class="kard-rule">${esc(S.text)}</div>` : ""}
    ${opts.premium ? `<div class="kard-star">⭐ x2</div>` : ""}
  </div>`;
}

export const backHTML = (cls = "") => `<div class="kard-back ${cls}"><span>D</span></div>`;
