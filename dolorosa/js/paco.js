// Paco, el camarero. Lleva treinta años viendo a gente escaquearse y ya nada le sorprende.
// {n} jugador · {o} otro jugador · {d} plato · {m} euros · {b} bar
const L = {
  bienvenida: [
    "Buenas. Sentaos donde queráis, que la cuenta os va a encontrar igual.",
    "Bienvenidos. Aquí se viene a compartir. Las tapas sí; la cuenta, ya veremos.",
    "Pasad, pasad. Que yo ya sé quién va a pagar, pero no os lo digo.",
  ],
  sala: [
    "Escanead el código, que la carta está en el móvil. Como en los sitios modernos, pero con Paco.",
    "Faltáis vosotros. La croqueta ya está fría, como mi corazón.",
    "Cuantos más seáis, más se reparte. La culpa, digo.",
  ],
  bar: [
    "Nuevo bar: {b}. Misma gente, mismas excusas.",
    "Llegamos a {b}. Aquí no os conocen: aprovechad.",
    "{b}. Dicen que aquí la cuenta llega sola. Mentira: llega con Paco.",
    "Bienvenidos a {b}. Por favor, no os peleéis por pagar. Bueno, sí: es lo único que no hacéis.",
  ],
  tapa: [
    "Marchando {d} para {n}.",
    "{d}. Muy bien, {n}: se nota que no pagas tú. Todavía.",
    "Apunto {d}. Paco no olvida.",
    "{n} pide {d} con la alegría de quien no mira precios.",
    "{d} para la mesa. Que reparta, {n}, que reparta.",
  ],
  tapaCara: [
    "¿{d}? {n}, eso cuesta más que mi moto.",
    "{n} pide {d}. Alguien en esta mesa va a llorar luego.",
    "{d}. Muy fino, {n}. Ahora a ver quién lo paga.",
  ],
  tapaBarata: [
    "{d}. {n}, tú has venido a pasar desapercibido.",
    "{n} pide {d}. La austeridad también es una estrategia.",
  ],
  premium: [
    "Y con premium. {n} ha venido a hacer daño.",
    "Premium: el mismo plato, el doble de caro y servido con más ceremonia.",
  ],
  vino: [
    "Otra botella. {n} está hidratando a la mesa.",
    "Vino para {n}. Cada botella dobla lo que vale el grupo: es la ley del bar.",
    "{n} pide vino. Esto ya no es cenar, es una inversión.",
    "Marchando botella. Que no se diga que {n} es de agua.",
  ],
  vinoCaro: [
    "Cuarta botella: el grupo ya vale 240 €. {n}, eres un mecenas.",
    "{n} remata el grupo de vinos. El sumiller llora de emoción.",
  ],
  cafe: [
    "Café. {n} quiere irse a casa. Ahora ya solo cafés o baño.",
    "¿Café ya? {n}, la noche era joven. Se acabaron las tapas.",
    "{n} pide café: el idioma universal de «¿quién paga esto?».",
  ],
  cafeMas: [
    "Otro café. Esto parece una reunión de trabajo.",
    "Más café. {n} prefiere el insomnio a pagar.",
  ],
  quemado: [
    "Se nos ha quemado lo de {d}. La cocina invita y la columna se cierra.",
    "{n} quema la columna de {d}. Huele a escaqueo.",
    "Uy, lo de {d} ha salido negro. Paco descuenta, pero no perdona.",
  ],
  quemadoCero: [
    "Columna de {d} quemada entera: invita la casa. Mi jefe me va a matar.",
  ],
  banyo: [
    "{n} se va al baño. Qué casualidad, justo ahora.",
    "{n} tiene una urgencia. Urgencia económica, sobre todo.",
    "El clásico: {n} se levanta «un momento». Volverá cuando le toque.",
    "{n} al baño. Si piden la cuenta ahora, {n} no estaba.",
  ],
  vuelta: [
    "{n} vuelve del baño. Muy limpio todo, supongo.",
    "Ha vuelto {n}. La cuenta, por desgracia, sigue aquí.",
  ],
  cumple: [
    "¡Es el cumple de {n}! Tarta de 40 € y esta noche no paga. Qué oportuno.",
    "Felicidades, {n}. Tercer cumpleaños este año, pero quién lleva la cuenta.",
    "Cumple de {n}. Soplas, sumas 40 € y te libras. Así cualquiera.",
  ],
  sentido: [
    "Cambio de sentido. Ahora la ronda va al revés, como mi vida.",
    "{n} da la vuelta a la mesa. Que nadie se maree.",
  ],
  pasa: [
    "{n} pasa. Es su cumple: hoy se mira, no se pide.",
    "{n}, con la tarta en la mano, pasa de todo.",
  ],
  puedePedir: [
    "Ya se han pedido tantas cosas como sois. Quien pida la cuenta ahora se lleva carta extra.",
  ],
  cuenta: [
    "¡{n} pide la cuenta! Paga {n}… si nadie hace nada.",
    "{n} levanta la mano: la cuenta. Valiente o desesperado, ya lo veremos.",
    "La cuenta, dice {n}. Últimas oportunidades para la maldad.",
  ],
  cuentaObligada: [
    "{n} no puede pedir nada más. Le toca pedir la cuenta, y además tira la mano.",
    "{n} se ha quedado sin jugada. La cuenta y sin cartas: noche redonda.",
  ],
  propina: [
    "Propina de {n}. Generoso con el dinero de otros.",
    "{n} deja propina. Paco lo agradece; quien paga, no tanto.",
  ],
  medias: [
    "A medias con {o}. {n} ha encontrado socio sin preguntarle.",
    "{n} y {o} pagan a medias. Así nacen las enemistades.",
  ],
  pachas: [
    "¡A pachas! {n} socializa la deuda. Todos a rascar.",
    "A pachas entre todos. Bueno, entre todos los que no estén en el baño.",
  ],
  cobroGrande: [
    "{m} €. {n}, respira. Es solo dinero.",
    "La dolorosa: {m} €. {n} paga con la cara de quien ha visto un fantasma.",
    "{m} €. Paco os da las gracias. El banco de {n}, no.",
  ],
  cobroPeque: [
    "{m} €. Ni Paco se lo cree. Bien jugado, {n}.",
    "Solo {m} €. {n} sabe cuándo retirarse.",
  ],
  gratis: [
    "Cero euros. {n} ha pagado el aire. Paco está ofendido.",
  ],
  fin: [
    "Alguien se ha quedado sin un duro. Se acabó la ruta de bares.",
    "Fin de la noche. Unos pagaron, otros se fueron al baño. Como siempre.",
  ],
  espera: [
    "{n}, que te toca. La cocina no espera. Bueno, sí espera, pero refunfuña.",
    "{n}… ¿sigues ahí? Si te has dormido, pido yo por ti.",
  ],
  auto: [
    "{n} no contesta, así que Paco pide por {n}. Confíe en mí.",
  ],
};

const lastUsed = {};
export function line(key, vars = {}) {
  const list = L[key];
  if (!list?.length) return "";
  let i = Math.floor(Math.random() * list.length);
  if (list.length > 1 && i === lastUsed[key]) i = (i + 1) % list.length;
  lastUsed[key] = i;
  return list[i].replace(/\{(\w)\}/g, (_, k) => vars[k] ?? "");
}
