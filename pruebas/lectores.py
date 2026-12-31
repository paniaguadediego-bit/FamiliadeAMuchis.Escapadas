"""Pruebas de los lectores (v147) con páginas simuladas, sin internet y sin tocar data/: python3 pruebas/lectores.py
Comprueban sobre todo lo que pasa cuando una web falla: no se pierde lo que ya se había leído bien."""
import contextlib, datetime, io, json, os, re, shutil, sys, tempfile
RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(RAIZ, 'herramientas'))
sys.dont_write_bytecode = True
import agenda_auditorio as au, agenda_fever as fv, agenda_tickety as tk, agenda_webtenerife as wt, agenda_otras as ot, agenda_lagenda as lg
import cartelera_sensacine as sc, noticias_aytos as no, conservar

MAL = 0
def ok(que, cond):
    global MAL
    MAL += not cond
    print('✅' if cond else '❌', que)

TMP = tempfile.mkdtemp(); os.mkdir(TMP + '/data'); shutil.copy(RAIZ + '/data/sitios.json', TMP + '/data')
MODS = [au, fv, tk, wt, ot, lg, sc, no]
for m in MODS:
    m.REPO = TMP
    m.time.sleep = lambda *_: None
HOY = datetime.date.today(); dia = lambda n: (HOY + datetime.timedelta(days=n)).isoformat()
ev = lambda i, url, **k: {'id': i, 'nombre': i, 'desde': dia(5), 'hasta': dia(5), 'url': url, 'visto': '2026-01-01', 'lat': 28.4, 'lon': -16.3, **k}
def pon(f, eventos, clave='eventos', **k): json.dump({clave: eventos, **k}, open(f'{TMP}/data/{f}', 'w'))
def lee(f, clave='eventos'): return json.load(open(f'{TMP}/data/{f}'))[clave]
def corre(f):
    with contextlib.redirect_stdout(io.StringIO()) as s: f()
    return s.getvalue()

# 1. El mismo User-Agent, con la dirección del proyecto, en todos los lectores.
UA = 'EscapadasCatalogo/1.0 (https://github.com/paniaguadediego-bit/FamiliadeAMuchis.Escapadas)'
ok('User-Agent del proyecto en todos', all(m.UA == UA for m in MODS))
ok('ninguno se hace pasar por un navegador', not any('Mozilla' in open(f'{RAIZ}/herramientas/{f}').read() for f in os.listdir(RAIZ + '/herramientas') if f.endswith('.py')))

# 2. Auditorio: el año sale de la cabecera de la página.
MES = 'ene feb mar abr may jun jul ago sep oct nov dic'.split()
def pag_au(fechas):
    cab = ''.join(f'<b>jueves</b><b>{f.day}</b><b>{MES[f.month - 1]} {f:%y}</b>' for f in fechas)
    return f'<meta property="og:title" content="Obra - Auditorio">{cab}<h1>Obra</h1><p>2 Función/es</p><p>{fechas[0].day} {MES[fechas[0].month - 1]} 18:00h. - {fechas[-1].day} {MES[fechas[-1].month - 1]} 19:00h.</p><p>Ópera/Ópera de Tenerife</p><p>Auditorio de Tenerife (Sala Sinfónica)</p><p>Entradas</p>'
D = datetime.date
e = au.evento('https://x/es/evento/obra/', pag_au([D(2026, 11, 15), D(2026, 11, 21)]), D(2026, 12, 21))
ok('Auditorio: «15 nov - 21 nov» no acaba un año después', bool(e) and (e['desde'], e['hasta']) == ('2026-11-15', '2026-11-21'))
e = au.evento('https://x/es/evento/obra/', pag_au([D(2026, 9, 12), D(2026, 10, 3)]), D(2026, 12, 21))
ok('Auditorio: lo pasado no se empuja al año siguiente', bool(e) and e['hasta'] == '2026-10-03')
e = au.evento('https://x/es/evento/obra/', pag_au([D(2027, 1, 24), D(2027, 1, 25)]), D(2026, 12, 21))
ok('Auditorio: función de enero de 2027', bool(e) and (e['desde'], e['hasta']) == ('2027-01-24', '2027-01-25'))

