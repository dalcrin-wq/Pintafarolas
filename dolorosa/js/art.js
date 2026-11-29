// Dibujos de las cartas de La Dolorosa. SVG hechos a mano, uno por plato, con su gracia.
// Lienzo 200×200. Trazo de tinta grueso, colores cálidos y apagados, sombras azuladas.
const INK = "#2a221c";
const S = `stroke="${INK}" stroke-width="4" stroke-linejoin="round" stroke-linecap="round"`;
const s = (w = 4) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

/* ---------- piezas comunes ---------- */
// Plato de loza con ribete azul (de Talavera de mentira)
const plato = (cx = 100, cy = 140, rx = 82, ry = 30) => `
  <ellipse cx="${cx}" cy="${cy + 7}" rx="${rx}" ry="${ry}" fill="#3b4a6b" opacity=".25"/>
  <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#f7f1e3" ${S}/>
  <ellipse cx="${cx}" cy="${cy}" rx="${rx - 9}" ry="${ry - 6}" fill="none" stroke="#3d6fa8" stroke-width="3" stroke-dasharray="6 5"/>`;
// Cazuela de barro
const cazuela = (cx = 100, cy = 138, rx = 78, ry = 26, h = 26) => `
  <ellipse cx="${cx}" cy="${cy + h + 6}" rx="${rx}" ry="${ry * 0.6}" fill="#3b4a6b" opacity=".25"/>
  <path d="M${cx - rx},${cy} Q${cx - rx + 6},${cy + h + 14} ${cx},${cy + h + 14} Q${cx + rx - 6},${cy + h + 14} ${cx + rx},${cy}" fill="#a4512d" ${S}/>
  <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#c26a3d" ${S}/>
  <path d="M${cx - rx - 2},${cy - 2} q-14,-2 -16,8 q6,6 16,2" fill="#a4512d" ${S}/>
  <path d="M${cx + rx + 2},${cy - 2} q14,-2 16,8 q-6,6 -16,2" fill="#a4512d" ${S}/>`;
// Tabla de madera
const tabla = (x = 22, y = 120, w = 156, h = 40) => `
  <rect x="${x + 4}" y="${y + 8}" width="${w}" height="${h}" rx="12" fill="#3b4a6b" opacity=".25"/>
  <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="12" fill="#c58b52" ${S}/>
  <path d="M${x + 14},${y + 14} h${w * 0.35} M${x + w * 0.5},${y + 26} h${w * 0.4}" stroke="#9a6533" stroke-width="3" stroke-linecap="round"/>`;
// Ojitos y boca
const ojos = (x, y, d = 9, r = 4.5, look = 0) => `
  <ellipse cx="${x - d}" cy="${y}" rx="${r}" ry="${r * 1.25}" fill="${INK}"/><ellipse cx="${x + d}" cy="${y}" rx="${r}" ry="${r * 1.25}" fill="${INK}"/>
  <circle cx="${x - d + 1.4 + look}" cy="${y - 1.6}" r="${r * 0.38}" fill="#fff"/><circle cx="${x + d + 1.4 + look}" cy="${y - 1.6}" r="${r * 0.38}" fill="#fff"/>`;
const sonrisa = (x, y, w = 10) => `<path d="M${x - w},${y} q${w},${w * 0.8} ${w * 2},0" fill="none" ${s(3.2)}/>`;
const bocaO = (x, y, r = 4) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 1.2}" fill="#7a2e1d" ${s(2.5)}/>`;
const mejillas = (x, y, d = 16, c = "#e98a7a") => `<circle cx="${x - d}" cy="${y}" r="4.5" fill="${c}" opacity=".7"/><circle cx="${x + d}" cy="${y}" r="4.5" fill="${c}" opacity=".7"/>`;
const guino = (x, y, d = 9) => `<path d="M${x - d - 5},${y} q5,-4 10,0" fill="none" ${s(3)}/><ellipse cx="${x + d}" cy="${y}" rx="4.5" ry="5.6" fill="${INK}"/><circle cx="${x + d + 1.4}" cy="${y - 1.6}" r="1.7" fill="#fff"/>`;
const vapor = (x, y) => `<g fill="none" stroke="#9fb3c8" stroke-width="4" stroke-linecap="round" opacity=".9">
  <path d="M${x - 16},${y} q-8,-12 0,-22 q8,-10 0,-22"/><path d="M${x},${y - 4} q-8,-12 0,-22 q8,-10 0,-22"/><path d="M${x + 16},${y} q-8,-12 0,-22 q8,-10 0,-22"/></g>`;
const gota = (x, y, r = 4) => `<path d="M${x},${y - r * 1.8} q${r},${r * 1.6} 0,${r * 2.6} q-${r},-${r} 0,-${r * 2.6}" fill="#8fd3f4" ${s(2)}/>`;
const palillo = (x1, y1, x2, y2) => `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="#c9a46a" stroke-width="5" stroke-linecap="round"/><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${INK}" stroke-width="1.5" opacity=".5"/>`;
const pimenton = (pts) => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.2" fill="#b3361f"/>`).join("");
const perejil = (x, y) => `<path d="M${x},${y} l4,-6 l4,6 l-4,3z" fill="#5f9a3a" stroke="#3e6a24" stroke-width="1.5"/>`;

const svg = (body) => `<svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`;

/* ---------- VERDURA ---------- */
const aceitunas = svg(`${plato(100, 145, 76, 26)}
  ${[[62, 128, -18], [100, 122, 8], [136, 130, 22]].map(([x, y, r], i) => `
    <g transform="rotate(${r} ${x} ${y})"><ellipse cx="${x}" cy="${y}" rx="20" ry="26" fill="#7d8f3a" ${S}/>
    <ellipse cx="${x - 6}" cy="${y - 10}" rx="5" ry="8" fill="#a7b85a"/>
    ${i === 1 ? `<circle cx="${x - 6}" cy="${y - 2}" r="5" fill="#fff" ${s(2)}/><circle cx="${x + 6}" cy="${y - 2}" r="5" fill="#fff" ${s(2)}/><circle cx="${x - 3.5}" cy="${y - 1}" r="2.3" fill="${INK}"/><circle cx="${x + 3.5}" cy="${y - 1}" r="2.3" fill="${INK}"/><path d="M${x - 6},${y + 10} q6,-4 12,0" fill="none" ${s(2.5)}/>` : ojos(x, y - 2, 6, 3) + sonrisa(x, y + 8, 5)}</g>`).join("")}
  ${palillo(100, 122, 128, 40)}<path d="M126,44 l10,-12" stroke="#e7c27a" stroke-width="5" stroke-linecap="round"/>`);

const gazpacho = svg(`
  <ellipse cx="100" cy="176" rx="46" ry="10" fill="#3b4a6b" opacity=".25"/>
  <path d="M62,60 L72,168 Q100,178 128,168 L138,60z" fill="#e8f1f4" ${S} opacity=".95"/>
  <path d="M66,82 L74,164 Q100,173 126,164 L134,82 Q100,92 66,82z" fill="#d6452f"/>
  <path d="M66,82 Q100,92 134,82" fill="none" stroke="#f08a6a" stroke-width="4"/>
  <path d="M62,60 L72,168 Q100,178 128,168 L138,60" fill="none" ${S}/>
  ${ojos(100, 118, 12, 5)}${sonrisa(100, 134, 10)}${mejillas(100, 128, 22, "#f5b0a0")}
  <rect x="104" y="20" width="9" height="96" rx="4" transform="rotate(14 108 68)" fill="#f2f2f2" ${s(3)}/><path d="M118,22 l4,-1 l1,12" fill="none" stroke="#5aa0d6" stroke-width="3"/>
  <circle cx="58" cy="52" r="20" fill="#d6452f" ${S}/><path d="M50,36 q8,-8 16,0 q-8,4 -16,0z" fill="#5f9a3a" ${s(2.5)}/>
  <ellipse cx="44" cy="60" rx="6" ry="6" fill="#efe6c9" ${s(2)}/>
  ${[[76, 100], [118, 108], [90, 150], [114, 150]].map(([x, y]) => `<rect x="${x}" y="${y}" width="6" height="6" fill="#efe6c9" opacity=".8"/>`).join("")}`);

