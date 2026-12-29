"""Abre el juego en un móvil simulado, hace capturas y juega partidas automáticas.
Uso: python3 pruebas/probar.py carpeta_de_capturas"""
import sys, pathlib, threading, functools, http.server
from playwright.sync_api import sync_playwright
raiz = pathlib.Path(__file__).resolve().parent.parent; sal = pathlib.Path(sys.argv[1]); sal.mkdir(exist_ok=True, parents=True)
class M(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(M, directory=raiz)); threading.Thread(target=srv.serve_forever, daemon=True).start()
url = f'http://127.0.0.1:{srv.server_port}/'
# Jugador automático: "error" es la probabilidad de no reaccionar a un obstáculo.
ROBOT = """([viaje, error]) => { const J = PRUEBA_BUS; J.viaje(viaje); const azar = new Map(), dado = o => { if (!azar.has(o)) azar.set(o, Math.random()); return azar.get(o) < error; }; let caza = 0, selfis = 0, ant = null;
 for (let i = 0; i < 120*110 && J.estado === 'juego'; i++) { const k = J.piloto({ ignora: dado }); if (k === 'salta') J.salta(); else if (k === 'agacha') J.agachate(); else if (k === 'atras') J.vuelve(); avanza(1/120); if (J.e.selfi && J.e.selfi !== ant) selfis++; ant = J.e.selfi; if (J.e.caza) caza += 1/120; }
 const e = J.e, est = J.estado; if (est === 'subiendo') avanza(1.7); return [J.estado, +e.tiempo.toFixed(1), Math.min(100, Math.round(100 * e.d / e.largo)), e.fallos, e.cogidos + '/' + e.total, selfis, +caza.toFixed(1), (e.medallas || []).map(Number).join(''), J.puntos]; }"""
# Esquiador automático: mira "vista" píxeles por delante y se equivoca con probabilidad "error".
ROBOT_ESQUI = """([pista, vista, error]) => { const S = ESQUI; S.pista(pista); let espera = 0; const c = { pinos: 0, comido: 0, min: 0 };
 for (let i = 0; i < 120*160 && S.estado === 'juego'; i++) { avanza(1/120); const e = S.e; if (e.caido > .945) c.pinos++; if ((espera -= 1/120) > 0) continue; espera = .1; const [a, b] = S.bordes;
  const cerca = e.objetos.filter(o => !o.hecho && o.d > e.d - 4 && o.d < e.d + vista); let mejor = 1e9, mx = e.x;
  for (let x = a; x <= b; x += 5) { let k = Math.abs(x - e.x) * .012; for (const o of cerca) { const dx = Math.abs(o.x + (o.vx || 0) * (o.d - e.d) / 110 - x), u = 1.2 - (o.d - e.d) / vista; if (o.k === 'duda') k += 0; else if (o.k === 'puerta') k += dx < o.hueco / 2 - 6 ? -2 * u : 0; else if (o.k === 'pino' || o.k === 'muneco') k += dx < 20 ? 9 * u : 0; else if (o.k === 'rampa') k += dx < 14 ? -2.5 * u : 0; else if (o.k === 'muro') k += 0; else { const g = S.COMIDA[o.k].g; k += dx < 21 ? g / 4 * u : 0; } } if (k < mejor) { mejor = k; mx = x; } }
  if (e.jefe && !e.jefe.fuera && e.turbo > 0) mx = e.jefe.x; if (Math.random() < error) mx = a + Math.random() * (b - a); e.dedo = { id: 9, x0: 0, y0: 0, ex: mx, x: 0, t: 9, mov: 99, bajo: 0 };
  if (cerca.some(o => o.k === 'muro' && o.d - e.d < e.v * .2) && e.z <= 0 && Math.random() > error) S.salta(); if (e.camarero && e.camarero.viene && e.camarero.dist > 0 && e.camarero.dist < 34 && e.z <= 0 && Math.random() > error * 3) S.salta(); if (e.rampa && e.z > 0 && !e.truco && (e.vz + Math.sqrt(e.vz * e.vz + 800 * e.z)) / 400 > .5 && Math.random() > error) S.truco(); const j = e.jefe && !e.jefe.fuera && e.jefe; if (j) { c.jefe = (c.jefe || 0) + .1; if (j.fase === 'embiste' && j.dist > 0 && j.dist < 42 && e.z <= 0 && Math.random() > error * 2) S.salta(); } if ((!j || j.fase === 'lanza') && e.carga >= 100 && !e.turbo && !e.caido) S.salta(); }
 return [S.estado, Math.round(100 * S.e.d / S.e.largo), Math.round(S.e.gluten), S.e.puertas, S.e.turbos, c.pinos, S.puntos, 'trucos ' + S.e.trucos, 'jefe ' + Math.round(c.jefe || 0) + 's', (S.e.medallas || []).map(Number).join('')]; }"""
# Jugador automático del hotel: "reac" = segundos entre decisiones, "error" = píxeles de mala puntería.
ROBOT_HOTEL = """([noche, reac, error, desdeJefe]) => { const H = HOTEL; H.noche(noche); if (desdeJefe) H.despierta(); let espera = 0; const az = () => (Math.random() + Math.random() - 1) * error;
 const c = { movil: 0, visita: 0, monstruo: 0, sonambulo: 0, pillado: 0, frito: 0 }; let ult = null, fr = false, tj = 0, sube = 0;
 const tira = (x, y, k) => { const e = H.e; e.arma = k; const [mx, my] = H.mano(), dx = (mx - x + az()) / H.L.tiron, dy = (my - y + az()) / H.L.tiron; H.pulsa(mx + 30, my - 6); if (e.dedo) { H.mueve(mx + 30 + dx, my - 6 + dy); H.suelta(); } };
 for (let i = 0; i < 120*220 && H.estado === 'juego'; i++) { avanza(1/120); const e = H.e, ev = e.evento, j = e.jefe; if (H.estado !== 'juego') break; if (ev && ev !== ult) c[ev.tipo]++; if (ev && ev.fase === 'pillado' && ev.t < .009) c.pillado++; ult = ev; if (e.frito && !fr) c.frito++; fr = e.frito; if (j) tj += 1/120;
  if (ev && ev.tipo === 'monstruo' && e.dedo) { const n = H.primerPlano().nariz, v = 1.4 / reac / 120 * 6; H.mueve(e.dedo.x + (n[0] - e.dedo.x) * Math.min(1, v), e.dedo.y + (n[1] + 20 - e.dedo.y) * Math.min(1, v)); }
  if (j && j.fase === 'inspira') { if (j.t < reac * .8) continue; if (!e.dedo) { H.pulsa(H.L.yo[0] + 40, H.L.yo[1] - 70); continue; } sube += 1/120 / (.14 + reac * .22); H.mueve(H.L.yo[0] + 40, H.L.yo[1] - 70 + (sube % 1) * 30); continue; }
  if ((espera -= 1/120) > 0) continue; espera = reac; const libre = ['orinal', 'tapones', 'calcetin', 'zapatilla', 'almohada'].find(k => e.armas[k] <= 0 && (BASEK.includes(k) || (e.extra && e.extra.k === k)));
  if (j) { if (j.fase === 'aguanta' && !e.vuelan.length && libre && j.t > reac * .6) { const [x, y] = H.cabezon(j.boca).boca; tira(x, y, libre); } if (j.fase === 'ruge') { const z = j.olas.find(z => !z.vuelta && z.t > .55 + reac * .15); espera = reac * .45; if (z) H.pulsa(z.x + az() * .7, z.y + az() * .7); if (e.dedo) H.suelta(); } continue; }
  if (ev && ev.tipo === 'visita') continue;
  if (ev && ev.tipo === 'monstruo') { if (!e.dedo) H.pulsa(H.L.x + 100, H.L.suelo - 10); continue; }
  if (e.frito || e.parpado > .62) { H.pulsa(H.L.x + 60, H.L.suelo - 30); H.mueve(H.L.x + 60, H.L.suelo - 70); H.suelta(); continue; }
  const r = e.regalos.find(r => r.k !== 'trompeta' && r.t > .5); if (r) { const [x, y] = H.sitioRegalo(r); H.pulsa(x + az() * .6, y + az() * .6); if (e.dedo) H.suelta(); continue; }
  if (ev && ev.tipo === 'movil') { H.pulsa(ev.x + az(), ev.y + az()); if (e.dedo) H.suelta(); continue; }
  if (e.vuelan.length || !libre) continue; if (ev && ev.tipo === 'sonambulo' && ev.s > 26) { const [x, y] = H.puntoSonambulo(ev.s), k = ['almohada', 'calcetin'].find(k => e.armas[k] <= 0); if (k) tira(x, y - 26, k); continue; }
  const q = e.sergio.aire > .1 ? 'sergio' : e.manza.nivel > e.sergio.nivel ? 'manza' : 'sergio'; if (e[q].nivel < .2 || (ev && q === 'sergio')) continue; tira(...H.cabeza(q), libre); }
 const e = H.e; return [H.estado, Math.round(e.t), Math.round(e.ruido), 'max ' + e.maxVecinos, 'racha ' + e.maxRacha, (e.medallas || []).map(Number).join(''), 'jefe ' + tj.toFixed(0) + 's', JSON.stringify(c).replace(/["{}]/g, '')]; }""".replace('BASEK', "['almohada','zapatilla','calcetin']")
