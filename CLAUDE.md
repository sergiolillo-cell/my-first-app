# ¡A la nieve!
Juego web instalable (PWA) para iPhone, Android y ordenador. Cuenta un viaje de amigos a la nieve en misiones, cada una con su propia mecánica. Idioma del juego y de los comentarios: español.

## Misión 1: ¡Que perdemos el bus! (plataformas)
Dos amigos van de viaje de esquí en autobús. Alberto es impuntual y se distrae; Manza se agobia y le abre camino.
- El jugador es Manza. Tocar = saltar. Deslizar abajo = agacharse, o bajar de una plataforma. Deslizar atrás = volver a por Alberto. NO se aplasta nada: esa mecánica se quitó a propósito.
- Alberto va detrás y repite lo que hace Manza.
- Obstáculos: de saltar (maleta, valla, cono, hielo), de agacharse (toldo, andamio) y móviles que vienen de frente (patinete, bola de nieve, paloma, dron). Chocar no quita vidas: hace perder tiempo.
- Forfaits: los azules se acumulan (cada 20 dan tiempo). Los especiales (`ESPECIALES`) están en la misma línea: dorados = premio (café: a caballito; reloj: +3 s), rojos = castigo (cama: se duerme; porro: va fumado; móvil: -3 s). Se cogen o se evitan eligiendo camino.
- Plataformas en dos alturas (`PISOS`) con caminos alternativos.
- Selfi: Alberto se para (`SELFI`) y hay que volver a por él; si se ignora, viene solo y cuesta tiempo.
- Final (`CAZA`): el autobús arranca y hay que alcanzarlo esquivando maletas y esquís que caen. El reloj se para en ese tramo.
- Tres medallas por viaje (`MEDALLAS`), guardadas en el móvil y mostradas en el menú.
- Tres zonas por viaje. Velocidad, frecuencia y complejidad crecen dentro del viaje y de un viaje a otro: `recorrido()` desbloquea piezas (`PIEZAS`) según la dificultad `q`.
- Se pican entre ellos: Alberto llama cagaprisas a Manza y Manza llama tardón a Alberto (`CHARLAS`, `AL_GANAR`, `AL_PERDER`). Tono de broma entre amigos.

## Misión 2: ¡Que nos echan! (tirachinas, sorpresas y monstruo final)
- El jugador es Alberto, que comparte habitación con Manza y Sergio, que roncan. Hay que llegar a las 7:00 sin despertar a los 8 vecinos.
- Desde su cama les tira cosas: se estira hacia abajo, se apunta y se suelta. Almohada (fácil, calma poco), zapatilla (calma más, si falla hace ruido) y calcetín (calma mucho, tarda en volver). `ARMAS` tiene los ajustes. NO hay tiros con rebote (descartado).
- La noche va por fases (`FASES`): ronca Manza, ronca Sergio, los dos y, a las 6:00, el monstruo. Manza ronca a ráfagas (`RAFAGA`); Sergio coge aire y suelta uno enorme (`CARGA`): acertarle mientras coge aire vale doble.
- Mecánicas que se cruzan (`sorpresa()`): deslizar hacia arriba para abrir los párpados, cazar el móvil de Manza, no tocar nada mientras mira el recepcionista, poner la pinza al ronquido monstruo y devolver a la cama a Sergio sonámbulo con cosas blandas.
- El vecino lanza regalos que se cazan al vuelo: tapones y orinal (ayudan), trompeta (no hay que tocarla).
- Jefe final, el Roncosaurio (`JEFE`): inspira (deslizar abajo rápido para agarrarse), aguanta el aire (lanzar a la boca abierta) y ruge zetas (tocarlas a tiempo para devolverlas). Al vencerlo explota en plumas y amanece. Si se pierde contra él, se puede volver directo.
- Tres medallas (`MEDALLAS`): aguantar, no pasar de 3 vecinos y 15 aciertos seguidos.
- El volumen de cada ronquido sube con su nivel. Todo sonido importante debe tener energía por encima de 400 Hz: los altavoces de móvil casi no reproducen los graves.

