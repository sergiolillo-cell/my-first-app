// Personajes en pixel art. Cada cabeza es una función independiente:
// para poner la cara de una persona real basta con cambiar su función "cabeza".
const TINTA = '#170b2b';

function lienzo(w, h, pinta) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const g = c.getContext('2d');
  pinta((x, y, w, h, color) => { g.fillStyle = color; g.fillRect(x, y, w, h); }, g);
  return c;
}

// Añade un borde oscuro de 1 píxel alrededor del dibujo.
function contorno(c, color = TINTA) {
  return lienzo(c.width + 2, c.height + 2, (r, g) => {
    for (const [x, y] of [[0, 1], [2, 1], [1, 0], [1, 2]]) g.drawImage(c, x, y);
    g.globalCompositeOperation = 'source-in'; g.fillStyle = color; g.fillRect(0, 0, c.width + 2, c.height + 2);
    g.globalCompositeOperation = 'source-over'; g.drawImage(c, 1, 1);
  });
}

// gesto: 'normal' | 'panico' | 'feliz' | 'dormido' | 'ronca' | 'fumado'. Caja de 30x32, tres cuartos mirando a la derecha.
// Caricaturas hechas a mano a partir de los rasgos de cada uno (las fotos no se guardan en el proyecto).
function ojos(r, gesto, y, iris, ceja, grosor) {
  const x1 = 12, x2 = 20;
  if (gesto === 'dormido' || gesto === 'ronca') { r(x1, y + 2, 5, 1, TINTA); r(x2, y + 2, 5, 1, TINTA); r(x1, y - 3, 5, grosor, ceja); r(x2, y - 3, 5, grosor, ceja); return; }
  if (gesto === 'fumado') { for (const x of [x1, x2]) { r(x, y - 1, 5, 2, '#c17f5e'); r(x, y + 1, 5, 2, '#ffd3cf'); r(x + 2, y + 1, 2, 1, iris); r(x, y + 3, 5, 1, '#c17f5e'); r(x, y - 4, 5, grosor, ceja); } return; }
  const panico = gesto === 'panico';
  for (const x of [x1, x2]) { r(x, y - (panico ? 1 : 0), 5, panico ? 5 : 3, '#fff'); r(x, y - (panico ? 1 : 0), 5, 1, '#5b3a35'); r(x + 2, y, 2, 3, iris); r(x + 2, y + 1, 2, 1, TINTA); r(x + 3, y, 1, 1, '#fff'); }
  if (panico) { r(x1, y - 4, 2, grosor, ceja); r(x1 + 2, y - 5, 4, grosor, ceja); r(x2, y - 5, 3, grosor, ceja); r(x2 + 3, y - 4, 2, grosor, ceja); }
  else { r(x1 - 1, y - 3, 6, grosor, ceja); r(x2, y - 3, 6, grosor, ceja); }
}
const bocaza = r => { r(15, 23, 7, 5, TINTA); r(16, 22, 5, 7, TINTA); r(16, 23, 5, 1, '#fff'); r(16, 26, 5, 2, '#d9534f'); };
const CABEZAS = {
  alberto(r, gesto) {
    const piel = '#e3a37d', luz = '#f2bd98', sombra = '#c17f5e', pelo = '#1e1a26', brillo = '#4a4358', rapado = '#6b5350', barba = '#5a4038', barbaLuz = '#8a6553';
    r(7, 7, 19, 19, piel); r(8, 26, 17, 3, piel); r(11, 29, 12, 2, piel); r(26, 10, 1, 13, piel); r(12, 8, 11, 3, luz);
    // laterales rapados y oreja
    r(6, 7, 4, 8, rapado); r(7, 14, 2, 3, rapado); r(4, 13, 4, 7, piel); r(5, 15, 2, 3, sombra); r(26, 7, 1, 5, rapado);
    // tupé con volumen peinado hacia un lado
    r(6, 3, 20, 5, pelo); r(8, 1, 18, 3, pelo); r(12, 0, 12, 1, pelo); r(5, 5, 4, 5, pelo); r(24, 4, 3, 5, pelo); r(20, 7, 5, 1, pelo);
    r(11, 2, 9, 1, brillo); r(9, 4, 6, 1, brillo); r(18, 4, 5, 1, brillo);
    // barba corta y recortada
    r(7, 20, 2, 6, barba); r(8, 25, 3, 4, barba); r(10, 28, 14, 3, barba); r(23, 25, 3, 4, barba); r(25, 21, 1, 5, barba); r(12, 27, 10, 2, barbaLuz); r(14, 21, 10, 1, barba); r(12, 22, 2, 3, barba); r(24, 22, 1, 3, barba);
    ojos(r, gesto, 14, '#5b3d27', pelo, 2);
    r(18, 14, 1, 4, sombra); r(18, 17, 4, 3, luz); r(17, 18, 1, 2, sombra); r(18, 20, 4, 1, sombra);
    r(10, 19, 3, 2, '#e8937a');
    if (gesto === 'dormido') { r(16, 24, 5, 2, '#8d3b35'); }
    else if (gesto === 'fumado') { r(15, 23, 7, 1, '#b5574f'); r(14, 22, 1, 1, '#b5574f'); r(20, 23, 4, 2, '#e9d9b8'); r(24, 22, 5, 3, '#fff8ea'); r(29, 22, 2, 3, '#ff7a2f'); }
    else if (gesto === 'panico') { r(15, 23, 7, 4, TINTA); r(16, 23, 5, 1, '#fff'); }
    else { r(13, 22, 11, 1, '#b5574f'); r(14, 23, 9, 2, '#fff'); r(15, 25, 7, 1, '#b5574f'); if (gesto === 'feliz') { r(14, 25, 9, 1, '#fff'); r(15, 26, 7, 1, '#b5574f'); } }
  },
  manza(r, gesto) {
    const piel = '#ecb497', luz = '#f9cfb6', sombra = '#cb8d74', pelo = '#4a3f41', cana = '#9c9496', barba = '#8f8786', barbaOsc = '#5f5554', barbaLuz = '#c9c2bf', casco = '#23222d', casco2 = '#4b4a5c';
    r(7, 6, 19, 20, piel); r(8, 26, 17, 3, piel); r(11, 29, 12, 2, piel); r(26, 10, 1, 13, piel); r(12, 6, 11, 4, luz);
    // pelo corto, con la frente despejada y canas en las sienes
    r(9, 2, 15, 3, pelo); r(7, 4, 5, 3, pelo); r(6, 6, 3, 5, pelo); r(23, 4, 3, 5, pelo); r(13, 5, 5, 1, pelo); r(20, 1, 3, 1, pelo); r(13, 3, 7, 1, '#6d6062'); r(6, 10, 3, 4, cana); r(26, 8, 1, 4, cana);
    // barba canosa
    r(8, 21, 3, 6, barba); r(9, 26, 15, 3, barba); r(11, 29, 12, 2, barba); r(24, 21, 2, 6, barba); r(13, 21, 11, 2, barba); r(12, 23, 2, 4, barba);
    r(15, 21, 3, 1, barbaOsc); r(20, 21, 3, 1, barbaOsc); r(12, 24, 1, 3, barbaOsc); r(24, 24, 1, 3, barbaOsc); r(14, 28, 7, 1, barbaLuz); r(13, 30, 8, 1, barbaLuz); r(10, 26, 2, 1, barbaLuz); r(22, 27, 2, 1, barbaLuz);
    ojos(r, gesto, 14, '#4a3a34', '#3a3032', 1);
    r(18, 14, 1, 4, sombra); r(18, 17, 4, 3, luz); r(17, 18, 1, 2, sombra); r(18, 20, 4, 1, sombra); r(11, 19, 3, 1, '#ef9f8c');
    if (gesto === 'ronca') bocaza(r); else if (gesto === 'dormido') r(16, 24, 5, 1, '#a8504a');
    else if (gesto === 'panico') { r(15, 23, 8, 5, TINTA); r(16, 23, 6, 1, '#fff'); r(16, 27, 6, 1, '#d9534f'); }
    else if (gesto === 'feliz') { r(14, 23, 9, 1, '#a8504a'); r(15, 24, 7, 2, '#fff'); r(16, 26, 5, 1, '#a8504a'); }
    else { r(15, 23, 8, 3, '#a8504a'); r(16, 24, 6, 1, '#fff'); }
    // cascos
    r(8, 0, 15, 2, casco); r(5, 1, 4, 3, casco); r(3, 3, 3, 5, casco); r(2, 7, 3, 5, casco); r(23, 1, 3, 2, casco); r(26, 2, 2, 5, casco); r(27, 6, 2, 6, casco); r(10, 0, 9, 1, casco2);
    r(2, 11, 7, 11, casco); r(1, 13, 9, 7, casco); r(3, 13, 3, 6, casco2); r(3, 13, 1, 2, '#8d8ba3'); r(26, 12, 3, 9, casco);
  },
  sergio(r, gesto) {
    const piel = '#dea581', luz = '#efc3a1', sombra = '#b87d5f', pelo = '#372c2b', cana = '#8b7f78', barba = '#4b3b35', barbaLuz = '#8c7d73';
    r(7, 6, 19, 20, piel); r(8, 26, 17, 3, piel); r(11, 29, 12, 2, piel); r(26, 10, 1, 13, piel); r(12, 8, 11, 3, luz);
    // pelo muy corto, con canas en las sienes, y orejas a la vista
    r(8, 2, 16, 5, pelo); r(10, 1, 12, 1, pelo); r(6, 4, 4, 5, pelo); r(23, 3, 4, 5, pelo); r(12, 7, 3, 1, pelo); r(18, 7, 4, 1, pelo); r(6, 9, 2, 4, cana); r(26, 7, 1, 5, cana); r(8, 7, 2, 3, cana);
    r(10, 3, 2, 1, cana); r(15, 2, 2, 1, cana); r(19, 4, 2, 1, cana); r(13, 5, 1, 1, cana); r(4, 13, 4, 7, piel); r(5, 15, 2, 3, sombra); r(27, 14, 2, 5, piel);
    // barba cerrada con perilla
    r(7, 19, 2, 7, barba); r(8, 24, 3, 5, barba); r(9, 27, 15, 2, barba); r(11, 29, 12, 2, barba); r(23, 24, 3, 5, barba); r(25, 20, 2, 6, barba); r(13, 21, 11, 2, barba); r(12, 22, 2, 4, barba); r(23, 22, 2, 4, barba); r(16, 25, 5, 3, barba);
    r(14, 29, 5, 1, barbaLuz); r(16, 28, 3, 1, barbaLuz); r(9, 25, 1, 2, barbaLuz); r(24, 26, 1, 2, barbaLuz); r(21, 30, 2, 1, barbaLuz);
    ojos(r, gesto, 14, '#4b3426', '#2f2423', 2);
    r(18, 14, 1, 4, sombra); r(18, 17, 4, 3, luz); r(17, 18, 1, 2, sombra); r(18, 20, 4, 1, sombra); r(10, 19, 3, 1, '#e58e76');
    if (gesto === 'ronca') bocaza(r); else if (gesto === 'panico') { r(15, 23, 7, 4, TINTA); r(16, 23, 5, 1, '#fff'); }
    else if (gesto === 'feliz') { r(14, 23, 9, 1, '#a8504a'); r(15, 24, 7, 1, '#fff'); r(16, 25, 5, 1, '#a8504a'); } else r(15, 23, 7, 1, '#a8504a');
  }
};