const bravas = svg(`${plato(100, 148, 82, 28)}
  ${[[52, 120], [80, 110], [112, 112], [142, 122], [68, 136], [100, 132], [130, 138]].map(([x, y], i) =>
    `<g transform="rotate(${(i * 23) % 30 - 15} ${x} ${y})"><rect x="${x - 15}" y="${y - 14}" width="30" height="28" rx="6" fill="#e3b04f" ${S}/><path d="M${x - 9},${y - 9} h12" stroke="#f3d38a" stroke-width="4" stroke-linecap="round"/></g>`).join("")}
  <path d="M60,108 q20,-14 40,-4 q22,-14 46,4 q-8,10 -20,6 q-16,8 -30,0 q-18,8 -36,-6z" fill="#d8481f" ${s(3)}/>
  <path d="M76,96 q14,-10 28,-2 q12,-8 26,0 q-10,8 -26,6 q-14,6 -28,-4z" fill="#f3e3b0" ${s(3)}/>
  ${ojos(100, 126, 11, 5)}<path d="M88,142 q12,-8 24,0" fill="none" ${s(3.2)}/>
  ${gota(134, 104, 4)}${gota(66, 112, 3.5)}${gota(146, 92, 3)}
  <path d="M154,58 q10,-14 0,-28 q16,12 6,30 q10,-6 10,-16 q8,18 -8,26z" fill="#e8662a" ${s(2.5)}/>
  <path d="M40,64 q8,-10 0,-20 q12,8 4,22z" fill="#e8662a" ${s(2.5)}/>`);

