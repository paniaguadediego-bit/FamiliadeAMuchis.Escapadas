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
import datetime, html, json, os, re, sys, time, unicodedata, urllib.request

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from noticias_aytos import fechas, categoria  # mismas reglas de fechas y categorías

UA = "Mozilla/5.0 (compatible; EscapadasCatalogo/1.0; +https://github.com/paniaguadediego-bit/FamiliadeAMuchis.Escapadas)"
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = 'https://tickety.es'
LISTAS = ['/', '/pages/conciertos', '/pages/festivales%20tickety', '/pages/teatro%20tickety', '/pages/fiestas%20y%20clubes']
MUNIS = ['Adeje', 'Arafo', 'Arico', 'Arona', 'Buenavista del Norte', 'Candelaria', 'El Rosario', 'El Sauzal', 'El Tanque',
         'Fasnia', 'Garachico', 'Granadilla de Abona', 'Guía de Isora', 'Güímar', 'Icod de los Vinos', 'La Guancha',
         'La Matanza de Acentejo', 'La Orotava', 'La Victoria de Acentejo', 'Los Realejos', 'Los Silos', 'Puerto de la Cruz',
         'San Cristóbal de La Laguna', 'San Juan de la Rambla', 'San Miguel de Abona', 'Santa Cruz de Tenerife', 'Santa Úrsula',
         'Santiago del Teide', 'Tacoronte', 'Tegueste', 'Vilaflor de Chasna']
OTROS = {'La Laguna': 'San Cristóbal de La Laguna', 'Los Cristianos': 'Arona', 'Playa de las Américas': 'Arona',
         'Costa Adeje': 'Adeje', 'Granadilla': 'Granadilla de Abona', 'Icod': 'Icod de los Vinos', 'Vilaflor': 'Vilaflor de Chasna'}
T0 = time.time()
llano = lambda t: unicodedata.normalize('NFD', t.lower()).encode('ascii', 'ignore').decode()


def get(url):
    if os.environ.get('TRAZA'):
        print('  ·', round(time.time() - T0), url[-70:], flush=True)
    for i in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': UA}), timeout=20) as r:
                return r.read().decode('utf-8', 'replace')
        except Exception:
            time.sleep(6 * (i + 1))
    return ''


def texto(pag):
    t = re.sub(r'<(script|style)[^>]*>.*?</\1>', '', pag, flags=re.S)
    t = html.unescape(re.sub(r'<[^>]+>', ' | ', t))
    return re.sub(r'(\s*\|\s*)+', ' | ', re.sub(r'\s+', ' ', t))


def municipio(lugar):
    l = llano(lugar)
    if 'tenerife' not in l and not any(llano(m) in l for m in MUNIS):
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
    m = re.search(r'\| ((?:lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo)[^|]{4,80}?\d{4}) \| ([^|]{8,220}?Espa[ñn]a) \|', s, re.I)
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
    return {'id': 'tk-' + url.rstrip('/').split('/')[-1][:56], 'nombre': nombre[:100], 'desde': d, 'hasta': h, 'lugar': lugar[:140],
            'municipio': muni, 'categoria': categoria(nombre + ' ' + corto[:120]), 'extracto': corto, 'foto': og('image'), 'url': url}


def main():
    hoy = datetime.date.today().isoformat()
    urls = []
    for l in LISTAS:
        urls += re.findall(r'href="(https://tickety\.es/(?:event|grouping-event)/[^"#?\s]+)"', get(BASE + l)); time.sleep(1)
    # Las agrupaciones (festivales, ciclos) enlazan a sus eventos.
    for g in [u for u in dict.fromkeys(urls) if '/grouping-event/' in u]:
        urls += re.findall(r'href="(https://tickety\.es/event/[^"#?\s]+)"', get(g)); time.sleep(1)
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
    salida.sort(key=lambda e: (e['desde'], e['nombre']))
    with open(ruta, 'w') as f:
        json.dump({'fuente': 'Tickety · tickety.es', 'actualizado': datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%MZ'),
                   'eventos': salida}, f, ensure_ascii=False, indent=0)
    print(len(set(urls)), 'enlaces;', len(salida), 'eventos en Tenerife')


if __name__ == '__main__':
    main()