// Fran, antes Paco: flequillo de lado, cara redonda, barba corta y sonrisa.
CABEZAS.fran = (r, gesto) => {
  const piel = '#ebb795', luz = '#f8d2b6', sombra = '#c78d6d', pelo = '#2c211f', brillo = '#54413b', barba = '#46362f', barbaLuz = '#6e574b';
  r(6, 7, 21, 19, piel); r(8, 26, 17, 3, piel); r(11, 29, 12, 2, piel); r(5, 13, 1, 9, piel); r(27, 12, 1, 10, piel); r(14, 9, 10, 2, luz);
  // pelo espeso con flequillo peinado hacia un lado
  r(6, 2, 20, 6, pelo); r(8, 0, 16, 3, pelo); r(4, 5, 5, 9, pelo); r(25, 4, 3, 8, pelo); r(9, 8, 10, 2, pelo); r(9, 10, 5, 1, pelo); r(19, 8, 3, 1, pelo); r(11, 2, 9, 1, brillo); r(9, 4, 7, 1, brillo); r(17, 5, 6, 1, brillo); r(3, 14, 4, 6, piel); r(4, 16, 2, 3, sombra);
  // barba corta por la mandíbula y bigote
  r(6, 21, 2, 5, barba); r(7, 25, 3, 3, barba); r(9, 27, 15, 2, barba); r(11, 29, 12, 2, barba); r(24, 25, 2, 3, barba); r(26, 21, 1, 5, barba); r(13, 21, 11, 1, barba); r(12, 22, 1, 3, barba); r(25, 22, 1, 3, barba); r(15, 27, 7, 1, barbaLuz); r(13, 30, 7, 1, barbaLuz);
  ojos(r, gesto === 'apurado' ? 'panico' : gesto, 14, '#5a3a28', pelo, 2);
  r(18, 14, 1, 4, sombra); r(18, 17, 4, 3, luz); r(17, 18, 1, 2, sombra); r(18, 20, 4, 1, sombra); r(9, 19, 4, 2, '#f09a86'); r(24, 19, 3, 2, '#f09a86');
  if (gesto === 'ronca') bocaza(r); else if (gesto === 'dormido') r(16, 24, 5, 1, '#a8504a');
  else if (gesto === 'panico') { r(14, 22, 10, 6, TINTA); r(15, 22, 8, 1, '#fff'); r(16, 26, 6, 2, '#d9534f'); }
  else if (gesto === 'apurado') { r(14, 23, 9, 3, TINTA); for (let i = 0; i < 4; i++) r(15 + i * 2, 23, 1, 3, '#fff'); r(15, 24, 8, 1, '#cfc4e0'); }
  else { r(13, 22, 11, 1, '#b5574f'); r(14, 23, 9, 2, '#fff'); r(15, 25, 7, 1, '#b5574f'); if (gesto === 'feliz') { r(14, 25, 9, 1, '#fff'); r(15, 26, 7, 1, '#b5574f'); } }
};

