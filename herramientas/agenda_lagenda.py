#!/usr/bin/env python3
"""Eventos de Tenerife en lagenda.org (v140) → data/agenda_lagenda.json, con el mismo formato que data/agenda.json.

- Su robots.txt pide «Crawl-delay: 10» y cierra /admin, /search, /user…, no /programacion: se espera 10 s entre peticiones.
  Por eso va despacio: lo ejecuta de madrugada .github/workflows/lagenda.yml y cada noche lee como mucho MAX_FICHAS fichas
  nuevas (o MINUTOS de trabajo); lo ya leído queda en el archivo y no se vuelve a pedir. Con el tiempo se completa solo.
- Descubre las fichas en las listas /programacion y las de zona (norte, sur, metropolitano). Cada ficha trae, en este orden:
  título, descripción, el lugar (a veces solo el municipio), las fechas (una, una lista, o «De … hasta …») y una línea con
  precio, hora y sitio. No usa datos estándar: se lee el texto de la ficha.
- Fechas: «De A hasta B» → de A a B; una lista → de la primera a la última; una sola → ese día. Más de 62 días o sin fecha
  clara, fuera. Municipio: del lugar, de la línea de precio y hora o del título; sin municipio de Tenerife (o de otra isla), fuera.
- (v176) Programa día a día («Navidad en Güímar»): bajo «Info», cada día («Jueves 24 de diciembre») y sus actos («13:00 - …») →
  `programa` = {día: [[hora, acto], …]}, solo de hoy en adelante. Si el día de la semana no cuadra con la fecha, ese día no entra.
  Lo de varios días se vuelve a leer cada REPASO días: los programas crecen y cambian.
- No inventa nada: todo lleva «verificar» y su enlace.
"""
import datetime, html, json, os, re, sys, time, unicodedata, urllib.request

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from noticias_aytos import categoria, MESES
from agenda_tickety import MUNIS, OTROS

UA = "EscapadasCatalogo/1.0 (https://github.com/paniaguadediego-bit/FamiliadeAMuchis.Escapadas)"
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = 'https://lagenda.org'
LISTAS = ['/programacion', '/programacion/norte', '/programacion/sur', '/programacion/metropolitano']
PAUSA = 10  # Crawl-delay de su robots.txt
MAX_FICHAS = int(os.environ.get('MAX_FICHAS', 150))
MINUTOS = float(os.environ.get('MINUTOS', 40))
MAX_DIAS = 62
REPASO = 5
OTRAS_ISLAS = re.compile(r'gran canaria|lanzarote|fuerteventura|la palma|la gomera|el hierro|las palmas', re.I)
T0 = time.time()
llano = lambda t: unicodedata.normalize('NFD', t.lower()).encode('ascii', 'ignore').decode()
DIA = r'(?:Lun|Mar|Mi[eé]|Jue|Vie|S[aá]b|Dom)[a-zé]*\.?,?\s*(\d\d)/(\d\d)/(\d\d)'


def get(url):
    if os.environ.get('TRAZA'):
        print('  ·', round(time.time() - T0), url[-70:], flush=True)
    for i in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': UA}), timeout=30) as r:
                return r.read().decode('utf-8', 'replace')
        except Exception as e:
            print('  ! ', url[-60:], '→', getattr(e, 'code', '') or type(e).__name__, flush=True)
            if getattr(e, 'code', 0) in (403, 404, 410):
                return ''
            time.sleep(PAUSA * (i + 1))
    return ''


def trozos(pag):
    """Texto de la ficha (desde el título) como lista de trozos entre etiquetas."""
    i = pag.find('product_title')
    t = re.sub(r'<(script|style)[^>]*>.*?</\1>', '', pag[i:i + 12000], flags=re.S)
    t = html.unescape(re.sub(r'<[^>]+>', '|', t))
    return [x.strip() for x in re.sub(r'\s+', ' ', t).split('|') if x.strip()][1:]  # [0] = restos de la etiqueta del título