const tortilla = svg(`${plato(100, 150, 78, 26)}
  <path d="M40,138 L100,62 L160,138 Q100,152 40,138z" fill="#f0c45a" ${S}/>
  <path d="M40,138 Q100,152 160,138 L156,148 Q100,162 44,148z" fill="#d79b37" ${S}/>
  <path d="M100,62 L160,138" stroke="#c8922f" stroke-width="5" opacity=".6"/>
  ${[[86, 102], [108, 112], [94, 124], [124, 128], [74, 126]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="7" ry="4" fill="#f7da8c" ${s(2)}/>`).join("")}
  ${ojos(100, 100, 10, 4.5)}${sonrisa(100, 112, 8)}${mejillas(100, 108, 20)}
  <path d="M132,118 q10,10 6,26 q-4,8 -8,0 q4,-12 2,-26z" fill="#ffd23a" ${s(2.5)}/>
  ${palillo(100, 96, 124, 26)}<rect x="118" y="14" width="26" height="18" rx="3" transform="rotate(-10 131 23)" fill="#c8102e" ${s(2.5)}/><rect x="121" y="20" width="20" height="6" transform="rotate(-10 131 23)" fill="#f1bf00"/>`);

const pimientos = svg(`${plato(100, 150, 80, 26)}
  ${[[58, 128, -30, "#5f9a3a"], [86, 120, -8, "#6aa63e"], [116, 124, 14, "#5f9a3a"]].map(([x, y, r, c]) =>
    `<g transform="rotate(${r} ${x} ${y})"><path d="M${x - 10},${y - 26} q-6,30 8,52 q14,-6 12,-40 q-2,-14 -20,-12z" fill="${c}" ${S}/><path d="M${x - 8},${y - 28} q4,-10 10,-14" fill="none" ${s(4)}/><path d="M${x - 4},${y - 16} q0,16 6,28" stroke="#9cd06a" stroke-width="3" fill="none" stroke-linecap="round"/></g>`).join("")}
  <g transform="rotate(26 150 112)"><path d="M140,82 q-8,34 8,58 q18,-6 14,-44 q-2,-16 -22,-14z" fill="#d6452f" ${S}/><path d="M142,80 q4,-10 10,-14" fill="none" ${s(4)}/></g>
  ${ojos(150, 108, 7, 4)}<path d="M141,122 q9,6 18,0" fill="none" ${s(3)}/><path d="M160,96 l6,-4 M138,96 l-6,-4" ${s(3)}/>
  <path d="M164,64 q8,-12 0,-24 q14,10 6,26 q8,-4 8,-14 q8,16 -6,22z" fill="#e8662a" ${s(2.5)}/>
  ${gota(130, 86, 3.5)}<circle cx="70" cy="104" r="2" fill="#fff"/><circle cx="96" cy="98" r="2" fill="#fff"/>`);

const ensaladilla = svg(`${plato(100, 150, 80, 26)}
  <path d="M40,140 Q42,82 100,78 Q158,82 160,140 Q100,154 40,140z" fill="#f3e3b0" ${S}/>
  ${[[64, 112, "#e8862a"], [86, 100, "#7fb24a"], [126, 104, "#e8862a"], [140, 124, "#7fb24a"], [70, 130, "#7fb24a"], [112, 134, "#e8862a"]].map(([x, y, c]) => `<rect x="${x - 4}" y="${y - 4}" width="9" height="9" rx="2" fill="${c}" opacity=".85"/>`).join("")}
  <path d="M52,96 l22,-6 M146,94 l-20,-6" stroke="#e2c36e" stroke-width="7" stroke-linecap="round"/>
  ${ojos(100, 110, 12, 5)}${sonrisa(100, 124, 11)}${mejillas(100, 120, 24)}
  <ellipse cx="100" cy="82" rx="18" ry="6" fill="#d96b6b" ${s(2.5)}/><ellipse cx="100" cy="76" rx="9" ry="7" fill="#fff" ${s(2.5)}/><circle cx="100" cy="76" r="4" fill="#ffd23a"/>
  ${[0, 1, 2].map((i) => `<rect x="${150 + i * 9}" y="${40 + i * 4}" width="7" height="70" rx="3" transform="rotate(${18 + i * 6} ${154 + i * 9} 75)" fill="#e0b46a" ${s(2.5)}/>`).join("")}`);

const berenjenas = svg(`${plato(100, 150, 80, 26)}
  ${[[56, 126, -20], [92, 120, 4], [128, 126, 20], [74, 138, -6], [114, 140, 10]].map(([x, y, r]) =>
    `<g transform="rotate(${r} ${x} ${y})"><rect x="${x - 22}" y="${y - 9}" width="44" height="18" rx="9" fill="#d99a4a" ${S}/><path d="M${x - 22},${y} q22,-12 44,0" fill="none" stroke="#5b2a5e" stroke-width="5"/></g>`).join("")}
  <path d="M70,108 q30,-10 60,4 q-4,14 -8,22 q-2,-16 -10,-18 q-4,20 -6,24 q-2,-20 -10,-22 q-8,4 -10,16 q-4,-14 -16,-26z" fill="#f0a91e" opacity=".9" ${s(2.5)}/>
  <g transform="translate(140 50)"><ellipse cx="0" cy="0" rx="16" ry="12" fill="#f1bf00" ${S}/><path d="M-6,-12 v24 M4,-12 v24" stroke="${INK}" stroke-width="4"/>
  <ellipse cx="-6" cy="-18" rx="10" ry="7" fill="#e6f2fa" ${s(2.5)} transform="rotate(-20 -6 -18)"/><ellipse cx="8" cy="-18" rx="10" ry="7" fill="#e6f2fa" ${s(2.5)} transform="rotate(20 8 -18)"/>
  <circle cx="16" cy="-2" r="3" fill="${INK}"/><path d="M-16,0 l-8,2" ${s(3)}/></g>
  <path d="M120,62 q-10,6 -14,18" fill="none" stroke="${INK}" stroke-width="2" stroke-dasharray="3 4"/>
  ${ojos(92, 112, 9, 4)}${sonrisa(92, 122, 7)}`);

const quesos = svg(`${tabla(14, 120, 172, 42)}
  <path d="M30,128 L92,128 L92,86 Z" fill="#f2cf5b" ${S}/><path d="M30,128 L92,86" stroke="#e8b83a" stroke-width="7"/>
  <circle cx="72" cy="112" r="5" fill="#d9ac38"/><circle cx="58" cy="120" r="3.5" fill="#d9ac38"/>
  <path d="M98,128 h46 v-30 h-46z" fill="#fff4d8" ${S}/><path d="M98,98 l12,-10 h46 l-12,10z" fill="#f7e9c2" ${S}/><path d="M144,98 l12,-10 v30 l-12,10z" fill="#e8d6a6" ${S}/>
  <path d="M150,128 a18,18 0 0 1 30,0z" fill="#e7a73b" ${S}/>
  ${ojos(118, 112, 8, 3.8)}${sonrisa(118, 120, 6)}
  <g transform="translate(52 84)"><ellipse cx="0" cy="6" rx="16" ry="12" fill="#a8a2a0" ${S}/><circle cx="-10" cy="-6" r="8" fill="#c9c2c0" ${S}/><circle cx="10" cy="-6" r="8" fill="#c9c2c0" ${S}/>
  <circle cx="-10" cy="-6" r="4" fill="#f0a6a6"/><circle cx="10" cy="-6" r="4" fill="#f0a6a6"/>${ojos(0, 4, 6, 2.6)}<circle cx="0" cy="12" r="3" fill="#e57c8a"/>
  <path d="M-4,12 l-16,-3 M-4,14 l-16,2 M4,12 l16,-3 M4,14 l16,2" stroke="${INK}" stroke-width="1.5"/></g>
  <path d="M40,98 q-14,10 -10,26" fill="none" ${s(3)}/>
  ${[[160, 60], [174, 74], [150, 78]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#5b2a5e" ${s(3)}/>`).join("")}<path d="M162,52 q4,-10 12,-12" fill="none" stroke="#5f9a3a" stroke-width="4"/>`);

/* ---------- PESCADO ---------- */
const mejillones = svg(`${plato(100, 150, 82, 26)}
  ${[[54, 120, -24], [100, 112, 0], [146, 120, 24]].map(([x, y, r], i) => `
    <g transform="rotate(${r} ${x} ${y})">
    <path d="M${x - 28},${y + 18} Q${x - 30},${y - 26} ${x},${y - 32} Q${x + 30},${y - 26} ${x + 28},${y + 18} Q${x},${y + 30} ${x - 28},${y + 18}z" fill="#2f3a52" ${S}/>
    <path d="M${x - 22},${y + 10} Q${x - 22},${y - 18} ${x},${y - 22} Q${x + 22},${y - 18} ${x + 22},${y + 10} Q${x},${y + 18} ${x - 22},${y + 10}z" fill="#f0a35a" ${s(3)}/>
    ${i === 1 ? `${ojos(x, y - 6, 8, 4)}<ellipse cx="${x}" cy="${y + 8}" rx="7" ry="8" fill="#7a2e1d" ${s(2.5)}/>` : `${ojos(x, y - 6, 7, 3.6)}${bocaO(x, y + 6, 3.5)}`}</g>`).join("")}
  <g fill="${INK}"><path d="M150,40 v24 a6,5 0 1 1 -3,-4 v-16 l14,-4 v18 a6,5 0 1 1 -3,-4 v-12z"/><path d="M40,48 v18 a5,4 0 1 1 -3,-3 v-15z"/></g>
  <path d="M100,64 l4,-12 M88,66 l-6,-10 M112,66 l8,-10" ${s(3)}/>`);

const sardinas = svg(`${plato(100, 152, 82, 24)}
  ${[0, 1, 2].map((i) => { const y = 92 + i * 22, x = 100 + (i % 2 ? 6 : -6); return `
    <g><path d="M${x - 64},${y} q20,-18 60,-14 q34,4 54,14 q-20,12 -54,14 q-40,2 -60,-14z" fill="${i === 1 ? "#a9b9c7" : "#9fb0bf"}" ${S}/>
    <path d="M${x - 64},${y} l-14,-12 l4,12 l-4,12z" fill="#7f93a6" ${S}/>
    <path d="M${x - 40},${y - 6} q34,-8 70,0" stroke="#d9ac5a" stroke-width="5" fill="none" opacity=".8"/>
    ${i === 1 ? `<rect x="${x + 24}" y="${y - 9}" width="12" height="8" rx="3" fill="${INK}"/><rect x="${x + 38}" y="${y - 9}" width="12" height="8" rx="3" fill="${INK}"/><path d="M${x + 36},${y - 5} h2" ${s(2)}/>`
      : `<circle cx="${x + 40}" cy="${y - 3}" r="4.5" fill="#fff" ${s(2)}/><circle cx="${x + 41}" cy="${y - 3}" r="2" fill="${INK}"/>`}
    <path d="M${x + 46},${y + 6} q4,2 8,-1" fill="none" ${s(2.5)}/></g>`; }).join("")}
  <path d="M150,62 q8,-8 18,-2 q-6,10 -18,2z" fill="#f1e36a" ${s(2.5)}/><path d="M154,64 l10,-4" stroke="#d6c23a" stroke-width="2"/>`);

const calamares = svg(`${plato(100, 150, 82, 26)}
  ${[[58, 122], [96, 112], [136, 122], [76, 140], [118, 140]].map(([x, y], i) => `
    <ellipse cx="${x}" cy="${y}" rx="22" ry="15" fill="#e7b35a" ${S}/><ellipse cx="${x}" cy="${y}" rx="11" ry="6.5" fill="#fbf5e6" ${s(3)}/>
    <path d="M${x - 16},${y - 8} q4,-3 8,-2 M${x + 8},${y + 10} q5,0 8,-3" stroke="#f6d48a" stroke-width="3" stroke-linecap="round" fill="none"/>`).join("")}
  <g transform="translate(96 112)"><ellipse cx="-4" cy="-1" rx="2.5" ry="3" fill="${INK}"/><ellipse cx="4" cy="-1" rx="2.5" ry="3" fill="${INK}"/></g>
  <path d="M92,98 q4,-6 8,0" fill="none" ${s(2.5)}/>
  <path d="M146,92 l20,-30 l10,8 z" fill="#f1e36a" ${S}/><path d="M152,84 l14,-18" stroke="#d6c23a" stroke-width="3"/>
  <circle cx="98" cy="112" r="0"/>
  <text x="38" y="64" font-family="Knewave, sans-serif" font-size="22" fill="${INK}" transform="rotate(-10 38 64)">¿anillos?</text>
  <path d="M62,72 q2,14 16,24" fill="none" ${s(2.5)}/><path d="M74,92 l4,5 l-7,1" fill="none" ${s(2.5)}/>`);

const chipirones = svg(`${plato(100, 152, 82, 24)}
  ${[[56, 116, -18], [100, 108, 2], [144, 118, 20]].map(([x, y, r], i) => `
    <g transform="rotate(${r} ${x} ${y})">
      <path d="M${x - 14},${y - 2} q-2,-34 14,-40 q16,6 14,40z" fill="#e6b45e" ${S}/>
      ${[-10, -3, 4, 11].map((d) => `<path d="M${x + d},${y - 4} q${d / 3},18 ${d / 2 + (i % 2 ? 3 : -3)},28" fill="none" stroke="#c9903d" stroke-width="5" stroke-linecap="round"/><path d="M${x + d},${y - 4} q${d / 3},18 ${d / 2 + (i % 2 ? 3 : -3)},28" fill="none" ${s(1.5)}/>`).join("")}
      ${ojos(x, y - 18, 6, 3.4)}${i === 1 ? sonrisa(x, y - 9, 5) : bocaO(x, y - 9, 2.6)}
    </g>`).join("")}
  <g transform="rotate(20 148 74)"><path d="M144,94 q-4,-20 6,-32" fill="none" stroke="#c9903d" stroke-width="5" stroke-linecap="round"/><circle cx="152" cy="60" r="5" fill="#e6b45e" ${s(2)}/></g>
  <text x="122" y="52" font-family="Knewave, sans-serif" font-size="18" fill="${INK}">¡hola!</text>
  <path d="M42,68 q-6,6 2,14" fill="none" stroke="#9fb3c8" stroke-width="3"/>`);

const anchoa = svg(`
  <ellipse cx="100" cy="164" rx="70" ry="12" fill="#3b4a6b" opacity=".25"/>
  <path d="M30,140 q6,-34 70,-34 q64,0 70,34 q-70,22 -140,0z" fill="#d9a35b" ${S}/>
  <path d="M40,132 q60,-24 120,0" stroke="#efd29a" stroke-width="6" fill="none" stroke-linecap="round"/>
  <path d="M44,124 q56,-22 112,0 q-56,10 -112,0z" fill="#d6452f" opacity=".85"/>
  ${[0, 1].map((i) => { const y = 104 + i * 14; return `<path d="M40,${y} q60,-16 120,0 q-60,12 -120,0z" fill="#8a5a3c" ${s(3)}/><path d="M52,${y - 2} q48,-10 96,0" stroke="#c49a7a" stroke-width="3" fill="none"/>`; }).join("")}
  ${ojos(148, 104, 6, 3.2)}<path d="M156,112 q4,2 6,-2" fill="none" ${s(2.5)}/>
  <circle cx="60" cy="88" r="12" fill="#7d8f3a" ${S}/><circle cx="60" cy="88" r="4.5" fill="#d6452f"/>${palillo(60, 92, 60, 40)}
  <path d="M120,58 q10,-20 30,-14" fill="none" ${s(3)}/>
  <text x="96" y="52" font-family="Knewave, sans-serif" font-size="17" fill="${INK}">¡qué salá!</text>`);

const pulpo = svg(`${tabla(14, 122, 172, 40)}
  ${[-60, -36, -12, 12, 36, 60].map((d, i) => `<path d="M${100 + d * 0.3},112 q${d * 0.6},14 ${d},22 q${d * 0.15},4 ${d * 0.25},-6" fill="none" stroke="#c95c6b" stroke-width="13" stroke-linecap="round"/><path d="M${100 + d * 0.3},112 q${d * 0.6},14 ${d},22" fill="none" stroke="${INK}" stroke-width="2" opacity=".35"/>`).join("")}
  ${[-56, -30, -4, 22, 48].map((d) => `<circle cx="${100 + d}" cy="${136}" r="3.5" fill="#f3d2d6" ${s(1.5)}/>`).join("")}
  <path d="M60,112 q-2,-62 40,-64 q42,2 40,64z" fill="#d36b79" ${S}/>
  <ellipse cx="86" cy="72" rx="10" ry="6" fill="#e7949e"/>
  ${guino(100, 92, 12)}<path d="M88,106 q12,8 24,0" fill="none" ${s(3.2)}/>${mejillas(100, 102, 22, "#f3a0aa")}
  ${pimenton([[70, 120], [84, 128], [100, 120], [116, 128], [132, 120], [60, 136], [144, 136], [92, 140], [112, 142], [78, 66], [112, 60], [100, 76]])}
  <path d="M130,40 q8,-14 24,-10" fill="none" stroke="#5aa0d6" stroke-width="3"/>
  <ellipse cx="154" cy="56" rx="16" ry="20" fill="#f3d9b8" ${S}/><path d="M146,56 h16" stroke="${INK}" stroke-width="2"/><text x="146" y="70" font-size="11" font-family="Nunito, sans-serif" font-weight="900" fill="#b3361f">sal</text>`);

const gambas = svg(`${cazuela(100, 128, 76, 24, 24)}
  <ellipse cx="100" cy="128" rx="66" ry="18" fill="#e9b02f" opacity=".9"/>
  ${[[64, 126, -20], [100, 120, 0], [136, 126, 20]].map(([x, y, r], i) => `
    <g transform="rotate(${r} ${x} ${y})"><path d="M${x - 20},${y + 4} q0,-26 22,-26 q16,0 18,14 q-10,-6 -16,0 q-8,8 -4,18z" fill="#f08a5d" ${S}/>
    <path d="M${x - 12},${y - 10} l6,10 M${x - 2},${y - 18} l4,12 M${x + 8},${y - 16} l0,12" ${s(2)}/>
    <path d="M${x + 18},${y - 12} q12,-16 26,-14 M${x + 18},${y - 10} q14,-6 22,4" fill="none" ${s(2)}/>
    <circle cx="${x + 12}" cy="${y - 14}" r="3" fill="${INK}"/></g>`).join("")}
  ${[[72, 112], [118, 114], [92, 132], [140, 130]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="5" ry="3.5" fill="#fff4d8" ${s(2)}/>`).join("")}
  <path d="M86,118 q4,-10 10,-14" stroke="#c8102e" stroke-width="5" fill="none" stroke-linecap="round"/>
  ${[[56, 102], [80, 96], [120, 94], [146, 102], [100, 90]].map(([x, y]) => `<path d="M${x},${y} l-3,-8 M${x + 4},${y - 2} l4,-7 M${x - 6},${y - 1} l-7,-4" stroke="#e9b02f" stroke-width="3" stroke-linecap="round"/>`).join("")}
  <text x="40" y="60" font-family="Knewave, sans-serif" font-size="22" fill="#c8102e" transform="rotate(-8 40 60)">¡chsss!</text>
  ${guino(100, 108, 7)}`);

const percebes = svg(`${plato(100, 154, 80, 22)}
  ${[[60, 128], [86, 120], [114, 122], [140, 130]].map(([x, y], i) => `
    <g transform="rotate(${(i - 1.5) * 12} ${x} ${y})">
    <rect x="${x - 10}" y="${y - 30}" width="20" height="44" rx="9" fill="#3a3330" ${S}/>
    ${[0, 1, 2, 3].map((k) => `<circle cx="${x - 5 + (k % 2) * 10}" cy="${y - 20 + Math.floor(k / 2) * 12}" r="2" fill="#6b605a"/>`).join("")}
    <path d="M${x - 12},${y - 30} q-4,-16 6,-22 l6,10 l6,-10 q10,6 6,22z" fill="#efe6d8" ${S}/>
    <path d="M${x - 9},${y - 34} l4,-6 M${x + 9},${y - 34} l-4,-6" ${s(2)}/>
    ${i === 1 ? `${ojos(x, y - 10, 5, 2.6)}<path d="M${x - 5},${y + 2} q5,4 10,0" fill="none" ${s(2)}/>` : ""}</g>`).join("")}
  ${[[30, 80], [164, 70], [48, 50], [150, 40]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="11" fill="#f1bf00" ${S}/><text x="${x}" y="${y + 5}" text-anchor="middle" font-family="Knewave, sans-serif" font-size="13" fill="${INK}">€</text>`).join("")}
  <path d="M96,40 l4,-10 l4,10 l10,0 l-8,6 l3,10 l-9,-6 l-9,6 l3,-10 l-8,-6z" fill="#fff0a0" ${s(2)}/>`);

/* ---------- CARNE ---------- */
const chorizo = svg(`${tabla(14, 124, 172, 38)}
  <path d="M34,104 q-4,-30 36,-34 l80,0 q30,6 22,34 q-6,22 -40,22 l-70,0 q-26,0 -28,-22z" fill="#b8332a" ${S}/>
  ${[[60, 84], [92, 96], [126, 84], [146, 104], [74, 110], [110, 112]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="5" fill="#f1c9b8"/>`).join("")}
  <path d="M170,82 q14,-6 12,-20" fill="none" ${s(3)}/>
  ${ojos(64, 92, 9, 4)}
  <path d="M44,106 q10,-10 20,-2 q10,-8 20,2 q-10,8 -20,2 q-10,6 -20,-2z" fill="${INK}"/>
  <path d="M56,114 q8,4 16,0" fill="none" ${s(2.5)}/>
  ${[0, 1, 2].map((i) => `<g transform="translate(${118 + i * 22} ${136})"><ellipse rx="10" ry="6" fill="#b8332a" ${s(3)}/><circle cx="-3" cy="-1" r="2" fill="#f1c9b8"/><circle cx="3" cy="2" r="1.6" fill="#f1c9b8"/></g>`).join("")}
  <path d="M40,40 q30,-18 60,-4" fill="none" stroke="#5aa0d6" stroke-width="3" opacity="0"/>`);

const croquetas = svg(`${plato(100, 152, 82, 24)}
  ${[44, 74, 104, 134].map((x, i) => `
    <g transform="translate(${x} ${116 + (i % 2) * 6})">
      <rect x="-14" y="-30" width="28" height="56" rx="14" fill="#c98a3f" ${S}/>
      ${[[-6, -18], [4, -10], [-4, 4], [6, 14], [-6, 16]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="2" fill="#e8b46a"/>`).join("")}
      ${ojos(0, -8, 5.5, 3)}${i === 2 ? bocaO(0, 6, 3) : sonrisa(0, 3, 5)}
      ${i === 0 ? `<path d="M-12,-30 l-4,-10 l12,4 l6,-12 l6,12 l12,-4 l-4,10z" fill="#f1bf00" ${s(2.5)}/>` : ""}
    </g>`).join("")}
  <path d="M168,118 q8,-14 -4,-26" fill="none" stroke="#9fb3c8" stroke-width="4" stroke-linecap="round"/>
  <path d="M30,58 h140" stroke="none"/>
  <text x="100" y="62" text-anchor="middle" font-family="Knewave, sans-serif" font-size="20" fill="${INK}">¡firmes!</text>`);