// David: pelo corto hacia atrás, cejas marcadas, barba de pocos días, gafas de aviador y media sonrisa.
CABEZAS.david = (r, gesto) => {
  const piel = '#dda680', luz = '#f0c09b', sombra = '#b87f5e', pelo = '#211b1e', brillo = '#4b4042', barba = '#5c473c', barbaLuz = '#84695a', oro = '#ffcf5a', panico = gesto === 'panico';
  r(7, 6, 19, 20, piel); r(8, 26, 17, 3, piel); r(11, 29, 12, 2, piel); r(26, 10, 1, 13, piel); r(12, 7, 12, 3, luz);
  r(8, 1, 17, 4, pelo); r(10, 0, 14, 1, pelo); r(6, 3, 5, 6, pelo); r(5, 6, 3, 8, pelo); r(24, 3, 3, 5, pelo); r(26, 6, 1, 5, pelo); r(14, 5, 8, 1, pelo); r(11, 1, 10, 1, brillo); r(9, 3, 6, 1, brillo); r(17, 3, 6, 1, brillo); r(4, 13, 4, 7, piel); r(5, 15, 2, 3, sombra);
  r(7, 20, 2, 6, barba); r(8, 25, 3, 4, barba); r(10, 28, 14, 3, barba); r(23, 25, 3, 4, barba); r(25, 21, 1, 5, barba); r(13, 21, 11, 1, barba); r(12, 22, 1, 4, barba); r(24, 22, 1, 4, barba); r(12, 28, 10, 1, barbaLuz); r(13, 30, 8, 1, barbaLuz);
  r(18, 17, 4, 3, luz); r(17, 18, 1, 2, sombra); r(18, 20, 4, 1, sombra);
  const gafas = y => { r(6, y, 5, 1, oro); r(18, y, 2, 1, oro); r(18, y + 2, 2, 1, oro); for (const x of [11, 20]) { r(x - 1, y - 1, 9, 5, oro); r(x, y + 4, 7, 1, oro); r(x + 1, y + 5, 5, 1, oro); r(x, y, 7, 4, '#1d2140'); r(x + 1, y + 4, 5, 1, '#3a2f66'); r(x, y + 3, 7, 1, '#4b3a7c'); r(x + 1, y, 3, 1, '#9fe0ff'); r(x + 1, y + 1, 1, 1, '#9fe0ff'); } };
  if (panico) { ojos(r, gesto, 14, '#4b3426', pelo, 2); gafas(5); r(15, 23, 8, 4, TINTA); r(16, 23, 6, 1, '#fff'); return; }
  r(11, 10, 6, 2, pelo); r(20, 10, 6, 2, pelo); gafas(13);
  if (gesto === 'feliz') { r(14, 23, 10, 1, '#b5574f'); r(15, 24, 8, 2, '#fff'); r(16, 26, 6, 1, '#b5574f'); } else { r(15, 24, 7, 1, '#a8504a'); r(21, 23, 3, 1, '#a8504a'); r(18, 25, 4, 1, sombra); }
};