## Misión 3: ¡Sin gluten! (eslalon y jefe final)
- El jugador es Fran, antes conocido como Paco, intolerante al gluten. Baja esquiando: se arrastra para girar y se toca (o se desliza hacia arriba) para saltar.
- La comida con gluten (halo rojo) se esquiva o se salta y sube el medidor; la que no lleva (halo verde y marca) lo baja. A 100 pierde: corre a una cabina y la cabina despega. Humor de caca, sin escenas explícitas.
- Turbo (`TURBO`): se carga con banderas, comida verde, rampas y saltos; con la barra llena, un toque en el aire lo gasta entero y arrasa con todo. Es una ventaja: con el gluten por encima de `APRETON` no carga y se vacía. NO hay pedos (descartados: ni gesto, ni sonido, ni chistes).
- Hay puertas, rampas, barras gigantes que cruzan la pista, pinos y un camarero que suelta picos y luego va a por Fran (hay que saltarlo). El camarero gusta mucho: darle protagonismo.
- Platos tapados (`DUDA`): se destapan al acercarse y hay que elegir. Piruetas (`TRUCO`): deslizar arriba volando desde una rampa; si se aterriza a medias, se cae. Alud de harina (`ALUD`): persigue unos segundos, cada frenazo lo acerca y cada bandera lo aleja.
- Jefe final (`JEFE`): el camarero en moto de nieve con carrito de bollería. Reparte comida, avisa y embiste: saltarlo quita 1 y pillarlo con el turbo, 3. La meta espera a que caiga. Si se pierde contra él, se puede volver directo.
- Tres medallas (`MEDALLAS`): llegar, no pasar nunca de `APRETON` y 3 piruetas.
- Tamaños en la pista: `TALLA` (`comida` y `resto`) vale para los dos estilos; la comida va pequeña (decisión de Sergio). Si cambia, ajustar también `r` en `COMIDA`.
- Con una barra delante, posar el dedo ya salta. Fran se dibuja a menor escala en esta misión (`carita`, `esquiador`).
- `CHISTES`: chistes malos sobre su nuevo nombre y de caca. A Fran le molesta que le llamen Paco.