const albondigas = svg(`${cazuela(100, 126, 78, 26, 26)}
  <ellipse cx="100" cy="126" rx="68" ry="20" fill="#b8452a"/>
  ${[[64, 118], [100, 112], [136, 118], [82, 132], [120, 132]].map(([x, y], i) => `
    <circle cx="${x}" cy="${y}" r="16" fill="#8a4a2e" ${S}/><path d="M${x - 8},${y - 8} q4,-4 10,-2" stroke="#b06a44" stroke-width="3" fill="none" stroke-linecap="round"/>
    ${i === 1 ? `<path d="M${x - 9},${y - 2} q4,-4 8,0 M${x + 1},${y - 2} q4,-4 8,0" fill="none" ${s(2.5)}/>${sonrisa(x, y + 5, 5)}` : ojos(x, y - 2, 5.5, 2.8)}`).join("")}
  <path d="M84,96 h32 v-12 h-32z" fill="#fff" ${s(3)} transform="rotate(-8 100 90)"/>
  <path d="M60,120 q-8,-6 -14,0 M146,120 q8,-6 14,0" fill="none" stroke="#e8754a" stroke-width="3"/>
  ${vapor(100, 76)}${perejil(70, 108)}${perejil(126, 106)}
  <text x="128" y="58" font-family="Knewave, sans-serif" font-size="17" fill="${INK}">¡jacuzzi!</text>`);