const ROPA = {
  david: { abrigo: '#6e4427', luz: '#8d5c37', manga: '#5d3820', pantalon: '#39507f', bota: '#2b2024' },
  fran: { abrigo: '#d8232f', luz: '#f2505a', manga: '#bd1b28', pantalon: '#1f2f5c', bota: '#2b2433' },
  alberto: { abrigo: '#f4ede1', luz: '#ffffff', manga: '#e6dccd', pantalon: '#41608f', bota: '#8a5230' },
  sergio: { abrigo: '#efe5cf', luz: '#fffaf0', manga: '#ded1b6', pantalon: '#54507a', bota: '#33254d' },
  manza: { abrigo: '#3a3847', luz: '#5a576d', manga: '#4a4759', pantalon: '#2f7f93', bota: '#d9534f' }
};
// Piernas de cada fotograma: [x, largo, desplazamiento del pie] de la de atrás y la de delante.
const PASOS = {
  0: [[17, 7, -3], [23, 5, 3]], 1: [[19, 7, 0], [21, 5, 2]], 2: [[23, 6, 3], [17, 6, -3]], 3: [[21, 5, 2], [19, 7, 0]],
  salto: [[16, 4, -3], [24, 3, 3]], quieto: [[17, 7, 0], [22, 7, 0]]
};
const ANCHO = 44, ALTO = 56;

