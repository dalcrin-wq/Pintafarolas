// La baraja de La Dolorosa: 100 cartas.
//   48 tapas (16 de carne, 16 de pescado, 16 de verdura: 8 platos x 2), 10 vinos y 42 especiales.
// Los nombres y los chistes son nuestros; las reglas, las de «La Cuenta» de 2Tomatoes.

export const TYPES = ["carne", "pescado", "verdura"];
export const TYPE_INFO = {
  carne:   { label: "Carne",   color: "#b4442f", soft: "#f3d6c9", em: "🥩" },
  pescado: { label: "Pescado", color: "#2f6f9f", soft: "#cfe3ef", em: "🐟" },
  verdura: { label: "Verdura", color: "#4f8a35", soft: "#dbe9c8", em: "🥔" },
};

// Las tapas del juego original: 8 platos por tipo (10, 20, 30, 40, 50, 60, 70 y 100 €), dos cartas de cada uno.
// [precio, nombre, dibujo, lo que canta Paco a la cocina]
const TAPAS = {
  carne: [
    [10, "Chorizo", "🥓", "¡Un chorizo pa la mesa!"],
    [20, "Croquetas", "🥟", "¡Media de croquetas, de las de la abuela!"],
    [30, "Albóndigas", "🧆", "¡Albóndigas en salsa, marchando!"],
    [40, "Pinchito moruno", "🍢", "¡Échame un pinchito moruno!"],
    [50, "Morcilla", "🌭", "¡Una de morcilla de Burgos!"],
    [60, "Callos", "🍲", "¡Una de callos, bien calentitos!"],
    [70, "Rabo de toro", "🐂", "¡Una de rabo de toro!"],
    [100, "Jamón de Jabugo", "🍖", "¡Corta jamón, del de Jabugo!"],
  ],
  pescado: [
    [10, "Mejillones", "🦪", "¡Unos mejillones!"],
    [20, "Sardinas fritas", "🐟", "¡Unas sardinas fritas!"],
    [30, "Calamares a la romana", "🦑", "¡Una de calamares!"],
    [40, "Chipirones fritos", "🦑", "¡Unos chipirones fritos!"],
    [50, "Anchoa", "🐟", "¡Unas anchoas del Cantábrico!"],
    [60, "Pulpo a la gallega", "🐙", "¡Pulpo a la gallega, bien de pimentón!"],
    [70, "Gambas al ajillo", "🦐", "¡Gambas al ajillo, que chisporroteen!"],
    [100, "Percebes", "🦀", "¡Percebes! ¡Alguien ha cobrado hoy!"],
  ],
  verdura: [
    [10, "Aceitunas", "🫒", "¡Unas aceitunas, de la casa!"],
    [20, "Gazpacho", "🍅", "¡Un gazpacho fresquito!"],
    [30, "Patatas bravas", "🥔", "¡Una de bravas!"],
    [40, "Tortilla de patatas", "🍳", "¡Échame un pincho de tortilla!"],
    [50, "Pimientos del Padrón", "🫑", "¡Pimientos del Padrón, que unos pican y otros no!"],
    [60, "Ensaladilla rusa", "🥗", "¡Una de ensaladilla!"],
    [70, "Berenjenas con miel", "🍆", "¡Berenjenas con miel!"],
    [100, "Tabla de quesos", "🧀", "¡Una tabla de quesos pa la mesa!"],
  ],
};

const VINOS = [
  ["Tinto de la casa", "¡Un tinto de la casa!"], ["Vermut de grifo", "¡Vermut de grifo, con su aceituna!"],
  ["Cava", "¡Cava, que hay algo que celebrar!"], ["Tinto de verano", "¡Un tinto de verano!"],
  ["Albariño", "¡Una de albariño, bien fresquito!"], ["Manzanilla", "¡Una manzanilla de Sanlúcar!"],
  ["Ribera", "¡Un Ribera!"], ["Rioja", "¡Un Rioja pa la mesa!"], ["Fino", "¡Un fino!"],
  ["Sangría", "¡Una jarra de sangría!"],
];
const CAFES = [["Cortado", "¡Un cortado!"], ["Carajillo", "¡Un carajillo, de coñac!"], ["Café solo", "¡Un solo!"],
  ["Bombón", "¡Un bombón!"], ["Descafeinado de máquina", "¡Un descafeinado… de máquina!"], ["Café con hielo", "¡Un café con hielo!"]];
const BANYOS = ["Voy un momento al baño", "¿Dónde está el servicio?", "Ahora vuelvo", "Me llaman, salgo",
  "Voy a fumar (no fumo)", "Lavo las manos y vuelvo"];

