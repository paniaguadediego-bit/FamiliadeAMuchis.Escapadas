"""Miniaturas de los eventos (v118): las fotos de las agendas son de 1200 px o más (hasta 700 KB) y, con decenas en la
lista de Eventos, el móvil se quedaba sin memoria y dejaba zonas sin pintar al desplazar. Este lector baja cada foto una
vez y guarda una copia cuadrada de 160 px en WebP (sin EXIF) en fotos/ev/<id>.webp; borra las de eventos que ya no están.
data/miniaturas.json = [ids con miniatura]. La foto grande se sigue viendo al abrir la ficha (desde su web).
Uso: python3 herramientas/miniaturas_eventos.py (lo ejecutan eventos.yml y noticias.yml tras leer las agendas)."""
import io, json, os, re, time, urllib.parse, urllib.request, urllib.robotparser
from PIL import Image, ImageOps
UA = "EscapadasCatalogo/1.0 (https://github.com/paniaguadediego-bit/FamiliadeAMuchis.Escapadas)"
DATOS = ['data/agenda.json', 'data/agenda_auditorio.json', 'data/agenda_tickety.json', 'data/agenda_fever.json', 'data/agenda_tenerifemusic.json', 'data/agenda_hoytenerife.json', 'data/agenda_canariasevents.json', 'data/agenda_lagenda.json', 'data/revision.json']
DIR, LADO = 'fotos/ev', 160
nombre = lambda i: re.sub(r'[^a-z0-9-]', '-', i.lower())[:90]

def fotos():
    out = {}
    for p in DATOS:
        try: d = json.load(open(p, encoding='utf-8'))
        except Exception: continue
        for e in d.get('eventos') or d.get('avisos') or []:
            if e.get('id') and e.get('foto', '').startswith('http'): out[e['id']] = e['foto']
    return out

ROBOTS = {}
def permitida(url):
    """(v150) ¿Deja su servidor leer esta foto? Un robots.txt por servidor; si no hay (o no responde), no prohíbe nada."""
    p = urllib.parse.urlsplit(url); base = f'{p.scheme}://{p.netloc}'
    if base not in ROBOTS:
        r = urllib.robotparser.RobotFileParser()
        try:
            t = urllib.request.urlopen(urllib.request.Request(base + '/robots.txt', headers={'User-Agent': UA}), timeout=15).read().decode('utf-8', 'replace')
        except Exception: t = ''
        r.parse([] if '<html' in t[:600].lower() else t.splitlines()); ROBOTS[base] = r
    return ROBOTS[base].can_fetch(UA, url)

def mini(url, dest):
    if not permitida(url): raise PermissionError('robots.txt')
    req = urllib.request.Request(url, headers={'User-Agent': UA})
    raw = urllib.request.urlopen(req, timeout=25).read()
    if len(raw) > 15_000_000: raise ValueError('demasiado grande')
    im = Image.open(io.BytesIO(raw)); im.draft('RGB', (LADO * 2, LADO * 2))
    im = ImageOps.exif_transpose(im).convert('RGB')
    im = ImageOps.fit(im, (LADO, LADO), Image.LANCZOS)
    im.save(dest, 'WEBP', quality=72, method=6)  # sin exif: Pillow no lo copia si no se pasa

if __name__ == '__main__':
    os.makedirs(DIR, exist_ok=True)
    fs, hechas, nuevas, fallos = fotos(), [], 0, 0
    for i, url in fs.items():
        dest = f'{DIR}/{nombre(i)}.webp'
        if not os.path.exists(dest):
            try: mini(url, dest); nuevas += 1; time.sleep(0.4)
            except Exception as e: fallos += 1; print('sin miniatura:', i, type(e).__name__); continue
        hechas.append(i)
    vivas = {f'{nombre(i)}.webp' for i in hechas}
    borradas = [f for f in os.listdir(DIR) if f.endswith('.webp') and f not in vivas]
    for f in borradas: os.remove(f'{DIR}/{f}')
    json.dump(sorted(hechas), open('data/miniaturas.json', 'w', encoding='utf-8'), ensure_ascii=False, separators=(',', ':'))
    print(f'{len(hechas)} miniaturas ({nuevas} nuevas, {len(borradas)} borradas, {fallos} sin foto)')