// Estampado del forro polar de Alberto / cordones de la sudadera de Manza.
function detalles(r, q, y) {
  if (q === 'alberto') {
    r(14, y + 4, 4, 1, '#c8573c'); r(15, y + 5, 6, 2, '#c8573c'); r(18, y + 7, 5, 1, '#c8573c'); r(22, y + 2, 6, 2, '#3f3e4d'); r(20, y + 4, 4, 1, '#3f3e4d'); r(14, y + 9, 6, 2, '#3f3e4d'); r(20, y + 9, 4, 1, '#3f3e4d'); r(25, y + 7, 3, 2, '#c8573c');
    r(12, y - 2, 19, 3, '#fffaf0'); r(13, y, 4, 1, '#3f3e4d'); r(22, y - 1, 4, 1, '#c8573c');
  } else if (q === 'fran') { r(14, y + 4, 15, 2, '#fff'); r(14, y + 6, 15, 2, '#1f2f5c'); r(14, y + 8, 15, 1, '#ffc23d'); r(12, y - 3, 19, 4, '#6f8fb4'); r(14, y - 3, 6, 1, '#a9c0da'); r(24, y, 4, 7, '#5d7da3'); }
  else if (q === 'sergio') { r(13, y - 2, 17, 2, '#7d426b'); r(23, y + 3, 1, 5, '#54406b'); r(24, y + 3, 3, 1, '#54406b'); r(21, y + 7, 3, 2, '#54406b'); }
  else if (q === 'david') { r(20, y, 6, 9, '#fff8ea'); r(12, y - 3, 19, 4, '#ecdfc2'); r(13, y - 2, 6, 1, '#cdbb95'); r(19, y, 2, 6, '#ecdfc2'); r(26, y, 2, 6, '#ecdfc2'); r(14, y + 10, 15, 2, '#3f2616'); r(15, y + 4, 3, 2, '#ffcf5a'); }
  else { r(12, y - 2, 19, 3, '#5a576d'); r(21, y + 1, 1, 6, '#c9c6d8'); r(25, y + 1, 1, 5, '#c9c6d8'); r(23, y + 8, 5, 1, '#2a2834'); }
}

