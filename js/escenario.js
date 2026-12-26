// Obstáculos, autobús y fondos. Todo está dibujado con código.
// z0 y z1: altura desde la que golpea y hasta la que golpea (sin z0, desde el suelo). alza: a qué altura vuela. movil: viene hacia los personajes.
const OBSTACULOS = {
  maleta: { tipo: 'golpe', frase: '¡Ay!', dibujo: lienzo(18, 18, r => { r(6, 0, 6, 1, '#cfc4e0'); r(6, 0, 1, 4, '#cfc4e0'); r(11, 0, 1, 4, '#cfc4e0'); r(0, 4, 18, 12, '#1fa39a'); r(1, 5, 16, 2, '#5fe0cf'); r(4, 4, 2, 12, '#14706f'); r(12, 4, 2, 12, '#14706f'); r(2, 16, 3, 2, '#2b2145'); r(13, 16, 3, 2, '#2b2145'); }) },
  valla: { tipo: 'golpe', frase: '¡Obras!', dibujo: lienzo(24, 20, r => { r(2, 0, 3, 3, '#ffd34d'); r(19, 0, 3, 3, '#ffd34d'); r(2, 3, 3, 17, '#e8e0f0'); r(19, 3, 3, 17, '#e8e0f0'); r(0, 5, 24, 7, '#fff1dc'); for (let i = 0; i < 4; i++) { r(1 + i * 6, 5, 3, 3, '#f0483e'); r(3 + i * 6, 8, 3, 4, '#f0483e'); } }) },
  cono: { tipo: 'golpe', frase: '¡Uy!', dibujo: lienzo(16, 18, r => { r(6, 0, 4, 4, '#ff7a2f'); r(5, 4, 6, 4, '#fff1dc'); r(4, 8, 8, 4, '#ff7a2f'); r(3, 12, 10, 3, '#fff1dc'); r(0, 15, 16, 3, '#d9531e'); r(6, 0, 1, 15, '#ffb27a'); }) },
  hielo: { tipo: 'golpe', frase: '¡Patinazo!', dibujo: lienzo(30, 7, r => { r(4, 0, 20, 2, '#d8fbff'); r(0, 2, 30, 4, '#7fdcf2'); r(4, 6, 22, 1, '#4aa9d6'); r(6, 2, 8, 1, '#fff'); r(18, 4, 6, 1, '#fff'); }) },
  // hay que agacharse
  toldo: { tipo: 'golpe', frase: '¡La cabeza!', z0: 40, z1: 76, dibujo: lienzo(46, 78, r => { r(4, 30, 3, 48, '#8d79bd'); r(39, 30, 3, 48, '#8d79bd'); r(5, 30, 1, 48, '#c5b5ea'); r(1, 4, 44, 8, '#f4ecff'); r(4, 1, 38, 4, '#ffffff'); for (let i = 0; i < 6; i++) { const c = i % 2 ? '#fff1dc' : '#e2364f'; r(1 + i * 7.4, 11, 8, 23, c); r(2 + i * 7.4, 34, 5, 3, c); } r(1, 11, 44, 2, '#c5b5ea'); r(10, 17, 26, 11, '#2b2145'); r(12, 19, 22, 7, '#ffd873'); r(15, 21, 4, 3, '#a5603a'); r(21, 21, 4, 3, '#a5603a'); r(27, 21, 4, 3, '#a5603a'); }) },
  andamio: { tipo: 'golpe', frase: '¡Coscorrón!', z0: 40, z1: 88, dibujo: lienzo(38, 92, r => { for (const x of [3, 32]) { r(x, 0, 3, 92, '#a9a3c0'); r(x, 0, 1, 92, '#e8e0f0'); } for (let i = 0; i < 26; i++) { r(6 + i, 6 + i, 2, 2, '#7d7698'); } r(0, 2, 38, 5, '#d9913f'); r(0, 1, 38, 2, '#f4ecff'); r(0, 41, 38, 11, '#ffd34d'); for (let i = 0; i < 5; i++) { for (let k = 0; k < 11; k++) r(1 + i * 8 + Math.floor(k / 2.4), 41 + k, 4, 1, '#2b2145'); } r(0, 40, 38, 1, '#fff1dc'); }) },
  // vienen de frente
  patinete: { tipo: 'golpe', movil: .55, frase: '¡Por la acera no!', dibujo: lienzo(28, 30, r => { r(5, 0, 9, 3, '#2b2145'); r(8, 2, 3, 20, '#5fe0cf'); r(8, 2, 1, 20, '#d8fbff'); r(6, 21, 20, 3, '#1fa39a'); r(3, 22, 7, 7, '#2b2145'); r(5, 24, 3, 3, '#cfc4e0'); r(20, 22, 7, 7, '#2b2145'); r(22, 24, 3, 3, '#cfc4e0'); r(4, 8, 4, 4, '#fff3b0'); }) },
  bolanieve: { tipo: 'golpe', movil: .45, gira: true, frase: '¡Bolazo!', dibujo: lienzo(26, 26, r => { r(6, 0, 14, 26, '#f4ecff'); r(0, 6, 26, 14, '#f4ecff'); r(3, 3, 20, 20, '#f4ecff'); r(6, 5, 7, 4, '#ffffff'); r(15, 14, 7, 5, '#c5b5ea'); r(8, 17, 5, 3, '#d9ccff'); r(4, 10, 3, 3, '#c5b5ea'); r(17, 5, 6, 2, '#a5603a'); }) },
  paloma: { tipo: 'golpe', movil: .7, frase: '¡Bicho!', alza: 41, z0: 41, z1: 54, dibujo: lienzo(24, 15, r => { r(4, 6, 15, 7, '#a9a3c0'); r(1, 4, 7, 7, '#8d86ac'); r(0, 7, 2, 2, '#ffb03a'); r(3, 5, 2, 2, TINTA); r(17, 8, 7, 3, '#7d7698'); r(4, 10, 5, 2, '#5fe0a8'); }), alas: true },
  dron: { tipo: 'golpe', movil: .5, frase: '¡Mi pizza!', alza: 40, z0: 40, z1: 60, dibujo: lienzo(34, 22, r => { r(10, 4, 14, 5, '#3a3847'); r(2, 3, 30, 2, '#5a576d'); r(4, 1, 2, 3, '#3a3847'); r(28, 1, 2, 3, '#3a3847'); r(12, 5, 3, 2, '#ff4f5e'); r(9, 9, 1, 3, '#cfc4e0'); r(24, 9, 1, 3, '#cfc4e0'); r(6, 11, 22, 10, '#e0a453'); r(6, 11, 22, 2, '#f3c27a'); r(14, 14, 6, 5, '#e2364f'); }), helices: true },
  // caen del maletero durante la persecución
  esquis: { tipo: 'golpe', frase: '¡Mis esquís!', alza: 41, z0: 41, z1: 52, dibujo: lienzo(38, 11, r => { r(2, 1, 34, 3, '#ff6b73'); r(0, 0, 4, 2, '#ff6b73'); r(4, 6, 34, 3, '#22d3c5'); r(1, 5, 4, 2, '#22d3c5'); r(14, 0, 4, 10, '#2b2145'); r(25, 0, 4, 10, '#2b2145'); }) },
};
for (const o of Object.values(OBSTACULOS)) { o.w = o.dibujo.width; o.h = o.dibujo.height; o.dibujo = contorno(o.dibujo); }