def municipio(*textos):
    for t in textos:
        l = llano(t or '')
        if not l or OTRAS_ISLAS.search(l):
            continue
        for m in sorted(MUNIS, key=len, reverse=True):
            if llano(m) in l:
                return m
        for k, m in OTROS.items():
            if llano(k) in l:
                return m
        if re.search(r'santa cruz(?! de la palma)', l):
            return 'Santa Cruz de Tenerife'
    return ''


def a_iso(d, m, a):
    try:
        return datetime.date(2000 + int(a), int(m), int(d)).isoformat()
    except ValueError:
        return ''


def cat_de(nombre, desc):
    # El título manda; la descripción solo si el título no dice nada («Navidad en Adeje» menciona el cine en su texto).
    return categoria(nombre) if categoria(nombre) != 'otros' else categoria(nombre + ' ' + desc[:120])


SEMANA = ['lunes', 'martes', 'miercoles', 'jueves', 'viernes', 'sabado', 'domingo']
_M = '(' + '|'.join(MESES) + ')'
CAB_DIA = re.compile(r'(' + '|'.join(SEMANA) + r'),? (\d{1,2}) de ' + _M + r'(?: de (\d{4}))?[.:]?')
CAB_RANGO = re.compile(r'del (\d{1,2})(?: de ' + _M + r')? al (\d{1,2}) de ' + _M + r'(?: de \d{4})?[.:]?')
ACTO = re.compile(r'(\d{1,2})[:.](\d\d)(?: ?h(?:oras)?\.?)?\s*[-–—]\s*(.+)')


def programa(pag, desde, hasta, hoy):
    """{día: [[hora, acto], …]} de la parte «Info» de una ficha de varios días; {} si no trae programa por días."""
    i = pag.find('product_title'); t = re.sub(r'<(script|style)[^>]*>.*?</\1>', '', pag[max(i, 0):], flags=re.S)
    t = re.sub(r'</?(?:strong|b|em|i|span|a)\b[^>]*>', '', t)  # negritas y enlaces no parten un acto en dos
    ts = [re.sub(r'\s+', ' ', html.unescape(x)).strip() for x in re.split(r'<[^>]+>', t)]
    ts = [x for x in ts if x]
    if 'Info' not in ts:
        return {}
    d0, d1 = datetime.date.fromisoformat(desde), datetime.date.fromisoformat(hasta)

    def dia(d, mes):  # el año, el que cae dentro de las fechas de la ficha (con una semana de margen)
        for a in (d0.year, d1.year):
            try:
                f = datetime.date(a, MESES[mes], int(d))
            except ValueError:
                continue
            if d0 - datetime.timedelta(days=10) <= f <= d1 + datetime.timedelta(days=2):
                return f
        return None

    tramo = lambda a, b: [a + datetime.timedelta(days=n) for n in range((b - a).days + 1)]
    out, dias, ultimo = {}, [], None

    def pon(f, hora, tx):
        if f.isoformat() < hoy:
            return None
        l = out.setdefault(f.isoformat(), [])
        igual = next((x for x in l if x[1] == tx), None)
        if not igual:
            igual = [hora, tx]; l.append(igual)
        elif hora and hora not in igual[0]:
            igual[0] = igual[0] + ' y ' + hora if igual[0] else hora
        return igual

    for x in ts[ts.index('Info') + 1:]:
        if x == '-->' or re.match(r'(eventos de la misma categor|categor[ií]as?$|tags$|compartir|comentarios)', x, re.I):
            break
        l = llano(x); m = CAB_DIA.fullmatch(l); r = CAB_RANGO.fullmatch(l)
        if m:
            f = dia(m.group(2), m.group(3)); dias = [f] if f and SEMANA[f.weekday()] == m.group(1) else []; continue
        if r:
            a, b = dia(r.group(1), r.group(2) or r.group(4)), dia(r.group(3), r.group(4))
            dias = tramo(a, b) if a and b and 0 <= (b - a).days <= 10 else []; continue
        if CAB_DIA.match(l) and len(x) < 60 or (len(x) < 80 and x == x.upper() and re.search('[A-Z]{4}', x)):
            dias = []; continue  # otra cabecera que no se entiende: lo de debajo no se cuelga del día anterior
        c = re.fullmatch(r'(A continuaci[oó]n|Al t[eé]rmino|Al finalizar|Despu[eé]s)\s*[-–—]\s*(.+)', x, re.I)
        if c and len(dias) == 1 and ultimo and len(ultimo[1]) < 180:  # va con el acto de antes, que es el que tiene la hora
            ultimo[1] = f'{ultimo[1]}. {c.group(1)}, {c.group(2)}'[:260]; continue
        h = ACTO.fullmatch(x); s = re.fullmatch(r'Horario[^-–]*?sin (?:especificar|concretar)\s*[-–—]\s*(.+)', x, re.I)
        tx = h.group(3) if h else s.group(1) if s else x if len(dias) > 1 else ''
        if not dias or len(tx) < 4:
            continue
        tx = tx[:1].upper() + tx[1:]; tx = tx if len(tx) <= 180 else tx[:180].rsplit(' ', 1)[0] + '…'
        hora = f'{int(h.group(1)):02d}:{h.group(2)}' if h else ''
        for f in dias:
            ultimo = pon(f, hora, tx)
        q = re.search(r'\bhasta el (?:\w+ )?(\d{1,2}) de ' + _M, llano(tx))
        fin = dia(q.group(1), q.group(2)) if q and len(dias) == 1 else None
        if fin and 0 < (fin - dias[0]).days <= 10:  # una feria «hasta el 8 de diciembre» también cuenta los días siguientes
            for f in tramo(dias[0], fin)[1:]:
                pon(f, '', 'Sigue: ' + tx[:1].lower() + tx[1:])
    return {k: sorted(v, key=lambda a: a[0] or '99') for k, v in sorted(out.items())}