const pinchito = svg(`${plato(100, 156, 80, 22)}
  <line x1="20" y1="140" x2="182" y2="96" stroke="#b9b9b9" stroke-width="5" stroke-linecap="round"/><line x1="20" y1="140" x2="182" y2="96" ${s(1.5)}/>
  ${[44, 76, 108, 140].map((x) => { const y = 134 - (x - 20) * 0.27; return `<rect x="${x - 14}" y="${y - 17}" width="28" height="30" rx="6" transform="rotate(-15 ${x} ${y})" fill="#a5522d" ${S}/><path d="M${x - 8},${y - 6} l12,-4 M${x - 6},${y + 4} l12,-4" stroke="#6e2f17" stroke-width="3" stroke-linecap="round"/>`; }).join("")}
  ${pimenton([[40, 128], [72, 118], [100, 112], [128, 102], [52, 138], [112, 104], [86, 122]])}
  <g transform="translate(140 96)">${ojos(0, 0, 7, 3.4)}${sonrisa(0, 8, 6)}</g>
  <g transform="translate(142 70) rotate(-12)"><path d="M-14,10 l4,-24 h20 l4,24z" fill="#c8102e" ${S}/><path d="M0,-14 q8,-10 16,-2" fill="none" ${s(3)}/><circle cx="17" cy="-12" r="4" fill="${INK}"/></g>
  <text x="18" y="60" font-family="Knewave, sans-serif" font-size="17" fill="${INK}" transform="rotate(-6 18 60)">¡bien de especias!</text>`);

const morcilla = svg(`${tabla(14, 126, 172, 36)}
  <path d="M30,110 q-8,-34 30,-38 h84 q30,2 28,34 q-2,24 -30,24 h-82 q-22,0 -30,-20z" fill="#3a2226" ${S}/>
  ${[[60, 92], [94, 100], [128, 92], [150, 108], [74, 112], [116, 114]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="4" ry="2.5" fill="#efe6d8" opacity=".85"/>`).join("")}
  <path d="M26,104 l-8,-4 M174,98 l10,-6" ${s(4)}/>
  <rect x="64" y="80" width="26" height="15" rx="6" fill="${INK}"/><rect x="96" y="80" width="26" height="15" rx="6" fill="${INK}"/><path d="M90,85 h6" ${s(3)}/>
  <path d="M68,84 l8,-2" stroke="#fff" stroke-width="2" opacity=".6"/><path d="M100,84 l8,-2" stroke="#fff" stroke-width="2" opacity=".6"/>
  <path d="M84,108 q10,6 20,0" fill="none" stroke="#efe6d8" stroke-width="3" stroke-linecap="round"/>
  <text x="38" y="52" font-family="Knewave, sans-serif" font-size="20" fill="${INK}" transform="rotate(-6 38 52)">de Burgos, ojo</text>`);

const callos = svg(`${cazuela(100, 128, 74, 24, 26)}
  <ellipse cx="100" cy="128" rx="64" ry="18" fill="#c44a22"/>
  ${[[70, 124], [96, 118], [124, 124], [84, 134], [112, 136]].map(([x, y]) => `<path d="M${x - 12},${y} q4,-8 12,-4 q8,-6 12,4 q-6,6 -12,2 q-6,4 -12,-2z" fill="#f2dcc0" ${s(2.5)}/>`).join("")}
  ${[[60, 132], [138, 130], [104, 126]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="#e2c98a" ${s(2.5)}/>`).join("")}
  <rect x="118" y="114" width="16" height="8" rx="3" fill="#8b1e1e" ${s(2)}/>
  ${vapor(100, 82)}
  <g transform="translate(100 104)">${ojos(0, 0, 9, 4)}<path d="M-8,10 q8,-6 16,0" fill="none" ${s(3)}/>${gota(18, -6, 3.5)}</g>
  <text x="18" y="56" font-family="Knewave, sans-serif" font-size="17" fill="${INK}" transform="rotate(-8 18 56)">mejor ni preguntes</text>`);

const rabo = svg(`${cazuela(100, 132, 76, 22, 22)}
  <ellipse cx="100" cy="132" rx="66" ry="16" fill="#6e2018"/>
  ${[[70, 126], [100, 122], [130, 126]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="16" ry="12" fill="#7a3a22" ${S}/><circle cx="${x}" cy="${y}" r="5" fill="#efe6d8" ${s(2)}/>`).join("")}
  <path d="M40,60 q-6,-20 10,-24 q4,14 -4,26z" fill="#efe6d8" ${S}/><path d="M160,60 q6,-20 -10,-24 q-4,14 4,26z" fill="#efe6d8" ${S}/>
  <path d="M44,62 q56,-22 112,0 q-6,40 -56,42 q-50,-2 -56,-42z" fill="#4a2c22" ${S}/>
  ${ojos(100, 78, 16, 5)}<path d="M84,64 l12,6 M116,64 l-12,6" ${s(4)}/>
  <ellipse cx="100" cy="94" rx="20" ry="9" fill="#c99a8a" ${S}/><circle cx="93" cy="94" r="2.6" fill="${INK}"/><circle cx="107" cy="94" r="2.6" fill="${INK}"/>
  <path d="M90,100 q0,10 10,10 q10,0 10,-10" fill="none" stroke="#e1b33a" stroke-width="4"/>
  <path d="M164,112 q20,-6 18,-30 q-2,-10 6,-14" fill="none" ${s(5)}/><path d="M184,62 l8,-6 l-2,10z" fill="${INK}"/>`);

const jamon = svg(`
  <ellipse cx="100" cy="174" rx="80" ry="10" fill="#3b4a6b" opacity=".25"/>
  <path d="M24,160 h152 l-10,14 h-132z" fill="#8a5a33" ${S}/><path d="M40,160 l18,-44 M160,160 l-18,-44" ${s(6)}/>
  <path d="M30,108 q10,-50 70,-56 q56,-4 70,30 l10,4 q4,10 -6,12 l-8,-2 q-20,30 -70,30 q-56,2 -66,-18z" fill="#b84646" ${S}/>
  <path d="M40,100 q14,-34 62,-40 q46,-4 62,26 q-30,-14 -66,-10 q-38,4 -58,24z" fill="#f2d9cf" ${s(3)}/>
  <path d="M60,118 q30,6 60,0" fill="none" stroke="#e7a1a1" stroke-width="5" stroke-linecap="round"/>
  <path d="M176,82 l18,-20 l6,4 l-16,22z" fill="#2a221c"/><circle cx="196" cy="62" r="4" fill="#efe6d8" ${s(2)}/>
  <path d="M100,52 q4,-14 18,-16" fill="none" ${s(3)}/>
  <g transform="translate(100 102)">${guino(0, 0, 11)}<path d="M-12,12 q12,10 24,0" fill="none" ${s(3)}/>${mejillas(0, 8, 22, "#f3a0aa")}</g>
  <path d="M12,40 l6,10 l10,-2 l-6,8 l4,10 l-10,-6 l-8,6 l2,-10 l-8,-6 l10,0z" fill="#f1bf00" ${s(2)}/>
  <text x="128" y="36" font-family="Knewave, sans-serif" font-size="16" fill="${INK}">5 jotas</text>`);

/* ---------- BEBIDAS ---------- */
const copa = (x, y, fill, lleno = 0.55) => `
  <path d="M${x - 26},${y - 50} q-4,46 26,52 q30,-6 26,-52z" fill="#eef5f8" ${S}/>
  <path d="M${x - 24},${y - 50 + 50 * (1 - lleno)} q0,${46 * lleno} 24,${50 * lleno} q24,-${4 * lleno} 24,-${50 * lleno}z" fill="${fill}"/>
  <path d="M${x - 26},${y - 50} q-4,46 26,52 q30,-6 26,-52z" fill="none" ${S}/>
  <path d="M${x},${y + 2} v30 M${x - 18},${y + 34} h36" ${S}/>
  <path d="M${x - 16},${y - 42} q-2,16 4,26" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round" opacity=".8"/>`;
