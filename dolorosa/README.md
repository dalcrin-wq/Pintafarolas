# La Dolorosa

Ruta de bares para gente que no quiere pagar. Nuestra versión de «La Cuenta» (2Tomatoes) con la receta de Garabatrola:
la tele es la mesa del bar (`index.html`) y cada móvil es tu mano de cartas (`play.html`), entrando por QR.

## Reglas (las de La Cuenta)
- Cada ronda es un bar. En tu turno juegas una carta; durante el bar no se roba.
- Tapas en tres columnas (carne, pescado, verdura): cada tapa vale igual o más que la última de su columna. Las del original: 8 platos por tipo (10 a 70 € y uno de 100 €), dos cartas de cada.
- Vino siempre; de 4 en 4, y el grupo vale 30, 60, 120 o 240 € según lleve 1, 2, 3 o 4 botellas.
- Café: con las tres columnas empezadas; después solo café o baño.
- Quemado (cierra columna y resta), Premium (dobla), Cambio de sentido, Baño (no estás si piden la cuenta), Cumple (+40 €, puedes pasar, no pagas).
- Pedir la cuenta: obligado si no puedes jugar (y tiras la mano); voluntario cuando se han jugado tantas cartas como jugadores (+1 carta para siempre, hasta +2 como la ficha de doble cara, y descartas las que quieras).
- Con la cuenta pedida: propina (cualquiera), a medias y a pachas (quien la pidió).
- Ahorros iniciales: 900 € (3) … 1400 € (8). Acaba cuando alguien se queda sin dinero; gana quien más conserve.

## Técnica
- Comparte el proyecto Firebase de Garabatrola (`rooms/{código}` con `game: "dolorosa"`).
- La tele es el árbitro: los móviles escriben su petición en `intents/{uid}` y la tele aplica `js/rules.js` y publica la partida en `g`.
- Carta de bar español de toda la vida (bravas, chipirones, callos, chocos, pulpo a la gallega, rabo de toro…). Cada carta lleva su «grito» y Paco lo canta al jugarla.
- Voz de Paco (`js/voz.js`): grabaciones en `audio/voz/<código>.mp3` si existen (códigos de `audio/voz/guion.tsv`: `g-patatas-bravas`, `s-propina`…); si no, la voz en español del navegador.
- Música propia: `python3 tools/rumba.py` compone una rumba flamenca en MIDI (guitarra española con rasgueo y golpes, falseta en frigio de Mi, castañuelas con carretillas, cajón, palmas y bajo) y la toca con el banco de sonidos FluidR3 (licencia MIT). Muy bajita en la partida.
- Ambiente: `python3 tools/murmullo.py` sienta a once mesas a charlar en castellano (voces espeak-ng/MBROLA), lejos y con eco, más vasos y platos. Todo suena en bucle sin corte con Web Audio.
- Efectos de Garabatrola (`../audio/sfx`) y otros sintetizados (corcho, cisterna, caja registradora, campana del bote…).
- Modo ligero (`?ligero=1`), sin modo oscuro automático, QR negro sobre blanco, versión en el menú y actualización sola.

## Pruebas
- `node test/sim.mjs`: 4000 partidas al azar contra el motor de reglas.
- `python3 test/make.py && node test/bots.mjs 4 420 /tmp/ld`: partida entera en Chrome con bots y Firebase falso (capturas y fotogramas).