export const SPECIAL = {
  vino:    { label: "Vino",            em: "🍷", color: "#2a9d8f", text: "Siempre se puede pedir. Las botellas van de 4 en 4 y el grupo dobla: 30, 60, 120, 240 €." },
  cafe:    { label: "Café",            em: "☕", color: "#6b4a2f", text: "Solo si hay carne, pescado y verdura en la mesa. Después ya solo se pide café o se va uno al baño." , v: 10 },
  quemado: { label: "Plato quemado",   em: "🔥", color: "#1d1d1f", text: "Ponlo sobre una columna: la cierra y resta su valor." },
  banyo:   { label: "Al baño",         em: "🚽", color: "#1d1d1f", text: "Te vas hasta tu próximo turno. Si piden la cuenta, tú no estabas." },
  cumple:  { label: "¡Es mi cumple!",  em: "🎂", color: "#1d1d1f", text: "Suma 40 €. Durante el resto del bar puedes pasar y nunca pagas.", v: 40 },
  premium: { label: "Premium",         em: "⭐", color: "#1d1d1f", text: "Júntala con un plato, un vino o un quemado: vale el doble." },
  sentido: { label: "Cambio de sentido", em: "🔄", color: "#1d1d1f", text: "La ronda gira al revés." },
  propina: { label: "Propina",         em: "💶", color: "#1d1d1f", text: "Tras pedir la cuenta, cualquiera: suma lo que cuesta la tapa más barata." },
  medias:  { label: "A medias",        em: "✂️", color: "#1d1d1f", text: "Solo quien pide la cuenta: elige a alguien y pagáis a medias." },
  pachas:  { label: "A pachas",        em: "🤝", color: "#1d1d1f", text: "Solo quien pide la cuenta: se paga entre todos los que estén en la mesa." },
};

/** Todas las cartas, por id. */
export const CARDS = {};
let n = 0;
const add = (c) => { const id = "c" + (n++); CARDS[id] = { id, ...c }; };

const slug = (x) => "g-" + x.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
for (const t of TYPES) for (const [v, name, em, grito] of TAPAS[t]) for (let i = 0; i < 2; i++) add({ k: "tapa", t, v, name, em, grito, voz: slug(name) });
VINOS.forEach(([name, grito]) => add({ k: "vino", name, em: name === "Sangría" ? "🍹" : name === "Cava" ? "🥂" : "🍷", grito, voz: slug(name) }));
CAFES.forEach(([name, grito]) => add({ k: "cafe", name, em: "☕", v: 10, grito, voz: slug(name) }));
[-10, -10, -20, -20, -30].forEach((v) => add({ k: "quemado", v, name: `Quemado ${v} €`, em: "🔥" }));
add({ k: "quemado", v: 0, cero: true, name: "Quemado entero", em: "🔥" });
BANYOS.forEach((name) => add({ k: "banyo", name, em: "🚽" }));
for (let i = 0; i < 3; i++) add({ k: "cumple", name: "¡Es mi cumple!", em: "🎂", v: 40 });
for (let i = 0; i < 5; i++) add({ k: "premium", name: "Premium", em: "⭐" });
for (let i = 0; i < 4; i++) add({ k: "sentido", name: "Cambio de sentido", em: "🔄" });
for (let i = 0; i < 6; i++) add({ k: "propina", name: "Propina", em: "💶" });
for (let i = 0; i < 4; i++) add({ k: "medias", name: "A medias", em: "✂️" });
for (let i = 0; i < 2; i++) add({ k: "pachas", name: "A pachas", em: "🤝" });

export const ALL_IDS = Object.keys(CARDS);
export const card = (id) => CARDS[id];

/** Texto corto de la carta para el móvil y la tele. */
export function cardTitle(c) {
  if (!c) return "";
  if (c.k === "tapa" || c.k === "vino" || c.k === "cafe" || c.k === "banyo") return c.name;
  return SPECIAL[c.k].label + (c.k === "quemado" ? (c.cero ? " · a cero" : ` · ${c.v} €`) : "");
}

/** Bares por los que pasa la partida (uno por ronda). */
export const BARES = [
  "Bar Manolo", "Casa Pepe", "La Taberna del Tuerto", "Bodega El Tapón", "Cervecería La Espuma",
  "Bar Los Amigos (de nadie)", "El Rincón del Moroso", "Mesón El Cuñado", "Bar La Esquina", "Tasca La Dolorosa",
  "Bar Paco (cerrado por vacaciones, abierto hoy)", "El Chiringuito de Alella", "Bodegas El Último Trago",
  "La Croqueta Feliz", "Bar El Bombero Sediento", "Taberna El Albero", "Casa Lola (desde 1972)", "Bodega La Feria", "Bar Los Caracoles", "Freiduría La Gamba Alegre",
];