const vino = svg(`
  <ellipse cx="100" cy="176" rx="70" ry="10" fill="#3b4a6b" opacity=".25"/>
  <path d="M120,176 v-90 q0,-14 10,-22 v-34 h20 v34 q10,8 10,22 v90z" fill="#2f4a2f" ${S}/>
  <rect x="126" y="100" width="34" height="40" rx="4" fill="#efe6d8" ${s(3)}/><text x="143" y="124" text-anchor="middle" font-family="Knewave, sans-serif" font-size="12" fill="#7a2e1d">PACO</text>
  <rect x="129" y="22" width="22" height="12" fill="#7a2e1d" ${s(3)}/>
  ${copa(72, 128, "#8b1e2e", 0.6)}
  <g transform="translate(72 104)">${ojos(0, 0, 8, 3.6)}${sonrisa(0, 9, 6)}${mejillas(0, 6, 16, "#ff9aa8")}</g>`);
const sangria = svg(`
  <ellipse cx="100" cy="178" rx="70" ry="10" fill="#3b4a6b" opacity=".25"/>
  <path d="M50,60 h86 l-6,112 q-37,10 -74,0z" fill="#eef5f8" ${S}/>
  <path d="M54,84 h78 l-5,86 q-34,9 -68,0z" fill="#a8233a"/>
  <path d="M136,76 q30,2 28,34 q-2,28 -34,28" fill="none" ${s(6)}/>
  <circle cx="76" cy="112" r="16" fill="#f39c1e" ${s(3)}/><path d="M76,96 v32 M60,112 h32 M65,101 l22,22 M87,101 l-22,22" stroke="#fbd38a" stroke-width="2"/>
  <circle cx="110" cy="138" r="13" fill="#f1e36a" ${s(3)}/><path d="M100,128 q8,-4 14,2" stroke="#fff" stroke-width="2" fill="none"/>
  ${[[96, 96], [120, 108], [70, 150]].map(([x, y]) => `<rect x="${x}" y="${y}" width="12" height="12" rx="3" fill="#dff3ff" opacity=".85" ${s(1.5)}/>`).join("")}
  <path d="M50,60 h86" ${S}/>${palillo(120, 70, 140, 20)}
  <g transform="translate(92 148)">${ojos(0, 0, 8, 3.6)}${sonrisa(0, 9, 6)}</g>`);
const cava = svg(`
  <ellipse cx="100" cy="178" rx="60" ry="9" fill="#3b4a6b" opacity=".25"/>
  ${[[76, -10], [124, 10]].map(([x, r]) => `<g transform="rotate(${r} ${x} 140)">
    <path d="M${x - 14},40 q-2,54 14,64 q16,-10 14,-64z" fill="#eef5f8" ${S}/><path d="M${x - 12},60 q0,36 12,44 q12,-8 12,-44z" fill="#f2d16b"/>
    <path d="M${x},104 v52 M${x - 14},158 h28" ${S}/>${[0, 1, 2].map((k) => `<circle cx="${x - 4 + k * 4}" cy="${88 - k * 10}" r="2" fill="#fff"/>`).join("")}</g>`).join("")}
  <path d="M90,36 l6,-14 l6,14 M100,30 l14,-10" ${s(3)}/>
  <text x="100" y="192" text-anchor="middle" font-family="Knewave, sans-serif" font-size="18" fill="${INK}">¡chin chin!</text>`);
const vermut = svg(`
  <ellipse cx="100" cy="176" rx="60" ry="9" fill="#3b4a6b" opacity=".25"/>
  <path d="M66,70 h68 l-8,100 h-52z" fill="#eef5f8" ${S}/><path d="M69,98 h62 l-6,70 h-50z" fill="#7a2018"/>
  <rect x="78" y="80" width="18" height="18" rx="3" fill="#dff3ff" ${s(2)}/>
  <circle cx="116" cy="118" r="9" fill="#7d8f3a" ${s(2.5)}/><circle cx="116" cy="118" r="3" fill="#d6452f"/>
  <path d="M102,140 q14,4 22,-6" fill="none" stroke="#f39c1e" stroke-width="6" stroke-linecap="round"/>
  <path d="M136,40 q20,10 10,30" fill="none" stroke="#9fb3c8" stroke-width="0"/>
  <path d="M40,120 a14,14 0 1 1 0.1,0z" fill="#efe6d8" opacity="0"/>
  <text x="100" y="54" text-anchor="middle" font-family="Knewave, sans-serif" font-size="18" fill="${INK}">la hora del vermut</text>
  <g transform="translate(96 130)">${ojos(0, 0, 8, 3.4)}${sonrisa(0, 9, 5)}</g>`);
const blanco = svg(`
  <ellipse cx="100" cy="176" rx="70" ry="10" fill="#3b4a6b" opacity=".25"/>
  <path d="M120,176 v-90 q0,-14 10,-22 v-34 h20 v34 q10,8 10,22 v90z" fill="#9cc6a2" ${S}/>
  <rect x="126" y="100" width="34" height="40" rx="4" fill="#efe6d8" ${s(3)}/><path d="M132,112 q11,-8 22,0 M132,122 q11,-8 22,0" stroke="#3d6fa8" stroke-width="3" fill="none"/>
  <rect x="129" y="22" width="22" height="12" fill="#e0b43a" ${s(3)}/>
  ${copa(72, 128, "#f2d16b", 0.55)}
  <g transform="translate(72 104)">${ojos(0, 0, 8, 3.6)}${sonrisa(0, 9, 6)}</g>
  <text x="20" y="40" font-family="Knewave, sans-serif" font-size="17" fill="${INK}">bien fresquito</text>
  <path d="M40,48 l4,8 M58,46 l-2,9" stroke="#8fd3f4" stroke-width="3" stroke-linecap="round"/>`);
const catavino = svg(`
  <ellipse cx="100" cy="178" rx="56" ry="9" fill="#3b4a6b" opacity=".25"/>
  <path d="M80,56 q-14,50 20,62 q34,-12 20,-62z" fill="#eef5f8" ${S}/><path d="M84,80 q-8,32 16,38 q24,-6 16,-38z" fill="#f4e19a"/>
  <path d="M80,56 q-14,50 20,62 q34,-12 20,-62z" fill="none" ${S}/><path d="M100,118 v42 M84,162 h32" ${S}/>
  <g transform="translate(100 96)">${ojos(0, 0, 7, 3.2)}${sonrisa(0, 8, 5)}</g>
  <path d="M34,60 q-4,-22 16,-30 q8,14 -6,32z" fill="#c8102e" ${s(2.5)}/><path d="M40,64 q14,6 18,-6" fill="none" ${s(3)}/>
  <circle cx="150" cy="70" r="12" fill="#c8102e" ${s(3)}/>${[0, 1, 2, 3, 4].map((k) => `<circle cx="${150 + 12 * Math.cos(k * 1.26)}" cy="${70 + 12 * Math.sin(k * 1.26)}" r="4" fill="#fff" ${s(1.5)}/>`).join("")}
  <text x="100" y="34" text-anchor="middle" font-family="Knewave, sans-serif" font-size="24" fill="${INK}">¡olé!</text>`);
