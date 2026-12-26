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

// gesto: 'normal' | 'panico' | 'feliz'. Origen: esquina superior izquierda de una caja de 24x24, mirando a la derecha.
const CABEZAS = {
  alberto(r, gesto) {
    const piel = '#f0b48c', sombra = '#cf8765', pelo = '#6b3b22', gorro = '#e2364f', luz = '#ff6b73';
    r(5, 8, 15, 13, piel); r(6, 21, 12, 1, piel); r(4, 10, 1, 8, piel);
    r(5, 19, 13, 2, sombra); r(5, 9, 2, 10, sombra);
    r(3, 9, 5, 6, pelo); r(2, 11, 2, 5, pelo); r(8, 9, 11, 2, pelo); r(15, 11, 2, 1, pelo); r(11, 11, 2, 1, pelo);
    r(6, 14, 3, 4, piel); r(7, 15, 1, 2, sombra);
    r(20, 14, 2, 3, piel); r(20, 16, 2, 1, sombra);
    // gorro de lana
    r(5, 3, 14, 5, gorro); r(7, 1, 10, 2, gorro); r(8, 2, 6, 1, luz); r(4, 6, 17, 3, '#fff1dc');
    r(6, 6, 1, 3, '#e3c7b0'); r(10, 6, 1, 3, '#e3c7b0'); r(14, 6, 1, 3, '#e3c7b0'); r(18, 6, 1, 3, '#e3c7b0');
    r(9, -3, 5, 4, '#fff1dc'); r(10, 0, 3, 1, '#e3c7b0');
    // ojos tranquilos, medio cerrados
    if (gesto === 'panico') { r(12, 12, 3, 4, '#fff'); r(17, 12, 3, 4, '#fff'); r(13, 13, 2, 2, TINTA); r(18, 13, 2, 2, TINTA); }
    else { r(12, 13, 3, 1, pelo); r(17, 13, 3, 1, pelo); r(12, 14, 3, 2, '#fff'); r(17, 14, 3, 2, '#fff'); r(13, 14, 2, 2, TINTA); r(18, 14, 2, 2, TINTA); }
    if (gesto === 'feliz') { r(13, 17, 6, 1, TINTA); r(14, 18, 4, 2, '#fff'); }
    else if (gesto === 'panico') r(15, 18, 3, 2, TINTA);
    else { r(14, 18, 4, 1, '#8d3b35'); r(18, 17, 1, 1, '#8d3b35'); }
  },
  manza(r, gesto) {
    const piel = '#e9a67c', sombra = '#c47a58', pelo = '#241a2e', brillo = '#46375a';
    r(5, 5, 15, 16, piel); r(6, 21, 12, 1, piel); r(5, 19, 13, 2, sombra); r(5, 8, 2, 11, sombra);
    r(4, 2, 15, 5, pelo); r(6, 0, 12, 2, pelo); r(3, 4, 4, 10, pelo); r(16, 1, 4, 5, pelo); r(8, 1, 6, 1, brillo);
    r(6, 12, 3, 4, piel); r(7, 13, 1, 2, sombra);
    r(20, 13, 2, 3, piel); r(20, 15, 2, 1, sombra);
    // gafas de esquí en la frente
    r(3, 5, 18, 2, '#22d3c5'); r(9, 3, 12, 6, '#fff1dc'); r(10, 4, 10, 4, '#ff8a3c'); r(11, 4, 4, 1, '#ffd98a'); r(11, 5, 2, 1, '#ffd98a');
    // cejas de agobio
    if (gesto === 'feliz') { r(12, 10, 3, 1, pelo); r(17, 10, 3, 1, pelo); }
    else { r(12, 11, 1, 1, pelo); r(13, 10, 2, 1, pelo); r(17, 10, 2, 1, pelo); r(19, 11, 1, 1, pelo); }
    r(12, 12, 3, 4, '#fff'); r(17, 12, 3, 4, '#fff');
    if (gesto === 'panico') { r(13, 13, 1, 2, TINTA); r(18, 13, 1, 2, TINTA); } else { r(13, 13, 2, 3, TINTA); r(18, 13, 2, 3, TINTA); }
    if (gesto === 'feliz') { r(13, 17, 6, 1, TINTA); r(14, 18, 4, 2, '#fff'); }
    else if (gesto === 'panico') { r(13, 17, 6, 4, TINTA); r(14, 17, 4, 1, '#fff'); r(14, 20, 4, 1, '#e2364f'); }
    else { r(13, 18, 6, 2, TINTA); r(14, 18, 1, 1, '#fff'); r(16, 18, 1, 1, '#fff'); r(18, 18, 1, 1, '#fff'); }
  }
};