// Forfait: se recogen por el camino
const FORFAIT = contorno(lienzo(9, 13, r => { r(3, 0, 3, 3, '#ffc23d'); r(0, 3, 9, 10, '#2f86c9'); r(0, 3, 9, 2, '#8fd0ff'); r(2, 9, 5, 2, '#fff'); r(3, 7, 3, 2, '#fff'); r(4, 6, 1, 1, '#fff'); }));

// Forfaits especiales: los dorados son premio, los rojos (con aspa) castigo.
const ESPECIALES = (() => {
  const reloj = lienzo(18, 18, r => { r(5, 0, 8, 18, '#fff'); r(0, 5, 18, 8, '#fff'); r(2, 2, 14, 14, '#fff'); r(8, 3, 2, 7, TINTA); r(8, 8, 5, 2, TINTA); r(8, 15, 2, 1, '#e2364f'); });
  const tarjeta = (dibujo, bueno) => contorno(lienzo(30, 38, (r, g) => {
    const [c, luz, osc] = bueno ? ['#ffc23d', '#fff3b0', '#d9901f'] : ['#d8353b', '#ff8d96', '#8f1420'];
    r(11, 0, 8, 6, osc); r(13, 2, 4, 3, TINTA); r(0, 5, 30, 33, c); r(0, 5, 30, 2, luz); r(0, 36, 30, 2, osc); r(3, 9, 24, 23, bueno ? '#fff8ea' : '#2b2145');
    const m = Math.min(1, 21 / Math.max(dibujo.width, dibujo.height)), w = Math.round(dibujo.width * m), h = Math.round(dibujo.height * m); g.imageSmoothingEnabled = false; g.drawImage(dibujo, 15 - Math.floor(w / 2), 21 - Math.floor(h / 2), w, h);
    if (bueno) { for (const x of [4, 13, 22]) { r(x + 1, 33, 2, 3, '#fff'); r(x, 34, 4, 1, '#fff'); } } else for (let i = 0; i < 6; i++) { r(19 + i, 25 + i, 3, 2, '#ff4f5e'); r(24 - i, 25 + i, 3, 2, '#ff4f5e'); }
  }), bueno ? '#5c3300' : '#3d0610');
  return {
    cafe: { bueno: true, efecto: 'caballito', dibujo: tarjeta(lienzo(19, 21, r => { r(5, 0, 2, 3, '#f3e6ff'); r(9, 1, 2, 3, '#f3e6ff'); r(1, 6, 13, 13, '#fff'); r(1, 6, 13, 3, '#7a3e22'); r(14, 9, 4, 2, '#fff'); r(16, 10, 2, 5, '#fff'); r(14, 14, 3, 2, '#fff'); r(3, 12, 9, 4, '#ee5fa7'); r(0, 19, 17, 2, '#cfc4e0'); }), true) },
    reloj: { bueno: true, efecto: '+3', dibujo: tarjeta(reloj, true) },
    cama: { efecto: 'dormido', dibujo: tarjeta(lienzo(32, 19, r => { r(0, 0, 3, 19, '#a5603a'); r(29, 8, 3, 11, '#a5603a'); r(3, 11, 26, 5, '#fff1dc'); r(4, 7, 8, 5, '#fff'); r(12, 8, 17, 7, '#c04bd0'); r(12, 8, 17, 2, '#ee8af0'); r(3, 16, 26, 1, '#7a4227'); })) },
    porro: { efecto: 'fumado', dibujo: tarjeta(lienzo(26, 19, r => { r(21, 0, 2, 2, '#d5dfd0'); r(19, 2, 2, 2, '#d5dfd0'); r(21, 4, 2, 1, '#d5dfd0'); r(20, 5, 4, 3, '#ff7a2f'); r(15, 6, 6, 4, '#fff8ea'); r(10, 8, 6, 3, '#fff8ea'); r(6, 10, 5, 2, '#e9d9b8'); r(1, 11, 24, 3, '#5fd0de'); r(3, 14, 20, 4, '#2f93a8'); r(5, 18, 16, 1, '#1d6577'); r(3, 12, 20, 1, '#d8fbff'); })) },
    movil: { efecto: '-3', dibujo: tarjeta(lienzo(14, 22, r => { r(0, 0, 14, 22, '#3a2d59'); r(1, 2, 12, 17, '#8df0e0'); r(3, 5, 7, 3, '#fff'); r(4, 10, 7, 3, '#ee5fa7'); r(3, 15, 5, 2, '#fff'); r(5, 20, 4, 1, '#cfc4e0'); })) }
  };
})();
// Medalla: ganada (dorada) o por ganar (gris)
const MEDALLA = [false, true].map(si => contorno(lienzo(20, 24, r => { const [c, l, o] = si ? ['#ffc23d', '#fff3b0', '#d9901f'] : ['#cfc4e0', '#e9e2f5', '#a99cc4']; r(3, 0, 6, 9, si ? '#e2364f' : '#b7abd0'); r(11, 0, 6, 9, si ? '#2f86c9' : '#c5b9dc'); r(5, 6, 10, 18, c); r(1, 10, 18, 10, c); r(3, 8, 14, 14, c); r(5, 8, 8, 2, l); r(3, 10, 2, 7, l); r(6, 20, 9, 2, o); r(9, 11, 2, 8, o); r(6, 13, 8, 3, o); }), si ? TINTA : '#8d79bd'));