function pintaCuerpo(r, g, q, paso, gesto) {
  const p = ROPA[q], brazo = { 0: -3, 1: 0, 2: 3, 3: 0 }[paso] || 0, dy = paso === 1 || paso === 3 ? 0 : 1, y = 34 + dy, mano = '#ecb497';
  PASOS[paso].forEach(([x, largo, pie], i) => {
    const c = i ? p.pantalon : '#2b2145';
    r(x, y + 10, 5, 3, c); r(x + Math.round(pie / 2), y + 13, 5, Math.max(1, largo - 3), c); r(x + pie, y + 9 + largo, 7, 3, i ? p.bota : '#3a2438');
  });
  if (q === 'manza') { r(8, y, 7, 11, '#e2364f'); r(7, y + 2, 2, 8, '#a81f45'); r(9, y + 5, 5, 1, '#ffb0a8'); }
  if (paso === 'salto') { r(10, y - 3, 5, 6, p.manga); r(9, y - 6, 5, 4, mano); } else if (paso !== 'quieto') r(13 - brazo, y + 2, 5, 6, '#2b2145');
  r(14, y - 1, 15, 13, p.abrigo); r(15, y, 4, 10, p.luz); detalles(r, q, y);
  if (paso === 'salto') { r(28, y - 3, 5, 6, p.manga); r(30, y - 6, 5, 4, mano); }
  else if (paso === 'quieto') { r(19, y + 3, 5, 6, p.manga); r(19, y + 9, 5, 3, mano); }
  else { r(19 + brazo, y + 3, 5, 5, p.manga); r(21 + brazo * 2, y + 6, 6, 4, p.manga); r(26 + brazo * 2, y + 5, 4, 4, mano); }
  g.save(); g.translate(7, 3 + dy); CABEZAS[q](r, gesto); g.restore();
}
// Deslizándose por la nieve: cabeza baja, cuerpo atrás y una pierna por delante.
function pintaAgachado(r, g, q, gesto) {
  const p = ROPA[q];
  if (q === 'manza') { r(3, 33, 11, 7, '#e2364f'); r(3, 33, 11, 2, '#ff7f86'); }
  r(4, 48, 16, 5, '#2b2145'); r(1, 47, 5, 7, '#3a2438'); r(5, 38, 16, 12, p.abrigo); r(6, 38, 5, 11, p.luz); r(5, 44, 14, 2, q === 'alberto' ? '#c8573c' : q === 'manza' ? '#2a2834' : p.manga);
  r(18, 49, 18, 5, p.pantalon); r(35, 46, 6, 8, p.bota); r(8, 41, 5, 9, p.manga); r(7, 49, 6, 4, '#ecb497');
  g.save(); g.translate(9, 19); CABEZAS[q](r, gesto); g.restore();
}
// Doble borde: oscuro para el dibujo y claro para que destaquen sobre la ciudad de noche.
const recorta = c => contorno(contorno(c), '#fff1dc');
const dibujaPersonaje = (q, paso, gesto) => recorta(lienzo(ANCHO, ALTO, (r, g) => pintaCuerpo(r, g, q, paso, gesto)));