# 3. Web caída entera: el archivo no se toca.
def caida(m, f, correr, clave='eventos', antes=None):
    pon(f, antes or [ev('a', 'https://x/a')], clave); b = open(f'{TMP}/data/{f}').read(); m.get = lambda *a, **k: ''
    corre(correr); ok(f'{f}: con la web caída se queda como estaba', open(f'{TMP}/data/{f}').read() == b)
caida(au, 'agenda_auditorio.json', au.main); caida(wt, 'agenda.json', wt.main); caida(fv, 'agenda_fever.json', fv.main); caida(tk, 'agenda_tickety.json', tk.main)
caida(ot, 'agenda_tenerifemusic.json', lambda: ot.tenerife_music(HOY.isoformat()))
caida(sc, 'cine.json', sc.main, 'cines', [{'id': 'x', 'peliculas': [1]}])

# 4. Falla una sola página: ese evento se conserva; el que la web ya no tiene, no.
urls = [f'https://www.auditoriodetenerife.com/es/evento/{n}/' for n in ('va', 'falla')]
def get(u):
    if 'index' in u: return '<loc>https://x/evento-sitemap.xml</loc>'
    if 'sitemap' in u: return ''.join(f'<url><loc>{x}</loc><lastmod>{HOY}</lastmod></url>' for x in urls)
    if '/va/' in u: return pag_au([HOY + datetime.timedelta(days=9)])
    au.FALLIDAS.add(u); return ''
au.get = get; au.FALLIDAS.clear()
pon('agenda_auditorio.json', [ev('au-falla', urls[1]), ev('au-retirado', 'https://x/es/evento/retirado/')])
corre(au.main); ids = {e['id'] for e in lee('agenda_auditorio.json')}
ok('Auditorio: una página que falla no pierde su evento', ids == {'au-va', 'au-falla'})
s = []; prev = [ev('viejo', 'u1', hasta=dia(-1)), ev('vivo', 'u2')]
conservar.rescatar(s, prev, {'u1', 'u2'}, HOY.isoformat()); ok('lo rescatado no incluye lo ya pasado', [e['id'] for e in s] == ['vivo'])
with contextlib.redirect_stdout(io.StringIO()): r = conservar.sospechoso([1], [ev(str(i), 'u') for i in range(12)], HOY.isoformat()), conservar.sospechoso([1] * 9, [ev(str(i), 'u') for i in range(12)], HOY.isoformat())
ok('si desaparece más de la mitad de golpe, no se guarda', r == (True, False))

# 5. Fichas del sitemap (Hoy Tenerife): sin respuesta no se descarta para siempre; las entradas de atracciones, fuera.
u = 'https://www.hoytenerife.app/planes/'
pon('agenda_hoytenerife.json', [ev('ht-a', u + 'a', lm='1', municipio='Adeje'), ev('ht-p', u + 'p', nombre='Pirámides de Güímar – Entrada Básica', lm='1', municipio='Güímar')], completo=True, ignorar={})
ot.get = lambda *_: ''
corre(lambda: ot.por_fichas('agenda_hoytenerife.json', 'x', 'ht-', 'x', [(u + 'a', '2'), (u + 'p', '1'), (u + 'nueva', '1')], HOY.isoformat()))
d = json.load(open(TMP + '/data/agenda_hoytenerife.json'))
ok('ficha sin respuesta: se queda la anterior', [e['id'] for e in d['eventos']] == ['ht-a'])
ok('ficha nueva sin respuesta: se reintentará', u + 'nueva' not in d['ignorar'])
ok('Pirámides de Güímar (entrada de atracción) fuera', d['ignorar'].get(u + 'p') == '1')

