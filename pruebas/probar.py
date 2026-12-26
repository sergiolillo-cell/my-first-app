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
    pg.evaluate("ve('menu');avanza(.5)"); foto('20-menu-horizontal'); pg.evaluate('HOTEL.noche(0);avanza(4)'); foto('21-hotel-horizontal')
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
    print('sin tocar:', pg.evaluate("()=>{HOTEL.noche(0);let s=0;while(HOTEL.estado==='juego'&&s<90){avanza(.1);s+=.1}return [HOTEL.estado,s.toFixed(1)]}"))
    pg.evaluate(ROBOT_HOTEL, [0, .3, 0]); pg.evaluate('avanza(1.6)'); foto('42-victoria'); pg.evaluate("ve('menu');avanza(1)"); foto('0-menu')
    pg.set_viewport_size({'width': 375, 'height': 553}); pg.wait_for_timeout(100); pg.evaluate("avanza(.1)"); foto('40-menu-corto'); pg.evaluate("HOTEL.noche(0);avanza(3)"); foto('41-hotel-corto')
    # Partida real con toques: arranque, sonido, pausa y cambio de misión
    pg2 = nav.new_page(viewport={'width': 390, 'height': 700}, has_touch=True); pg2.on('pageerror', lambda x: errores.append(str(x)))
    pg2.goto(url); pg2.wait_for_function('window.LISTO'); pg2.wait_for_timeout(400)
    def toca(pred):
        z = pg2.evaluate("i=>{const z=zonas[i];return [(z.x+z.w/2)*escala,(z.y+z.h/2)*escala]}", pred); pg2.touchscreen.tap(*z); pg2.wait_for_timeout(300)
    toca(0); pg2.wait_for_timeout(900); print('bus:', pg2.evaluate("escena===ESCENAS.bus&&PRUEBA_BUS.e.d>30")); pg2.locator('#pausa').tap(); pg2.wait_for_timeout(200); print('pausa:', pg2.evaluate('pausado'))
    toca(1); toca(1); print('hotel:', pg2.evaluate("escena===ESCENAS.hotel")); c = pg2.evaluate("HOTEL.mano().map(v=>v*escala)"); m = pg2.evaluate("(()=>{const [x,y]=HOTEL.cabeza('manza'),[a,b]=HOTEL.mano();return [(a-x)/HOTEL.L.tiron*escala,(b-y)/HOTEL.L.tiron*escala]})()")
    pg2.mouse.move(*c); pg2.mouse.down(); pg2.mouse.move(c[0] + m[0], c[1] + m[1], steps=5); pg2.mouse.up(); pg2.wait_for_timeout(900); print('tiro real:', pg2.evaluate("[HOTEL.e.tirado,HOTEL.e.callados]"))
    print('errores:', errores); nav.close()
