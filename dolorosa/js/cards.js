// La baraja de La Dolorosa: 100 cartas.
//   48 tapas (16 de carne, 16 de pescado, 16 de verdura), 10 vinos y 42 especiales.
// Los nombres y los chistes son nuestros; las reglas, las de «La Cuenta» de 2Tomatoes.

export const TYPES = ["carne", "pescado", "verdura"];
export const TYPE_INFO = {
  carne:   { label: "Carne",   color: "#b4442f", soft: "#f3d6c9", em: "🥩" },
  pescado: { label: "Pescado", color: "#2f6f9f", soft: "#cfe3ef", em: "🐟" },
  verdura: { label: "Verdura", color: "#4f8a35", soft: "#dbe9c8", em: "🥔" },
};

const TAPAS = {
  carne: [
    [10, "Fuet de la nevera", "🌭"], [10, "Montadito de lomo", "🥪"], [15, "Albóndigas de la abuela", "🧆"],
    [20, "Croquetas de jamón", "🥟"], [20, "Pincho moruno", "🍢"], [25, "Callos, para valientes", "🍲"],
    [30, "Morcilla de Burgos", "🌭"], [30, "Chorizo a la sidra", "🔥"], [35, "Torreznos crujientes", "🥓"],
    [40, "Carrilleras al vino", "🍖"], [45, "Rabo de toro", "🐂"], [50, "Secreto ibérico", "🤫"],
    [55, "Cachopo para seis", "🥩"], [60, "Jamón de bellota", "🍖"], [70, "Chuletón a la piedra", "🥩"],
    [80, "Solomillo con foie", "👑"],
  ],
  pescado: [
    [10, "Boquerones en vinagre", "🐟"], [10, "Mejillones de lata", "🥫"], [15, "Gilda picantona", "🌶️"],
    [20, "Calamares a la romana", "🦑"], [20, "Sardinas a la brasa", "🐟"], [25, "Puntillitas", "🦑"],
    [30, "Tigres rebozados", "🐯"], [30, "Gambas al ajillo", "🦐"], [35, "Pulpo a feira", "🐙"],
    [40, "Bacalao rebozado", "🐟"], [45, "Navajas a la plancha", "🔪"], [50, "Zamburiñas", "🐚"],
    [55, "Chipis en su tinta", "🖤"], [60, "Cigalas", "🦞"], [70, "Erizos de mar", "🦔"],
    [80, "Percebes a precio de oro", "💰"],
  ],
  verdura: [
    [10, "Aceitunas «de cortesía»", "🫒"], [10, "Pan con tomate", "🍅"], [15, "Pimientos de Padrón", "🫑"],
    [20, "Patatas bravas", "🥔"], [20, "Ensaladilla rusa", "🥗"], [25, "Tortilla (con cebolla)", "🍳"],
    [30, "Champiñones al ajillo", "🍄"], [30, "Berenjenas con miel", "🍆"], [35, "Escalivada", "🫑"],
    [40, "Calçots con romesco", "🧅"], [45, "Alcachofas confitadas", "🌿"], [50, "Pisto con huevo", "🍳"],
    [55, "Espárragos de Navarra", "🌱"], [60, "Burrata con tomate", "🧀"], [70, "Trufa rallada encima de algo", "🍄"],
    [80, "Ensalada «de autor»", "🎨"],
  ],
};

const VINOS = ["Tinto de la casa", "Vermut de grifo", "Cava", "Rosado fresquito", "Albariño",
  "Priorat", "Ribera", "Rioja", "Txakoli", "Vino de la tierra"];
const CAFES = ["Cortado", "Carajillo", "Café solo", "Bombón", "Descafeinado de máquina", "Café con hielo"];
const BANYOS = ["Voy un momento al baño", "¿Dónde está el servicio?", "Ahora vuelvo", "Me llaman, salgo",
  "Voy a fumar (no fumo)", "Lavo las manos y vuelvo"];

export const SPECIAL = {
  vino:    { label: "Vino",            em: "🍷", color: "#2a9d8f", text: "Siempre se puede pedir. Cada botella del grupo cuesta más: 10, 20, 30, 40 y 50 €." },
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

for (const t of TYPES) for (const [v, name, em] of TAPAS[t]) add({ k: "tapa", t, v, name, em });
VINOS.forEach((name) => add({ k: "vino", name, em: "🍷" }));
CAFES.forEach((name) => add({ k: "cafe", name, em: "☕", v: 10 }));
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
  "La Croqueta Feliz", "Bar El Bombero Sediento",
];