# 6. Ayuntamientos: si uno falla se conservan sus avisos, y «Y N fechas más» llega al archivo.
av = lambda i, m, d, t='Taller de barro': {'id': i, 'municipio': m, 'fuente': 'agenda', 'titulo': t, 'desde': d, 'hasta': d, 'hora': '', 'lugar': '', 'extracto': 'Texto.', 'foto': '', 'url': 'https://x', 'visto': '2026-01-01'}
antes = [av('rv-adj-1', 'Adeje', dia(4)), av('rv-adj-v', 'Adeje', dia(-4)), av('rv-oro-1', 'La Orotava', dia(4))]
json.dump({'avisos': antes}, open(TMP + '/data/revision.json', 'w'))
no.arona = lambda: [av('rv-aro-1', 'Arona', dia(2)), av('rv-aro-2', 'Arona', dia(9)), av('rv-aro-3', 'Arona', dia(16))]
def adeje(): no.FALLOS.append('https://adeje'); return []
no.adeje = adeje
def rota(): raise ValueError('web cambiada')
no.orotava = rota
PERIPLO = no.de_noticia; GUIMAR = no.guimar; ARAFO, FESTI = no.arafo, no.festivales; no.arafo = lambda: []; no.festivales = lambda m: []
for n in ('puerto', 'laguna', 'guimar'): setattr(no, n, lambda: [])
no.tribe = lambda *a, **k: []
no.get = lambda u: ''
corre(no.main); R = lee('revision.json', 'avisos'); por = {a['id']: a for a in R}
ok('ayuntamiento sin respuesta: se conserva lo suyo (no lo pasado)', 'rv-adj-1' in por and 'rv-adj-v' not in por)
ok('ayuntamiento con error: se conserva lo suyo', 'rv-oro-1' in por)
ok('«Y 2 fechas más» llega al archivo', por['rv-aro-1']['extracto'].startswith('Y 2 fechas más'))
corre(no.main); ok('y no se repite al día siguiente', all(a['extracto'].count('más en la agenda') <= 1 for a in lee('revision.json', 'avisos')))
# (v150) Fotos que no vienen en los datos: la miniatura de la lista (tenerife.music) y el cartel de la página municipal.
F = ot.fotos_tm('<a data-discovery-result="row" href="/events/uno-20270101">Uno</a><a href="/events/uno-20270108">8</a><div data-compact-thumb=""><img srcSet="https://media.tenerife.music/cdn-cgi/image/width=320,format=auto/images/aa/aa1.webp 320w"></div>'
                '<a data-discovery-result="row" href="/events/sin-20270102">Sin foto</a>')
