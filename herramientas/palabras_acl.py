"""Palabra canaria de la semana (v117): lee del «Diccionario básico de canarismos» de la Academia Canaria de la Lengua
(academiacanarialengua.org; su robots.txt lo permite) las palabras de PALABRAS y escribe palabras.js con sus acepciones
literales (hasta 2, sin las marcas gramaticales) y el ejemplo de la Academia. Uso: python3 herramientas/palabras_acl.py
Pausa de 1,2 s entre peticiones. El orden de la lista es el de las semanas."""
import re, html, json, time, urllib.request
UA = "EscapadasCatalogo/1.0 (https://github.com/paniaguadediego-bit/FamiliadeAMuchis.Escapadas)"
PALABRAS = ('guagua gofio baifo chacho magua enyesque majalulo mojo timple pelete fisco bochinche tabaiba tenderete millo cotufa '
            'sancocho totorota fechillo malpais chola parranda cardon arretranco bubango almogrote alongarse tolete guarapo sorimba '
            'gaveta tuno fanoso cambullon jeito escaldon tea arrorro tunera machango queque mago trinque cherne fleje folia '
            'rapadura tenique cachimba guirre frangollo zurron').split()
def limpio(x): return re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', '', x))).strip()
def leer(w):
    url = f"https://www.academiacanarialengua.org/diccionario/entrada/{w}/"
    for _ in range(3):
        try: return url, urllib.request.urlopen(urllib.request.Request(url, headers={'User-Agent': UA}), timeout=20).read().decode('utf-8')
        except Exception: time.sleep(3)
    return url, None
def acepciones(s):
    out = []
    for a in re.findall(r'<p class="acepcion">(.*?)</p>', s, re.S)[:2]:
        a = re.sub(r'<span style[^>]*>.*?</span>', '', a, flags=re.S)
        a = re.sub(r'<i class="etiqueta"[^>]*>.*?</i>', '', a, flags=re.S)
        a = re.sub(r'\(Fig\.?\s*\d+\)|□.*$', '', a, flags=re.S).strip()
        m = re.search(r'(?<=\.)\s*<i>((?:(?!<i>|</i>).|<i>.*?</i>)*)</i>\s*\.?\s*$', a, re.S); ej = ''
        if m and limpio(m.group(1)).count(' ') >= 2: ej = limpio(m.group(1)); a = a[:m.start()]
        t = re.sub(r'^(?:[\s.,]|y\s)+', '', limpio(a)).strip()
        if t: out.append({'t': t, 'ej': ej})
    return out
if __name__ == '__main__':
    lista = []
    for w in PALABRAS:
        url, s = leer(w); time.sleep(1.2)
        if not s: print('sin respuesta:', w); continue
        h = re.search(r'<h3[^>]*>(.*?)</h3>', s, re.S)
        lista.append({'id': w, 'lema': limpio(h.group(1)) if h else w, 'd': acepciones(s), 'url': url})
    with open('palabras.js', 'w', encoding='utf-8') as f:
        f.write('// Palabra canaria de la semana (generado por herramientas/palabras_acl.py). Fuente: Academia Canaria de la Lengua,\n')
        f.write('// «Diccionario básico de canarismos». Definiciones y ejemplos literales; cada entrada enlaza a la suya.\n')
        f.write('const PALABRAS = ' + json.dumps(lista, ensure_ascii=False, indent=0) + ';\n')
    print(len(lista), 'palabras')
