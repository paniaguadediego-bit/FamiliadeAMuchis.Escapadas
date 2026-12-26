#!/usr/bin/env python3
"""Eventos de Tenerife en tres agendas más (v139) → data/agenda_tenerifemusic.json, data/agenda_hoytenerife.json y
data/agenda_canariasevents.json, con el mismo formato que data/agenda.json (la app junta todas las agendas y quita repetidos).

- tenerife.music (robots: solo cierra /admin y /api): las páginas de mes traen un bloque schema.org «ItemList» de «Event».
  Solo música. Las horas vienen con «Z» pero son locales: aquí solo se usa el día. Las sesiones fijas de club que se repiten
  (mismo nombre y sala, 3 o más veces) entran solo con la próxima, como en Fever.
- hoytenerife.app (robots: cierra cuenta, buscador y URLs con «?») y canarias.events (robots: todo permitido): el
  sitemap.xml lista una ficha por evento y cada ficha lleva su bloque schema.org «Event» (fechas, lugar, a veces coordenadas).
- Solo entra lo que cae en uno de los 31 municipios de Tenerife. Sin fecha clara o sin municipio, fuera. No se inventa nada:
  todo lleva «verificar» (son agendas de terceros) y su enlace. Se descartan las actividades turísticas permanentes
  (buceo, excursiones, entradas a parques) y lo que dura más de 62 días.
- Con caché: las fichas ya leídas no se piden otra vez salvo que el sitemap diga que cambiaron (lastmod). Cada ejecución
  lee como mucho MAX_NUEVAS fichas por web, con pausa entre peticiones; las primeras veces se completa poco a poco.
- Fuente nueva → mientras no se ha leído todo («completo»: false), los eventos entran con visto '' (no salen como ¡Nuevo!).
- Uso: python3 herramientas/agenda_otras.py [music] [hoy] [canarias]  (sin argumentos, las tres).
- lagenda.org queda para más adelante (pide 10 s entre peticiones y no usa datos estándar).
Lo ejecuta GitHub Actions con las demás agendas (.github/workflows/eventos.yml).
"""
import datetime, html, json, os, re, sys, time, urllib.request

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from noticias_aytos import categoria  # mismas categorías que los avisos de ayuntamientos
from agenda_tickety import municipio  # los 31 municipios (y La Laguna, Los Cristianos, Costa Adeje…)

UA = "EscapadasCatalogo/1.0 (https://github.com/paniaguadediego-bit/FamiliadeAMuchis.Escapadas)"
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MAX_NUEVAS = int(os.environ.get('MAX_NUEVAS', 250))
PAUSA = 1.5
MAX_DIAS = 62
# Actividades turísticas o entradas permanentes: no son eventos de agenda.
NO_EVENTO = re.compile(r'bautismo|buceo|snorkel|kayak|catamar[aá]n|avistamiento|delfines|ballenas|parapente|\bquad\b|buggy|'
                       r'alquiler|excursi[oó]n|\btour\b|paseo en (barco|camello|helic)|safari|entrada(s)? (a|al|para) (loro|siam|aqualand|'
                       r'teide|pueblo chico|jungle|palmetum|oasis)|loro parque|siam park|teleferico|tel[eé]ferico|ruta en barco|'
                       r'entrada (b[aá]sica|completa)', re.I)
MESES_EN = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december']
T0 = time.time()
CENTROS = {}


def get(url):
    if os.environ.get('TRAZA'):
        print('  ·', round(time.time() - T0), url[-70:], flush=True)
    for i in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': UA}), timeout=25) as r:
                return r.read().decode('utf-8', 'replace')
        except Exception as e:
            print('  ! ', url[-60:], '→', getattr(e, 'code', '') or type(e).__name__, flush=True)
            if getattr(e, 'code', 0) in (403, 404, 410):  # no insistir si la web dice que no
                return ''
            time.sleep(6 * (i + 1))
    return ''


