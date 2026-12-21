#!/usr/bin/env python3
"""Eventos de Fever en Tenerife (feverup.com/es/tenerife; su robots.txt permite estas páginas) → data/agenda_fever.json, con
el mismo formato que data/agenda.json (la app junta todas las agendas y quita los repetidos).

- Solo categorías de eventos (conciertos, Candlelight, teatro y comedia, monólogos, danza, ballet, cine): Fever también vende
  tours, excursiones, restaurantes y atracciones, que no son eventos.
- De cada lista, el bloque schema.org «ItemList» (los planes /m/N); de cada plan, el bloque «Event»: nombre, descripción,
  inicio, fin, foto y coordenadas del lugar. Municipio = el del sitio del catálogo más cercano a esas coordenadas.
- Planes con sesiones durante más de un mes: se guarda la próxima sesión («hay más fechas»); al leer otra vez avanza sola.
Lo ejecuta GitHub Actions con las demás agendas (.github/workflows/eventos.yml).
"""
import datetime, html, json, math, os, re, time, urllib.request
from conservar import leer, rescatar, sospechoso

UA = "EscapadasCatalogo/1.0 (https://github.com/paniaguadediego-bit/FamiliadeAMuchis.Escapadas)"
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CATS = {'candlelight': 'musica', 'conciertos-festivales': 'musica', 'eventos-musicales': 'musica', 'teatro-comedia-espectaculos': 'teatro',
        'monologos': 'teatro', 'espectaculos-danza': 'teatro', 'ballet': 'teatro', 'cine': 'cine'}


FALLIDAS = set()  # páginas que hoy no han respondido


def get(url):
    for i in range(3):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': UA}), timeout=25) as r:
                return r.read().decode('utf-8', 'replace')
        except Exception as e:
            print('  ! ', url[-60:], '→', getattr(e, 'code', '') or type(e).__name__, flush=True)
            if getattr(e, 'code', 0) in (404, 410):  # ya no existe
                return ''
            time.sleep(6 * (i + 1))
    FALLIDAS.add(url)
    return ''


def bloques(pag):
    out = []
    for b in re.findall(r'<script[^>]*application/ld\+json[^>]*>(.*?)</script>', pag, re.S):
        try:
            d = json.loads(b)
        except ValueError:
            continue
        out += d if isinstance(d, list) else [d]
    return out


def main():
    hoy = datetime.date.today()
    sitios = [s for s in json.load(open(os.path.join(REPO, 'data', 'sitios.json'))) if s.get('lat') and s['tipo'] != 'evento' and not s.get('aprox')]
    def municipio(la, lo):
        return min(sitios, key=lambda s: math.hypot(s['lat'] - la, (s['lon'] - lo) * 0.88))['municipio']
    origen = {}
    for c, cat in CATS.items():
        for b in bloques(get(f'https://feverup.com/es/tenerife/{c}')):
            if b.get('@type') == 'ItemList':
                for it in b.get('itemListElement', []):
                    u = it.get('url', '')
                    if re.match(r'https://feverup\.com/m/\d+$', u):
                        origen.setdefault(u, cat)
        time.sleep(1)
    if not origen:  # (v85) sin listas (web caída o no responde): se conserva la última lectura buena
        print('Sin listas de Fever: se deja data/agenda_fever.json como estaba'); return
    ruta = os.path.join(REPO, 'data', 'agenda_fever.json')
    previos = {e['id']: e.get('visto', '') for e in json.load(open(ruta)).get('eventos', [])} if os.path.exists(ruta) else None
    salida = []
    for u, cat in origen.items():
        ev = next((b for b in bloques(get(u)) if b.get('@type') == 'Event' and b.get('startDate')), None); time.sleep(1)
        if not ev:
            continue
        geo = (ev.get('location') or {}).get('geo') or {}
        la, lo = geo.get('latitude'), geo.get('longitude')
        if not (la and lo and 27.95 < la < 28.62 and -16.95 < lo < -16.1):
            continue  # fuera de Tenerife o sin lugar
        d, h = ev['startDate'][:10], (ev.get('endDate') or ev['startDate'])[:10]
        if h < hoy.isoformat():
            continue
        mas = (datetime.date.fromisoformat(h) - datetime.date.fromisoformat(d)).days > 31
        if mas:
            h = d  # sesiones durante meses: la próxima (la siguiente lectura la adelanta)
        desc = html.unescape(re.sub(r'\s+', ' ', ev.get('description') or '')).strip()
        corto = desc if len(desc) <= 220 else desc[:220].rsplit(' ', 1)[0] + '…'
        muni = municipio(la, lo)
        lugar = (ev.get('location') or {}).get('name') or ''
        e = {'id': 'fv-' + u.rsplit('/', 1)[1], 'nombre': html.unescape(ev.get('name', ''))[:100], 'desde': d, 'hasta': h,
             'lugar': html.unescape(lugar)[:140], 'municipio': muni, 'categoria': cat,
             'extracto': (('Hay más fechas en Fever. ' if mas else '') + corto)[:300],
             'foto': ev.get('image') if isinstance(ev.get('image'), str) else '', 'url': u,
             'lat': round(la, 5), 'lon': round(lo, 5), 'aprox': False}
        e['visto'] = previos.get(e['id'], hoy.isoformat()) if previos is not None else ''
        salida.append(e)
    antes = leer(ruta)
    if any('/event/' not in u and '/m/' not in u for u in FALLIDAS):  # falló alguna lista: sus eventos no se dan por retirados
        FALLIDAS.update(e['url'] for e in antes)
    print(rescatar(salida, antes, FALLIDAS, hoy.isoformat()), 'conservados de páginas que no respondieron')
    if sospechoso(salida, antes, hoy.isoformat()):
        return
    salida.sort(key=lambda e: (e['desde'], e['nombre']))
    with open(ruta, 'w') as f:
        json.dump({'fuente': 'Fever · feverup.com', 'actualizado': datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%MZ'),
                   'eventos': salida}, f, ensure_ascii=False, indent=0)
    print(len(origen), 'planes en las listas;', len(salida), 'eventos en Tenerife')


if __name__ == '__main__':
    main()
