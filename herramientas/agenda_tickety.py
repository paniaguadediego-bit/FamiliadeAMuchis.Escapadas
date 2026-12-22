#!/usr/bin/env python3
"""Eventos de Tenerife en Tickety (tickety.es; su robots.txt solo cierra /admin/) → data/agenda_tickety.json, con el mismo
formato que data/agenda.json (la app junta todas las agendas y quita los repetidos).

- Qué lee: la portada y las páginas de categorías (conciertos, festivales, teatro…) para encontrar las fichas /event/…, y de
  cada ficha: título y foto (og:), la línea de fechas («Sábado 19 a 20 de Diciembre de 2026») y la del lugar («Teatro Leal
  (numerado) - C. Obispo Rey Redondo, 50, 38201 San Cristóbal de La Laguna, Santa Cruz de Tenerife, España»).
- Solo entra lo que está en uno de los 31 municipios de Tenerife (la provincia incluye otras islas). No inventa nada: sin
  fecha clara o sin municipio, fuera.
Lo ejecuta GitHub Actions con las demás agendas (.github/workflows/eventos.yml).
"""
import datetime, html, json, os, re, sys, time, unicodedata, urllib.parse, urllib.request
from conservar import leer, rescatar, sospechoso

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from noticias_aytos import fechas, categoria  # mismas reglas de fechas y categorías

UA = "EscapadasCatalogo/1.0 (https://github.com/paniaguadediego-bit/FamiliadeAMuchis.Escapadas)"
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = 'https://tickety.es'
LISTAS = ['/pages/conciertos', '/pages/teatro%20tickety', '/pages/festivales%20tickety']  # (v90) «fiestas y clubes» ya no existe (404)
CAT_LISTA = {'/pages/conciertos': 'musica', '/pages/teatro%20tickety': 'teatro', '/pages/festivales%20tickety': 'musica', '/pages/fiestas%20y%20clubes': 'fiestas'}
ORIGEN = {}  # url de la ficha → categoría de la primera lista donde sale
MUNIS = ['Adeje', 'Arafo', 'Arico', 'Arona', 'Buenavista del Norte', 'Candelaria', 'El Rosario', 'El Sauzal', 'El Tanque',
         'Fasnia', 'Garachico', 'Granadilla de Abona', 'Guía de Isora', 'Güímar', 'Icod de los Vinos', 'La Guancha',
         'La Matanza de Acentejo', 'La Orotava', 'La Victoria de Acentejo', 'Los Realejos', 'Los Silos', 'Puerto de la Cruz',
         'San Cristóbal de La Laguna', 'San Juan de la Rambla', 'San Miguel de Abona', 'Santa Cruz de Tenerife', 'Santa Úrsula',
         'Santiago del Teide', 'Tacoronte', 'Tegueste', 'Vilaflor de Chasna']
OTROS = {'La Laguna': 'San Cristóbal de La Laguna', 'Los Cristianos': 'Arona', 'Playa de las Américas': 'Arona',
         'Costa Adeje': 'Adeje', 'Granadilla': 'Granadilla de Abona', 'Icod': 'Icod de los Vinos', 'Vilaflor': 'Vilaflor de Chasna'}
T0 = time.time()
llano = lambda t: unicodedata.normalize('NFD', t.lower()).encode('ascii', 'ignore').decode()


FALLIDAS = set()  # páginas que hoy no han respondido


def get(url):
    if os.environ.get('TRAZA'):
        print('  ·', round(time.time() - T0), url[-70:], flush=True)
    for i in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': UA}), timeout=20) as r:
                return r.read().decode('utf-8', 'replace')
        except Exception as e:  # (v85) que quede en el registro por qué no responde (sin saltarse nada)
            print('  ! ', url[-60:], '→', getattr(e, 'code', '') or type(e).__name__, flush=True)
            if getattr(e, 'code', 0) in (404, 410):  # ya no existe
                return ''
            time.sleep(6 * (i + 1))
    FALLIDAS.add(url)
    return ''


def texto(pag):
    t = re.sub(r'<(script|style)[^>]*>.*?</\1>', '', pag, flags=re.S)
    t = html.unescape(re.sub(r'<[^>]+>', ' | ', t))
    return re.sub(r'(\s*\|\s*)+', ' | ', re.sub(r'\s+', ' ', t))


def municipio(lugar):
    # (v72) Se quita la provincia del final («…, El Sauzal, Santa Cruz de Tenerife, España»): si no, todo saldría «Santa Cruz».
    l = re.sub(r',\s*santa cruz de tenerife,?\s*espana\s*$', '', llano(lugar).strip())
    if 'tenerife' not in l and not any(llano(m) in l for m in MUNIS) and not any(llano(k) in l for k in OTROS):
        return ''
    for m in sorted(MUNIS, key=len, reverse=True):  # «San Cristóbal de La Laguna» antes que «La Laguna»
        if llano(m) in l:
            return m
    for k, m in OTROS.items():
        if llano(k) in l:
            return m
    return ''