## Juego extra: ¡Guerra de bolas! (batalla de cartas en tiempo real)
- NO es una misión: es un modo aparte. Va el último del menú con su etiqueta, no sigue a la pista y no cuenta para cargar el coche ni para abrir la misión final (decisión de Sergio).
- Los cinco amigos contra un grupo de pijos (Borja, Cayetana, Pelayo y Tristán, inventados) por la mesa del bar. Se arrastra una carta al campo (o se toca y luego se toca el sitio) y el personaje pelea solo.
- El campo mide siempre 200 x 300 unidades y se adapta al dibujar: las reglas no dependen de la pantalla. Dos fuertes de un solo torreón, un río y dos puentes. El centro de cada torreón (`FUERTE.y`, a la misma distancia de su borde) es también el de su círculo de defensa (`FUERTE.alcance`), que se ve siempre con una línea fina de su color y se enciende al disparar. Al fuerte solo se le pega desde dentro del círculo, también los que tiran de lejos (decisión de Sergio). Tres minutos; en el último, chocolate doble; si empatan, prórroga en la que gana el siguiente golpe.
- Diecinueve cartas propias (`CARTAS`, `CUENTA`); se juega con ocho, que se eligen antes de empezar (estado `mazo`, guardado en `bolas.mazo`). Van ligadas a cada carácter: Manza, rápido y frágil; Alberto, tarda en aparecer y pega fuerte; Sergio, aguanta y duerme a los de alrededor; Fran, directo al fuerte arrollando; David, de lejos y con sonrisa que atonta; Carla, esquiadora competitiva que lanza bastones que atraviesan la fila y pega más cuantos más kilómetros lleva (`kms`, `rodada()`; sustituyó a la monja); el Tarugo, bajito y fortachón, embiste al que tiene enfrente; los Charlas, pareja que habla sin parar, frena al rival y le hace daño; el tío Paco, con dos carajillos: uno anima al grupo y otro lo cura; Obelix, el cocinero del hotel, sirve platos a los rivales cercanos: engordan (`kilos`, `engorda()`) y van más lentos, y como repiten se acumula; su cucharonazo salpica en un área pequeña (`salpica`); muñeco de nieve, alud, camarero (frena a todos) y botas de esquí venenosas (nube de olor).
- Estructuras (`casa: true`, `pasoCasa()`): no se mueven, pierden vida solas y se pueden derribar. Remonte (suelta miniesquiadores y dos más al caer), cañón de nieve (dispara lejos y enfría), máquina de chocolate (da tazas) y caseta del forfait (los rivales hacen cola, una vez cada uno) e iglú (esconde y cura a dos de los nuestros; salen de golpe si se acerca un rival o si cae). Los pijos llevan remonte desde la tercera ronda.
- El rival (`piensa`) usa las mismas reglas y nunca más chocolate que el jugador. `LISTO` lo hace más rápido y certero en cada ronda.
- Las zonas de cada carta se ven solo al elegirla o colocarla (`previa()` y la carta en el dedo), no cuando ya está en el campo; las de botas, alud y camarero, sí, y las de los fuertes también (decisión de Sergio).
- Los personajes pueden salir por detrás de la torre (`sitio()`) y la rodean (`rodea()`); las estructuras no.
- Ritmo pausado (decisión de Sergio): personajes y fuertes pequeños, poco alcance de los fuertes y paso lento. Los fuertes aguantan más (`FUERTE.vida`) para que las partidas no se acorten. En pixel, los muñecos del campo se reducen con `ESCALA`.
- El equilibrio se mide con `BOLAS.simula()` y mazos al azar: al tocar o añadir una carta, repetir la simulación.
- Tres medallas (`MEDALLAS`): ganar, acabar con el fuerte al 60 % y derribar el del rival.
- **Duelo** entre dos móviles (`js/duelo.js`): se crea una partida y se manda un enlace (`?duelo=12345`) o el código. Los dos eligen ocho entre las mismas cartas (decisión de Sergio). Va por Supabase Realtime, canal público, sin librería. En `SERVIDOR` van la dirección y la clave **pública** (`sb_publishable_`); nunca una secreta, porque el repositorio es público.
- En un duelo manda un solo móvil (`e.duo.manda`): lleva la batalla y envía una foto (`saca_foto`) cinco veces por segundo. El otro la ve girada (`recibe`, `calca`) y repite las reglas entre foto y foto (`espejo()`), sin decidir vidas, bajas ni ganador. Si el que manda falta 20 s, el otro toma el mando (sube `epoca`) y el ordenador juega por el ausente hasta que vuelva.
- Un dato nuevo en una tropa que cambie cómo se mueve o se ve tiene que ir en `plana()` y en `calca()`. Si cambian reglas, cartas o mensajes, subir `VERSION` en `duelo.js`. El duelo no da récord ni medallas.
- Va en 3D o en pixel, como el resto del juego.

## Misión final: ¡Abajo los bulos! (disparos por oleadas y jefe final)
- Se abre cargando el coche de David al 100 % (`CARGA`, `ETAPAS`, `carga()` en `nucleo.js`): 10 % por victoria, dos por misión como mucho (60 %), y 10 % por extra, cuatro como mucho (40 %). Extras: medallas que no sean la de llegar y superar los puntos objetivo de cada misión. Lo ganado antes cuenta; una vez abierta no se cierra. Tocar la tarjeta cerrada enseña el detalle (escena `carga`). Con `candadoFinal = false` queda abierta para todos.
- Con la misión cerrada hay una demo jugable del jefe final, desde la pantalla de la carga (`demo` en `mision-bulos.js`): todas las mejoras puestas, sin guardar récord ni medallas y sin abrir la misión. Toda entrada a `bulos` sin abrir (también «Jugar» en la guía) lleva a la demo.
- El jugador es David, el guaperas: gafas de aviador, cazadora de piloto, media sonrisa y obsesión con su pelo. Conduce un eléctrico negro visto por detrás (diseño propio, sin logotipos ni nombre de marca). Se arrastra para moverse y dispara solo.
- Cinco sectores (`SECTORES`) de oleadas en formación: chips, aviones con estelas, gorros de papel de plata, antenas y Tierras planas. Los bulos se endurecen (`DUREZA`) a la vez que el coche mejora.
- Al acabar cada sector un amigo monta su mejora (`MEJORAS`), ligada a su forma de ser: Manza, con prisa, dobla la cadencia; Alberto, tardón, pone misiles que llegan tarde pero llegan; Sergio, un cañón de ronquidos (tocar con la barra llena); Fran, un escudo intolerante.
- La zona de abajo es para el coche y el dedo: nada de bocadillos ni avisos ahí. David habla en un rótulo de una línea bajo el marcador (20 letras como mucho) y calla con el jefe.
- La vida es la batería del coche. Caen pilas y dosis de refuerzo (disparo triple).
- Jefe final (`JEFE`, `BULOS`): el Señor Bulo, calvo y fuerte, camisa blanca y chaleco azul. Lo que grita es su escudo: se rompe a tiros, sale el dato que lo desmiente (tiene que ser cierto) y queda expuesto. Tiene siete bulos, cada uno con su ataque, y el orden se baraja en cada combate (`orden()`). Va pequeño y arriba del todo, para dejar sitio (`JEFE.talla` y `JEFE.cartel`, decisión de Sergio). Es un personaje inventado: no darle nombre ni cara de nadie real.
- Si se pierde, se puede seguir desde el mismo sector, sin opción a las medallas de batería y racha.

