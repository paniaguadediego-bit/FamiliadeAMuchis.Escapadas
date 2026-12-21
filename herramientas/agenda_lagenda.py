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
- No inventa nada: todo lleva «verificar» y su enlace.
"""
import datetime, html, json, os, re, sys, time, unicodedata, urllib.request

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from noticias_aytos import categoria
from agenda_tickety import MUNIS, OTROS

UA = "EscapadasCatalogo/1.0 (https://github.com/paniaguadediego-bit/FamiliadeAMuchis.Escapadas)"
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = 'https://lagenda.org'
LISTAS = ['/programacion', '/programacion/norte', '/programacion/sur', '/programacion/metropolitano']
PAUSA = 10  # Crawl-delay de su robots.txt
MAX_FICHAS = int(os.environ.get('MAX_FICHAS', 150))
MINUTOS = float(os.environ.get('MINUTOS', 40))
MAX_DIAS = 62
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
    return {'id': 'lg-' + url.rstrip('/').rsplit('-', 1)[-1], 'nombre': nombre, 'desde': desde, 'hasta': hasta, 'lugar': lugar[:140] if lugar != muni else '',
            'municipio': muni, 'categoria': cat_de(nombre, desc), 'extracto': ex, 'foto': foto, 'url': url,
            'verificar': 'Leído de lagenda.org: confirma fecha, hora y entradas'}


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
    for u in urls:
        if u in cache or u in ignorar:
            continue
        if nuevas >= MAX_FICHAS or (time.time() - T0) / 60 > MINUTOS:
            pend += 1; continue
        pag = get(u); time.sleep(PAUSA); nuevas += 1
        if not pag:
            fallidas += 1; continue  # (v147) no respondió: se reintenta otra noche, no se descarta para siempre
        e = ficha(u, pag, hoy)
        if not e:
            ignorar.add(u); continue
        e['visto'] = '' if inicial else hoy
        eventos.append(e)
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