ok('tenerife.music: foto de cada fila, también de sus otras fechas', F == {k: 'https://media.tenerife.music/cdn-cgi/image/width=640,format=auto/images/aa/aa1.webp' for k in ('uno-20270101', 'uno-20270108')})
ok('página municipal: el cartel, no el escudo', no.foto_pagina('<img src="/wp-content/uploads/logo-ayto.png"><div class="tribe-events-content"><img src="https://a.es/wp-content/uploads/cartel.jpg">', 'https://a.es/e/1') == 'https://a.es/wp-content/uploads/cartel.jpg')
ok('og:image en http pasa a https', no.foto_pagina('<meta property="og:image" content="http://a.es/f.png" />', 'https://a.es/') == 'https://a.es/f.png')
ok('sin foto, nada', no.foto_pagina('<img src="/themes/escudo.png">', 'https://a.es/') == '')
AV = [{'id': 'x', 'url': 'https://a.es/x', 'desde': '2027-01-01', 'foto': ''}]; no.completar_fotos(AV, [{'id': 'x', 'foto': 'https://a.es/ayer.png'}])
ok('la foto ya encontrada se recuerda', AV[0]['foto'] == 'https://a.es/ayer.png')
# (v153) canarias.events: las fichas de su portada y de cada mes que faltan en el sitemap, sin repetir las que ya están.
VISTO, base = [], 'https://canarias.events/es/tenerife/'
def pags(u): VISTO.append(u); return {base: '<a href="/es/tenerife/march-2027/">Marzo</a><a href="/es/tenerife/event/a1-uno/">', base + 'march-2027/': '<a href="/es/tenerife/event/b2-dos/">'}.get(u, '')
ot.get, ot.PAUSA = pags, 0
ok('canarias.events: portada y meses, sin repetir', ot.de_portada([(base + 'event/a1-uno/', '2026-12-01T00:00:00')], '2026-12-22') == [(base + 'event/a1-uno/', '2026-12-01T00:00:00'), (base + 'event/b2-dos/', '2026-12')])
# (v172) La guagua de un ayuntamiento a la fiesta de otro municipio lo dice en el nombre; la fiesta misma, no.
_e = lambda i, d, n='Cabalgata de Reyes': {'id': 'ce-' + i, 'nombre': n, 'desde': d, 'hasta': d, 'lugar': 'Plaza de Valle de Guerra', 'extracto': '', 'url': 'u', 'verificar': 'x'}
_a = ot.corregir_anio(_e('6e0964f4-x', '2028-01-05'), '2026-12-26')
ok('año de más: corregido, y no se corrige dos veces', _a['desde'] == '2027-01-05' and 'verificar' not in _a and ot.corregir_anio(_a, '2026-12-26')['desde'] == '2027-01-05')
ok('año de más: si la fuente ya lo arregló, tal cual', ot.corregir_anio(_e('6e0964f4-x', '2027-01-05'), '2026-12-26')['desde'] == '2027-01-05')
ok('uno nuevo a casi un año avisa, salvo que diga el año', ot.corregir_anio(_e('zzzzzzzz-x', '2027-12-20'), '2026-12-26')['verificar'] == ot.DUDA_ANIO and ot.corregir_anio(_e('zzzzzzzz-x', '2027-12-20', 'Trail 2027'), '2026-12-26')['verificar'] == 'x')
def guagua(org, desc): return ot.a_evento({'name': 'Bajada de la Virgen', 'startDate': '2027-09-07', 'description': desc, 'location': {'name': 'Plaza', 'address': {'addressLocality': 'Güímar'}}, 'organizer': {'name': org}}, 'ce-', 'https://a.es/x', 'a.es')['nombre']
ok('guagua desde otro municipio: se dice', guagua('Ilustre Ayuntamiento de El Sauzal', 'Salida en guagua hacia Güímar') == 'Bajada de la Virgen (en guagua desde El Sauzal)')
ok('si es del mismo municipio o no hay guagua, el nombre tal cual', guagua('Ayuntamiento de Güímar', 'Salida en guagua') == guagua('Ayuntamiento de El Sauzal', 'Fiesta') == 'Bajada de la Virgen')
# (v176) lagenda.org: el programa día a día de una ficha de varios días.
D0 = HOY + datetime.timedelta(days=2); D1 = D0 + datetime.timedelta(days=1); D3 = D0 + datetime.timedelta(days=3); SEM = 'Lunes Martes Miércoles Jueves Viernes Sábado Domingo'.split()
LM = lambda d: f'{d.day} de {list(no.MESES)[d.month - 1]}'; CAB = lambda d: f'<p><strong>{SEM[d.weekday()]} {LM(d)}</strong></p>'
MALA = f'<p><strong>{SEM[(D3.weekday() + 1) % 7]} {LM(D3)}</strong></p>'
PAG = (f'<h1 class="product_title">Navidad en Güímar</h1><h3>Info</h3>{CAB(HOY - datetime.timedelta(days=1))}<p>10:00 - Ya pasó</p>{CAB(D0)}<p>10:00 - Taller de <em>barro</em>, plaza<br>17:00 - Taller de barro, plaza<br>'
       f'19:00 - Cabalgata, avenida<br>A continuación - Fuegos<br>Horario sin especificar - Feria, hasta el {LM(D1)}</p>{MALA}<p>20:00 - Día que no cuadra</p>--><p>Categoria</p>{CAB(D3)}<p>9:00 - De otro evento</p>')