function dibujaBus(conAmigos) {
  return contorno(lienzo(132, 76, (r, g) => {
    // esquís y maletas en el techo
    r(18, 6, 60, 2, '#ff6b73'); r(76, 4, 3, 2, '#ff6b73'); r(24, 9, 60, 2, '#22d3c5'); r(82, 7, 3, 2, '#22d3c5'); r(30, 5, 3, 8, '#2b2145'); r(66, 5, 3, 8, '#2b2145'); r(92, 5, 14, 8, '#ffc23d'); r(98, 3, 3, 2, '#fff1dc');
    r(3, 13, 124, 50, '#f6efe4'); r(1, 17, 130, 44, '#f6efe4'); r(3, 13, 122, 3, '#fff');
    r(1, 42, 130, 8, '#e2364f'); r(1, 50, 130, 4, '#ff8a3c'); r(1, 54, 130, 3, '#ffc23d'); r(1, 57, 130, 6, '#b9accb');
    for (let i = 0; i < 3; i++) { r(5 + i * 31, 17, 30, 24, '#2a2f63'); r(6 + i * 31, 18, 28, 22, '#ffdf8f'); r(6 + i * 31, 18, 28, 4, '#fff3c9'); }
    r(101, 19, 14, 42, '#8b7fa8'); r(102, 20, 12, 40, '#5fd0de'); r(107, 20, 2, 40, '#8b7fa8');
    r(118, 19, 13, 20, '#5fd0de'); r(119, 20, 5, 8, '#d8fbff'); r(127, 52, 5, 5, '#fff3b0'); r(0, 52, 3, 5, '#e2364f');
    if (conAmigos) { g.save(); g.beginPath(); g.rect(37, 18, 28, 22); g.rect(68, 18, 28, 22); g.clip(); g.translate(35, 17); CABEZAS.alberto(r, 'feliz'); g.translate(31, 0); CABEZAS.manza(r, 'feliz'); g.restore(); }
    for (const x of [18, 82]) { r(x + 2, 59, 14, 16, '#241a2e'); r(x, 61, 18, 12, '#241a2e'); r(x + 5, 63, 8, 8, '#cfc4e0'); r(x + 7, 65, 4, 4, '#6d6288'); }
  }));
}
const BUS = dibujaBus(false), BUS_LLENO = dibujaBus(true);