def bloques(pag):
    out = []
    for b in re.findall(r'<script[^>]*application/ld\+json[^>]*>(.*?)</script>', pag, re.S):
        try:
            d = json.loads(b)
        except ValueError:
            continue
        for x in (d if isinstance(d, list) else [d]):
            out += x.get('@graph', [x]) if isinstance(x, dict) else []
    return out


def sin_marcas(t):
    """(v155) Quita las marcas de formato de canarias.events: «**Horario:**», «*Niebla*» y los guiones de sus listas."""
    t = re.sub(r'(^|\s)-\s+(?=\*\*)', lambda m: ' · ' if m.group(1) else '', t or '')
    t = re.sub(r'\*([^\s*][^*]*)\*', r'\1', t.replace('**', ''))
    return re.sub(r'(^|[\s«(])\*(?=[^\s*])', r'\1', t).strip()  # la que quedó sin cerrar al recortar


def limpio(t, n=240):
    t = sin_marcas(re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', t or ''))).strip())
    return t if len(t) <= n else t[:n].rsplit(' ', 1)[0] + '…'


def foto_de(img):
    if isinstance(img, list):
        img = img[0] if img else ''
    if isinstance(img, dict):
        img = img.get('url', '')
    return img if isinstance(img, str) and img.startswith('http') else ''


def salida_en_guagua(x, muni, texto):
    """(v172) Un ayuntamiento lleva a sus vecinos en guagua a la fiesta de OTRO municipio: se dice en el nombre, para no confundirlo con la fiesta."""
    org = x.get('organizer') or {}
    org = org[0] if isinstance(org, list) and org else org
    m = re.search(r'Ayuntamiento de (.+)', str(org.get('name') or '')) if isinstance(org, dict) else None
    de = municipio(m.group(1)) if m else None
    return f' (en guagua desde {de})' if de and de != muni and re.search(r'salida en guagua', texto, re.I) else ''


# (v190) canarias.events publicó con un año de más la Navidad 2026-27: {id: fecha equivocada}. Solo se corrige si sigue poniendo esa fecha.
# Valle de Guerra: comprobado con otra fuente (teneriffa-news.com: Fin de Año, noche del 31-12-2026 al viernes 1-1-2027, y teatro con verbena,
# 26-12-2026, del programa «Navidad Valle de Guerra», hasta el 8 de enero). Siam Mall y Hard Rock: misma tanda y mismo error; siguen con VERIFICAR.
ANIO_DE_MAS = {'4e2a21fb': '2027-12-18', '3e8486eb': '2027-12-19', 'df517be8': '2027-12-19', '2480f3ab': '2027-12-20', '38d8821b': '2027-12-24',
               '98c4a2b6': '2027-12-26', 'a6c5022e': '2027-12-27', 'c4a710bb': '2027-12-31', '113ecbd6': '2028-01-02', 'c5787d8b': '2028-01-03',
               '6e0964f4': '2028-01-05', '1e294e13': '2028-01-08', '683604f5': '2027-12-19', '87615697': '2027-12-21'}
DUDA_ANIO = 'Leído de canarias.events: faltaría casi un año; comprueba en su web que el año sea ese'


def corregir_anio(e, hoy):
    """Un año menos a los de la lista; a los nuevos que caen a 11 meses o más y no dicen el año en el nombre, el aviso."""
    if not e['id'].startswith('ce-'):
        return e
    if ANIO_DE_MAS.get(e['id'][3:11]) == e['desde']:
        for k in ('desde', 'hasta'):
            e[k] = f"{int(e[k][:4]) - 1}{e[k][4:]}"
        if e['lugar'] == 'Plaza de Valle de Guerra':
            e.pop('verificar', None)
        if e['id'].startswith('ce-c4a710bb'):  # «00:00» del día 31 se leía como la noche antes
            e['extracto'] = e['extracto'].replace(' 00:00', ' Después de las campanadas')
    elif not re.search(r'20\d\d', e['nombre']) and (datetime.date.fromisoformat(e['desde']) - datetime.date.fromisoformat(hoy)).days >= 330:
        e['verificar'] = DUDA_ANIO
        print(f"::warning::{e['nombre']} ({e['desde']}): ¿un año de más? {e['url']}")
    elif e.get('verificar') == DUDA_ANIO:
        e['verificar'] = 'Leído de canarias.events: confirma fecha, hora y entradas'
    return e


def a_evento(x, prefijo, url, web, musica=False):
    """Bloque schema.org «Event» → evento de la app, o None si no vale."""
    nombre = limpio(x.get('name'), 100)
    desde, hasta = (x.get('startDate') or '')[:10], (x.get('endDate') or x.get('startDate') or '')[:10]
    if not nombre or not re.match(r'\d{4}-\d\d-\d\d$', desde) or not re.match(r'\d{4}-\d\d-\d\d$', hasta):
        return None
    if hasta < desde:
        hasta = desde
    lug = x.get('location') or {}
    lug = lug[0] if isinstance(lug, list) and lug else lug
    if not isinstance(lug, dict):
        return None
    dir_ = lug.get('address') or {}
    dir_ = dir_ if isinstance(dir_, dict) else {}
    muni = municipio(dir_.get('addressLocality', '')) or municipio(lug.get('name', '') + ' ' + dir_.get('streetAddress', ''))
    try:
        dias = (datetime.date.fromisoformat(hasta) - datetime.date.fromisoformat(desde)).days
    except ValueError:
        return None
    if not muni or dias > MAX_DIAS or NO_EVENTO.search(nombre):
        return None
    ex = limpio(x.get('description'))
    nombre += salida_en_guagua(x, muni, ex)
    geo = lug.get('geo') or {}
    try:
        lat, lon = float(geo['latitude']), float(geo['longitude'])
    except (KeyError, TypeError, ValueError):
        lat = lon = None
    return {'id': prefijo + re.sub(r'[^a-z0-9-]', '-', url.rstrip('/').split('/')[-1].lower())[:56], 'nombre': nombre, 'desde': desde,
            'hasta': hasta, 'lugar': limpio(lug.get('name'), 140), 'municipio': muni,
            'categoria': 'musica' if musica else categoria(nombre + ' ' + ex[:120]), 'extracto': ex, 'foto': foto_de(x.get('image')),
            'url': url, 'lat': lat, 'lon': lon, 'aprox': lat is None,
            'verificar': f'Leído de {web}: confirma fecha, hora y entradas'}


def centros():
    c = {}
    for s in json.load(open(os.path.join(REPO, 'data', 'sitios.json'))):
        if s['tipo'] == 'pueblo' and s['municipio'] not in c:
            c[s['municipio']] = (s['lat'], s['lon'])
    return c


def guardar(nombre, fuente, eventos, extra=None):
    eventos.sort(key=lambda e: (e['desde'], e['nombre']))
    for e in eventos:
        if e.get('extracto'): e['extracto'] = sin_marcas(e['extracto'])  # también lo guardado de otros días
        if e['lat'] is None:
            c = CENTROS.get(e['municipio'])
            e['lat'], e['lon'], e['aprox'] = (c[0], c[1], True) if c else (None, None, False)
    doc = {'fuente': fuente, 'actualizado': datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%MZ'), 'eventos': eventos}
    doc.update(extra or {})
    with open(os.path.join(REPO, 'data', nombre), 'w') as f:
        json.dump(doc, f, ensure_ascii=False, indent=0)


def previo(nombre):
    ruta = os.path.join(REPO, 'data', nombre)
    return json.load(open(ruta)) if os.path.exists(ruta) else None


# ---------- tenerife.music: páginas de mes ----------
def fotos_tm(pag):
    """(v150) {evento: foto}. La foto no viene en los datos schema.org, sino en la miniatura de cada fila de la lista (una fila
    puede llevar varias fechas de la misma sesión). Se pide a 640 px, un tamaño que ofrece su propia web."""
    out = {}
    for fila in pag.split('data-discovery-result="row"')[1:]:
        img = re.search(r'data-compact-thumb=.{0,1500}?(https://media\.tenerife\.music/)(?:cdn-cgi/image/[^/]+/)?(images/[\w/.-]+)', fila, re.S)
        if img:
            corte = fila[:img.start()]
            for s in re.findall(r'href="/events/([a-z0-9-]+)"', corte):
                out.setdefault(s, f'{img.group(1)}cdn-cgi/image/width=640,format=auto/{img.group(2)}')
    return out


def tenerife_music(hoy):
    nombre, eventos, vistos = 'agenda_tenerifemusic.json', [], set()
    p = previo(nombre)
    antes = {e['id']: e.get('visto', '') for e in (p or {}).get('eventos', [])}
    fotos_antes = {e['id']: e.get('foto', '') for e in (p or {}).get('eventos', [])}
    d = datetime.date.fromisoformat(hoy)
    meses = [(d.year + (d.month - 1 + k) // 12, (d.month - 1 + k) % 12) for k in range(4)]
    leidos, sin_leer = 0, []
    for a, m in meses:
        pag = get(f'https://tenerife.music/events/month/{MESES_EN[m]}-{a}'); time.sleep(PAUSA * 2)
        if not pag:  # (v147) ese mes no respondió: se queda lo que había
            pref = f'{a}-{m + 1:02d}'
            sin_leer += [e for e in (p or {}).get('eventos', []) if e['desde'].startswith(pref) and e['hasta'] >= hoy]
            continue
        leidos += 1; fotos = fotos_tm(pag)
        for b in bloques(pag):
            for it in (b.get('itemListElement') or []) if b.get('@type') == 'ItemList' else []:
                x = it.get('item', it) if isinstance(it, dict) else {}
                if x.get('@type') != 'Event':
                    continue
                e = a_evento(x, 'tm-', x.get('url') or '', 'tenerife.music', musica=True)
                if e and e['hasta'] >= hoy and e['id'] not in vistos:
                    e['foto'] = e['foto'] or fotos.get(e['url'].rstrip('/').split('/')[-1], '') or fotos_antes.get(e['id'], '')
                    vistos.add(e['id']); e['visto'] = antes.get(e['id'], hoy) if p else ''; eventos.append(e)
    if not leidos:
        print('tenerife.music: sin respuesta, se deja el archivo como estaba'); return
    series = {}
    for e in eventos:
        series.setdefault((e['nombre'].lower(), e['lugar'].lower()), []).append(e)
    salida = []
    for g in series.values():
        if len(g) >= 3:
            e = min(g, key=lambda e: e['desde'])
            e['extracto'] = (e['extracto'] + ' ' if e['extracto'] else '') + 'Sesión que se repite: hay más fechas en tenerife.music.'
            salida.append(e)
        else:
            salida += g
    salida += [e for e in sin_leer if e['id'] not in vistos]
    guardar(nombre, 'tenerife.music', salida)
    print('tenerife.music:', leidos, 'meses;', len(eventos), 'sesiones;', len(salida), 'eventos en Tenerife (series de club contadas una vez)')


# ---------- fichas desde el sitemap (hoytenerife.app, canarias.events) ----------
def sitemap(url, filtro):
    pag = get(url); time.sleep(PAUSA)
    return [(html.unescape(m.group(1)), (re.search(r'<lastmod>([^<]+)', m.group(2)) or [0, ''])[1][:19])
            for m in re.finditer(r'<url>\s*<loc>([^<]+)</loc>(.*?)</url>', pag, re.S) if filtro(html.unescape(m.group(1)))]


def por_fichas(nombre, fuente, prefijo, web, urls, hoy):
    if not urls:
        print(web + ': sin sitemap, se deja el archivo como estaba'); return
    p = previo(nombre)
    cache = {e['url']: e for e in (p or {}).get('eventos', [])}
    ignorar = dict((p or {}).get('ignorar', {}))
    inicial = not p or not p.get('completo', False)
    sin_portada = not (p or {}).get('portada')  # (v153) la primera vez que se lee la portada, sus fichas no son «¡Nuevo!»
    vigentes = {u for u, _ in urls}
    eventos, nuevas, pendientes, fallidas = [], 0, 0, 0
    for u, lm in urls:
        c = cache.get(u)
        if c: corregir_anio(c, hoy)
        if c and NO_EVENTO.search(c['nombre']):  # (v147) entró antes de afinar NO_EVENTO
            cache.pop(u); ignorar[u] = lm; continue
        if c and c.get('lm') == lm and c['hasta'] >= hoy:
            eventos.append(c); continue
        if ignorar.get(u) == lm and u not in cache:
            continue
        if nuevas >= MAX_NUEVAS:
            pendientes += 1
            if c and c['hasta'] >= hoy:
                eventos.append(c)  # se queda lo leído hasta poder revisarlo
            continue
        pag = get(u); time.sleep(PAUSA); nuevas += 1
        if not pag:  # (v147) no respondió: se queda lo que había y se reintenta mañana, no se descarta para siempre
            fallidas += 1
            if c and c['hasta'] >= hoy:
                eventos.append(c)
            continue
        ev = next((b for b in bloques(pag) if str(b.get('@type', '')).endswith('Event')), None)
        e = a_evento(ev, prefijo, u, web) if ev else None
        if e: corregir_anio(e, hoy)
        if not e or e['hasta'] < hoy:
            ignorar[u] = lm
            continue
        e['url'], e['lm'] = u, lm
        e['visto'] = (c or {}).get('visto', '' if inicial or (sin_portada and len(lm) == 7) else hoy)
        eventos.append(e); ignorar.pop(u, None)
    ignorar = {u: l for u, l in ignorar.items() if u in vigentes}
    vistos, unicos = set(), []
    for e in eventos:
        if e['id'] not in vistos:
            vistos.add(e['id']); unicos.append(e)
    guardar(nombre, fuente, unicos, {'completo': pendientes == 0, 'portada': any(len(l) == 7 for _, l in urls), 'ignorar': ignorar})
    print(f'{web}: {len(urls)} fichas en el sitemap; {nuevas} leídas ahora, {pendientes} pendientes, {fallidas} sin respuesta; {len(unicos)} eventos en Tenerife')


def de_portada(urls, hoy):
    """(v153) canarias.events no pone todas las fichas en su sitemap (faltaban unas 70, casi todas de más adelante): se añaden las que
    enlazan su página de Tenerife y las de cada mes. Sin fecha de cambio, así que se vuelven a leer una vez al mes."""
    base = 'https://canarias.events/es/tenerife/'
    pag = get(base); time.sleep(PAUSA)
    for m in sorted(set(re.findall(r'href="/es/tenerife/([a-z]+-20\d\d/)"', pag))):
        pag += get(base + m); time.sleep(PAUSA)
    ya = {u for u, _ in urls}
    return urls + [(u, hoy[:7]) for u in sorted({base + 'event/' + s for s in re.findall(r'/es/tenerife/event/([a-z0-9-]+/)', pag)} - ya)]


def main():
    CENTROS.update(centros())
    hoy = datetime.date.today().isoformat()
    solo = sys.argv[1:]
    if not solo or 'music' in solo:
        tenerife_music(hoy)
    if not solo or 'hoy' in solo:
        urls = sitemap('https://www.hoytenerife.app/sitemap-eventos.xml', lambda u: '/planes/' in u)
        por_fichas('agenda_hoytenerife.json', 'Hoy Tenerife · hoytenerife.app', 'ht-', 'hoytenerife.app', urls, hoy)
    if not solo or 'canarias' in solo:
        urls = sitemap('https://canarias.events/sitemap.xml', lambda u: '/en/tenerife/event/' in u)
        # La ficha se lee en español (misma dirección con /es/); el enlace de la app es la ficha en español.
        urls = [(u.replace('/en/tenerife/', '/es/tenerife/'), lm) for u, lm in urls]
        if urls: urls = de_portada(urls, hoy)
        por_fichas('agenda_canariasevents.json', 'Canarias Events · canarias.events', 'ce-', 'canarias.events', urls, hoy)


if __name__ == '__main__':
    main()