def ficha(url, pag, hoy):
    ts = trozos(pag)
    if len(ts) < 4:
        return None
    nombre, desc = ts[0][:100], ts[1]
    ifecha = next((i for i, t in enumerate(ts) if i >= 2 and (re.fullmatch(DIA, t) or t == 'De')), None)
    if not ifecha:
        return None
    lugar = ts[ifecha - 1] if ifecha > 2 else ''
    fechas, j = [], ifecha
    while j < len(ts) and (re.fullmatch(DIA, ts[j]) or ts[j] in ('De', 'hasta', ',', 'al')):
        m = re.fullmatch(DIA, ts[j])
        if m:
            fechas.append(a_iso(m.group(1), m.group(2), m.group(3)))
        j += 1
    fechas = [f for f in fechas if f]
    if not fechas:
        return None
    if ts[ifecha] == 'De' and len(fechas) >= 2:
        desde, hasta = fechas[0], fechas[1]
    else:
        desde, hasta = min(fechas), max(fechas)
    info = ts[j] if j < len(ts) and not re.match(r'(Reserva|Tags|Info|Categoria)\b', ts[j]) else ''
    if hasta < hoy or (datetime.date.fromisoformat(hasta) - datetime.date.fromisoformat(desde)).days > MAX_DIAS:
        return None
    muni = municipio(lugar, info, nombre)
    if not muni:
        return None
    ex = re.sub(r'\s+', ' ', desc)
    ex = ex if len(ex) <= 200 else ex[:200].rsplit(' ', 1)[0] + '…'
    if info and len(info) <= 160:
        ex = (ex + ' ' + info).strip()
    og = re.search(r'<meta property="og:image" content="([^"]+)"', pag)
    foto = html.unescape(og.group(1)) if og and og.group(1).startswith('http') else ''
    prog = programa(pag, desde, hasta, hoy) if hasta > desde else {}
    return {'id': 'lg-' + url.rstrip('/').rsplit('-', 1)[-1], 'nombre': nombre, 'desde': desde, 'hasta': hasta, 'lugar': lugar[:140] if lugar != muni else '',
            'municipio': muni, 'categoria': cat_de(nombre, desc), 'extracto': ex, 'foto': foto, 'url': url,
            'verificar': 'Leído de lagenda.org: confirma fecha, hora y entradas', **({'leido': hoy} if hasta > desde else {}), **({'programa': prog} if prog else {})}