// Azar repetible, para que el fondo sea siempre igual.
function azar(s) { return () => (s = (s * 16807) % 2147483647) / 2147483647; }

// Montañas nevadas: mosaico horizontal que encaja consigo mismo.
function montanas(w, h, picos, roca, luz, nieve) {
  return lienzo(w, h, r => {
    for (let x = 0; x < w; x++) {
      let alto = 0, cima = 0, lado = 0;
      for (const [px, ph, pend] of picos) for (const k of [-w, 0, w]) {
        const a = ph - Math.abs(x - px - k) * pend + ((x * 7) % 5 < 2 ? 1 : 0);
        if (a > alto) { alto = a; cima = ph; lado = x - px - k; }
      }
      alto = Math.floor(alto); if (alto <= 0) continue;
      r(x, h - alto, 1, alto, lado < 0 ? luz : roca);
      const n = Math.floor(alto - cima * .62 + ((x * 13) % 7) - 3); if (n > 0) r(x, h - alto, 1, n, lado < 0 ? nieve : '#b9b3e6');
    }
  });
}
const MONTES_LEJOS = montanas(400, 120, [[40, 84, .9], [120, 112, 1.05], [205, 76, .8], [290, 104, 1], [360, 70, .8]], '#4b3a86', '#6550a6', '#fbe9ff');