# Piloto automático de la misión final: esquiva lo que cae y se coloca bajo los blancos. "reac" = segundos entre decisiones, "error" = probabilidad de equivocarse.
ROBOT_BULOS = """([vuelta, reac, error, sector]) => { const B = BULOSJ; B.vuelta(vuelta, sector || 0); let espera = 0, tj = 0, tope = 0; const sect = []; let ult = -1; const cae = [];
 for (let i = 0; i < 120*420; i++) { const e = B.e; if (B.estado === 'hito') { avanza(.6); B.monta(); continue; } if (B.estado !== 'juego') break; avanza(1/120); if (e.sector !== ult) { ult = e.sector; sect.push(Math.round(i / 120)); cae.push(Math.round(e.bat)); } if (e.jefe) tj += 1/120; if ((espera -= 1/120) > 0) continue; espera = reac;
  const L = B.L, cy = L.yo - 15; let mejor = 1e9, mx = e.x; for (let x = L.izq; x <= L.der; x += 6) { let k = Math.abs(x - e.x) * .006;
   for (const m of [...e.malas, ...e.nubes.map(n => ({ x: n.x, y: n.y, vx: 0, vy: n.v || 45, r: n.r }))]) { const s = (cy - m.y) / Math.max(20, m.vy); if (s < -.25 || s > 1.3) continue; const px = m.x + m.vx * Math.max(0, s); if (Math.abs(px - x) < 24 + (m.r || 3)) k += 6 * (1.4 - s); }
   for (const b of e.enemigos) if (b.pica && b.y > L.techo && Math.abs(b.x - x) < 30) k += 4 * (b.y / cy); for (const r of e.rayos) if (r.k !== 'avion' && r.k !== 'repe' && Math.abs(r.x - x) < r.w / 2 + 16) k += 9;
   for (const c of e.cosas) k -= Math.abs(c.x - x) < 18 ? 1.6 * c.y / cy : 0;
   if (e.jefe) k += Math.abs(e.jefe.x - x) * .012; else { let d = 99; for (const b of e.enemigos) if (b.entra <= 0) d = Math.min(d, Math.abs(b.x - x)); k += Math.min(d, 60) * .02; } if (k < mejor) { mejor = k; mx = x; } }
  if (Math.random() < error) mx = L.izq + Math.random() * (L.der - L.izq); if (e.dedo) { e.dedo.x0 = 0; e.dedo.ex = mx; e.dedo.x = 0; } else e.dedo = { id: 9, x0: 0, ex: mx, x: 0, t: 9, mov: 99 }; if (e.carga >= 100 && (e.enemigos.length > 5 || e.jefe)) B.onda(); }
 const e = B.e; return [B.estado, 'bat ' + Math.round(e.bat), 'sector ' + e.sector, 'jefe ' + Math.round(tj) + 's', 'racha ' + e.maxRacha, (e.medallas || []).map(Number).join(''), 'tiempos ' + sect.join('/'), 'bat ' + cae.join('/')]; }"""