## Dos estilos: 3D y pixel
- Un solo juego con dos visualizaciones (decisión de Sergio). Las reglas son las mismas: el estilo solo pinta y suena. Un único botón «Pixel / 3D» en el menú lo cambia en todo: menú, misiones, guías y guerra de bolas. Se guarda en `bus.estilo` (`pixel` o `dibujo`); el inicial es `dibujo`. No poner más botones de estilo.
- **El estilo pixel no se toca**: cada misión pinta con `pintaPixel()` o con su pintor 3D, y los avisos y carteles comunes van en `pintaTextos()`. Una pieza nueva necesita los dos dibujos.
- `D3` (en `nucleo.js`) carga la librería, el taller y el pintor de cada escena la primera vez que hacen falta. Cada misión da su estado con `D3.registra(id, {...})` y declara `bonito` y `tres` en `ESCENAS`. Mientras carga, la partida espera. Si no hay WebGL, falla o el móvil va lento (`D3.baja()`), `D3.falla` es true y todo sigue en pixel; la guerra de bolas tiene además un plan B en 2D (`js/bolas-dibujo.js`).
- `js/taller-3d.js` (`TALLER3D`): lo común. Personajes (`QUIEN`, `PELO`, `CABEZA`, `CUERPO`, `persona`, `pose`, `gesto`), coche de David (`coche`), piezas, luces, lienzo único y cámaras. `reserva()` da mallas que se piden con `usa(clave)` en cada fotograma.
- Pintores: `js/bus-3d.js`, `js/hotel-3d.js`, `js/esqui-3d.js`, `js/bulos-3d.js` y `js/bolas-3d.js`. Las cámaras están hechas para que lo que se ve coincida con las coordenadas del juego: `enfoca()` (plano z = 0, bus y bulos) o cámara sin perspectiva con `P(x, y, alto)` (hotel, esquí y bolas). No mover la cámara sin mantener esa equivalencia. Encima, en el lienzo de siempre, van marcador, avisos y efectos.
- Los personajes miran hacia donde avanzan, aunque vayan de espaldas (decisión de Sergio).
- `js/menu-dibujo.js` (`PINTOR_MENU`): menú y pantalla de la carga. Las figuras son fotos del taller, una por fotograma.
- `js/three-juego.js` es la librería three.js (MIT) recortada a lo que se usa; es el único archivo ajeno. Se genera con `herramientas/three-juego.js` (las instrucciones están dentro): una clase nueva hay que añadirla a su lista.
- Música: en 3D cada misión tiene su canción (`cancionBus`, `cancionHotel`, `cancionEsqui` con pasodoble para el camarero, `cancionBulos`; `NUEVAS` dice tempo y canción de cada modo), la guerra de bolas y el menú usan `tocaMarcha`, y los pitidos cuadrados suenan a madera. En pixel sigue la música de siempre.
- Personajes cabezones con volumen y contorno, colores vivos, luz de día, botones gordos y marcha de aventura. Inspirado en el género: NO copiar personajes, iconos, marcos, logotipos ni melodías de otros juegos.
- `js/estilo-dibujo.js` (`DIBUJO`): letra, botones, carteles, medallas y guía. `js/bolas-dibujo.js` (`PINTOR_BOLAS`): campo, fuertes, personajes (`GENTE`, `persona()`), cosas (`COSA`) y cartas. Una carta nueva necesita dibujo en pixel, en 2D y en 3D.