function ciudad(w, h, semilla, cuerpo, borde, luces, ancho) {
  const a = azar(semilla);
  return lienzo(w, h, r => {
    for (let x = 0; x < w;) {
      let bw = Math.min(ancho[0] + Math.floor(a() * ancho[1]), w - x); if (w - x - bw < 12) bw = w - x;
      const bh = Math.floor(h * (.45 + a() * .45)), y = h - bh;
      r(x, y, bw, bh, cuerpo); r(x, y, bw, 2, '#efe6ff'); r(x, y + 2, 1, bh, borde);
      if (a() > .5) { r(x + 5, y - 6, 1, 6, borde); r(x + 3, y - 5, 5, 1, borde); }
      if (a() > .6) { r(x + bw - 9, y - 5, 6, 5, borde); r(x + bw - 9, y - 6, 6, 1, '#efe6ff'); }
      for (let wy = y + 6; wy < h - 6; wy += 9) for (let wx = x + 4; wx < x + bw - 5; wx += 7)
        r(wx, wy, 3, 4, a() > .55 ? luces[Math.floor(a() * luces.length)] : borde);
      x += bw;
    }
  });
}
const CIUDAD_LEJOS = ciudad(360, 90, 77, '#3a2568', '#2f1c58', ['#ff9d5c', '#ffcf7a', '#ee5fa7'], [22, 20]);
const CIUDAD_CERCA = ciudad(480, 100, 1234, '#28164c', '#1d0f3a', ['#ffcf7a', '#ffe9a8', '#5fe0cf'], [34, 34]);

const FAROLA = lienzo(26, 78, r => { r(3, 6, 2, 72, '#170b2b'); r(1, 72, 6, 6, '#170b2b'); r(3, 4, 16, 2, '#170b2b'); r(14, 6, 9, 3, '#170b2b'); r(15, 9, 7, 2, '#fff3b0'); r(3, 3, 16, 1, '#efe6ff'); });
const ARBOL = contorno(lienzo(30, 46, r => { r(13, 38, 4, 8, '#4a2a35'); [[11, 0, 8, 8], [8, 7, 14, 9], [5, 15, 20, 11], [1, 26, 28, 12]].forEach(([x, y, w, h]) => { r(x, y + 3, w, h - 3, '#17605f'); r(x + 2, y, w - 4, 4, '#f4ecff'); r(x, y + 3, 4, 2, '#f4ecff'); r(x + w - 4, y + 3, 4, 2, '#cfc4f0'); }); }));

const mezcla = (a, b, t) => { const n = (s, i) => parseInt(s.slice(i, i + 2), 16); return '#' + [1, 3, 5].map(i => Math.round(n(a, i) + (n(b, i) - n(a, i)) * t).toString(16).padStart(2, '0')).join(''); };
// Cielos: de la madrugada al amanecer según se acerca la hora del autobús.
const CIELOS = [
  ['#160c33', '#26124f', '#451a70', '#74258a', '#a83593', '#d94f8c'],
  ['#2a1558', '#54207c', '#8c2f8f', '#cb4688', '#f56f7a', '#ffa069'],
  ['#4b3a9c', '#8450ab', '#c561a4', '#f77f8c', '#ffb072', '#ffe09a']
];
let cieloHecho = '', cieloLienzo;
function cielo(w, h, avance) {
  const t = Math.round(avance * 40) / 40 * 1.999, i = Math.floor(t), clave = w + '|' + h + '|' + t;
  if (clave === cieloHecho) return cieloLienzo;
  cieloHecho = clave;
  const col = CIELOS[0].map((_, k) => mezcla(CIELOS[i][k], CIELOS[i + 1][k], t - i));
  return cieloLienzo = lienzo(w, h, (r, g) => {
    const paso = h / col.length;
    col.forEach((c, k) => {
      const y = Math.floor(k * paso); r(0, y, w, Math.ceil(paso) + 1, c);
      // tramado retro entre franjas
      if (k) for (let f = 0; f < 4; f++) for (let x = (f % 2) * 2; x < w; x += f < 2 ? 4 : 2) r(x + (f === 3 ? 1 : 0), y - 8 + f * 2 + (f > 1 ? 1 : 0), 1, 1, c);
    });
    const a = azar(99); g.globalAlpha = Math.max(0, 1 - avance * 1.1);
    for (let k = 0; k < 70; k++) { const s = a() > .85 ? 2 : 1; r(Math.floor(a() * w), Math.floor(a() * h * .6), s, s, a() > .5 ? '#fff' : '#ffc6ec'); }
    g.globalAlpha = 1;
    // sol a rayas que va saliendo
    const R = 40, cx = Math.floor(w * .66), cy = Math.floor(h - 22 - avance * 70);
    for (let y = -R; y <= R; y++) {
      if (y > 2 && (y % 9) < 1 + y / 9) continue;
      const m = Math.floor(Math.sqrt(R * R - y * y)); r(cx - m, cy + y, m * 2, 1, mezcla('#fff0a6', '#ff5f8f', (y + R) / (2 * R)));
    }
  });
}
