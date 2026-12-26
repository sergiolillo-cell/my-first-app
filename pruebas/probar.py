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
ROBOT = """([viaje, error, picar]) => { const J = JUEGO; J.viaje(viaje); let decidido = {};
 for (let i = 0; i < 120*90 && J.estado === 'juego'; i++) { const e = J.e; const o = e.lista.find(o => o.vivo && o.d + o.o.w > e.d - 8);
  if (o && !e.parado || o && e.parado <= 0) { if (!(o.n in decidido)) decidido[o.n] = Math.random() < error; const dx = o.d - e.d;
   if (!decidido[o.n]) { if (e.y === 0 && dx < 10 + e.v*.16 && dx > 0) J.toca(); else if (picar && o.o.tipo==='tentacion' && e.y > 25 && !e.picando && dx < 8 + e.v*.03 && dx > -o.o.w+4) J.toca(); } }
  J.avanza(1/120); }
 return {estado: J.estado, sobra: +J.e.tiempo.toFixed(1), fallos: J.e.fallos, aplasta: J.e.aplastadas, obst: J.e.lista.length, tent: J.e.lista.filter(o=>o.o.tipo==='tentacion').length, puntos: J.puntos}; }"""
with sync_playwright() as p:
    nav = p.chromium.launch(); errores = []
    pg = nav.new_page(viewport={'width': 390, 'height': 844}, device_scale_factor=3)
    pg.on('pageerror', lambda x: errores.append(str(x))); pg.on('console', lambda m: m.type == 'error' and errores.append(m.text))
    pg.goto(url + '?prueba'); pg.wait_for_function('window.LISTO')
    foto = lambda n: (pg.evaluate('JUEGO.pinta()'), pg.screenshot(path=str(sal / f'{n}.png')))
    pg.evaluate('JUEGO.avanza(.6)'); foto('1-titulo')
    pg.evaluate('JUEGO.toca(); JUEGO.avanza(1.6)'); foto('2-inicio')
    pg.evaluate("()=>{const J=JUEGO;J.viaje(0);const o=J.e.lista[1];J.e.lista[0].vivo=false;while(o.d-J.e.d>J.e.v*.2+10)J.avanza(1/120);J.toca();J.avanza(.3)}"); foto('3-salto')
    pg.evaluate("()=>{const J=JUEGO;J.viaje(1);J.e.lista.forEach((o,i)=>{if(o.o.tipo!=='tentacion'&&i<9)o.vivo=false});for(let i=0;i<2400&&!J.e.parado;i++)J.avanza(1/120);J.avanza(.5)}"); foto('4-distraido')
    for n, ef in [('10-dormido', 'dormido'), ('11-caballito', 'caballito'), ('14-fumado', 'fumado')]:
        pg.evaluate("ef=>{const J=JUEGO;J.viaje(1);J.e.lista.splice(0,3);J.avanza(1);J.efecto(ef,'cama');J.avanza(1.3)}", ef); foto(n)
    pg.evaluate("()=>{const J=JUEGO;J.viaje(1);J.e.lista.length=0;J.e.prox=0;for(let i=0;i<2400;i++){J.avanza(1/120);if(J.e.bocadillo?.quien==='alberto')break}J.avanza(.1)}"); foto('12-pulla')
    print('partidas (viaje, error):')
    for v, err, pic in [(0, 0, True), (0, 0, False), (0, .15, True), (0, .3, True), (0, 1, False), (2, .1, True), (4, 0, True), (4, .1, True), (8, 0, True)]:
        print(v, err, pic, [tuple(pg.evaluate(ROBOT, [v, err, pic]).values()) for _ in range(4)])
    pg.evaluate(ROBOT, [0, 0, True]); pg.evaluate('JUEGO.avanza(.45)'); foto('5-llegada'); pg.evaluate('JUEGO.avanza(1.45)'); foto('13-salida'); pg.evaluate('JUEGO.avanza(.95)'); foto('6-victoria')
    pg.evaluate(ROBOT, [0, 1, False]); pg.evaluate('JUEGO.avanza(.9)'); foto('7-derrota'); pg.evaluate('JUEGO.avanza(1.5)'); foto('8-derrota-panel')
    pg.set_viewport_size({'width': 844, 'height': 390}); pg.wait_for_timeout(100); pg.evaluate('JUEGO.viaje(0);JUEGO.avanza(2.2)'); foto('9-horizontal')
    # Partida real con toque: comprueba el arranque y el sonido
    pg2 = nav.new_page(viewport={'width': 360, 'height': 640}, has_touch=True); pg2.on('pageerror', lambda x: errores.append(str(x)))
    pg2.goto(url); pg2.wait_for_function('window.LISTO'); pg2.wait_for_timeout(400); pg2.touchscreen.tap(180, 400); pg2.wait_for_timeout(1500)
    print('real:', pg2.evaluate('JUEGO.estado'), pg2.evaluate('JUEGO.e.d>50')); pg2.locator('#pausa').tap(); print('pausa:', pg2.evaluate('JUEGO.estado'))
    print('errores:', errores); nav.close()