## Guías
- Son demostraciones: la guía ejecuta la propia misión con escenas preparadas (`GUIAS.<id>.demos`) que se juegan solas, con un dedo que enseña el gesto y una frase corta. Nada de párrafos: máximo unas 12 palabras por escena.
- Cada escena: `k` (qué explica), `t` (título), `x` (frase), `dur`, `prepara()` y `cada(T, D)`, que mueve el dedo `D`. `congela()` guarda y restaura la partida en pausa.
- **Al añadir o cambiar una mecánica, actualizar su escena**: `debe()` lista lo que tiene que estar explicado y `pruebas/probar.py` falla si falta algo.

## Decisiones
- HTML, CSS y JavaScript sin compilación y sin dependencias, salvo la librería 3D. Se publica desde la raíz con GitHub Pages: rutas siempre relativas.
- Gráficos y música originales, hechos con código. En pixel, pixel art y música synthwave; en 3D, muñecos cabezones y orquesta.
- Manza: cascos negros, barba canosa, sudadera negra. Alberto: tupé negro, barba corta, sonrisa, forro polar blanco estampado.
- Sergio: pelo muy corto con canas, barba cerrada oscura, camiseta crema de cuello morado (sin texto).
- Fran: flequillo de lado, cara redonda, barba corta, sonrisa, bufanda azul y chaqueta de esquí roja de los setenta con franjas.
- David: pelo corto oscuro hacia atrás, cejas marcadas, barba corta, gafas de aviador y cazadora marrón con cuello claro.
- Carla: trenza rubia larga por el hombro, traje de esquí negro, gafas de ventisca en la frente, esquís y bastones.
- Obelix: cocinero del hotel, regordete y entrañable, chaquetilla y gorro negros, gafas, barba ligera, olla y cucharón. Es un mote: no se parece en nada al del cómic (ni rayas, ni trenzas, ni bigotón, ni menhir).
- Los personajes son caricaturas de personas reales. NO subir sus fotos: el repositorio es público. Solo el dibujo final.
- Los botones se activan al soltar el dedo y solo si no se ha movido (`presion`, `HOLGURA` en `nucleo.js`). El menú se desplaza arrastrando.
- Habrá más misiones. No repetir la mecánica de una misión en otra.
- La rama `primera-version` se publica sola en GitHub Pages: avisar a Sergio antes de subir.

## Archivos
- `js/personajes.js`: cabezas y cuerpos. La cara de cada uno es una función en `CABEZAS`.
- `js/escenario.js`: obstáculos, autobús, cielo y ciudad.
- `js/musica.js`: canción y efectos. En iPhone el audio puede quedarse mudo al volver de segundo plano: por eso se cierra al salir y se crea otro con el primer toque.
- `js/nucleo.js`: pantalla, texto, botones, controles, pausa y bucle comunes. Cada escena se registra en `ESCENAS`.
- `js/mision-bus.js`, `js/mision-hotel.js`, `js/mision-esqui.js`, `js/mision-bolas.js` y `js/mision-bulos.js`: las misiones. La dificultad está al principio de cada una.
- `js/duelo.js`: conexión, sala y pantallas del duelo entre dos móviles.
- `js/guia.js`: reproductor de las guías.
- `js/taller-3d.js`, `js/*-3d.js`, `js/estilo-dibujo.js`, `js/menu-dibujo.js`: el estilo 3D (ver «Dos estilos»).
- `js/menu.js`: portada y selección de misiones; arranca el juego.
- `sw.js`: juego sin conexión. Si se añade un archivo, incluirlo en `ARCHIVOS` y subir el número de `COPIA`.
- `pruebas/probar.py`: capturas y partidas automáticas. Ejecutarlo tras cada cambio.
