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
for n in ('puerto', 'laguna', 'tacoronte'): setattr(no, n, lambda: [])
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
def guagua(org, desc): return ot.a_evento({'name': 'Bajada de la Virgen', 'startDate': '2027-09-07', 'description': desc, 'location': {'name': 'Plaza', 'address': {'addressLocality': 'Güímar'}}, 'organizer': {'name': org}}, 'ce-', 'https://a.es/x', 'a.es')['nombre']
ok('guagua desde otro municipio: se dice', guagua('Ilustre Ayuntamiento de El Sauzal', 'Salida en guagua hacia Güímar') == 'Bajada de la Virgen (en guagua desde El Sauzal)')
ok('si es del mismo municipio o no hay guagua, el nombre tal cual', guagua('Ayuntamiento de Güímar', 'Salida en guagua') == guagua('Ayuntamiento de El Sauzal', 'Fiesta') == 'Bajada de la Virgen')
# (v155) Las marcas de formato no llegan a la app.
ok('sin asteriscos ni guiones de lista', ot.limpio('Obra basada en *Niebla*. - **Viernes 8:** 20:00 - 22:00. **Precio:** 5 €') == 'Obra basada en Niebla. · Viernes 8: 20:00 - 22:00. Precio: 5 €')
ok('ni la que se queda a medias', ot.sin_marcas('Presenta *Usted no está…') == 'Presenta Usted no está…' and ot.sin_marcas('Hotel 5* y más') == 'Hotel 5* y más')
shutil.rmtree(TMP)
print('MAL:' if MAL else 'Todo bien', MAL or ''); sys.exit(bool(MAL))
