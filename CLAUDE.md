# ¡A la nieve!
Juego web instalable (PWA) para iPhone, Android y ordenador. Cuenta un viaje de amigos a la nieve en misiones, cada una con su propia mecánica. Idioma del juego y de los comentarios: español.

## Misión 1: ¡Que perdemos el bus! (plataformas)
Dos amigos van de viaje de esquí en autobús. Alberto es impuntual y se distrae; Manza se agobia y le abre camino.
- El jugador es Manza. Tocar = saltar. Deslizar hacia abajo = agacharse, o bajar si está en una plataforma. NO hay doble toque: para aplastar hay que caer encima.
- Alberto va detrás y repite lo que hace Manza.
- Obstáculos `golpe`: de saltar (maleta, valla, cono, hielo), de agacharse (toldo, andamio) y móviles que vienen de frente (patinete, bola de nieve, paloma, dron). Obstáculos `tentacion` (cama, café, móvil, mando, porro): se pueden aplastar.
- Plataformas en dos alturas (`PISOS`) que abren caminos alternativos; arriba hay más forfaits (cada 20 dan tiempo).
- Tres zonas por viaje (`ZONAS`). Velocidad, frecuencia y complejidad crecen dentro del viaje y de un viaje a otro: `recorrido()` va desbloqueando piezas (`PIEZAS`) según la dificultad `q`.
- Al aplastar hay sorteo (`SORTEO`). El café siempre es bueno; las marcadas con `?` pueden dar premio o castigo.
- Castigos: Alberto se duerme y Manza lo arrastra (cada salto le despierta un poco), va fumado y se agarra a la mochila (se acaba antes si se aplasta otra cosa) o se pierden 3 s. Premios: segundos extra o llevarlo a caballito (más rápidos y arrollan todo).
- Se pican entre ellos: Alberto llama cagaprisas a Manza y Manza llama tardón a Alberto (`CHARLAS`, `AL_GANAR`, `AL_PERDER`). Tono de broma entre amigos.
- Chocar no quita vidas: hace perder tiempo. Se gana llegando al autobús antes de que acabe el reloj.

## Misión 2: ¡Que nos echan! (tirachinas y sorpresas)
- El jugador es Alberto, que comparte habitación con Manza y Sergio, que roncan. Hay que llegar a las 7:00 sin despertar a los 8 vecinos.
- Desde su cama les tira cosas: se estira hacia abajo, se apunta y se suelta. Almohada (fácil, calma poco), zapatilla (rápida, calma más, si falla hace ruido) y calcetín (calma mucho, tarda en volver). `ARMAS` tiene los ajustes.
- Mecánicas que se cruzan (`sorpresa()`): deslizar hacia arriba para abrir los párpados, cazar el móvil de Manza que salta por el suelo, no tocar nada mientras mira el recepcionista, y ponerle la pinza en la nariz al ronquido monstruo.
- El volumen de cada ronquido sube con su nivel. Todo sonido importante debe tener energía por encima de 400 Hz: los altavoces de móvil casi no reproducen los graves.

## Misión 3: ¡Sin gluten! (eslalon)
- El jugador es Fran, antes conocido como Paco, intolerante al gluten. Baja esquiando: se arrastra para girar y se toca (o se desliza hacia arriba) para saltar.
- La comida con gluten (halo rojo) se esquiva o se salta y sube el medidor; la que no lleva (halo verde y marca) lo baja. A 100 pierde: corre a una cabina y la cabina despega. Humor de caca, sin escenas explícitas.
- Tocar en el aire = propulsión: otro salto y menos gluten, pero traiciona si va muy cargado. Hay puertas, rampas, barras gigantes que cruzan la pista, pinos y un camarero que suelta picos y luego va a por Fran (hay que saltarlo). El camarero gusta mucho: darle protagonismo.
- Con una barra delante, posar el dedo ya salta. Fran se dibuja a menor escala en esta misión (`carita`, `esquiador`).
- `CHISTES`: chistes malos sobre su nuevo nombre y de caca. A Fran le molesta que le llamen Paco.

## Guías
- Son demostraciones: la guía ejecuta la propia misión con escenas preparadas (`GUIAS.<id>.demos`) que se juegan solas, con un dedo que enseña el gesto y una frase corta. Nada de párrafos: máximo unas 12 palabras por escena.
- Cada escena: `k` (qué explica), `t` (título), `x` (frase), `dur`, `prepara()` y `cada(T, D)`, que mueve el dedo `D`. `congela()` guarda y restaura la partida en pausa.
- **Al añadir o cambiar una mecánica, actualizar su escena**: `debe()` lista lo que tiene que estar explicado y `pruebas/probar.py` falla si falta algo.

## Decisiones
- HTML, CSS y JavaScript sin dependencias ni compilación. Se publica desde la raíz con GitHub Pages: rutas siempre relativas.
- Gráficos y música originales, hechos con código. Estilo pixel art; música synthwave.
- Manza: cascos negros, barba canosa, sudadera negra. Alberto: tupé negro, barba corta, sonrisa, forro polar blanco estampado.
- Sergio: pelo muy corto con canas, barba cerrada oscura, camiseta crema de cuello morado (sin texto).
- Fran: flequillo de lado, cara redonda, barba corta, sonrisa, bufanda azul y chaqueta de esquí roja de los setenta con franjas.
- Los personajes son caricaturas de personas reales. NO subir sus fotos: el repositorio es público. Solo el dibujo final.
- Habrá más misiones. No repetir la mecánica de una misión en otra.
- La rama `primera-version` se publica sola en GitHub Pages: avisar a Sergio antes de subir.

## Archivos
- `js/personajes.js`: cabezas y cuerpos. La cara de cada uno es una función en `CABEZAS`.
- `js/escenario.js`: obstáculos, autobús, cielo y ciudad.
- `js/musica.js`: canción y efectos.
- `js/nucleo.js`: pantalla, texto, botones, controles, pausa y bucle comunes. Cada escena se registra en `ESCENAS`.
- `js/mision-bus.js`, `js/mision-hotel.js` y `js/mision-esqui.js`: las misiones. La dificultad está al principio de cada una.
- `js/guia.js`: reproductor de las guías.
- `js/menu.js`: portada y selección de misiones; arranca el juego.
- `sw.js`: juego sin conexión. Si se añade un archivo, incluirlo en `ARCHIVOS` y subir el número de `COPIA`.
- `pruebas/probar.py`: capturas y partidas automáticas. Ejecutarlo tras cada cambio.