// Manza lleva a Alberto a caballito.
const SUBE = 31;
const dibujaCaballito = paso => recorta(lienzo(60, ALTO + SUBE, (r, g) => {
  g.save(); g.translate(0, 3); r(14, 32, 15, 23, ROPA.alberto.abrigo); r(15, 34, 4, 9, '#fff'); detalles(r, 'alberto', 34); r(7, 38, 8, 3, '#c8573c');
  g.translate(7, 0); CABEZAS.alberto(r, 'feliz'); g.restore();
  g.save(); g.translate(12, SUBE); pintaCuerpo(r, g, 'manza', paso, 'panico'); g.restore();
  // brazo por encima del hombro y pierna alrededor de la cintura
  const y = SUBE + 35; r(18, y - 3, 6, 5, ROPA.alberto.manga); r(22, y, 12, 4, ROPA.alberto.manga); r(33, y, 4, 4, '#e3a37d');
  r(18, y + 8, 14, 5, ROPA.alberto.pantalon); r(30, y + 9, 5, 7, ROPA.alberto.pantalon); r(30, y + 15, 8, 4, ROPA.alberto.bota);
}));
// Alberto dormido, tumbado boca arriba con la cabeza hacia Manza.
const dibujaDormido = () => recorta(lienzo(ALTO, ANCHO, (r, g) => { g.translate(ALTO, 0); g.rotate(Math.PI / 2); g.translate(ANCHO, 0); g.scale(-1, 1); pintaCuerpo(r, g, 'alberto', 'quieto', 'dormido'); }));

const PERSONAJES = { caballito: {}, dormido: dibujaDormido() };
for (const paso of [0, 1, 2, 3, 'salto', 'quieto']) PERSONAJES.caballito[paso] = dibujaCaballito(paso);
for (const q of ['alberto', 'manza', 'sergio', 'fran', 'david']) {
  PERSONAJES[q] = {};
  for (const gesto of ['normal', 'panico', 'feliz']) for (const paso of [0, 1, 2, 3, 'salto', 'quieto']) PERSONAJES[q][gesto + paso] = dibujaPersonaje(q, paso, gesto);
  if (q === 'alberto') for (const paso of [0, 1, 2, 3, 'salto', 'quieto']) PERSONAJES[q]['fumado' + paso] = dibujaPersonaje(q, paso, 'fumado');
  if (q === 'alberto') PERSONAJES[q].fumadoagachado = recorta(lienzo(ANCHO, ALTO, (r, g) => pintaAgachado(r, g, q, 'fumado')));
  for (const gesto of ['normal', 'panico', 'feliz']) PERSONAJES[q][gesto + 'agachado'] = recorta(lienzo(ANCHO, ALTO, (r, g) => pintaAgachado(r, g, q, gesto)));
  for (const gesto of ['dormido', 'ronca']) PERSONAJES[q][gesto] = contorno(lienzo(30, 32, r => CABEZAS[q](r, gesto)));
  PERSONAJES[q].cara = contorno(lienzo(30, 32, r => CABEZAS[q](r, 'normal')));
}
