# ¡Que perdemos el bus!
Juego arcade de un toque, web instalable (PWA), para iPhone, Android y ordenador. Idioma del juego y de los comentarios: español.

## Idea
Dos amigos van de viaje de esquí en autobús. Alberto es impuntual y se distrae; Manza se agobia y le abre camino.
- El jugador es Manza. Tocar = saltar. Tocar en el aire = caer en picado.
- Alberto va detrás y repite los saltos de Manza.
- Obstáculos `golpe` (maleta, valla, cono, hielo): se saltan. Obstáculos `tentacion` (cama, café, móvil, mando): se pueden aplastar.
- Al aplastar hay sorteo (`SORTEO` en `juego.js`). El café siempre es bueno; las marcadas con `?` pueden dar premio o castigo.
- Castigos: Alberto se duerme y Manza lo arrastra (más lentos; cada salto le despierta un poco) o se pierden 3 s. Premios: segundos extra o llevarlo a caballito (más rápidos y arrollan todo).
- Alberto se mete con Manza por cagaprisas (`CHARLAS`, `AL_GANAR`, `AL_PERDER`). Tono de broma entre amigos.
- Chocar no quita vidas: hace perder tiempo. Se gana llegando al autobús antes de que acabe el reloj.

## Decisiones
- HTML, CSS y JavaScript sin dependencias ni compilación. Se publica desde la raíz con GitHub Pages: rutas siempre relativas.
- Gráficos y música originales, hechos con código. Estilo pixel art; música synthwave.
- Manza: cascos negros, barba canosa, sudadera negra. Alberto: tupé negro, barba corta, sonrisa, forro polar blanco estampado.
- Los personajes son caricaturas de personas reales. NO subir sus fotos: el repositorio es público. Solo el dibujo final.
- Habrá más modos de juego; de momento solo existe el arcade.

## Archivos
- `js/personajes.js`: cabezas y cuerpos. La cara de cada uno es una función en `CABEZAS`.
- `js/escenario.js`: obstáculos, autobús, cielo y ciudad.
- `js/musica.js`: canción y efectos.
- `js/juego.js`: reglas, controles y dibujo. La dificultad está al principio.
- `sw.js`: juego sin conexión. Si se añade un archivo, incluirlo en `ARCHIVOS` y subir el número de `COPIA`.
- `pruebas/probar.py`: capturas y partidas automáticas. Ejecutarlo tras cada cambio.