const taza = (extra = "") => svg(`
  <ellipse cx="100" cy="166" rx="74" ry="14" fill="#3b4a6b" opacity=".25"/>
  <ellipse cx="100" cy="158" rx="70" ry="16" fill="#f7f1e3" ${S}/>
  <path d="M56,90 h88 l-8,56 q-36,14 -72,0z" fill="#f7f1e3" ${S}/>
  <path d="M144,104 q24,0 20,22 q-4,16 -26,12" fill="none" ${s(6)}/>
  <ellipse cx="100" cy="90" rx="44" ry="10" fill="#6b4226" ${S}/><path d="M84,90 q16,-6 32,0" stroke="#c9a06a" stroke-width="3" fill="none"/>
  <path d="M56,108 h86" stroke="#3d6fa8" stroke-width="3" stroke-dasharray="6 5"/>
  <g transform="translate(100 124)">${ojos(0, 0, 10, 4)}${sonrisa(0, 10, 7)}${mejillas(0, 6, 20)}</g>
  ${vapor(100, 74)}${extra}`);
const cafe = taza(`<path d="M150,154 l30,-20" stroke="#b9b9b9" stroke-width="5" stroke-linecap="round"/><ellipse cx="184" cy="132" rx="6" ry="4" fill="#b9b9b9" ${s(2)}/>`);
const hielo = svg(`
  <ellipse cx="100" cy="176" rx="74" ry="10" fill="#3b4a6b" opacity=".25"/>
  <path d="M110,70 h62 l-6,100 h-50z" fill="#eef5f8" ${S}/>
  ${[[124, 120], [146, 112], [134, 144], [154, 140]].map(([x, y]) => `<rect x="${x - 10}" y="${y - 10}" width="20" height="20" rx="4" fill="#dff3ff" ${s(2.5)} transform="rotate(12 ${x} ${y})"/>`).join("")}
  <g transform="translate(140 98)">${ojos(0, 0, 7, 3.2)}<path d="M-6,10 q6,-4 12,0" fill="none" ${s(2.5)}/></g>
  <path d="M156,86 l6,-6 M164,96 l8,-2" stroke="#8fd3f4" stroke-width="3" stroke-linecap="round"/>
  <ellipse cx="62" cy="160" rx="44" ry="11" fill="#f7f1e3" ${S}/><path d="M32,112 h60 l-6,40 q-24,10 -48,0z" fill="#f7f1e3" ${S}/>
  <ellipse cx="62" cy="112" rx="30" ry="7" fill="#6b4226" ${S}/><path d="M92,120 q16,0 12,16 q-4,8 -16,6" fill="none" ${s(5)}/>
  <g transform="translate(62 134)">${ojos(0, 0, 7, 3)}${bocaO(0, 9, 3)}</g>
  <text x="14" y="50" font-family="Knewave, sans-serif" font-size="17" fill="${INK}">¡brrr!</text>`);
const bombon = svg(`
  <ellipse cx="100" cy="176" rx="56" ry="9" fill="#3b4a6b" opacity=".25"/>
  <path d="M64,50 h72 l-8,122 h-56z" fill="#eef5f8" ${S}/>
  <path d="M70,124 h60 l-3,46 h-54z" fill="#f4ead2"/><path d="M68,84 h64 l-3,40 h-58z" fill="#5a3520"/>
  <path d="M70,124 q30,-8 60,0" fill="none" stroke="#e8d9b0" stroke-width="4"/>
  <path d="M64,50 h72 l-8,122 h-56z" fill="none" ${S}/>
  <g transform="translate(100 146)">${ojos(0, 0, 9, 3.6)}${sonrisa(0, 9, 6)}${mejillas(0, 6, 18)}</g>
  <path d="M120,40 l26,-18" stroke="#b9b9b9" stroke-width="5" stroke-linecap="round"/>
  <text x="14" y="40" font-family="Knewave, sans-serif" font-size="16" fill="${INK}">dulce, dulce</text>`);
const carajillo = taza(`<path d="M150,60 q10,-26 20,0 q4,14 -10,14 q-14,0 -10,-14z" fill="#f39c1e" ${s(2.5)}/><text x="12" y="44" font-family="Knewave, sans-serif" font-size="16" fill="${INK}">con su coñaquito</text>`);

/* ---------- ESPECIALES ---------- */
const quemado = svg(`${plato(100, 150, 80, 24)}
  <path d="M46,136 q-2,-34 30,-40 q20,-16 44,-4 q34,0 34,40 q-54,18 -108,4z" fill="#26201d" ${S}/>
  ${[[72, 116], [104, 108], [130, 120], [90, 130]].map(([x, y]) => `<path d="M${x - 6},${y - 4} l12,8 M${x + 6},${y - 4} l-12,8" ${s(2)} stroke="#6a5a50"/>`).join("")}
  <path d="M78,116 l10,8 M88,116 l-10,8 M112,116 l10,8 M122,116 l-10,8" stroke="#efe6d8" stroke-width="3.5" stroke-linecap="round"/>
  <path d="M90,136 q10,-6 20,0" fill="none" stroke="#efe6d8" stroke-width="3"/>
  <g fill="#7f7f86" opacity=".75"><circle cx="70" cy="70" r="18"/><circle cx="96" cy="54" r="22"/><circle cx="128" cy="64" r="20"/><circle cx="108" cy="32" r="16"/><circle cx="80" cy="34" r="12"/></g>
  <path d="M150,60 q10,-18 0,-30 q18,12 8,32 q10,-6 10,-18 q12,22 -10,30z" fill="#e8662a" ${s(2.5)}/>
  <path d="M40,64 q8,-14 0,-24 q14,10 6,26z" fill="#e8662a" ${s(2.5)}/>`);
const banyo = svg(`
  <rect x="44" y="26" width="92" height="150" rx="6" fill="#8a5a33" ${S}/>
  <rect x="56" y="38" width="68" height="62" rx="4" fill="#a56d3f" ${s(3)}/><rect x="56" y="110" width="68" height="54" rx="4" fill="#a56d3f" ${s(3)}/>
  <circle cx="122" cy="108" r="5" fill="#f1bf00" ${s(2)}/>
  <rect x="66" y="50" width="48" height="36" rx="5" fill="#efe6d8" ${s(3)}/>
  <text x="90" y="76" text-anchor="middle" font-family="Knewave, sans-serif" font-size="22" fill="#3d6fa8">WC</text>
  <path d="M136,150 q20,0 24,-14 M136,160 q24,4 32,-6" fill="none" ${s(4)}/>
  <path d="M160,136 l10,-8 q4,8 -4,12z M168,154 l12,-2 q0,8 -8,8z" fill="${INK}"/>
  <path d="M150,120 h22 M154,112 h14 M156,128 h20" stroke="#9fb3c8" stroke-width="3" stroke-linecap="round"/>
  <text x="100" y="196" text-anchor="middle" font-family="Knewave, sans-serif" font-size="17" fill="${INK}">ahora vuelvo…</text>`);