with sync_playwright() as p:
    nav = p.chromium.launch(); errores = []
    pg = nav.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=3)
    pg.on('pageerror', lambda x: errores.append(str(x))); pg.on('console', lambda m: m.type == 'error' and errores.append(m.text))
    pg.goto(url + '?prueba'); pg.wait_for_function('window.LISTO')
    foto = lambda n: (pg.evaluate('pinta()'), pg.screenshot(path=str(sal / f'{n}.png')))
    pg.evaluate('avanza(.6)'); foto('1-titulo')
    pg.evaluate("ve('bus'); avanza(1.6)"); foto('2-inicio')
    for n, f in [('3-zona1', .2), ('4-zona2', .5), ('4b-zona3', .85)]:
        pg.evaluate("f=>{const J=PRUEBA_BUS;J.viaje(1);for(let i=0;i<9000&&J.e.d<J.e.largo*f;i++){const k=J.piloto();if(k==='salta')J.salta();else if(k==='agacha')J.agachate();else if(k==='atras')J.vuelve();avanza(1/120)}}", f); foto(n)
    for n, ef in [('10-dormido', 'dormido'), ('11-caballito', 'caballito'), ('14-fumado', 'fumado')]:
        pg.evaluate("ef=>{const J=PRUEBA_BUS;J.viaje(1);J.e.lista.splice(0,3);avanza(1);J.efecto(ef,'cama');avanza(1.3)}", ef); foto(n)
    pg.evaluate("()=>{const J=PRUEBA_BUS;J.viaje(1);J.e.lista.length=0;J.e.plataformas.length=0;J.e.prox=0;for(let i=0;i<2400;i++){avanza(1/120);if(J.e.bocadillo?.quien==='alberto')break}avanza(.1)}"); foto('12-pulla')
    print('bus (viaje, error): estado, sobra, % recorrido, fallos, forfaits, selfis, caza, medallas, puntos')
    for v, err, pic in [(0, 0, 0), (0, .12, 0), (0, .25, 0), (0, .4, 0), (1, .12, 0), (2, 0, 0), (2, .1, 0), (4, 0, 0), (4, .08, 0), (7, 0, 0)]:
        print(v, err, [tuple(pg.evaluate(ROBOT, [v, err])) for _ in range(4)])
    pg.evaluate("()=>{const J=PRUEBA_BUS;J.viaje(1);J.e.lista=[];J.e.d=J.e.largo-2;J.e.selfis=[];avanza(1.5);for(let i=0;i<900&&!J.e.lista.length;i++)avanza(1/120);avanza(.12)}"); foto('5-caza')
    pg.evaluate("()=>{const J=PRUEBA_BUS;J.viaje(1);J.e.lista=[];J.e.selfis=[J.e.d+30];avanza(2.2)}"); foto('5b-selfi')
    pg.evaluate("()=>{const J=PRUEBA_BUS;for(let k=0;k<9;k++){J.viaje(0);for(let i=0;i<13000&&J.estado==='juego';i++){const a=J.piloto();if(a==='salta')J.salta();else if(a==='agacha')J.agachate();else if(a==='atras')J.vuelve();avanza(1/120)}if(J.estado==='subiendo')break}avanza(.45)}"); foto('5c-sube'); pg.evaluate('avanza(1.45)'); foto('13-salida'); pg.evaluate('avanza(2)'); foto('6-victoria')
    pg.evaluate(ROBOT, [0, 1.1]); pg.evaluate('avanza(.9)'); foto('7-derrota'); pg.evaluate('avanza(1.5)'); foto('8-derrota-panel')
    pg.set_viewport_size({'width': 844, 'height': 390}); pg.wait_for_timeout(100); pg.evaluate('PRUEBA_BUS.viaje(0);avanza(2.2)'); foto('9-horizontal')
    pg.evaluate("ve('menu');avanza(.5)"); foto('20-menu-horizontal'); pg.evaluate("BULOSJ.vuelta(0,3);avanza(4)"); foto('25-bulos-horizontal'); pg.evaluate("BULOSJ.vuelta(0,5);avanza(5)"); foto('26-senor-horizontal'); pg.evaluate('HOTEL.noche(0);avanza(4)'); foto('21-hotel-horizontal'); pg.evaluate("HOTEL.noche(1);HOTEL.despierta();HOTEL.e.bocadillo=null;HOTEL.aFase('aguanta');avanza(1.2)"); foto('79-jefe-horizontal'); pg.evaluate('ESQUI.pista(1);avanza(2.6)'); foto('22-esqui-horizontal'); pg.evaluate('ESQUI.revancha();avanza(3)'); foto('23-jefe-horizontal'); pg.evaluate("()=>{ESQUI.pista(0);const e=ESQUI.e;e.objetos=[];e.visitas=[];e.aludes=[0];e.v=95;avanza(4)}"); foto('24-alud-horizontal')
    pg.set_viewport_size({'width': 390, 'height': 844}); pg.wait_for_timeout(100)
    # Misión final
    # Carga del coche: cada combinación tiene que dar el porcentaje que toca
    pg.evaluate("()=>{window.pon=(o)=>{localStorage.clear();for(const k in o)guarda(k,typeof o[k]==='object'?JSON.stringify(o[k]):o[k])}}")
    V2 = {'bus.victorias': 2, 'hotel.victorias': 2, 'esqui.victorias': 2}
    for nombre, datos, total, abierta in [('de cero', {}, 0, False), ('solo victorias', V2, 60, False), ('cinco victorias de una misión', {'bus.victorias': 5}, 20, False), ('solo extras', {'medallas': {'0': 6, '1': 6, '2': 6}}, 40, False),
        ('partida antigua', {'ayuda': 1, 'medallas': {'0': 7, '1': 1}, 'hotel.ayuda': 1}, 50, False), ('cuatro medallas', {**V2, 'medallas': {'0': 7}, 'esqui.medallas': {'0': 7}}, 100, True), ('medalla y puntos', {**V2, 'medallas': {'0': 3}, 'record': 6000, 'hotel.record': 15000, 'esqui.record': 12000}, 100, True), ('ya venció al jefe', {'bulos.ayuda': 1}, 0, True)]:
        r = pg.evaluate('o=>{pon(o);return [carga().total,finalAbierta()]}', datos); print('carga', nombre, r); assert r == [total, abierta]
    pg.evaluate("()=>{pon({'bus.victorias':2,'hotel.victorias':1,medallas:{0:7},record:4200,'hotel.record':16000});ve('menu');ESCENAS.menu.rueda(999);avanza(.3)}"); foto('90-menu-candado'); pg.evaluate("()=>{zonas.at(-3).accion();avanza(.2)}"); assert pg.evaluate('escena===ESCENAS.carga'); foto('90b-carga')
    # Demo del jefe con la misión cerrada: solo el jefe, y ganarla no abre nada ni guarda nada
    pg.evaluate("()=>{zonas.find(z=>z.principal).accion();avanza(2)}"); foto('90d-demo'); a = pg.evaluate("[BULOSJ.demo,BULOSJ.e.sector,!!BULOSJ.e.jefe,BULOSJ.e.nivel]"); pg.evaluate("()=>{BULOSJ.acaba('derrota');avanza(2)}"); foto('90e-demo-pierde'); pg.evaluate("()=>{zonas.find(z=>z.principal).accion();avanza(3);BULOSJ.acaba('victoria');avanza(4)}"); foto('90f-demo-gana')
    b = pg.evaluate("[finalAbierta(),lee('bulos.ayuda'),lee('bulos.record'),lee('bulos.medallas'),carga().total]"); print('demo del jefe:', a, b); assert a == [True, 5, True, 4] and b == [False, None, None, None, 60]
    pg.evaluate("()=>{ve('guia','bulos',()=>ve('menu'));avanza(.2);pinta();zonas.find(z=>z.principal).accion()}"); assert pg.evaluate('escena===ESCENAS.bulos&&BULOSJ.demo&&!!BULOSJ.e.jefe'); print('la guía también lleva a la demo: True')
    # La última victoria que falta abre la misión final desde el propio cartel
    pg.evaluate("()=>{pon({'bus.victorias':2,'hotel.victorias':2,'esqui.victorias':1,medallas:{0:7},'hotel.medallas':{0:7}});ESQUI.pista(0);ESQUI.revancha();avanza(2);const e=ESQUI.e,j=e.jefe;e.gluten=10;j.fase='lanza';j.t=0;j.dado=0;j.dist=30;j.x=e.x;j.vida=2;e.turbo=2;avanza(9)}"); foto('90c-desbloqueo'); ok = pg.evaluate('finalAbierta()&&carga().total===100'); print('la última victoria abre la final:', ok); assert ok
    pg.evaluate("()=>{ve('menu');ESCENAS.menu.rueda(999);avanza(.3)}"); foto('91-menu-abierto'); pg.evaluate("ve('bulos')"); assert pg.evaluate('!BULOSJ.demo&&!BULOSJ.e.jefe'); print('abierta, se juega entera: True')
    pg.evaluate("()=>{BULOSJ.vuelta(0);avanza(3.4)}"); foto('92-bulos')
    pg.evaluate("()=>{const B=BULOSJ;B.vuelta(0);B.e.sector=0;B.e.ola=1;B.e.viva=true;avanza(.1);avanza(.7)}"); foto('93-mejora')
    for s in (2, 4): pg.evaluate("s=>{BULOSJ.vuelta(0,s);avanza(1.4);BULOSJ.e.inmune=9;avanza(4)}", s); foto(f'94-sector{s}')
    pg.evaluate("()=>{BULOSJ.onda();avanza(.35)}"); foto('94b-onda')
    pg.evaluate("()=>{BULOSJ.vuelta(0,5);avanza(1.8)}"); foto('95-entra'); pg.evaluate("()=>{BULOSJ.e.inmune=99;avanza(4.2)}"); foto('95b-fumigan')
    for i, n in enumerate(['chips', 'calor', 'punos', 'gps', 'grial', 'astral']): pg.evaluate("n=>{const B=BULOSJ;B.vuelta(0,5);avanza(2.7);B.e.inmune=99;B.e.jefe.orden=B.BULOS;B.e.jefe.n=n;B.grita(B.e.jefe);B.e.jefe.escudo=B.e.jefe.tope*.5+40;B.e.jefe.tope+=80;avanza(n===2?2:n===3?1.9:2.4)}", i + 1); foto(f'96-{n}')
    pg.evaluate("()=>{const B=BULOSJ;B.vuelta(0,5);avanza(2.7);B.e.jefe.escudo=1;avanza(1.6)}"); foto('97-expuesto'); pg.evaluate("()=>{BULOSJ.e.bat=80;BULOSJ.e.jefe.vida=1;avanza(.6)}"); foto('97b-cae') ; pg.evaluate("avanza(1.2)"); foto('97c-amigos'); pg.evaluate("avanza(3.5)"); foto('98-victoria')
    pg.evaluate("()=>{BULOSJ.vuelta(0,3);avanza(2);BULOSJ.acaba('derrota');avanza(2)}"); foto('99-derrota')
    print('bulos (vuelta, reacción, error): estado, batería, sector, jefe, racha, medallas')
    for v, re, er in [(0, .06, .02), (0, .14, .08), (0, .22, .2), (1, .1, .05), (3, .08, .03)]:
        for _ in range(3): print('B', v, re, er, pg.evaluate(ROBOT_BULOS, [v, re, er]))
    print('bulos sin tocar:', pg.evaluate("()=>{BULOSJ.vuelta(0);let s=0;while(BULOSJ.estado!=='derrota'&&s<200){avanza(.1);s+=.1;if(BULOSJ.estado==='hito'){avanza(.5);BULOSJ.monta()}}return [BULOSJ.estado,Math.round(s),BULOSJ.e.sector]}"))
    # Guerra de bolas: partidas simuladas entre dos jugadores automáticos. Tiene que empezar fácil, apretar después y no depender de una sola carta
    pg.evaluate("ve('bolas');avanza(3)"); foto('70b-bolas'); pct = lambda r, l, q=None, n=40: round(100 * pg.evaluate("([r,l,q,n])=>Array.from({length:n},()=>BOLAS.simula(r,l,1.2,q)).filter(x=>x.gana).length/n", [r, l, q, n]))
    # Nadie pega al fuerte desde fuera de su círculo, y los dos círculos son iguales
    fuera = pg.evaluate("""()=>{const B=BOLAS,mal=[];for(const l of [0,1])for(const k in B.CARTAS){const c=B.CARTAS[k];if(c.hechizo||c.muro)continue;for(const x of [15,46,100,154,185]){B.ronda(1);const e=B.e;e.rival=false;const u=B.saca(l,k,x,l?165:135);u.nace=0;const f=B.centro(1-l),b=e.bandos[1-l];let v=b.vida,llega=0;for(let i=0;i<30*25;i++){u.vida=c.vida;u.dormido=0;avanza(1/30);if(B.estado!=='juego'||e.bolas.some(q=>q.l===l)||b.vida<v){llega=1;const d=Math.hypot(u.x-f.x,u.y-f.y);if(d>=B.FUERTE.alcance)mal.push([k,l,x,Math.round(d)]);break}}if(!llega)mal.push([k,l,x,'no llega'])}}const a=B.centro(0),b=B.centro(1);return [mal,a.x===b.x&&a.y+b.y===300]}"""); print('bolas, pegan al fuerte desde fuera del círculo:', fuera); assert fuera == [[], True]
    curva = [pct(r, .65, n=150) for r in (0, 2, 5)]; print('bolas, % de victorias en rondas 1, 3 y 6:', curva); assert curva[0] >= 85 and 35 <= curva[2] <= 92
    # Mazos al azar: ninguna carta puede ganar siempre ni sobrar
    con = pg.evaluate("""()=>{const T=BOLAS.TODAS,g={},n={};for(let i=0;i<600;i++){const m=[...T].sort(()=>Math.random()-.5).slice(0,8),x=BOLAS.simula(5,.9,1.2,null,m);for(const k of m){n[k]=(n[k]||0)+1;g[k]=(g[k]||0)+x.gana}}return Object.fromEntries(T.map(k=>[k,Math.round(100*g[k]/n[k])]))}"""); print('bolas, % de victorias con cada carta:', con); assert min(con.values()) >= 38 and max(con.values()) <= 90
    q = pg.evaluate("()=>{BOLAS.ronda(0);BOLAS.e.rival=false;avanza(200);const a=[BOLAS.estado,BOLAS.e.prorroga];avanza(40);return [...a,BOLAS.estado]}"); print('bolas sin tocar, sin rival:', q); assert q == ['juego', True, 'derrota']
    q = pg.evaluate("()=>{BOLAS.ronda(0);let s=0;while(BOLAS.estado==='juego'&&s<260){avanza(.5);s+=.5}return [BOLAS.estado,s]}"); print('bolas sin tocar:', q); assert q[0] == 'derrota'
    # Misión del hotel
    pg.evaluate("HOTEL.noche(0);avanza(2.5)"); foto('30-hotel')
    pg.evaluate("()=>{HOTEL.noche(1);avanza(4);HOTEL.e.sergio.calma=0;HOTEL.e.sergio.nivel=.8;const [x,y]=HOTEL.cabeza('sergio'),[a,b]=HOTEL.mano();HOTEL.e.arma='zapatilla';HOTEL.pulsa(a,b-20);HOTEL.mueve(a+(a-x)/HOTEL.L.tiron,b-20+(b-y)/HOTEL.L.tiron)}"); foto('31-apunta')
    pg.evaluate("()=>{HOTEL.suelta();avanza(.16)}"); foto('32-vuela'); pg.evaluate("avanza(.2)"); foto('33-acierta')
    pg.evaluate("()=>{HOTEL.noche(1);for(const [q,p] of [['manza','calcetin'],['sergio','almohada']]){HOTEL.e[q].puesto=p;HOTEL.e[q].calma=9;HOTEL.e[q].nivel=0}avanza(.5);HOTEL.sorpresa('movil');avanza(.6)}"); foto('34-movil')
    pg.evaluate("HOTEL.noche(1);HOTEL.sorpresa('visita');avanza(.5)"); foto('35-toc'); pg.evaluate("avanza(1.3)"); foto('36-linterna'); pg.evaluate("HOTEL.pulsa(50,300);avanza(.3)"); foto('36b-pillado')
    pg.evaluate("()=>{HOTEL.noche(1);HOTEL.e.sergio.nivel=.9;HOTEL.sorpresa('monstruo');avanza(.6);const n=HOTEL.primerPlano().nariz;HOTEL.pulsa(n[0]+12,n[1]+34);avanza(.1)}"); foto('37-monstruo')
    pg.evaluate("HOTEL.noche(0);HOTEL.e.sorpresas=[];HOTEL.e.manza.nivel=HOTEL.e.sergio.nivel=0;HOTEL.e.manza.calma=HOTEL.e.sergio.calma=20;HOTEL.e.parpado=.8;HOTEL.e.tirado=true;avanza(.1)"); foto('38-parpados'); pg.evaluate("HOTEL.e.parpado=.999;avanza(.3)"); foto('39-frito')
    print('hotel (noche, reacción, puntería): estado, segundos, ruido, callados, sorpresas')
    for v, rea, err in [(0, .35, 14), (0, .55, 28), (0, .8, 40), (1, .35, 14), (1, .55, 28), (3, .35, 14), (3, .5, 24), (6, .3, 12)]:
        print(v, rea, err, [tuple(pg.evaluate(ROBOT_HOTEL, [v, rea, err, False])) for _ in range(4)])
    # Misión de esquí
    pg.evaluate("ESQUI.pista(0);avanza(1.4)"); foto('50-esqui')
    pg.evaluate("()=>{ESQUI.pista(1);const e=ESQUI.e;e.objetos=[];const [a,b]=ESQUI.bordes,m=(a+b)/2;let d=e.d+60;for(const [k,x] of [['pan',-50],['tortilla',40],['pizza',10],['cerveza',-60],['croissant',60],['manzana',-20],['rosquilla',50],['maiz',-50]])e.objetos.push({k,d:d+=24,x:m+x});e.vx=0;e.dedo={id:9,x0:0,y0:0,ex:m+40,x:0,t:9,mov:99,bajo:0};avanza(.25)}"); foto('51-comida')
    pg.evaluate("()=>{ESQUI.pista(1);const e=ESQUI.e;const [a,b]=ESQUI.bordes,m=(a+b)/2;e.objetos=[{k:'muro',d:e.d+24,x:0},{k:'puerta',d:e.d+100,x:m-30,hueco:54},{k:'puerta',d:e.d+200,x:m+30,hueco:54},{k:'pino',d:e.d+150,x:m-50},{k:'muneco',d:e.d+130,x:m+60},{k:'rampa',d:e.d+240,x:m-20}];ESQUI.salta();avanza(.3)}"); foto('52-muro')
    pg.evaluate("()=>{ESQUI.pista(1);const e=ESQUI.e;e.objetos=[];e.gluten=72;e.visitas=[0];e.prox=9;avanza(1.6);e.carga=60}"); foto('53-camarero'); pg.evaluate("()=>{ESQUI.pista(1);const e=ESQUI.e;const [a,b]=ESQUI.bordes,m=(a+b)/2;e.objetos=[{k:'muro',d:e.d+75,x:0},{k:'pino',d:e.d+150,x:m},{k:'pizza',d:e.d+220,x:m+8}];e.v=110;e.carga=100;avanza(.1)}"); foto('59-listo'); pg.evaluate("()=>{ESQUI.salta();avanza(.2);ESQUI.salta();avanza(.45)}"); foto('59b-turbo'); pg.evaluate("()=>{ESQUI.pista(1);const e=ESQUI.e;e.objetos=[];e.visitas=[0];e.prox=9;e.gluten=20;avanza(1.6)}"); pg.evaluate("()=>{const e=ESQUI.e;e.gluten=10;e.camarero.t=7;avanza(.55)}"); foto('53b-viene')
    pg.evaluate("()=>{ESQUI.pista(1);avanza(1);ESQUI.e.gluten=100;ESQUI.acaba('derrota');avanza(2.3)}"); foto('54-cabina'); pg.evaluate("avanza(1.05)"); foto('55-despega'); pg.evaluate("avanza(2)"); foto('56-derrota')
    pg.evaluate("()=>{ESQUI.pista(0);const e=ESQUI.e;e.d=e.largo-60;e.v=130;e.objetos=[];avanza(1.4)}"); foto('57-meta'); pg.evaluate("avanza(1.6)"); foto('58-victoria')
    print('esquí (pista, vista, error): estado, % recorrido, gluten, puertas, turbos, caídas, puntos')
    for v, vis, err in [(0, 170, .02), (0, 120, .1), (0, 80, .22), (1, 170, .02), (1, 120, .1), (3, 170, .02), (3, 120, .1), (5, 170, .02)]:
        print(v, vis, err, [tuple(pg.evaluate(ROBOT_ESQUI, [v, vis, err])) for _ in range(4)])
    pg.evaluate("()=>{ESQUI.pista(0);const e=ESQUI.e;e.objetos=[];e.visitas=[];e.aludes=[0];e.d=600;e.v=95;avanza(3)}"); foto('60-alud'); pg.evaluate("()=>{ESQUI.e.alud.lejos=40;avanza(.2)}"); foto('60b-alud')
    pg.evaluate("()=>{ESQUI.pista(0);const e=ESQUI.e;const [a,b]=ESQUI.bordes,m=(a+b)/2;e.aludes=[];e.visitas=[];e.objetos=[{k:'rampa',d:e.d+20,x:m},{k:'duda',d:e.d+190,x:m-40,real:'pizza'},{k:'duda',d:e.d+190,x:m+40,real:'maiz'},{k:'duda',d:e.d+130,x:m-40,real:'pizza'},{k:'duda',d:e.d+130,x:m+40,real:'maiz'}];e.v=95;avanza(.6);ESQUI.truco();avanza(.15)}"); foto('61-truco')
    pg.evaluate("()=>{ESQUI.revancha();ESQUI.e.carga=40;avanza(1.2)}"); foto('62-jefe'); pg.evaluate("avanza(4)"); foto('62b-lanza'); pg.evaluate("()=>{const j=ESQUI.e.jefe;let s=0;while(j.fase!=='embiste'&&s<12){avanza(.05);s+=.05}avanza(.5)}"); foto('62c-embiste')
    pg.evaluate("()=>{const e=ESQUI.e,j=e.jefe;e.gluten=10;e.caido=0;j.fase='lanza';j.t=0;j.dado=0;j.dist=30;j.x=e.x;j.vida=2;e.turbo=2;avanza(.6)}"); foto('62d-vence'); pg.evaluate("avanza(4)"); foto('62e-meta'); pg.evaluate("avanza(4)"); foto('62f-medallas')
    pg.evaluate("()=>{ESQUI.revancha();ESQUI.e.gluten=101;avanza(.1);avanza(5.5)}"); foto('63-derrota-jefe'); pg.evaluate('zonas.find(z=>z.principal).accion()'); print('revancha esquí:', pg.evaluate("ESQUI.estado==='juego'&&!!ESQUI.e.jefe"))
    print('esquí sin tocar:', pg.evaluate("()=>{ESQUI.pista(0);let s=0;while(ESQUI.estado==='juego'&&s<120){avanza(.1);s+=.1}return [ESQUI.estado,Math.round(100*ESQUI.e.d/ESQUI.e.largo)]}"))
    # Guías: cada elemento del juego tiene que estar explicado
    for m in ['bus', 'hotel', 'esqui', 'bolas', 'bulos']:
        faltan = pg.evaluate("m=>{const c=GUIAS[m].demos.flatMap(d=>d.k);return GUIAS[m].debe().filter(k=>!c.includes(k))}", m); print('guía', m, 'falta por explicar:', faltan); assert not faltan
        n = pg.evaluate("m=>{abreGuia(m);return GUIAS[m].demos.length}", m)
        for i in range(n):
            pg.evaluate("i=>{GUIA.pon(i)}", i); d = pg.evaluate("([m,i])=>GUIAS[m].demos[i].dur", [m, i]); pg.evaluate("s=>avanza(s)", d * .5); foto(f'6-{m}-{i}'); pg.evaluate("s=>avanza(s)", d * .35); foto(f'6-{m}-{i}b'); pg.evaluate("s=>avanza(s)", d * .2)
        pg.evaluate("ve('menu')")
    for n, js in [('70-carga', "HOTEL.noche(1);HOTEL.e.t=20;avanza(.1);HOTEL.e.sergio.calma=0;HOTEL.e.sergio.fase=0;HOTEL.e.sergio.nivel=.4;avanza(4.7)"), ('71-regalo', "HOTEL.noche(1);HOTEL.e.t=32;HOTEL.e.envios=[];HOTEL.e.sorpresas=[];avanza(1.5);HOTEL.regalo('orinal');avanza(1.1)"), ('72-sonambulo', "HOTEL.noche(1);HOTEL.e.t=32;HOTEL.e.envios=[];HOTEL.e.sorpresas=[];avanza(.1);HOTEL.sorpresa('sonambulo');avanza(3.5)"),
      ('73-entra', "HOTEL.noche(1);HOTEL.despierta();avanza(2)"), ('74-inspira', "HOTEL.noche(1);HOTEL.despierta();HOTEL.e.bocadillo=null;HOTEL.aFase('inspira');avanza(1.4)"), ('75-aguanta', "HOTEL.noche(1);HOTEL.despierta();HOTEL.e.bocadillo=null;HOTEL.aFase('aguanta');avanza(1.7)"), ('76-ruge', "HOTEL.noche(1);HOTEL.despierta();HOTEL.e.bocadillo=null;HOTEL.e.jefe.vida=5;HOTEL.aFase('ruge');avanza(1.75)"), ('77-plumas', "HOTEL.noche(1);HOTEL.despierta();HOTEL.e.bocadillo=null;HOTEL.aFase('muere');avanza(.5)")]:
        pg.evaluate(js); foto(n)
    pg.evaluate("HOTEL.noche(0);HOTEL.despierta();HOTEL.e.ruido=99.9;HOTEL.aFase('inspira');avanza(2.5)"); foto('80-derrota-jefe'); pg.evaluate('zonas.find(z=>z.principal).accion()'); print('revancha:', pg.evaluate("HOTEL.estado==='juego'&&!!HOTEL.e.jefe"))
    print('sin tocar:', pg.evaluate("()=>{HOTEL.noche(0);let s=0;while(HOTEL.estado==='juego'&&s<90){avanza(.1);s+=.1}return [HOTEL.estado,s.toFixed(1)]}"))
    pg.evaluate(ROBOT_HOTEL, [0, .3, 0, False]); pg.evaluate('avanza(1.6)'); foto('42-victoria'); pg.evaluate("ve('menu');avanza(1)"); foto('0-menu')
    pg.set_viewport_size({'width': 375, 'height': 553}); pg.wait_for_timeout(100); pg.evaluate("avanza(.1)"); foto('40-menu-corto'); pg.evaluate("HOTEL.noche(0);avanza(3)"); foto('41-hotel-corto'); pg.evaluate("HOTEL.noche(1);HOTEL.despierta();HOTEL.e.bocadillo=null;HOTEL.aFase('aguanta');avanza(1.2)"); foto('78-jefe-corto'); pg.evaluate("ESQUI.pista(1);avanza(3)"); foto('43-esqui-corto'); pg.evaluate('ESQUI.revancha();avanza(3)'); foto('44-jefe-corto'); pg.evaluate("BULOSJ.vuelta(0,5);avanza(5)"); foto('45-senor-corto')
    # Cada misión tiene que llegar a su pantalla de victoria y sumar los puntos una sola vez
    pg.set_viewport_size({'width': 390, 'height': 844}); pg.wait_for_timeout(100)
    GANA = {'bus': "()=>{const J=PRUEBA_BUS;for(let k=0;k<20;k++){J.viaje(0);for(let i=0;i<13000&&J.estado==='juego';i++){const a=J.piloto();if(a==='salta')J.salta();else if(a==='agacha')J.agachate();else if(a==='atras')J.vuelve();avanza(1/120)}if(J.estado==='subiendo')break}avanza(4)}",
        'esqui': "()=>{ESQUI.pista(0);ESQUI.revancha();avanza(2);const e=ESQUI.e,j=e.jefe;e.gluten=10;j.fase='lanza';j.t=0;j.dado=0;j.dist=30;j.x=e.x;j.vida=2;e.turbo=2;avanza(9)}", 'bulos': "()=>{BULOSJ.vuelta(0,5);avanza(3);BULOSJ.acaba('victoria');avanza(5)}"}
    GANA['bolas'] = "()=>{BOLAS.ronda(0);avanza(3);BOLAS.e.bandos[1].vida=0;BOLAS.acaba(true);avanza(5)}"
    for m, obj, fin in [('bus', 'PRUEBA_BUS', 'victoria'), ('esqui', 'ESQUI', 'meta'), ('bulos', 'BULOSJ', 'victoria'), ('bolas', 'BOLAS', 'victoria')]:
        pg.evaluate(GANA[m]); a = pg.evaluate(f'{obj}.puntos'); est = pg.evaluate(f'{obj}.estado'); pg.evaluate('avanza(5);pinta()'); b = pg.evaluate(f'{obj}.puntos'); n = pg.evaluate('zonas.length'); print('victoria', m, est, a, b, 'botones', n); assert est == fin and a == b and n >= 2
    r = pg.evaluate(ROBOT_HOTEL, [0, .3, 0, False]); a = pg.evaluate('HOTEL.puntos'); pg.evaluate('avanza(6);pinta()'); print('victoria hotel', r[0], a); assert r[0] == 'victoria' and a == pg.evaluate('HOTEL.puntos')
    # En horizontal y en pantallas pequeñas, los botones del cartel tienen que caber
    for w, h in [(844, 390), (667, 375), (375, 553), (320, 568)]:
        pg.set_viewport_size({'width': w, 'height': h}); pg.wait_for_timeout(100); pg.evaluate(GANA['esqui']); pg.evaluate('pinta()'); fuera = pg.evaluate('zonas.filter(z=>z.y+z.h>H+4||z.x<-4||z.x+z.w>W+4).length'); print('botones fuera de la pantalla', w, h, fuera, pg.evaluate('zonas.length')); assert not fuera and pg.evaluate('zonas.length') > 1
    pg.set_viewport_size({'width': 390, 'height': 844})
    # Partida real con toques: arranque, sonido, pausa y cambio de misión
    pg2 = nav.new_page(viewport={'width': 390, 'height': 700}, has_touch=True); pg2.on('pageerror', lambda x: errores.append(str(x)))
    pg2.add_init_script("localStorage.setItem('bus.estilo','pixel')"); pg2.goto(url); pg2.wait_for_function('window.LISTO'); pg2.wait_for_timeout(400)
    def toca(pred):
        z = pg2.evaluate("i=>{const z=zonas[i];return [(z.x+z.w/2)*escala,(z.y+z.h/2)*escala]}", pred); pg2.touchscreen.tap(*z); pg2.wait_for_timeout(300)
    toca(2); pg2.wait_for_timeout(900); print('bus:', pg2.evaluate("escena===ESCENAS.bus&&PRUEBA_BUS.e.d>30"));
    pg2.evaluate("PRUEBA_BUS.e.lista=[];PRUEBA_BUS.e.plataformas=[];PRUEBA_BUS.e.parado=0"); pg2.touchscreen.tap(200, 560); pg2.wait_for_timeout(120); a = pg2.evaluate("PRUEBA_BUS.e.apoyo===null"); pg2.wait_for_timeout(900); pg2.mouse.move(200, 500); pg2.mouse.down(); pg2.mouse.move(200, 560, steps=3); pg2.wait_for_timeout(150); print('gestos: salta', a, 'agacha', pg2.evaluate("PRUEBA_BUS.e.agacha>0&&PRUEBA_BUS.e.apoyo===0")); pg2.mouse.up()
    pg2.locator('#pausa').tap(); pg2.wait_for_timeout(200); print('pausa:', pg2.evaluate('pausado'))
    toca(1); print('guía en pausa:', pg2.evaluate("escena===ESCENAS.guia")); toca(0); print('vuelve a la pausa:', pg2.evaluate("escena===ESCENAS.bus&&pausado"))
    toca(2); toca(1); print('guía desde el menú:', pg2.evaluate("escena===ESCENAS.guia")); toca(0)
    toca(6); pg2.mouse.move(200, 500); pg2.mouse.down(); pg2.mouse.move(250, 500, steps=4); pg2.wait_for_timeout(500); pg2.mouse.up(); x = pg2.evaluate("ESQUI.e.x-(ESQUI.bordes[0]+ESQUI.bordes[1])/2"); pg2.touchscreen.tap(200, 500); pg2.wait_for_timeout(150); print('esquí: gira', x > 5, 'salta', pg2.evaluate("ESQUI.e.saltado")); pg2.evaluate("ve('menu')"); pg2.wait_for_timeout(200)
    toca(4); print('hotel:', pg2.evaluate("escena===ESCENAS.hotel")); c = pg2.evaluate("HOTEL.mano().map(v=>v*escala)"); m = pg2.evaluate("(()=>{const [x,y]=HOTEL.cabeza('manza'),[a,b]=HOTEL.mano();return [(a-x)/HOTEL.L.tiron*escala,(b-y)/HOTEL.L.tiron*escala]})()")
    pg2.mouse.move(*c); pg2.mouse.down(); pg2.mouse.move(c[0] + m[0], c[1] + m[1], steps=5); pg2.mouse.up(); pg2.wait_for_timeout(900); print('tiro real:', pg2.evaluate("[HOTEL.e.tirado,HOTEL.e.callados]"))
    # Menú con la pantalla de un iPhone: arrastrar desplaza y no abre misiones; tocar sí las abre
    pg3 = nav.new_context(viewport={'width': 390, 'height': 760}, device_scale_factor=3, has_touch=True).new_page(); pg3.on('pageerror', lambda x: errores.append(str(x))); pg3.goto(url); pg3.wait_for_function('window.LISTO'); pg3.wait_for_timeout(300); cdp = pg3.context.new_cdp_session(pg3)
    def arrastra(y0, y1):
        P = lambda y: [{'x': 195, 'y': y}]; cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': P(y0)})
        for i in range(1, 9): cdp.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': P(y0 + (y1 - y0) * i / 8)}); pg3.wait_for_timeout(16)
        cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []}); pg3.wait_for_timeout(1200)
    for y0, y1, llega in [(560, 200, 'ESCENAS.menu.desplazado>30'), (300, 316, 'true'), (250, 640, 'ESCENAS.menu.desplazado<1')]:
        arrastra(y0, y1); ok = pg3.evaluate(f'[escena===ESCENAS.menu,{llega}]'); print('menú, arrastrar', y0, y1, ok); assert all(ok)
    z = pg3.evaluate('(()=>{const z=zonas.filter(z=>z.h===88)[1];return [(z.x+z.w/2)*escala,(z.y+z.h/2)*escala]})()'); pg3.touchscreen.tap(*z); pg3.wait_for_timeout(300); ok = pg3.evaluate('escena===ESCENAS.hotel'); print('menú, tocar abre la misión:', ok); assert ok
    # Duelo entre dos móviles: dos páginas unidas por un canal local que imita al servicio, sin salir a internet
    FALSO = """(id)=>{localStorage.setItem('bus.duelo.id',id);localStorage.setItem('bus.duelo.quien',id==='a1'?'manza':'alberto');window.SERVIDOR_PRUEBA={url:'ws://prueba',clave:'x'};
      window.WebSocket=class{constructor(){this.c=new BroadcastChannel('nieve');this.c.onmessage=m=>{const d=JSON.parse(m.data);if(this.t===d.topic&&this.onmessage)this.onmessage(m)};setTimeout(()=>this.onopen&&this.onopen(),5)}
        send(x){const d=JSON.parse(x);if(d.event==='broadcast')return void this.c.postMessage(x);if(d.event==='phx_join')this.t=d.topic;setTimeout(()=>this.onmessage&&this.onmessage({data:JSON.stringify({event:'phx_reply',topic:d.topic,payload:{status:'ok'}})}),5)}close(){this.c.close()}}}"""
    ctx = nav.new_context(viewport={'width': 390, 'height': 844}, has_touch=True); da, db = ctx.new_page(), ctx.new_page()
    for h, q in ((da, 'a1'), (db, 'b2')): h.on('pageerror', lambda x: errores.append(str(x))); h.add_init_script(f"({FALSO})('{q}')"); h.goto(url + '?prueba&duelo=12345'); h.wait_for_function('window.LISTO')
    for h in (da, db): h.wait_for_function('DUELO.sala&&DUELO.sala.amigo')
    for h in (db, da): h.evaluate("()=>{pinta();zonas.find(z=>z.principal).accion()}")
    da.wait_for_function('BOLAS.partida.viva'); da.evaluate('avanza(.1)'); db.wait_for_function('BOLAS.partida.viva')
    GIRO = "()=>{const e=BOLAS.e;return e.tropas.map(u=>[u.id,u.k,u.l,Math.round(u.x),Math.round(u.y)])}"
    da.evaluate("()=>{BOLAS.e.bandos.forEach(b=>b.choco=10);avanza(.3)}"); db.wait_for_function('BOLAS.e.bandos[0].choco>9'); ks = db.evaluate("()=>{const m=BOLAS.e.bandos[0].cola,i=m.findIndex(k=>!BOLAS.CARTAS[k].hechizo),k=m[i];return [k,BOLAS.pone(i,60,220),BOLAS.e.duo.pend.length]}")
    da.wait_for_function('BOLAS.e.duo.cartas.length'); da.evaluate('avanza(.3)'); db.wait_for_function('!BOLAS.e.duo.pend.length'); x, y = da.evaluate(GIRO), db.evaluate(GIRO); print('duelo, carta del otro:', ks, x, y); assert ks[1:] == [True, 1] and len(x) == len(y) == 1 and x[0][:3] == [y[0][0], ks[0], 1] and y[0][2] == 0 and abs(200 - x[0][3] - y[0][3]) < 12 and abs(300 - x[0][4] - y[0][4]) < 12
    db.evaluate("BOLAS.acaba(true)"); assert db.evaluate("BOLAS.estado") == 'juego'      # solo decide el que manda
    da.evaluate("BOLAS.acaba(true)"); db.wait_for_function("BOLAS.estado==='derrota'"); m = [h.evaluate('DUELO.sala.m') for h in (da, db)]; print('duelo, marcador:', m); assert m == [[1, 0], [0, 1]]
    mal = db.evaluate("()=>{const P=BOLAS.partida;return [null,{},{p:1,ep:1,s:1,a:0,i:1,id:1,b:[],u:[],f:[]}].map(x=>!P.valida(x)).concat(!P.entiende(['x']))}"); assert mal == [True] * 4
    for h in (da, db): h.evaluate("()=>{avanza(3);pinta();zonas.find(z=>z.principal).accion()}")
    da.wait_for_function('BOLAS.partida.viva&&BOLAS.e.duo.n===2'); da.evaluate('avanza(.1)'); db.wait_for_function('BOLAS.partida.viva&&BOLAS.e.duo.n===2')
    db.evaluate('DUELO.sal()'); da.wait_for_function('DUELO.ausente()'); da.evaluate('avanza(.2)'); assert da.evaluate('BOLAS.e.rival') is True; ctx.close()
    # Guerra de bolas con el dedo: arrastrar una carta la pone, soltarla en la mano la devuelve y en campo rival cae en la mitad propia
    pg3.evaluate("()=>{BOLAS.ronda(0);BOLAS.e.rival=false;BOLAS.e.bandos[0].choco=10}"); pg3.wait_for_timeout(200)
    def carta(i, x, y):
        a, b = pg3.evaluate("([i,x,y])=>{const m=BOLAS.L.m[i];return [[(m.x+m.w/2)*escala,(m.y+m.h/2)*escala],[BOLAS.px(x)*escala,(BOLAS.py(y)+20)*escala]]}", [i, x, y]); P = lambda f: [{'x': a[0] + (b[0] - a[0]) * f, 'y': a[1] + (b[1] - a[1]) * f}]
        cdp.send('Input.dispatchTouchEvent', {'type': 'touchStart', 'touchPoints': P(0)}); [cdp.send('Input.dispatchTouchEvent', {'type': 'touchMove', 'touchPoints': P(k / 8)}) for k in range(1, 9)]; cdp.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []}); pg3.wait_for_timeout(120)
        return pg3.evaluate("[BOLAS.e.jugadas,BOLAS.e.tropas.length?Math.round(BOLAS.e.tropas.at(-1).y):0]")
    pg3.evaluate("BOLAS.e.bandos[0].cola=['manza','fran','david','sergio','alberto','muneco','alud','camarero']"); r = [carta(0, 46, 220), carta(1, 154, 60)]; print('bolas, arrastrar cartas:', r); assert r[0][0] == 1 and abs(r[0][1] - 220) < 14 and r[1][0] == 2 and r[1][1] > 140
    z = pg3.evaluate("(()=>{const m=BOLAS.L.m[2];return [(m.x+m.w/2)*escala,(m.y+m.h/2)*escala,BOLAS.px(100)*escala,BOLAS.py(230)*escala]})()"); pg3.touchscreen.tap(z[0], z[1]); pg3.wait_for_timeout(80); el = pg3.evaluate('BOLAS.e.elegida'); pg3.evaluate('BOLAS.e.bandos[0].choco=10'); pg3.touchscreen.tap(z[2], z[3]); pg3.wait_for_timeout(120); r = [el, pg3.evaluate('BOLAS.e.jugadas')]; print('bolas, tocar carta y tocar campo:', r); assert r == [2, 3]
    # Elegir mazo: se quita una carta, no deja jugar con siete, se pone otra, se guarda y se juega con ella
    pg3.evaluate("()=>{ve('bolas')}"); pg3.wait_for_timeout(150); m0 = pg3.evaluate('[BOLAS.estado,BOLAS.mazo.length]')
    def toca3(expr): q = pg3.evaluate(f"(()=>{{const z={expr};return [(z.x+z.w/2)*escala,(z.y+z.h/2)*escala]}})()"); pg3.touchscreen.tap(*q); pg3.wait_for_timeout(120)
    toca3("zonas[BOLAS.TODAS.indexOf('manza')]"); toca3("zonas[BOLAS.TODAS.length]"); m1 = pg3.evaluate('[BOLAS.estado,BOLAS.mazo.length]'); toca3("zonas[BOLAS.TODAS.indexOf('tiopaco')]"); toca3("zonas[BOLAS.TODAS.indexOf('alud')]"); m2 = pg3.evaluate("[BOLAS.mazo.length,BOLAS.mazo.includes('tiopaco'),lee('bolas.mazo').split(',').length]"); toca3("zonas.find(z=>z.principal)"); m3 = pg3.evaluate("[BOLAS.estado,BOLAS.e.bandos[0].cola.includes('tiopaco'),BOLAS.e.bandos[0].cola.includes('manza')]")
    print('bolas, elegir mazo:', m0, m1, m2, m3); assert m0 == ['mazo', 8] and m1 == ['mazo', 7] and m2 == [8, True, 8] and m3 == ['juego', True, False]
    # Iglú: guarda a dos, no a tres, los cura, y los suelta cuando llega un rival o cuando cae
    r = pg.evaluate("""()=>{const B=BOLAS;B.ronda(0);const e=B.e;e.rival=false;const s=(l,k,x,y)=>{const u=B.saca(l,k,x,y);u.nace=0;return u};const I=s(0,'iglu',46,220),a=s(0,'sergio',40,226),b=s(0,'manza',52,226),c=s(0,'david',46,230);a.vida=300;avanza(2);
      const q=[I.dentro.length,a.vida>300,B.e.tropas.includes(c)];s(1,'pelayo',46,186);avanza(.2);q.push(I.dentro.length,B.e.tropas.includes(a)&&B.e.tropas.includes(b),a.animo>0);
      const J=s(0,'iglu',154,225),d=s(0,'fran',154,232);avanza(.2);q.push(J.dentro.length);J.vida=0;avanza(.1);q.push(B.e.tropas.includes(d));return q}"""); print('iglú:', r); assert r == [2, True, True, 0, True, True, 1, True]
    # Sin 3D, la guerra de bolas tiene su dibujo en 2D de reserva: pinta todas las cartas, estados y guías. El resto sigue en pixel
    r = pg.evaluate("""()=>{estilo='pixel';ve('bolas');pinta();const a=[bonito(),pantalla.width===W];estilo='dibujo';pinta();a.push(bonito(),pantalla.width>=W*2);
      BOLAS.ronda(2);BOLAS.e.rival=false;for(const l of [0,1])for(const k in BOLAS.CARTAS)BOLAS.saca(l,k,20+Math.random()*160,l?100:200);for(let i=0;i<90;i++){avanza(.1);pinta()}
      for(const q of [true,false]){BOLAS.ronda(1);BOLAS.acaba(q);for(let i=0;i<20;i++){avanza(.2);pinta()}}
      ve('guia','bolas',()=>ve('menu'));for(let i=0;i<GUIAS.bolas.demos.length;i++){GUIA.pon(i);for(let j=0;j<8;j++){avanza(.5);pinta()}}
      for(const m of ['menu','bus','hotel','esqui','bulos']){ve(m);pinta();a.push(bonito()||pantalla.width!==W)}cambiaEstilo();a.push(estilo);estilo='pixel';return a}"""); print('sin 3D:', r); assert r == [False, True, True, True, False, False, False, False, False, 'dibujo']
    # Sonido: al ir a segundo plano se cierra y el primer toque estrena otro; si se queda parado, también se recupera
    pg2.evaluate("ve('menu')"); print('sonido en marcha:', pg2.evaluate('Musica.estado')); OCULTA = "v=>{Object.defineProperty(document,'hidden',{value:v,configurable:true});document.dispatchEvent(new Event('visibilitychange'))}"
    pg2.evaluate(OCULTA, True); print('en segundo plano:', pg2.evaluate('Musica.estado')); pg2.evaluate(OCULTA, False); pg2.touchscreen.tap(195, 12); pg2.wait_for_timeout(400); est = pg2.evaluate('Musica.estado'); print('tras volver y tocar:', est); assert est == 'running'
    pg2.locator('#sonido').tap(); pg2.wait_for_timeout(200); pg2.locator('#sonido').tap(); pg2.wait_for_timeout(400); est = pg2.evaluate('Musica.estado'); print('apagar y encender:', est); assert est == 'running'
    # Estilo 3D: un solo botón en el menú lo cambia en todo el juego y se guarda. Cada misión carga su pintor, espera a que llegue y pinta sus escenas y sus guías
    nav3 = p.chromium.launch(args=['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist']); pg4 = nav3.new_page(viewport={'width': 390, 'height': 700}); pg4.on('pageerror', lambda x: errores.append('3D: ' + str(x))); pg4.on('console', lambda m: m.type == 'warning' and 'Sin 3D' in m.text and errores.append('3D: ' + m.text)); pg4.set_default_timeout(400000)
    pg4.goto(pg.url.split('?')[0] + '?prueba&tres'); pg4.wait_for_function('window.LISTO'); assert pg4.evaluate("document.querySelectorAll('script[src*=three]').length") == 0
    foto4 = lambda n: (pg4.evaluate('pinta()'), pg4.screenshot(path=str(sal / f'{n}.png'))); BOTON = "zonas.find(z=>z.accion===cambiaEstilo).accion()"
    r = pg4.evaluate(f"()=>{{ve('menu');pinta();const a=[bonito(),pantalla.width===W];{BOTON};pinta();a.push(bonito(),pantalla.width>=W*2,lee('estilo'));{BOTON};pinta();a.push(bonito(),lee('estilo'));{BOTON};pinta();return a}}"); print('botón de estilo:', r); assert r == [False, True, True, True, 'dibujo', False, 'pixel']
    pg4.wait_for_function("(pinta(),D3.taller&&Object.keys(PINTOR_MENU.fotos).length>8)"); foto4('d0-menu'); pg4.evaluate("ve('carga')"); foto4('d0-carga')
    ESCENAS3 = {'bus': ["()=>{const J=PRUEBA_BUS;J.viaje(1);avanza(3)}", "()=>{const J=PRUEBA_BUS;J.viaje(1);J.e.lista=[];J.e.d=J.e.largo-2;J.e.selfis=[];avanza(2)}"], 'hotel': ["()=>{HOTEL.noche(1);avanza(4)}", "()=>{HOTEL.noche(1);HOTEL.sorpresa('sonambulo');avanza(3)}", "()=>{HOTEL.noche(0);avanza(1);HOTEL.despierta();HOTEL.aFase('ruge');avanza(1.4)}"],
        'esqui': ["()=>{ESQUI.pista(1);avanza(5)}", "()=>{ESQUI.revancha();avanza(4)}", "()=>{ESQUI.pista(1);avanza(1);ESQUI.acaba('derrota');avanza(3.3)}", "()=>{ESQUI.pista(1);avanza(1);ESQUI.acaba('meta');avanza(4)}"], 'bulos': ["()=>{BULOSJ.vuelta(0,4);avanza(5)}", "()=>{BULOSJ.vuelta(0,5);avanza(5)}", "()=>{BULOSJ.vuelta(0,5);avanza(3);BULOSJ.acaba('victoria');avanza(5)}"], 'bolas': []}
    for m, l in ESCENAS3.items():
        espera = pg4.evaluate("m=>{ve(m);pinta();const a=t;avanza(1);return m==='bolas'||D3.pintor(m)||t===a}", m); assert espera, m; pg4.wait_for_function("m=>D3.pintor(m)", arg=m)
        for i, js in enumerate(l): pg4.evaluate(js); pg4.evaluate("for(let i=0;i<10;i++){avanza(.05);pinta()}"); foto4(f'd-{m}-{i}')
        n = pg4.evaluate("m=>{ve('guia',m,()=>ve('menu'));for(let i=0;i<GUIAS[m].demos.length;i++){GUIA.pon(i);for(let j=0;j<4;j++){avanza(GUIAS[m].demos[i].dur*.24);pinta()}}return GUIAS[m].demos.length}", m); print('3D', m, 'escenas de guía:', n, 'falla:', pg4.evaluate('D3.falla')); assert not pg4.evaluate('D3.falla')
    r = pg4.evaluate("""()=>{ve('bolas');pinta();const T=BOLAS.pintor.tres;for(let i=0;i<26;i++)T.prepara();const a=[Object.keys(T.retratos).length>=22];BOLAS.ronda(1);BOLAS.e.rival=false;for(const l of [0,1])for(const k in BOLAS.CARTAS)BOLAS.saca(l,k,20+Math.random()*160,l?100:200);
      for(let i=0;i<14;i++){avanza(.35);pinta()}a.push(T.info.render.triangles>1e5);BOLAS.e.bandos[1].vida=0;BOLAS.acaba(true);for(let i=0;i<4;i++){avanza(.6);pinta()}
      ve('bus');avanza(1);pinta();a.push(bonito());for(let i=0;i<3;i++)D3.baja();a.push(D3.falla);pinta();avanza(1);pinta();a.push(bonito(),pantalla.width===W);ve('menu');pinta();return a}"""); print('3D, y si el móvil va lento, pixel:', r); assert r == [True, True, True, True, False, True]; nav3.close()
    print('errores:', errores); assert not errores; nav.close()
