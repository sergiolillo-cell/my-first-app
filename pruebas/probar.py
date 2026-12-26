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
ROBOT = """([viaje, error, picar]) => { const J = PRUEBA_BUS; J.viaje(viaje); let decidido = {};
 for (let i = 0; i < 120*90 && J.estado === 'juego'; i++) { const e = J.e; const o = e.lista.find(o => o.vivo && o.d + o.o.w > e.d - 8);
  if (o && !e.parado || o && e.parado <= 0) { if (!(o.n in decidido)) decidido[o.n] = Math.random() < error; const dx = o.d - e.d;
   if (!decidido[o.n]) { if (e.y === 0 && dx < 10 + e.v*.16 && dx > 0) J.toca(); else if (picar && o.o.tipo==='tentacion' && e.y > 25 && !e.picando && dx < 8 + e.v*.03 && dx > -o.o.w+4) J.toca(); } }
  avanza(1/120); }
 return {estado: J.estado, sobra: +J.e.tiempo.toFixed(1), fallos: J.e.fallos, aplasta: J.e.aplastadas, obst: J.e.lista.length, tent: J.e.lista.filter(o=>o.o.tipo==='tentacion').length, puntos: J.puntos}; }"""
ROBOT_HOTEL = """([noche, reac, error]) => { const H = HOTEL; H.noche(noche); let espera = 0, plan = null, dur = 0; const c = q => [H.L[q].x + H.L[q].w/2, H.L[q].y + H.L[q].h/2];
 for (let i = 0; i < 120*80 && H.estado === 'juego'; i++) { avanza(1/120); if ((espera -= 1/120) > 0) continue; const e = H.e, a = e.a;
  if (a.dormido) { H.pulsa(1, 1); espera = .14; continue; } if (a.dest || a.bebe > 0) continue;
  if (e.gesto) { const q = a.en, gs = e.gesto, p = c(q);
   if (gs.tipo === 'almohada') { H.pulsa(...p); espera = .15; }
   else if (gs.tipo === 'gira') { H.pulsa(...p); const d = Math.random() < error ? -gs.dir : gs.dir; H.mueve(p[0] + 30*d, p[1]); H.suelta(); espera = reac * .6; }
   else if (!e.dedo) { H.pulsa(...p); plan = Math.random() < error ? .4 + Math.random()*.7 : .62 + Math.random()*.18; }
   else if (gs.f >= plan) { H.suelta(); espera = reac * .5; } if (e.gesto === gs) continue; espera = reac; continue; }
  let q = e.sonando ? 'alarma' : a.energia < 35 && e.cafe >= 1 ? 'cafe' : e.manza.nivel > e.sergio.nivel ? 'manza' : 'sergio';
  if ((q === 'manza' || q === 'sergio') && e[q].nivel < .15) continue; H.pulsa(...c(q)); espera = reac * .5; }
 return [H.estado, +H.e.t.toFixed(0), Math.round(H.e.ruido), H.e.callados]; }"""