def main():
    hoy = datetime.date.today().isoformat()
    ruta = os.path.join(REPO, 'data', 'agenda_lagenda.json')
    p = json.load(open(ruta)) if os.path.exists(ruta) else None
    cache = {e['url']: e for e in (p or {}).get('eventos', [])}
    ignorar = set((p or {}).get('ignorar', []))
    inicial = not p or not p.get('completo', False)
    urls, faltan = [], 0
    for l in LISTAS:
        pag = get(BASE + l); time.sleep(PAUSA); faltan += not pag
        urls += [BASE + u for u in re.findall(r'href="(/programacion/[a-z0-9-]+-\d{4,6})"', pag)]
    urls = list(dict.fromkeys(urls))
    if not urls:
        print('lagenda.org: sin listas, se deja el archivo como estaba'); return
    eventos = [e for u, e in cache.items() if (u in urls or faltan) and e['hasta'] >= hoy]  # (v147) si falla una lista, lo suyo se queda
    nuevas = pend = fallidas = 0
    toca = (datetime.date.today() - datetime.timedelta(days=REPASO)).isoformat()
    repaso = {u for u, e in cache.items() if u in urls and e['hasta'] >= hoy and e['hasta'] > e['desde'] and e.get('leido', '') <= toca}
    for u in urls:
        if (u in cache and u not in repaso) or u in ignorar:
            continue
        if nuevas >= MAX_FICHAS or (time.time() - T0) / 60 > MINUTOS:
            pend += 1; continue
        pag = get(u); time.sleep(PAUSA); nuevas += 1
        if not pag:
            fallidas += 1; continue  # (v147) no respondió: se reintenta otra noche, no se descarta para siempre
        e = ficha(u, pag, hoy)
        if u in cache:  # repaso: lo de antes, puesto al día (si ya no se entiende, se queda como estaba)
            if e:
                e['visto'] = cache[u].get('visto', ''); eventos = [x for x in eventos if x['url'] != u] + [e]
            continue
        if not e:
            ignorar.add(u); continue
        e['visto'] = '' if inicial else hoy
        eventos.append(e)
    for e in eventos:  # del programa, solo de hoy en adelante
        if e.get('programa'):
            e['programa'] = {k: v for k, v in e['programa'].items() if k >= hoy}
    centros = {}
    for s in json.load(open(os.path.join(REPO, 'data', 'sitios.json'))):
        if s['tipo'] == 'pueblo' and s['municipio'] not in centros:
            centros[s['municipio']] = (s['lat'], s['lon'])
    for e in eventos:
        c = centros.get(e['municipio'])
        e['lat'], e['lon'], e['aprox'] = (c[0], c[1], True) if c else (None, None, False)
    eventos.sort(key=lambda e: (e['desde'], e['nombre']))
    # Lo ya descartado se olvida cuando la ficha deja de salir en las listas (el archivo no crece sin fin).
    doc = {'fuente': 'lagenda.org', 'actualizado': datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%MZ'), 'completo': pend == 0,
           'ignorar': sorted(u for u in ignorar if u in urls or faltan), 'eventos': eventos}
    with open(ruta, 'w') as f:
        json.dump(doc, f, ensure_ascii=False, indent=0)
    print(f'lagenda.org: {len(urls)} fichas en las listas; {nuevas} leídas ahora, {pend} pendientes, {fallidas} sin respuesta; {len(eventos)} eventos en Tenerife')


if __name__ == '__main__':
    main()