const ROPA = {
  alberto: { abrigo: '#3b6fe0', luz: '#6f9bff', pantalon: '#4a3a68', bota: '#8a5230', extra: 'bufanda' },
  manza: { abrigo: '#ffc23d', luz: '#ffe08a', pantalon: '#23708f', bota: '#33254d', extra: 'mochila' }
};
// Piernas de cada fotograma: [x, y, largo] de la de atrás y la de delante, y desplazamiento del pie.
const PASOS = {
  0: [[9, 0, 7, -3], [15, 0, 5, 3]], 1: [[11, 0, 7, 0], [13, 0, 5, 2]],
  2: [[15, 0, 6, 3], [9, 0, 6, -3]], 3: [[13, 0, 5, 2], [11, 0, 7, 0]],
  salto: [[8, 0, 4, -3], [16, 0, 3, 3]], quieto: [[9, 0, 7, 0], [14, 0, 7, 0]]
};

function dibujaPersonaje(quien, paso, gesto) {
  const p = ROPA[quien], brazo = { 0: -3, 1: 0, 2: 3, 3: 0 }[paso] || 0, dy = paso === 1 || paso === 3 ? 0 : 1;
  return contorno(lienzo(34, 50, (r, g) => {
    const y0 = 28 + dy;
    PASOS[paso].forEach(([x, , largo, pie], i) => {
      const c = i ? p.pantalon : '#2b2145';
      r(x, y0 + 10, 4, 3, c); r(x + Math.round(pie / 2), y0 + 13, 4, Math.max(1, largo - 3), c);
      r(x + pie, y0 + 9 + largo, 6, 3, i ? p.bota : '#2a1d33');
    });
    if (p.extra === 'mochila') { r(3, y0 - 1, 6, 11, '#e2364f'); r(2, y0 + 1, 2, 8, '#a81f45'); r(4, y0 + 4, 4, 1, '#ffb0a8'); }
    if (paso === 'salto') { r(4, y0 - 5, 4, 7, p.abrigo); r(4, y0 - 7, 4, 3, '#fff1dc'); }
    else if (paso !== 'quieto') { r(7 - brazo, y0 + 1, 4, 6, '#2b2145'); }
    r(8, y0 - 1, 12, 12, p.abrigo); r(9, y0, 3, 9, p.luz); r(8, y0 + 9, 12, 2, p.pantalon); r(18, y0 - 1, 2, 10, 'rgba(23,11,43,.22)');
    if (p.extra === 'bufanda') { r(7, y0 - 2, 14, 3, '#ff6b73'); r(4, y0 - 1, 4, 2, '#ff6b73'); r(1, y0 + dy, 4, 2, '#e2364f'); }
    if (paso === 'salto') { r(19, y0 - 4, 4, 6, p.abrigo); r(20, y0 - 7, 4, 3, '#fff1dc'); }
    else if (paso === 'quieto') { r(12, y0 + 1, 4, 7, p.luz); r(12, y0 + 8, 4, 3, '#fff1dc'); }
    else { r(12 + brazo, y0 + 2, 4, 5, p.luz); r(14 + brazo * 2, y0 + 5, 5, 3, p.luz); r(18 + brazo * 2, y0 + 4, 3, 4, '#fff1dc'); }
    g.translate(3, 4 + dy);
    CABEZAS[quien](r, gesto);
  }));
}

const PERSONAJES = {};
for (const q of ['alberto', 'manza']) {
  PERSONAJES[q] = {};
  for (const gesto of ['normal', 'panico', 'feliz'])
    for (const paso of [0, 1, 2, 3, 'salto', 'quieto']) PERSONAJES[q][gesto + paso] = dibujaPersonaje(q, paso, gesto);
  PERSONAJES[q].cara = contorno(lienzo(24, 26, (r, g) => { g.translate(0, 3); CABEZAS[q](r, 'normal'); }));
  PERSONAJES[q].caraFeliz = contorno(lienzo(24, 26, (r, g) => { g.translate(0, 3); CABEZAS[q](r, 'feliz'); }));
}