const cumple = svg(`
  <ellipse cx="100" cy="176" rx="76" ry="10" fill="#3b4a6b" opacity=".25"/>
  <rect x="30" y="122" width="140" height="48" rx="10" fill="#f4c7d0" ${S}/><path d="M30,138 q14,10 28,0 q14,10 28,0 q14,10 28,0 q14,10 28,0 q14,10 28,0" fill="none" stroke="#fff" stroke-width="5"/>
  <rect x="46" y="86" width="108" height="40" rx="8" fill="#fbf5e6" ${S}/>
  ${[60, 82, 104, 126, 146].map((x, i) => `<rect x="${x - 3}" y="60" width="7" height="28" rx="2" fill="${["#3d6fa8", "#d6452f", "#5f9a3a", "#f1bf00", "#b5527b"][i]}" ${s(2)}/><path d="M${x},58 q-6,-8 0,-16 q6,8 0,16z" fill="#f39c1e" ${s(2)}/>`).join("")}
  <g transform="translate(100 108)">${ojos(0, 0, 10, 4)}${sonrisa(0, 9, 7)}${mejillas(0, 6, 20)}</g>
  <path d="M150,40 l20,-20 l4,24z" fill="#d6452f" ${s(3)}/><path d="M150,40 l4,0" ${s(3)}/>
  ${[[24, 40, "#f1bf00"], [40, 20, "#3d6fa8"], [180, 70, "#5f9a3a"], [14, 80, "#d6452f"]].map(([x, y, c]) => `<rect x="${x}" y="${y}" width="8" height="5" fill="${c}" transform="rotate(30 ${x} ${y})"/>`).join("")}`);
const premium = svg(`${plato(100, 158, 80, 20)}
  <path d="M30,152 q0,-80 70,-82 q70,2 70,82z" fill="#e0b43a" ${S}/>
  <path d="M46,136 q6,-50 46,-56" fill="none" stroke="#fff3b0" stroke-width="7" stroke-linecap="round"/>
  <circle cx="100" cy="66" r="9" fill="#e0b43a" ${S}/>
  <path d="M100,108 l6,14 l15,1 l-12,9 l5,15 l-14,-9 l-13,9 l4,-15 l-12,-9 l15,-1z" fill="#fff6c8" ${s(3)}/>
  ${[[28, 50], [170, 44], [150, 18], [44, 22]].map(([x, y]) => `<path d="M${x},${y - 10} l3,7 l7,3 l-7,3 l-3,7 l-3,-7 l-7,-3 l7,-3z" fill="#f1bf00" ${s(1.5)}/>`).join("")}
  <text x="100" y="42" text-anchor="middle" font-family="Knewave, sans-serif" font-size="20" fill="${INK}">x2</text>`);
const sentido = svg(`
  <circle cx="100" cy="104" r="58" fill="none" stroke="#d6452f" stroke-width="14"/>
  <path d="M152,74 l14,-24 l10,32z" fill="#d6452f" ${s(3)}/><path d="M48,134 l-14,24 l-10,-32z" fill="#d6452f" ${s(3)}/>
  <circle cx="100" cy="104" r="58" fill="none" ${s(3)}/>
  <g transform="translate(100 104) rotate(-12)"><circle r="22" fill="#fbf5e6" ${S}/>${ojos(0, -2, 8, 3.6)}<path d="M-8,10 q4,-6 8,0 q4,6 8,0" fill="none" ${s(2.5)}/>
  <path d="M-30,-6 q-10,-4 -8,8 M30,-6 q10,-4 8,8" fill="none" ${s(3)}/></g>
  <text x="100" y="190" text-anchor="middle" font-family="Knewave, sans-serif" font-size="18" fill="${INK}">¡a la otra!</text>`);
const propina = svg(`
  <ellipse cx="96" cy="176" rx="60" ry="9" fill="#3b4a6b" opacity=".25"/>
  <path d="M50,80 h92 l-6,92 q-40,10 -80,0z" fill="#eef5f8" ${S} opacity=".95"/>
  ${[[70, 160], [92, 162], [114, 158], [80, 146], [104, 146], [124, 148], [92, 132]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="11" ry="6" fill="#f1bf00" ${s(2.5)}/>`).join("")}
  <rect x="66" y="96" width="38" height="22" rx="3" fill="#8fc48a" ${s(2.5)} transform="rotate(-14 85 107)"/><text x="80" y="113" font-family="Knewave, sans-serif" font-size="12" fill="#2f5a2f" transform="rotate(-14 85 107)">5€</text>
  <rect x="64" y="60" width="64" height="24" rx="4" fill="#efe6d8" ${s(3)}/><text x="96" y="78" text-anchor="middle" font-family="Knewave, sans-serif" font-size="17" fill="#7a2e1d">BOTE</text>
  <g transform="translate(160 64) rotate(18)"><path d="M-16,20 q0,-30 16,-32 q16,2 16,32z" fill="#e0b43a" ${S}/><circle cx="0" cy="24" r="5" fill="${INK}"/><rect x="-3" y="-22" width="6" height="12" fill="${INK}"/></g>
  <path d="M182,46 l10,-6 M184,60 l12,0 M180,74 l10,6" ${s(3)}/>`);
const medias = svg(`
  <g transform="rotate(-6 70 100)"><path d="M40,40 h56 v120 l-8,-6 l-8,6 l-8,-6 l-8,6 l-8,-6 l-8,6 l-8,-6z" fill="#fffdf6" ${S}/>
  ${[60, 76, 92, 108].map((y) => `<path d="M50,${y} h36" stroke="#b9b0a0" stroke-width="3"/>`).join("")}</g>
  <g transform="rotate(8 140 100)"><path d="M108,40 h56 v120 l-8,-6 l-8,6 l-8,-6 l-8,6 l-8,-6 l-8,6 l-8,-6z" fill="#fffdf6" ${S}/>
  ${[60, 76, 92, 108].map((y) => `<path d="M118,${y} h36" stroke="#b9b0a0" stroke-width="3"/>`).join("")}<text x="136" y="140" text-anchor="middle" font-family="Knewave, sans-serif" font-size="16" fill="#7a2e1d">½</text></g>
  <text x="66" y="140" text-anchor="middle" font-family="Knewave, sans-serif" font-size="16" fill="#7a2e1d" transform="rotate(-6 70 100)">½</text>
  <g transform="translate(102 30) rotate(90)"><circle cx="-6" cy="-12" r="8" fill="none" ${s(4)}/><circle cx="-6" cy="12" r="8" fill="none" ${s(4)}/><path d="M0,-8 l30,14 M0,8 l30,-14" ${s(4)}/></g>
  <path d="M100,46 v120" stroke="${INK}" stroke-width="2" stroke-dasharray="5 5"/>`);
const pachas = svg(`
  <path d="M60,74 h80 v86 h-80z" fill="#fffdf6" ${S} transform="rotate(-4 100 117)"/>
  ${[92, 106, 120].map((y) => `<path d="M72,${y} h56" stroke="#b9b0a0" stroke-width="3" transform="rotate(-4 100 117)"/>`).join("")}
  <text x="100" y="146" text-anchor="middle" font-family="Knewave, sans-serif" font-size="18" fill="#7a2e1d" transform="rotate(-4 100 117)">TOTAL</text>
  ${[[30, 70, 20], [170, 64, -20], [34, 150, -20], [166, 154, 20], [100, 26, 0]].map(([x, y, r], i) => `<g transform="translate(${x} ${y}) rotate(${r + (x < 100 ? 90 : x > 100 ? -90 : 180)})">
    <rect x="-12" y="-6" width="24" height="34" rx="8" fill="${["#f1c9a5", "#c98d64", "#e8b48a", "#8d5a3b", "#f1d0b5"][i]}" ${S}/>
    ${[-8, -2, 4].map((d) => `<rect x="${d - 2}" y="-18" width="6" height="16" rx="3" fill="${["#f1c9a5", "#c98d64", "#e8b48a", "#8d5a3b", "#f1d0b5"][i]}" ${s(2.5)}/>`).join("")}</g>`).join("")}`);

export const ART = {
  "aceitunas": aceitunas, "gazpacho": gazpacho, "patatas-bravas": bravas, "tortilla-de-patatas": tortilla,
  "pimientos-del-padron": pimientos, "ensaladilla-rusa": ensaladilla, "berenjenas-con-miel": berenjenas, "tabla-de-quesos": quesos,
  "mejillones": mejillones, "sardinas-fritas": sardinas, "calamares-a-la-romana": calamares, "chipirones-fritos": chipirones,
  "anchoa": anchoa, "pulpo-a-la-gallega": pulpo, "gambas-al-ajillo": gambas, "percebes": percebes,
  "chorizo": chorizo, "croquetas": croquetas, "albondigas": albondigas, "pinchito-moruno": pinchito,
  "morcilla": morcilla, "callos": callos, "rabo-de-toro": rabo, "jamon-de-jabugo": jamon,
  vino, blanco, catavino, sangria, cava, vermut, cafe, carajillo, hielo, bombon,
  quemado, banyo, cumple, premium, sentido, propina, medias, pachas,
};

/** Qué dibujo lleva una carta. */
export function artFor(c) {
  if (!c) return "";
  if (c.k === "tapa") return ART[c.voz?.replace(/^g-/, "")] || "";
  if (c.k === "vino") return ART[{ "Sangría": "sangria", "Cava": "cava", "Vermut de grifo": "vermut", "Tinto de verano": "sangria", "Albariño": "blanco", "Manzanilla": "catavino", "Fino": "catavino" }[c.name] || "vino"];
  if (c.k === "cafe") return ART[{ "Carajillo": "carajillo", "Café con hielo": "hielo", "Bombón": "bombon" }[c.name] || "cafe"];
  return ART[c.k] || "";
}