with sync_playwright() as p:
    nav = p.chromium.launch(); errores = []
    pg = nav.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=3)
    pg.on('pageerror', lambda x: errores.append(str(x))); pg.on('console', lambda m: m.type == 'error' and errores.append(m.text))
    pg.goto(url + '?prueba'); pg.wait_for_function('window.LISTO')
    foto = lambda n: (pg.evaluate('pinta()'), pg.screenshot(path=str(sal / f'{n}.png')))
    pg.evaluate('avanza(.6)'); foto('1-titulo')
    pg.evaluate("ve('bus'); avanza(1.6)"); foto('2-inicio')
    pg.evaluate("()=>{const J=PRUEBA_BUS;J.viaje(0);const o=J.e.lista[1];J.e.lista[0].vivo=false;while(o.d-J.e.d>J.e.v*.2+10)avanza(1/120);J.toca();avanza(.3)}"); foto('3-salto')
    pg.evaluate("()=>{const J=PRUEBA_BUS;J.viaje(1);J.e.lista.forEach((o,i)=>{if(o.o.tipo!=='tentacion'&&i<9)o.vivo=false});for(let i=0;i<2400&&!J.e.parado;i++)avanza(1/120);avanza(.5)}"); foto('4-distraido')
    for n, ef in [('10-dormido', 'dormido'), ('11-caballito', 'caballito'), ('14-fumado', 'fumado')]:
        pg.evaluate("ef=>{const J=PRUEBA_BUS;J.viaje(1);J.e.lista.splice(0,3);avanza(1);J.efecto(ef,'cama');avanza(1.3)}", ef); foto(n)
    pg.evaluate("()=>{const J=PRUEBA_BUS;J.viaje(1);J.e.lista.length=0;J.e.prox=0;for(let i=0;i<2400;i++){avanza(1/120);if(J.e.bocadillo?.quien==='alberto')break}avanza(.1)}"); foto('12-pulla')
    print('partidas (viaje, error):')
    for v, err, pic in [(0, 0, True), (0, 0, False), (0, .15, True), (0, .3, True), (0, 1, False), (2, .1, True), (4, 0, True), (4, .1, True), (8, 0, True)]:
        print(v, err, pic, [tuple(pg.evaluate(ROBOT, [v, err, pic]).values()) for _ in range(4)])
    pg.evaluate(ROBOT, [0, 0, True]); pg.evaluate('avanza(.45)'); foto('5-llegada'); pg.evaluate('avanza(1.45)'); foto('13-salida'); pg.evaluate('avanza(.95)'); foto('6-victoria')
    pg.evaluate(ROBOT, [0, 1, False]); pg.evaluate('avanza(.9)'); foto('7-derrota'); pg.evaluate('avanza(1.5)'); foto('8-derrota-panel')
    pg.set_viewport_size({'width': 844, 'height': 390}); pg.wait_for_timeout(100); pg.evaluate('PRUEBA_BUS.viaje(0);avanza(2.2)'); foto('9-horizontal')
    pg.evaluate("ve('menu');avanza(.5)"); foto('20-menu-horizontal'); pg.evaluate('HOTEL.noche(0);avanza(9)'); foto('21-hotel-horizontal')
    pg.set_viewport_size({'width': 390, 'height': 844}); pg.wait_for_timeout(100)
    # Misión del hotel
    pg.evaluate("HOTEL.noche(0);avanza(2.5)"); foto('30-hotel')
    for n, q, tipo in [('31-gira', 'manza', 'gira'), ('32-chista', 'sergio', 'chista'), ('33-almohada', 'manza', 'almohada')]:
        pg.evaluate("""([q,tipo])=>{const H=HOTEL;H.noche(1);avanza(4);const c=()=>[H.L[q].x+29,H.L[q].y+40];H.pulsa(...c());for(let i=0;i<600&&H.e.a.en!==q;i++)avanza(1/120);avanza(.05);H.e.bocadillo=null;H.e.gesto={tipo,dir:1,f:0,n:0,golpe:0};H.pulsa(...c());if(tipo==='chista')avanza(.5);if(tipo==='almohada'){H.pulsa(...c());avanza(.03)}}""", [q, tipo]); foto(n)
    pg.evaluate("HOTEL.noche(0);HOTEL.e.alarmas=[0.01];HOTEL.e.sergio.calma=0;avanza(6);HOTEL.e.a.energia=9;avanza(.1)"); foto('34-alarma-sueno')
    pg.evaluate("HOTEL.e.a.energia=.1;avanza(.4);HOTEL.pulsa(1,1);HOTEL.pulsa(1,1)"); foto('35-dormido')
    pg.evaluate("avanza(12)"); foto('36-derrota')
    print('hotel (noche, reacción, error): estado, segundos, ruido, callados')
    for v, rea, err in [(0, .35, .05), (0, .7, .15), (0, 1.2, .3), (1, .35, .05), (1, .7, .15), (3, .35, .05), (3, .7, .15), (6, .3, .03)]:
        print(v, rea, err, [tuple(pg.evaluate(ROBOT_HOTEL, [v, rea, err])) for _ in range(5)])
    print('sin tocar:', pg.evaluate("()=>{HOTEL.noche(0);let s=0;while(HOTEL.estado==='juego'&&s<90){avanza(.1);s+=.1}return [HOTEL.estado,s.toFixed(1)]}"))
    pg.evaluate(ROBOT_HOTEL, [0, .3, 0]); pg.evaluate('avanza(1.6)'); foto('37-victoria'); pg.evaluate("ve('menu');avanza(1)"); foto('0-menu')
    pg.set_viewport_size({'width': 375, 'height': 553}); pg.wait_for_timeout(100); pg.evaluate("avanza(.1)"); foto('40-menu-corto'); pg.evaluate("HOTEL.noche(0);avanza(8)"); foto('41-hotel-corto')
    # Partida real con toques: arranque, sonido, pausa y cambio de misión
    pg2 = nav.new_page(viewport={'width': 390, 'height': 700}, has_touch=True); pg2.on('pageerror', lambda x: errores.append(str(x)))
    pg2.goto(url); pg2.wait_for_function('window.LISTO'); pg2.wait_for_timeout(400)
    def toca(pred):
        z = pg2.evaluate("i=>{const z=zonas[i];return [(z.x+z.w/2)*escala,(z.y+z.h/2)*escala]}", pred); pg2.touchscreen.tap(*z); pg2.wait_for_timeout(300)
    toca(0); pg2.wait_for_timeout(900); print('bus:', pg2.evaluate("escena===ESCENAS.bus&&PRUEBA_BUS.e.d>30")); pg2.locator('#pausa').tap(); pg2.wait_for_timeout(200); print('pausa:', pg2.evaluate('pausado'))
    toca(1); toca(1); print('hotel:', pg2.evaluate("escena===ESCENAS.hotel")); c = pg2.evaluate("[(HOTEL.L.manza.x+29)*escala,(HOTEL.L.manza.y+40)*escala]"); pg2.touchscreen.tap(*c); pg2.wait_for_timeout(2500); print('junto a Manza:', pg2.evaluate("HOTEL.e.a.en"))
    pg2.evaluate("HOTEL.e.gesto={tipo:'gira',dir:1,f:0,n:0,golpe:0}"); pg2.mouse.move(*c); pg2.mouse.down(); pg2.mouse.move(c[0] + 70, c[1], steps=4); pg2.mouse.up(); print('callado al deslizar:', pg2.evaluate("HOTEL.e.callados"))
    print('errores:', errores); nav.close()
