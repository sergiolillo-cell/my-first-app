# ¡Que perdemos el bus!
Juego arcade de un toque, web instalable (PWA), para iPhone, Android y ordenador. Idioma del juego y de los comentarios: español.

## Idea
Dos amigos van de viaje de esquí en autobús. Alberto es impuntual y se distrae; Manza se agobia y le abre camino.
- El jugador es Manza. Tocar = saltar. Tocar en el aire = caer en picado.
- Alberto va detrás y repite los saltos de Manza.
- Obstáculos `golpe` (maleta, valla, cono, hielo): se saltan. Obstáculos `tentacion` (cama, café, móvil, mando): se aplastan y dan +1 s.
- Chocar no quita vidas: hace perder tiempo. Se gana llegando al autobús antes de que acabe el reloj.

## Decisiones
- HTML, CSS y JavaScript sin dependencias ni compilación. Se publica desde la raíz con GitHub Pages: rutas siempre relativas.
- Gráficos y música originales, hechos con código. Estilo pixel art; música synthwave.
- Los personajes se basarán en personas reales. NO subir sus fotos: el repositorio es público. Solo el dibujo final.
- Habrá más modos de juego; de momento solo existe el arcade.

## Archivos
- `js/personajes.js`: cabezas y cuerpos. La cara de cada uno es una función en `CABEZAS`.
- `js/escenario.js`: obstáculos, autobús, cielo y ciudad.
- `js/musica.js`: canción y efectos.
- `js/juego.js`: reglas, controles y dibujo. La dificultad está al principio.
- `sw.js`: juego sin conexión. Si se añade un archivo, incluirlo en `ARCHIVOS` y subir el número de `COPIA`.
- `pruebas/probar.py`: capturas y partidas automáticas. Ejecutarlo tras cada cambio.