PR = lg.programa(PAG, dia(-1), dia(8), HOY.isoformat())
ok('programa: solo de hoy en adelante, y fuera el día que no cuadra con su fecha', list(PR) == [D0.isoformat(), D1.isoformat()])
ok('programa: el mismo acto a dos horas, una vez; «a continuación» va con el suyo', PR.get(D0.isoformat()) == [['10:00 y 17:00', 'Taller de barro, plaza'], ['19:00', 'Cabalgata, avenida. A continuación, Fuegos'], ['', f'Feria, hasta el {LM(D1)}']])
ok('programa: la feria «hasta el…» sigue al día siguiente', PR.get(D1.isoformat()) == [['', f'Sigue: feria, hasta el {LM(D1)}']])
ok('ficha sin programa: nada', lg.programa('<h1 class="product_title">X</h1><p>Texto</p>', dia(0), dia(8), HOY.isoformat()) == {})
# Lo de varios días se vuelve a leer cada pocos días, sin perder lo guardado si ese día no responde.
uu = lg.BASE + '/programacion/navidad-1234'
pon('agenda_lagenda.json', [{**ev('lg-1234', uu), 'hasta': dia(8), 'municipio': 'Güímar', 'programa': {dia(-1): [['', 'x']], dia(3): [['', 'y']]}}], completo=True, ignorar=[])
lg.get = lambda u: '<a href="/programacion/navidad-1234">' if u.endswith('/programacion') else ''
corre(lg.main); L = lee('agenda_lagenda.json')
ok('repaso sin respuesta: se queda lo que había, sin los días pasados', len(L) == 1 and list(L[0]['programa']) == [dia(3)] and L[0]['visto'] == '2026-01-01')
# (v176) Güímar: noticias con el día en inglés y sin año.
def pag_gui(u): return (f'<li class="view-list-item" ><span class="date">{HOY.day:02d}</span> <span class="date">{HOY:%b}</span><div class="post-title"> <a href="/concierto">Concierto de Navidad</a></div></li>'
    '<li class="view-list-item" ><span class="date">01</span> <span class="date">Jan</span><div class="post-title"> <a href="/normas">NORMAS ADJUDICACION PUESTOS CABALGATA</a></div></li>') if u.endswith('/noticias') else f'<div property="schema:text" class="field field--name-body x"><p>El {LM(D3)} en la plaza.</p></div>' if u.endswith('/concierto') else ''
no.get = pag_gui; G = GUIMAR()
ok('Güímar: el concierto con su fecha, y las normas de puestos fuera', [(a['titulo'], a['desde']) for a in G] == [('Concierto de Navidad', D3.isoformat())])
# (v178) Arafo y Fasnia: fiestas de festivalesdeespana.com, solo con fecha segura y desde dos meses antes; y las páginas nuevas de Arafo.
_n = lambda desc: f'<script type="application/ld+json">{json.dumps({"@type": "Event", "name": "Romería — Fasnia 2027", "description": desc, "startDate": dia(9) + "T00:00", "endDate": dia(9), "eventStatus": "https://schema.org/EventScheduled", "location": {"name": "Plaza"}})}</script>'
PEDIDAS = []; no.FESTIVALES = {'Fasnia': {'segura': HOY.month, 'dudosa': HOY.month, 'lejana': (HOY.month + 5) % 12 + 1}}; no.time.sleep = lambda s: None
def _get(u): PEDIDAS.append(u); return _n('Se celebra previsiblemente en la plaza' if 'dudosa' in u else 'Se celebra en la plaza')
no.get = _get; F = FESTI('Fasnia')
ok('Fasnia: entra la segura, sin el año en el nombre y con su fuente; la «previsiblemente» no', [(a['titulo'], a['desde'], a['fuente']) for a in F] == [('Romería — Fasnia', dia(9), 'Festivales de España')])
ok('y la de dentro de medio año ni se pide', not any('lejana' in u for u in PEDIDAS))
_a = {'sitemap.xml': ''.join(f'<loc>https://www.arafo.es/{x}.html</loc>' for x in ('becas-26', 'feria-de-vinos-27', 'fiestas-27')), 'feria-de-vinos-27.html': f'<title>Feria de Vinos - Portal Web</title><div id="imContent"><p>Será el {LM(HOY + datetime.timedelta(days=12))} en la plaza.</p></div><div id="imFooter">',
      'fiestas-27.html': '<title>Fiestas - Portal</title><div id="imContent"><img src="cartel.png"></div><div id="imFooter">'}
