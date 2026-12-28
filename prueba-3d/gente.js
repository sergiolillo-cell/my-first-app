// Alberto y Manza en 3D, hechos con código: esferas deformadas, cápsulas y texturas calculadas
import * as T from 'three';
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
const suave = (a, b, x) => { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }, mez = (a, b, k) => a + (b - a) * k;
const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
const RX = 1, RY = .94, RZ = .93;
export const QUIEN = {
  manza: { piel: '#e9b08a', pelo: '#4c474a', barba: '#aaa39f', ropa: '#2b2935', manga: '#2b2935', mano: '#e9b08a', pierna: '#48527a', ceja: '#3c383b', alto: 1 },
  alberto: { piel: '#dba176', pelo: '#2a2430', barba: '#33262a', ropa: '#f3eee2', manga: '#f3eee2', mano: '#39436b', pierna: '#39436b', ceja: '#17131a', alto: 1.05 }
};
// Borde de la barba: altura según el ángulo desde el centro de la cara
const bordeBarba = a => a < .32 ? mez(-.2, -.25, a / .32) : a < .75 ? mez(-.25, -.36, suave(.32, .75, a)) : mez(-.36, .2, suave(.75, 1.28, a));
const hayBarba = (a, y) => suave(-.012, .012, bordeBarba(a) - y) * (1 - suave(1.44, 1.5, a + .5 * suave(-.35, -.95, y)));
function cara(q) {
  const p = QUIEN[q], w = 1024, h = 512, c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'), im = g.createImageData(w, h), piel = rgb(p.piel), barba = rgb(p.barba), rojo = [232, 104, 88];
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const u = (i + .5) / w * 2 * Math.PI, v = (j + .5) / h * Math.PI, x = -Math.cos(u) * Math.sin(v), y = Math.cos(v), z = Math.sin(u) * Math.sin(v), s = Math.atan2(x, z), a = Math.abs(s); let k = [...piel];
    const mof = Math.exp(-(((a - .62) / .15) ** 2) - ((y + .17) / .09) ** 2) * .34; k = k.map((n, t) => mez(n, rojo[t], mof));
    const b = hayBarba(a, y), pelos = .975 + .025 * Math.sin(s * 90 + Math.sin(y * 23) * 2); k = k.map((n, t) => mez(n, barba[t] * pelos, b));
    // boca
    const pon = (col, m) => { k = k.map((n, t) => mez(n, col[t], m)); };
    if (q === 'alberto') { const d = 1 - (s / .37) ** 2, top = -.385 + .05 * (s / .37) ** 2, bajo = top - .19 * Math.sqrt(Math.max(0, d)), m = e => d > 0 ? suave(-.006, .006, top + e - y) * suave(-.006, .006, y - bajo + e) : 0; pon([42, 20, 28], m(.022)); if (d > .03) pon([255, 255, 252], m(-.006)); }
    else { const cy = -.45 + .09 * (s / .26) ** 2; if (a < .3) pon([84, 40, 40], (1 - suave(.014, .026, Math.abs(y - cy))) * (1 - suave(.25, .29, a))); }
    const o = (j * w + i) * 4; for (let t = 0; t < 3; t++) im.data[o + t] = k[t]; im.data[o + 3] = 255;
  } g.putImageData(im, 0, 0); const tx = new T.CanvasTexture(c); tx.colorSpace = T.SRGBColorSpace; tx.anisotropy = 8; return tx;
}
function forro() { // dibujo del forro polar de Alberto
  const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); g.fillStyle = '#f3eee2'; g.fillRect(0, 0, 512, 512);
  const pinta = ['#6f86b5', '#93a5c9', '#48597f']; for (let f = 0; f < 5; f++) for (let i = 0; i < 8; i++) { const x = i * 64 + (f % 2) * 32, y = f * 100 + 60; g.fillStyle = pinta[(i + f) % 3]; g.beginPath(); g.moveTo(x - 24, y + 12); g.lineTo(x - 8, y - 16); g.lineTo(x + 2, y - 2); g.lineTo(x + 10, y - 12); g.lineTo(x + 25, y + 12); g.closePath(); g.fill(); g.fillRect(x - 14, y + 22, 28, 5); }
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; return t;
}
function pelo(q) {
  const g = new T.SphereGeometry(1, 84, 52); g.deleteAttribute('uv'); g.deleteAttribute('normal'); const m = mergeVertices(g, 1e-4), P = m.attributes.position, d = new T.Vector3();
  for (let i = 0; i < P.count; i++) {
    d.fromBufferAttribute(P, i).normalize(); const s = Math.atan2(d.x, d.z), a = Math.abs(s), y = d.y;
    const linea = a < .8 ? .56 - .1 * (a / .8) ** 2 : a < 1.25 ? mez(.46, -.02, suave(.8, 1.12, a)) : a < 1.62 ? mez(-.02, .3, suave(1.32, 1.5, a)) : mez(.3, -.42, suave(1.6, 2, a));
    const k = suave(-.035, .05, y - linea); let r = mez(.9, 1.055, k), ax = 0, ay = 0, az = 0;
    if (q === 'alberto') { const f = suave(-.35, .55, d.z) * suave(.42, .8, y), surco = Math.sin(d.x * 17 + d.z * 3.4) * .5 + Math.sin(d.x * 31 + 1) * .2; r += k * .02 + f * .13 + k * surco * .02 * (1 + f); ay = f * (.17 + .13 * d.x); az = f * .13; ax = f * .12; }
    else r += k * (.012 + .008 * Math.sin(s * 34 + y * 20));
    P.setXYZ(i, d.x * r * RX + ax, d.y * r * RY + ay, d.z * r * RZ + az);
  } m.computeVertexNormals(); return m;
}
const col = (geo, c) => { let g = geo.index ? geo.toNonIndexed() : geo.clone(); for (const n of Object.keys(g.attributes)) if (n !== 'position' && n !== 'normal') g.deleteAttribute(n); const k = new T.Color(c), a = new Float32Array(g.attributes.position.count * 3); for (let i = 0; i < a.length; i += 3) { a[i] = k.r; a[i + 1] = k.g; a[i + 2] = k.b; } g.setAttribute('color', new T.BufferAttribute(a, 3)); return g; };
const pon = (g, x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) => g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new T.Vector3(sx, sy, sz)));
const esf = (r, n = 16) => new T.SphereGeometry(r, n, Math.ceil(n * .7)), cap = (r, l) => new T.CapsuleGeometry(r, l, 5, 14), tubo = (pts, r, cerrado) => new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p)), cerrado), 20, r, 8, cerrado);
export { col, pon, esf, cap, tubo };
export const mate = new T.MeshStandardMaterial({ vertexColors: true, roughness: .58 });
const brillante = new T.MeshStandardMaterial({ vertexColors: true, roughness: .16 });
const malla = (gs, m = mate) => { const x = new T.Mesh(mergeGeometries(gs), m); x.castShadow = x.receiveShadow = true; return x; };
const sobre = (s, y, r = 1) => { const c = Math.sqrt(1 - y * y); return [Math.sin(s) * c * RX * r, y * RY * r, Math.cos(s) * c * RZ * r]; };
const PIEZAS = {};
function piezas(q) { // geometrías que se comparten entre copias del mismo personaje
  if (PIEZAS[q]) return PIEZAS[q]; const p = QUIEN[q], A = q === 'alberto', z = {};
  const cg = new T.SphereGeometry(1, 60, 40), P = cg.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), zz = P.getZ(i), a = Math.abs(Math.atan2(x, zz)), b = hayBarba(a, y), boca = Math.exp(-((a / .3) ** 2) - ((y + .44) / .1) ** 2), r = 1 + b * .05 * (1 - boca * .8); P.setXYZ(i, x * RX * r, y * RY * r - b * .02, zz * RZ * r); } cg.computeVertexNormals();
  z.cara = [cg, new T.MeshStandardMaterial({ map: cara(q), roughness: .55 })];
  const c = [col(pelo(q), p.pelo), col(pon(esf(.125), ...sobre(0, -.12, 1.03), 1.05, .85, .9), new T.Color(p.piel).multiplyScalar(.93))]; for (const s of [-1, 1]) { c.push(col(pon(esf(.2), s * 1, -.06, -.02, .55, 1, .8), p.piel)); const [x, y, zz] = sobre(s * .4, .33, 1.03); c.push(col(tubo([[x - s * .17, y - .035, zz + .035], [x, y + .035, zz + .015], [x + s * .17, y - .03, zz - .075]], .047), p.ceja), col(pon(esf(.047, 12), x - s * .17, y - .035, zz + .035), p.ceja), col(pon(esf(.047, 12), x + s * .17, y - .03, zz - .075), p.ceja)); }
  if (!A) { // cascos
    c.push(col(tubo([...Array(17)].map((_, i) => { const a = Math.PI * (i / 16); return [Math.cos(a) * 1.17, Math.sin(a) * 1.16 - .02, -.05]; }), .09), '#201e28')); c.push(col(tubo([...Array(9)].map((_, i) => { const a = Math.PI * (.28 + .44 * i / 8); return [Math.cos(a) * 1.12, Math.sin(a) * 1.11 - .02, -.05]; }), .115), '#3a3746'));
    for (const s of [-1, 1]) c.push(col(pon(new T.TorusGeometry(.24, .11, 14, 32), s * 1.06, -.05, -.03, 1, 1.12, 1, 0, Math.PI / 2, 0), '#17151e'), col(pon(new T.CylinderGeometry(.3, .33, .16, 32), s * 1.17, -.05, -.03, 1, 1, 1.12, 0, 0, Math.PI / 2), '#2f2c3a'), col(pon(new T.CylinderGeometry(.15, .15, .03, 28), s * 1.262, -.05, -.03, 1, 1, 1, 0, 0, Math.PI / 2), '#5fc8ff'));
  } z.cabeza = [mergeGeometries(c), mate];
  // ojos: aparte, para parpadear
  const o = []; for (const s of [-1, 1]) { const [x, y, zz] = sobre(s * .37, .07, .94); o.push(col(pon(esf(.21), x, 0, zz, .92, 1.12, .55, 0, s * .37, 0), '#ffffff')); const [a, b, d] = sobre(s * .345, .065, 1.055); o.push(col(pon(esf(.115), a, -.005, d - .008, 1, 1.18, .4, 0, s * .34, 0), '#2a1a20'), col(pon(esf(.036, 12), a - .035, .055, d + .032), '#ffffff')); } z.ojos = [mergeGeometries(o), brillante];
  // tronco
  const perfil = [[0, .56], [.42, .57], [.6, .64], [.665, .8], [.655, 1], [.6, 1.22], [.5, 1.42], [.34, 1.56], [0, 1.6]].map(v => new T.Vector2(...v)), tg = pon(new T.LatheGeometry(new T.SplineCurve(perfil).getPoints(20), 32), 0, 0, 0, 1, 1, .82);
  if (A) { const m = forro(); m.repeat.set(2, 1); z.tronco = [tg, new T.MeshStandardMaterial({ map: m, roughness: .95 })]; } else z.tronco = [tg, new T.MeshStandardMaterial({ color: p.ropa, roughness: .85 })];
  const d = []; if (A) { d.push(col(pon(new T.TorusGeometry(.36, .13, 14, 36), 0, 1.52, 0, 1, 1, 1.1, Math.PI / 2), '#e4ddcd'), col(tubo([[0, 1.46, .43], [0, 1.25, .5], [0, 1.02, .55]], .024), '#5d6c93'), col(pon(cap(.035, .06), 0, 1.0, .58), '#c9d0df'), col(pon(new T.TorusGeometry(.575, .06, 10, 40), 0, .62, 0, 1, .82, 1, Math.PI / 2), '#48597f')); }
  else { d.push(col(pon(new T.TorusGeometry(.42, .17, 14, 36), 0, 1.5, -.06, 1, 1.05, 1, Math.PI / 2 - .16), '#383545'), col(pon(esf(.36), 0, 1.36, -.5, 1.15, .95, .5), '#322f3e'), col(pon(new T.TorusGeometry(.585, .065, 10, 40), 0, .63, 0, 1, .82, 1, Math.PI / 2), '#3d3a4a')); for (const s of [-1, 1]) d.push(col(tubo([[s * .14, 1.42, .44], [s * .16, 1.28, .53], [s * .14, 1.14, .57]], .024), '#efeaf5'), col(pon(esf(.036, 12), s * .14, 1.13, .57), '#efeaf5')); d.push(col(pon(cap(.13, .34), 0, .88, .51, 1, 1, .5, 0, 0, Math.PI / 2), '#3d3a4a')); } z.detalle = [mergeGeometries(d), mate];
  const br = [col(pon(cap(.185, .4), 0, -.26, 0), p.manga), col(pon(new T.TorusGeometry(.15, .055, 10, 24), 0, -.5, 0, 1, 1, 1, Math.PI / 2), A ? '#48597f' : '#3d3a4a'), col(pon(esf(.2), 0, -.63, .01, 1, 1.05, 1), p.mano), col(pon(cap(.06, .08), .13, -.56, .08, 1, 1, 1, 0, 0, -.6), p.mano)]; z.brazo = [mergeGeometries(br), mate];
  z.pierna = [mergeGeometries([col(pon(cap(.225, .24), 0, -.16, 0), p.pierna), col(pon(cap(.23, .2), 0, -.52, .09, 1.02, 1, .74, Math.PI / 2), A ? '#6b4632' : '#e9e6f0'), col(pon(cap(.235, .2), 0, -.63, .09, 1.06, 1, .42, Math.PI / 2), A ? '#352420' : '#5fc8ff')]), mate];
  return PIEZAS[q] = z;
}
export function crea(q) {
  const z = piezas(q), k = n => { const m = new T.Mesh(...z[n]); m.castShadow = true; m.receiveShadow = true; return m; }, raiz = new T.Group(), cuerpo = new T.Group(), cab = new T.Group(), u = { q, raiz, cuerpo, cab, br: [], pi: [], fase: Math.random() * 6, lanza: 9, salto: 9 };
  raiz.add(cuerpo); cuerpo.add(k('tronco'), k('detalle'), cab); cab.position.y = 1.62; u.ojos = k('ojos'); u.ojos.castShadow = false; const cabeza = new T.Group(); cabeza.position.y = .8; cabeza.add(k('cara'), k('cabeza'), u.ojos); u.ojos.position.y = .075; cab.add(cabeza);
  for (const s of [-1, 1]) { const b = new T.Group(); b.position.set(s * .54, 1.4, 0); const m = k('brazo'); if (s > 0) m.scale.x = 1; else m.rotation.y = Math.PI; b.add(m); cuerpo.add(b); u.br.push(b); const p = new T.Group(); p.position.set(s * .29, .72, 0); p.add(k('pierna')); raiz.add(p); u.pi.push(p); }
  u.bola = malla([col(esf(.27, 20), '#ffffff')]); u.bola.position.set(0, -.72, .22); u.br[1].add(u.bola); u.bola.visible = false; raiz.scale.setScalar(QUIEN[q].alto); return u;
}
// Postura en cada momento. anda: 0..1
export function mueve(u, t, dt, anda) {
  u.lanza += dt; u.salto += dt; u.fase += dt * (u.q === 'manza' ? 12.5 : 9.5) * anda; const f = u.fase, s = Math.sin(f), [I, D] = u.br, [pi, pd] = u.pi, resp = Math.sin(t * 2.6 + (u.q === 'manza' ? 1 : 0));
  pi.rotation.x = s * .85 * anda; pd.rotation.x = -s * .85 * anda; pi.position.y = .72 + Math.max(0, -s) * .12 * anda; pd.position.y = .72 + Math.max(0, s) * .12 * anda;
  u.cuerpo.position.y = Math.abs(Math.cos(f)) * .11 * anda; u.cuerpo.rotation.set(.1 * anda, 0, s * .06 * anda); u.cuerpo.scale.set(1 - resp * .008, 1 + resp * .012, 1 - resp * .008);
  I.rotation.set(-s * .8 * anda, 0, -.3 - resp * .03); D.rotation.set(s * .8 * anda, 0, .3 + resp * .03); u.cab.rotation.set(-.04 * anda + resp * .02, Math.sin(t * .7 + u.q.length) * .16 * (1 - anda), -s * .05 * anda + Math.sin(t * 1.1) * .03);
  const L = u.lanza; u.bola.visible = L < .42; if (L < .9) { const a = L < .34 ? suave(0, .34, L) : 1 - suave(.34, .5, L), v = L < .5 ? 0 : suave(.5, .9, L), g = L < .34 ? -2.7 * a : mez(-2.7, -.5, suave(.34, .46, L)) * (1 - v); D.rotation.x = g; D.rotation.z = .3; u.cuerpo.rotation.x = L < .34 ? -.2 * a : .28 * (1 - suave(.42, .9, L)); u.cuerpo.rotation.y = L < .34 ? -.4 * a : .35 * (1 - suave(.42, .9, L)); }
  let y = 0, sy = 1; if (u.salto < 1.15) { const J = u.salto; if (J < .16) sy = 1 - suave(0, .16, J) * .2; else if (J < .8) { const k = (J - .16) / .64; y = Math.sin(k * Math.PI) * 1.5; sy = 1.07; I.rotation.set(0, 0, -2.6); D.rotation.set(0, 0, 2.6); pi.rotation.x = -.4; pd.rotation.x = .5; } else sy = 1 - Math.cos((J - .8) * 22) * Math.exp(-(J - .8) * 11) * .22; } u.altura = y; u.raiz.scale.set(QUIEN[u.q].alto * (2 - sy), QUIEN[u.q].alto * sy, QUIEN[u.q].alto * (2 - sy));
  const pa = (t + (u.q === 'manza' ? 0 : 1.3)) % 3.4; u.ojos.scale.y = pa < .13 ? .12 : 1;
}