def evento(url, pag):
    og = lambda k: html.unescape((re.search(r'<meta property="og:%s" content="([^"]*)"' % k, pag) or [None, ''])[1]).strip()
    nombre = re.sub(r'^Tickety \|\s*', '', og('title')).strip()
    s = texto(pag)
    # La línea de fechas va justo antes de la del lugar; «19 a 20 de diciembre» es un rango.
    m = re.search(r'\| ((?:lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo)[^|]{4,80}?\d{4}) \| (?:Inicio: \| [^|]{3,15} \| )?([^|]{8,220}?Espa[ñn]a) \|', s, re.I)  # (v72) a veces lleva la hora en medio
    if not nombre or not m:
        return None
    lineaf = re.sub(r'(\d{1,2}) a (\d{1,2}) de', r'del \1 al \2 de', m.group(1))
    d, h = fechas(lineaf)
    muni = municipio(m.group(2))
    if not d or not muni:
        return None
    lugar = re.sub(r'\s*\((?:numerado|no numerado)\)', '', m.group(2).split(' - ')[0]).strip()
    desc = (re.search(re.escape(m.group(2)) + r' \| (?:Asistir \| )?(?:[^|]{0,120} \| ){0,3}([^|]{60,600})', s) or [None, ''])[1].strip()
    corto = desc if len(desc) <= 240 else desc[:240].rsplit(' ', 1)[0] + '…'
    # (v72) Categoría: la de la lista de Tickety donde sale (el título suele llevar «Teatro Leal» aunque sea un concierto).
    cat = 'deporte' if re.search(r'rfef|jornada|partido|f[uú]tbol|baloncesto|carrera', nombre, re.I) else ORIGEN.get(url) or categoria(nombre + ' ' + corto[:120])
    return {'id': 'tk-' + url.rstrip('/').split('/')[-1][:56], 'nombre': nombre[:100], 'desde': d, 'hasta': h, 'lugar': lugar[:140],
            'municipio': muni, 'categoria': cat, 'extracto': corto, 'foto': urllib.parse.urljoin('https://tickety.es/', og('image')) if og('image') else '', 'url': url}  # (v150) a veces viene sin dominio


def main():
    hoy = datetime.date.today().isoformat()
    # (v72) Tickety vende en toda España (miles de eventos): en las listas cada tarjeta dice su lugar («Sala X - Ciudad»),
    # así que solo se abren las fichas de Tenerife. Las de «Varias localizaciones» (giras) no se abren.
    urls, total = [], 0
    for l in LISTAS:
        pag = get(BASE + l); time.sleep(1)
        enl = [(m.start(), m.group(1)) for m in re.finditer(r'href="(https://tickety\.es/(?:event|grouping-event)/[^"#?\s]+)"', pag)]
        for i, (pos, u) in enumerate(enl):
            trozo = pag[pos:enl[i + 1][0] if i + 1 < len(enl) else pos + 6000]
            loc = re.search(r'et-event-location".*?</i>(.*?)</div>', trozo, re.S)
            if not loc:
                continue
            total += 1
            if municipio(html.unescape(re.sub(r'\s+', ' ', loc.group(1)))):
                urls.append(u); ORIGEN.setdefault(u, CAT_LISTA.get(l, ''))
    for g in [u for u in dict.fromkeys(urls) if '/grouping-event/' in u]:  # agrupaciones de Tenerife: sus eventos
        sub = re.findall(r'href="(https://tickety\.es/event/[^"#?\s]+)"', get(g)); time.sleep(1)
        for s2 in sub: ORIGEN.setdefault(s2, ORIGEN.get(g, ''))
        urls += sub
    print(total, 'tarjetas en las listas;', len(set(urls)), 'de Tenerife', flush=True)
    if not total:  # (v85) la web no dio sus listas (caída o no responde a este equipo): se conserva la última lectura buena
        print('Sin listas de Tickety: se deja data/agenda_tickety.json como estaba'); return
    ruta = os.path.join(REPO, 'data', 'agenda_tickety.json')
    previos = {e['id']: e.get('visto', '') for e in json.load(open(ruta)).get('eventos', [])} if os.path.exists(ruta) else None
    centros = {}
    for s in json.load(open(os.path.join(REPO, 'data', 'sitios.json'))):
        if s['tipo'] == 'pueblo' and s['municipio'] not in centros:
            centros[s['municipio']] = (s['lat'], s['lon'])
    salida, vistos = [], set()
    for u in dict.fromkeys(x for x in urls if '/event/' in x):
        e = evento(u, get(u)); time.sleep(1)
        if not e or e['hasta'] < hoy or e['id'] in vistos:
            continue
        vistos.add(e['id'])
        c = centros.get(e['municipio'])
        e['lat'], e['lon'], e['aprox'] = (c[0], c[1], True) if c else (None, None, False)
        e['visto'] = previos.get(e['id'], hoy) if previos is not None else ''
        salida.append(e)
    antes = leer(ruta)
    if any('/event/' not in u and '/m/' not in u for u in FALLIDAS):  # falló alguna lista: sus eventos no se dan por retirados
        FALLIDAS.update(e['url'] for e in antes)
    print(rescatar(salida, antes, FALLIDAS, hoy), 'conservados de páginas que no respondieron')
    if sospechoso(salida, antes, hoy):
        return
    salida.sort(key=lambda e: (e['desde'], e['nombre']))
    with open(ruta, 'w') as f:
        json.dump({'fuente': 'Tickety · tickety.es', 'actualizado': datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%MZ'),
                   'eventos': salida}, f, ensure_ascii=False, indent=0)
    print(len(set(urls)), 'enlaces;', len(salida), 'eventos en Tenerife')


if __name__ == '__main__':
    main()