no.get = lambda u: _a.get(u.split('/')[-1], ''); A = ARAFO()
ok('Arafo: la que dice el día, sí; la que solo tiene cartel, no', [(a['titulo'], a['desde']) for a in A] == [('Feria de Vinos', dia(12))])
# (v177) Un día sin año se cuenta desde que se publicó la noticia: lo de octubre leído en diciembre no es del año que viene.
_pub = HOY - datetime.timedelta(days=70); _fin = _pub + datetime.timedelta(days=6)
ok('noticia vieja «hasta el … de …»: no salta al año siguiente', PERIPLO('Puerto de la Cruz', 'pue', '1', 'El festival arranca hoy', 'https://x.es/', f'<p>El festival reúne hasta el {LM(_fin)} a treinta autores.</p>', _pub) is None)
_pr = HOY + datetime.timedelta(days=20); _n = PERIPLO('Puerto de la Cruz', 'pue', '2', 'Gran concierto', 'https://x.es/', f'<p>Será el {LM(_pr)} en la plaza.</p>', HOY)
ok('y la de dentro de 20 días sigue saliendo', _n and _n['desde'] == _pr.isoformat())
# (v155) Las marcas de formato no llegan a la app.
ok('sin asteriscos ni guiones de lista', ot.limpio('Obra basada en *Niebla*. - **Viernes 8:** 20:00 - 22:00. **Precio:** 5 €') == 'Obra basada en Niebla. · Viernes 8: 20:00 - 22:00. Precio: 5 €')
ok('ni la que se queda a medias', ot.sin_marcas('Presenta *Usted no está…') == 'Presenta Usted no está…' and ot.sin_marcas('Hotel 5* y más') == 'Hotel 5* y más')
# Un solo robot (leer_todo.sh): lee a la vez; el que falla o se atasca conserva lo de antes, los demás se guardan y se sale con error.
import subprocess, time as _t
G = tempfile.mkdtemp(); os.makedirs(G + '/herramientas'); os.makedirs(G + '/data'); shutil.copy(RAIZ + '/herramientas/leer_todo.sh', G + '/herramientas')
VIEJO = '{"actualizado": "ayer",\n"eventos": [1]}\n'
for n, cod in {'bien': "open('data/bien.json','w').write('{\"actualizado\": \"hoy\",\\n\"eventos\": [1, 2]}\\n')", 'igual': "open('data/igual.json','w').write('{\"actualizado\": \"hoy\",\\n\"eventos\": [1]}\\n')",
               'falla': "open('data/falla.json','w').write('roto'); raise SystemExit(1)", 'atasco': "import time; open('data/atasco.json','w').write('roto'); time.sleep(60)"}.items():
    open(f'{G}/herramientas/{n}.py', 'w').write('import time; time.sleep(1)\n' + cod); open(f'{G}/data/{n}.json', 'w').write(VIEJO)
g = lambda *a: subprocess.run(['git', '-C', G, '-c', 'user.name=x', '-c', 'user.email=x@x', '-c', 'commit.gpgsign=false', *a], check=True, capture_output=True, text=True).stdout
g('init', '-q'); g('add', '.'); g('commit', '-qm', 'x')
def robot(l): t = _t.monotonic(); c = subprocess.run(['bash', G + '/herramientas/leer_todo.sh'], env={**os.environ, 'TOPE': '4', 'LECTORES': ' '.join(f'{n}:data/{n}.json' for n in l)}, capture_output=True, text=True); return c, _t.monotonic() - t
_c, _s = robot(['bien', 'igual', 'falla', 'atasco'])
ok('robot: solo queda cambiado lo leído bien y con algo nuevo', g('status', '--porcelain').split() == ['M', 'data/bien.json'])
ok('robot: si algo falla, lo dice y sale con error', _c.returncode == 1 and '::error::falla' in _c.stdout and '::error::atasco' in _c.stdout and 'error::bien' not in _c.stdout)
ok('robot: lee a la vez, no uno detrás de otro', _s < 6)
ok('robot: sin fallos, sale bien', robot(['bien', 'igual'])[0].returncode == 0)
_l = re.search(r'LECTORES:-"([^"]+)"', open(RAIZ + '/herramientas/leer_todo.sh').read())[1].split()
ok('robot: están todos los lectores y sus archivos', {x.split(':')[0] + '.py' for x in _l} == {f for f in os.listdir(RAIZ + '/herramientas') if re.match(r'agenda_|cartelera_|noticias_', f)} and all(os.path.exists(f'{RAIZ}/{a}') for x in _l for a in x.split(':')[1].split(',')))
shutil.rmtree(G); shutil.rmtree(TMP)
print('MAL:' if MAL else 'Todo bien', MAL or ''); sys.exit(bool(MAL))
