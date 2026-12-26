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
 for (let i = 0; i < 120*120 && S.estado === 'juego'; i++) { avanza(1/120); const e = S.e; if (e.caido > .945) c.pinos++; if ((espera -= 1/120) > 0) continue; espera = .1; const [a, b] = S.bordes;
  const cerca = e.objetos.filter(o => !o.hecho && o.d > e.d - 4 && o.d < e.d + vista); let mejor = 1e9, mx = e.x;
  for (let x = a; x <= b; x += 5) { let k = Math.abs(x - e.x) * .012; for (const o of cerca) { const dx = Math.abs(o.x + (o.vx || 0) * (o.d - e.d) / 110 - x), u = 1.2 - (o.d - e.d) / vista; if (o.k === 'puerta') k += dx < o.hueco / 2 - 6 ? -2 * u : 0; else if (o.k === 'pino' || o.k === 'muneco') k += dx < 20 ? 9 * u : 0; else if (o.k === 'rampa' || o.k === 'muro') k += 0; else { const g = S.COMIDA[o.k].g; k += dx < 21 ? g / 4 * u : 0; } } if (k < mejor) { mejor = k; mx = x; } }
  if (Math.random() < error) mx = a + Math.random() * (b - a); e.dedo = { id: 9, x0: 0, y0: 0, ex: mx, x: 0, t: 9, mov: 99, bajo: 0 };
  if (cerca.some(o => o.k === 'muro' && o.d - e.d < e.v * .2) && e.z <= 0 && Math.random() > error) S.salta(); if (e.camarero && e.camarero.viene && e.camarero.dist > 0 && e.camarero.dist < 34 && e.z <= 0 && Math.random() > error * 3) S.salta(); if (e.z > 0 && e.gluten > 35 && e.vz < 0) S.salta(); }
 return [S.estado, Math.round(100 * S.e.d / S.e.largo), Math.round(S.e.gluten), S.e.puertas, S.e.pedos, c.pinos, S.puntos]; }"""
# Jugador automático del hotel: "reac" = segundos entre decisiones, "error" = píxeles de mala puntería.
ROBOT_HOTEL = """([noche, reac, error]) => { const H = HOTEL; H.noche(noche); let espera = 0; const ruidoso = {}; const az = () => (Math.random() + Math.random() - 1) * error;
 const cuenta = { movil: 0, visita: 0, monstruo: 0, pillado: 0, frito: 0 }; let ult = null, fr = false;
 for (let i = 0; i < 120*120 && H.estado === 'juego'; i++) { avanza(1/120); const e = H.e, ev = e.evento; if (ev && ev !== ult) { cuenta[ev.tipo]++; } if (ev && ev.fase === 'pillado' && ev.t < .009) cuenta.pillado++; ult = ev; if (e.frito && !fr) cuenta.frito++; fr = e.frito;
  if (ev && ev.tipo === 'monstruo' && e.dedo) { const n = H.primerPlano().nariz; const v = 1.4 / reac / 120 * 6; H.mueve(e.dedo.x + (n[0] - e.dedo.x) * Math.min(1, v), e.dedo.y + (n[1] + 20 - e.dedo.y) * Math.min(1, v)); }
  if ((espera -= 1/120) > 0) continue; espera = reac;
  if (ev && ev.tipo === 'visita') { if (ev.fase === 'aviso' && ev.t < reac) {} continue; }
  if (ev && ev.tipo === 'monstruo') { if (!e.dedo) H.pulsa(H.L.x + 100, H.L.suelo - 10); continue; }
  if (e.frito || e.parpado > .62) { H.pulsa(H.L.x + 60, H.L.suelo - 30); H.mueve(H.L.x + 60, H.L.suelo - 70); H.suelta(); continue; }
  if (ev && ev.tipo === 'movil') { H.pulsa(ev.x + az(), ev.y + az()); if (e.dedo) H.suelta(); continue; }
  const q = e.manza.nivel > e.sergio.nivel ? 'manza' : 'sergio'; if (e[q].nivel < .2 || e.vuelan.length) continue;
  const k = ['calcetin', 'zapatilla', 'almohada'].find(k => e.armas[k] <= 0); if (!k) continue; e.arma = k;
  const [x, y] = H.cabeza(q), [mx, my] = H.mano(), dx = (mx - x + az()) / H.L.tiron, dy = (my - y + az()) / H.L.tiron; H.pulsa(mx, my); H.mueve(mx + dx, my + dy); H.suelta(); }
 return [H.estado, +H.e.t.toFixed(0), Math.round(H.e.ruido), H.e.callados, JSON.stringify(cuenta).replace(/["{}]/g, '')]; }"""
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
    pg.evaluate("ve('menu');avanza(.5)"); foto('20-menu-horizontal'); pg.evaluate('HOTEL.noche(0);avanza(4)'); foto('21-hotel-horizontal'); pg.evaluate('ESQUI.pista(1);avanza(2.6)'); foto('22-esqui-horizontal')
    pg.set_viewport_size({'width': 390, 'height': 844}); pg.wait_for_timeout(100)
    # Misión del hotel
    pg.evaluate("HOTEL.noche(0);avanza(2.5)"); foto('30-hotel')
    pg.evaluate("()=>{HOTEL.noche(1);avanza(4);HOTEL.e.sergio.calma=0;HOTEL.e.sergio.nivel=.8;const [x,y]=HOTEL.cabeza('sergio'),[a,b]=HOTEL.mano();HOTEL.e.arma='zapatilla';HOTEL.pulsa(a,b-20);HOTEL.mueve(a+(a-x)/HOTEL.L.tiron,b-20+(b-y)/HOTEL.L.tiron)}"); foto('31-apunta')
    pg.evaluate("()=>{HOTEL.suelta();avanza(.16)}"); foto('32-vuela'); pg.evaluate("avanza(.2)"); foto('33-acierta')
    pg.evaluate("()=>{HOTEL.noche(1);for(const [q,p] of [['manza','calcetin'],['sergio','almohada']]){HOTEL.e[q].puesto=p;HOTEL.e[q].calma=9;HOTEL.e[q].nivel=0}avanza(.5);HOTEL.sorpresa('movil');avanza(.6)}"); foto('34-movil')
    pg.evaluate("HOTEL.noche(1);HOTEL.sorpresa('visita');avanza(.5)"); foto('35-toc'); pg.evaluate("avanza(1.3)"); foto('36-linterna'); pg.evaluate("HOTEL.pulsa(50,300);avanza(.3)"); foto('36b-pillado')
    pg.evaluate("()=>{HOTEL.noche(1);HOTEL.e.sergio.nivel=.9;HOTEL.sorpresa('monstruo');avanza(.6);const n=HOTEL.primerPlano().nariz;HOTEL.pulsa(n[0]+12,n[1]+34);avanza(.1)}"); foto('37-monstruo')
    pg.evaluate("HOTEL.noche(0);HOTEL.e.sorpresas=[];HOTEL.e.manza.nivel=HOTEL.e.sergio.nivel=0;HOTEL.e.manza.calma=HOTEL.e.sergio.calma=20;HOTEL.e.parpado=.8;HOTEL.e.tirado=true;avanza(.1)"); foto('38-parpados'); pg.evaluate("HOTEL.e.parpado=.999;avanza(.3)"); foto('39-frito')
    print('hotel (noche, reacción, puntería): estado, segundos, ruido, callados, sorpresas')
    for v, rea, err in [(0, .4, 14), (0, .7, 30), (0, 1.0, 45), (1, .4, 14), (1, .7, 30), (3, .4, 14), (3, .7, 30), (6, .35, 14)]:
        print(v, rea, err, [tuple(pg.evaluate(ROBOT_HOTEL, [v, rea, err])) for _ in range(4)])
    # Misión de esquí
    pg.evaluate("ESQUI.pista(0);avanza(1.4)"); foto('50-esqui')
    pg.evaluate("()=>{ESQUI.pista(1);const e=ESQUI.e;e.objetos=[];const [a,b]=ESQUI.bordes,m=(a+b)/2;let d=e.d+60;for(const [k,x] of [['pan',-50],['tortilla',40],['pizza',10],['cerveza',-60],['croissant',60],['manzana',-20],['rosquilla',50],['maiz',-50]])e.objetos.push({k,d:d+=24,x:m+x});e.vx=0;e.dedo={id:9,x0:0,y0:0,ex:m+40,x:0,t:9,mov:99,bajo:0};avanza(.25)}"); foto('51-comida')
    pg.evaluate("()=>{ESQUI.pista(1);const e=ESQUI.e;const [a,b]=ESQUI.bordes,m=(a+b)/2;e.objetos=[{k:'muro',d:e.d+24,x:0},{k:'puerta',d:e.d+100,x:m-30,hueco:54},{k:'puerta',d:e.d+200,x:m+30,hueco:54},{k:'pino',d:e.d+150,x:m-50},{k:'muneco',d:e.d+130,x:m+60},{k:'rampa',d:e.d+240,x:m-20}];ESQUI.salta();avanza(.3)}"); foto('52-muro')
    pg.evaluate("()=>{ESQUI.pista(1);const e=ESQUI.e;e.objetos=[];e.gluten=72;e.visitas=[0];e.prox=9;avanza(1.6);ESQUI.salta();avanza(.3);ESQUI.salta();avanza(.1)}"); foto('53-camarero'); pg.evaluate("()=>{const e=ESQUI.e;e.gluten=10;e.camarero.t=7;avanza(.55)}"); foto('53b-viene')
    pg.evaluate("()=>{ESQUI.pista(1);avanza(1);ESQUI.e.gluten=100;ESQUI.acaba('derrota');avanza(2.3)}"); foto('54-cabina'); pg.evaluate("avanza(1.05)"); foto('55-despega'); pg.evaluate("avanza(2)"); foto('56-derrota')
    pg.evaluate("()=>{ESQUI.pista(0);const e=ESQUI.e;e.d=e.largo-60;e.v=130;e.objetos=[];avanza(1.4)}"); foto('57-meta'); pg.evaluate("avanza(1.6)"); foto('58-victoria')
    print('esquí (pista, vista, error): estado, % recorrido, gluten, puertas, pedos, caídas, puntos')
    for v, vis, err in [(0, 170, .02), (0, 120, .1), (0, 80, .22), (1, 170, .02), (1, 120, .1), (3, 170, .02), (3, 120, .1), (5, 170, .02)]:
        print(v, vis, err, [tuple(pg.evaluate(ROBOT_ESQUI, [v, vis, err])) for _ in range(4)])
    print('esquí sin tocar:', pg.evaluate("()=>{ESQUI.pista(0);let s=0;while(ESQUI.estado==='juego'&&s<120){avanza(.1);s+=.1}return [ESQUI.estado,Math.round(100*ESQUI.e.d/ESQUI.e.largo)]}"))
    # Guías: cada elemento del juego tiene que estar explicado
    for m in ['bus', 'hotel', 'esqui']:
        faltan = pg.evaluate("m=>{const c=GUIAS[m].demos.flatMap(d=>d.k);return GUIAS[m].debe().filter(k=>!c.includes(k))}", m); print('guía', m, 'falta por explicar:', faltan); assert not faltan
        n = pg.evaluate("m=>{abreGuia(m);return GUIAS[m].demos.length}", m)
        for i in range(n):
            pg.evaluate("i=>{GUIA.pon(i)}", i); d = pg.evaluate("([m,i])=>GUIAS[m].demos[i].dur", [m, i]); pg.evaluate("s=>avanza(s)", d * .5); foto(f'6-{m}-{i}'); pg.evaluate("s=>avanza(s)", d * .35); foto(f'6-{m}-{i}b'); pg.evaluate("s=>avanza(s)", d * .2)
        pg.evaluate("ve('menu')")
    print('sin tocar:', pg.evaluate("()=>{HOTEL.noche(0);let s=0;while(HOTEL.estado==='juego'&&s<90){avanza(.1);s+=.1}return [HOTEL.estado,s.toFixed(1)]}"))
    pg.evaluate(ROBOT_HOTEL, [0, .3, 0]); pg.evaluate('avanza(1.6)'); foto('42-victoria'); pg.evaluate("ve('menu');avanza(1)"); foto('0-menu')
    pg.set_viewport_size({'width': 375, 'height': 553}); pg.wait_for_timeout(100); pg.evaluate("avanza(.1)"); foto('40-menu-corto'); pg.evaluate("HOTEL.noche(0);avanza(3)"); foto('41-hotel-corto'); pg.evaluate("ESQUI.pista(1);avanza(3)"); foto('43-esqui-corto')
    # Partida real con toques: arranque, sonido, pausa y cambio de misión
    pg2 = nav.new_page(viewport={'width': 390, 'height': 700}, has_touch=True); pg2.on('pageerror', lambda x: errores.append(str(x)))
    pg2.goto(url); pg2.wait_for_function('window.LISTO'); pg2.wait_for_timeout(400)
    def toca(pred):
        z = pg2.evaluate("i=>{const z=zonas[i];return [(z.x+z.w/2)*escala,(z.y+z.h/2)*escala]}", pred); pg2.touchscreen.tap(*z); pg2.wait_for_timeout(300)
    toca(1); pg2.wait_for_timeout(900); print('bus:', pg2.evaluate("escena===ESCENAS.bus&&PRUEBA_BUS.e.d>30"));
    pg2.evaluate("PRUEBA_BUS.e.lista=[];PRUEBA_BUS.e.plataformas=[];PRUEBA_BUS.e.parado=0"); pg2.touchscreen.tap(200, 560); pg2.wait_for_timeout(120); a = pg2.evaluate("PRUEBA_BUS.e.apoyo===null"); pg2.wait_for_timeout(900); pg2.mouse.move(200, 500); pg2.mouse.down(); pg2.mouse.move(200, 560, steps=3); pg2.wait_for_timeout(150); print('gestos: salta', a, 'agacha', pg2.evaluate("PRUEBA_BUS.e.agacha>0&&PRUEBA_BUS.e.apoyo===0")); pg2.mouse.up()
    pg2.locator('#pausa').tap(); pg2.wait_for_timeout(200); print('pausa:', pg2.evaluate('pausado'))
    toca(1); print('guía en pausa:', pg2.evaluate("escena===ESCENAS.guia")); toca(0); print('vuelve a la pausa:', pg2.evaluate("escena===ESCENAS.bus&&pausado"))
    toca(2); toca(0); print('guía desde el menú:', pg2.evaluate("escena===ESCENAS.guia")); toca(0)
    toca(5); pg2.mouse.move(200, 500); pg2.mouse.down(); pg2.mouse.move(250, 500, steps=4); pg2.wait_for_timeout(500); pg2.mouse.up(); x = pg2.evaluate("ESQUI.e.x-(ESQUI.bordes[0]+ESQUI.bordes[1])/2"); pg2.touchscreen.tap(200, 500); pg2.wait_for_timeout(150); print('esquí: gira', x > 5, 'salta', pg2.evaluate("ESQUI.e.saltado")); pg2.evaluate("ve('menu')"); pg2.wait_for_timeout(200)
    toca(3); print('hotel:', pg2.evaluate("escena===ESCENAS.hotel")); c = pg2.evaluate("HOTEL.mano().map(v=>v*escala)"); m = pg2.evaluate("(()=>{const [x,y]=HOTEL.cabeza('manza'),[a,b]=HOTEL.mano();return [(a-x)/HOTEL.L.tiron*escala,(b-y)/HOTEL.L.tiron*escala]})()")
    pg2.mouse.move(*c); pg2.mouse.down(); pg2.mouse.move(c[0] + m[0], c[1] + m[1], steps=5); pg2.mouse.up(); pg2.wait_for_timeout(900); print('tiro real:', pg2.evaluate("[HOTEL.e.tirado,HOTEL.e.callados]"))
    print('errores:', errores); nav.close()
