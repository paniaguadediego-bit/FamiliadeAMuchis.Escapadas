#!/usr/bin/env python3
"""📰 Eventos de las webs de los ayuntamientos → data/revision.json. Con fecha, salen en Eventos; sin ella, en la caja
«📰 Anunciados sin fecha».

Qué lee (todas permiten el acceso en su robots.txt):
- Arona: agenda (RSS con fecha, hora, lugar y coordenadas) y titulares de noticias (RSS).
- Adeje: agenda (/agenda → /evento/N, «Fecha: …»).
- La Orotava: agenda (/es/agenda/…) y titulares de noticias.
- Puerto de la Cruz: noticias (API pública de WordPress del propio sitio).
- La Laguna: eventos de la portada y de /actualidad/eventos/ («Inicio: …») y titulares de noticias.
- (v134) Candelaria y El Sauzal: su agenda (API pública «The Events Calendar» de WordPress: fechas, lugar, foto).
- (v176) Güímar: noticias (www.guimar.es/noticias).
- (v178) Arafo: las páginas nuevas de su web (casi todo son trámites o carteles en imagen, que no se leen). Arafo y Fasnia: sus fiestas en
  www.festivalesdeespana.com, solo con fecha segura. La web de Fasnia daba error 500 en todo (25-12-2026); eldigitalsur.com tiene Cloudflare: no se lee.
- (v134) Tacoronte: noticias (API pública de WordPress, como Puerto de la Cruz). Icod también la tiene, pero sus noticias
  no se actualizan desde 2025 y las fechas sin año acababan en el año siguiente: no se lee.
- NO se leen: Santa Úrsula (su robots.txt prohíbe todo acceso de programas), Los Realejos (certificado de la web no
  válido) y Granadilla de Abona (corta la conexión). No se evaden esos bloqueos.
- Santa Cruz de Tenerife tampoco: su web corta las conexiones de programas. (v147) Ya no se intenta.
Si una web no responde un día, se conservan sus avisos anteriores (v147).
Las noticias solo entran si el titular suena a evento (concierto, festival, feria…). La fecha se toma del texto
(«12 y 13 de diciembre de 2026», «del 25 de septiembre al 30 de noviembre», «Fecha: viernes, 4 de diciembre…»);
si no hay una clara, el aviso entra «sin fecha». Nunca se inventa: cada aviso lleva su enlace.
Lo ejecuta GitHub Actions cada mañana (.github/workflows/noticias.yml).
"""
import datetime, html, json, os, re, time, unicodedata, urllib.parse, urllib.request
from conservar import permitida, leer

UA = "EscapadasCatalogo/1.0 (https://github.com/paniaguadediego-bit/FamiliadeAMuchis.Escapadas)"
REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
HOY = datetime.date.today()
MESES = {m: i + 1 for i, m in enumerate(['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto',
                                         'septiembre', 'octubre', 'noviembre', 'diciembre'])}
M = '(' + '|'.join(MESES) + ')'
EVENTO = re.compile(r'concierto|festival|feria|fiesta|romer[ií]a|carnaval|navidad|navide|bel[eé]n|cabalgata|mercad|noche |'
                    r'ruta|exposici|muestra|teatro|espect[aá]culo|actuaci|baile|verbena|coral|certamen|degusta|gastron|'
                    r'cine|recital|desfile|carrera|marat[oó]n|torneo|jornadas?|encuentro|tapas|zarzuela|[oó]pera|danza|'
                    r'circo|magia|pregón|procesi|encendido|alumbrado|celebra|homenaje|gala|programa', re.I)
NO_EVENTO = re.compile(r'pleno|junta de gobierno|presupuesto|licitaci|subvenci|convocatoria|empleo|obras? |comunicado|'
                       r'bases |adjudicaci|elecciones|electoral|registro cerrado|ayudas|contrat|tasa|ordenanza|polic[ií]a|vandal|cierre|corte de|tr[aá]fico|'
                       r'busca[n]? (personal|trabajador)|ofertas? de (trabajo|empleo)|selecci[oó]n de personal|vacantes?|'
                       r'puestos? de trabajo|bolsa de|inserci[oó]n laboral|desemple|empleab|donaci[oó]n de sangre|dnie|pasaporte|'
                       r'exposici[oó]n p[uú]blica del|expediente|cuenta general|informaci[oó]n p[uú]blica', re.I)  # (v77) ferias de empleo, no eventos
CATS = [  # la misma clasificación que la agenda de Turismo de Tenerife (agenda_webtenerife.py)
    ('fiestas', r'romer[ií]a|fiestas? (de|en honor|patronal)|verbena|procesi[oó]n|bajada de|carnaval|baile de magos|cabalgata|encendido|pregón'),
    ('cine', r'\bcine\b|cinema|pel[ií]cula|cortometraje|filmoteca|cinef[oó]rum|\bfilm\b'),
    ('teatro', r'teatro|musical|danza|ballet|ópera|opera|comedia|mon[oó]logo|magia|circo|flamenco|espect[aá]culo|zarzuela'),
    ('musica', r'concierto|tour\b|gira|cantante|guitarr|piano|festival|m[uú]sica|orquesta|sinf[oó]nic|jazz|banda|coro|coral|gospel|recital|tributo'),
    ('deporte', r'carrera|marat[oó]n|trail|san silvestre|torneo|campeonato|surf|regata|ciclis|triatl|partido|f[uú]tbol|baloncesto|\d+ ?km\b'),
    ('expo', r'exposici[oó]n|muestra|museo|fotograf|instalaci[oó]n'),
    ('feria', r'feria|mercad|gastron|vino|degust|navidad|bel[eé]n|tapas'),
    ('ninos', r'infantil|niñ[oa]s|familia'),
]
categoria = lambda t: next((c for c, p in CATS if re.search(p, t, re.I)), 'otros')
limpia = lambda x: re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', x or ''))).strip()
slug = lambda t: re.sub(r'[^a-z0-9]+', '-', unicodedata.normalize('NFD', t.lower()).encode('ascii', 'ignore').decode()).strip('-')


class _Https(urllib.request.HTTPRedirectHandler):
    """Algunas webs (Adeje) redirigen a http://: se sigue la misma dirección en https://."""
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return super().redirect_request(req, fp, code, msg, headers, re.sub(r'^http://', 'https://', newurl))


ABRIR = urllib.request.build_opener(_Https)


FALLOS = []  # páginas que hoy no han respondido (se vacía con cada ayuntamiento)


def get(url):
    if os.environ.get('NOTICIAS_TRAZA'):
        print('  ·', url[:100], flush=True)
    if permitida(url) is False:  # (v152) por si una web cambia de idea
        print('  robots.txt no deja:', url[:80]); return ''
    for i in range(3):
        try:
            with ABRIR.open(urllib.request.Request(url, headers={'User-Agent': UA}), timeout=25) as r:
                return r.read().decode('utf-8', 'replace')
        except Exception as e:
            if getattr(e, 'code', 0) in (404, 410):  # ya no existe
                return ''
            time.sleep(6 * (i + 1))
    FALLOS.append(url)
    return ''


def texto(pag):
    t = re.sub(r'<(script|style)[^>]*>.*?</\1>', '', pag, flags=re.S)
    t = html.unescape(re.sub(r'<[^>]+>', ' | ', t))
    return re.sub(r'(\s*\|\s*)+', ' | ', re.sub(r'\s+', ' ', t))


# (v177) Un día sin año se cuenta desde que se publicó la noticia, no desde hoy: «hasta el domingo 25 de octubre», publicado en octubre
# y leído en diciembre, salía para el octubre siguiente.
PUBLICADO = None


def dia(d, mes, anio=None):
    ref = PUBLICADO or HOY
    try:
        f = datetime.date(int(anio) if anio else ref.year, MESES[mes.lower()], int(d))
    except ValueError:
        return None
    if not anio and f < ref - datetime.timedelta(days=60):
        f = f.replace(year=f.year + 1)
    return f


def fechas(s, futuras=False):
    """Día o rango claro del texto → (desde, hasta) ISO, o ('', '') si no hay. Con futuras=True, el primero que no ha
    pasado (en las noticias, la primera fecha suele ser la de publicación)."""
    s = re.sub(r'(\d{1,2} de ' + M + r'),? (\d{4})', r'\1 de \3', s.replace('|', ' '), flags=re.I)  # «28 de noviembre, 2026»
    s = re.sub(r'\b(\d{1,2})/(\d{1,2})/(20\d\d)\b', lambda m: f"{int(m.group(1))} de {list(MESES)[int(m.group(2)) - 1]} de {m.group(3)}" if 1 <= int(m.group(2)) <= 12 else m.group(0), s)
    hallados = []
    for m in re.finditer(r'del? (\d{1,2})(?: de ' + M + r')?(?: de (\d{4}))? al? (\d{1,2}) de ' + M + r'(?: de (\d{4}))?', s, re.I):
        a2 = m.group(6); b = dia(m.group(4), m.group(5), a2)
        a = dia(m.group(1), m.group(2) or m.group(5), m.group(3) or a2)
        if a and b:
            if a > b:
                a = a.replace(year=a.year - 1)
            hallados.append((m.start(), a, b))
    for m in re.finditer(r'(\d{1,2}) y (\d{1,2}) de ' + M + r'(?: de (\d{4}))?', s, re.I):
        a, b = dia(m.group(1), m.group(3), m.group(4)), dia(m.group(2), m.group(3), m.group(4))
        if a and b:
            hallados.append((m.start(), a, b))
    rangos = list(hallados)  # un día suelto que forma parte de un rango ya visto no cuenta aparte
    for m in re.finditer(r'(\d{1,2}) de ' + M + r'(?: de (\d{4}))?', s, re.I):
        a = dia(m.group(1), m.group(2), m.group(3))
        if a and not any(x <= m.start() <= x + 60 for x, _, _ in rangos):
            hallados.append((m.start(), a, a))
    for _, a, b in sorted(hallados, key=lambda h: h[0]):
        if not futuras or b >= HOY:
            return a.isoformat(), b.isoformat()
    return '', ''


DIAS_SEM = {'lunes': 0, 'martes': 1, 'miercoles': 2, 'miércoles': 2, 'jueves': 3, 'viernes': 4, 'sabado': 5, 'sábado': 5, 'domingo': 6}


def relativa(s, publicado):
    """«este sábado», «el próximo viernes», «mañana» → día; (v135) «este fin de semana» → «sábado|domingo» (rango),
    contando desde la fecha de publicación de la noticia."""
    if not publicado:
        return ''
    m = re.search(r'\b(este|el pr[oó]ximo|este pr[oó]ximo|pr[oó]ximo)\s+fin de semana\b', s, re.I)
    if m:
        n = (5 - publicado.weekday()) % 7
        if n == 0 and 'pr' in m.group(1).lower() and publicado.weekday() == 5:
            n = 7
        if publicado.weekday() == 6:  # publicada en domingo: «este fin de semana» es hoy
            n = -1
        sab = publicado + datetime.timedelta(days=n)
        return sab.isoformat() + '|' + (sab + datetime.timedelta(days=1)).isoformat()
    m = re.search(r'\b(?:este|esta|el pr[oó]ximo|este pr[oó]ximo|pr[oó]ximo)\s+(lunes|martes|mi[eé]rcoles|jueves|viernes|s[aá]bado|domingo)\b', s, re.I)
    if m:
        n = (DIAS_SEM[m.group(1).lower()] - publicado.weekday()) % 7 or 7
        return (publicado + datetime.timedelta(days=n)).isoformat()
    if re.search(r'\bma[ñn]ana\b', s[:400], re.I):
        return (publicado + datetime.timedelta(days=1)).isoformat()
    return ''


def resumen(t):
    """(v77) Texto sacado de una página entera: «| Noticias | menu | search | … | 22 €». Solo se quedan los trozos que son
    frases (40 caracteres o más); el menú, la hora, el precio suelto y los botones fuera."""
    t = limpia(t)
    if '|' not in t:
        return t
    return ' '.join(x.strip() for x in t.split('|') if len(x.strip()) >= 40 and ' ' in x.strip())


def aviso(muni, clase, id_, titulo, url, desde='', hasta='', lugar='', extracto='', foto='', lat=None, lon=None):
    ex = resumen(extracto)
    if limpia(titulo)[:60] and ex.startswith(limpia(titulo)[:60]):
        ex = ex[len(limpia(titulo)):].strip(' .:-')  # el titular repetido al principio
    ex = ex if len(ex) <= 240 else ex[:240].rsplit(' ', 1)[0] + '…'
    return {'id': id_[:70], 'municipio': muni, 'clase': clase, 'titulo': limpia(titulo)[:120], 'url': url, 'desde': desde,
            'categoria': categoria(limpia(titulo) + ' ' + ex[:120]),
            'hasta': hasta or desde, 'lugar': limpia(lugar)[:100], 'extracto': ex, 'foto': foto, 'lat': lat, 'lon': lon}


def es_evento(titulo):
    return bool(EVENTO.search(titulo)) and not NO_EVENTO.search(titulo)


def de_noticia(muni, pref, id_, titulo, url, cuerpo='', publicado=None, pagina=False):
    global PUBLICADO
    PUBLICADO = publicado
    try:
        return _de_noticia(muni, pref, id_, titulo, url, cuerpo, publicado, pagina)
    finally:
        PUBLICADO = None


def _de_noticia(muni, pref, id_, titulo, url, cuerpo, publicado, pagina):  # noqa: C901
    """Noticia con pinta de evento: fecha del titular, del texto o («este sábado») desde el día de publicación.
    Con pagina=True, si el resumen no trae fecha se lee la noticia entera."""
    if not es_evento(titulo):
        return None
    d, h = fechas(titulo, True)
    tx = texto(cuerpo)[:2500] if cuerpo else ''
    if not d and tx:
        d, h = fechas(tx, True)
    if not d and pagina:
        pag = get(url); time.sleep(1)
        cuerpo = (re.search(r'<article.*?</article>', pag, re.S) or [None])[0] or pag
        tx = resumen(texto(cuerpo)[:6000]); d, h = fechas(tx, True)  # (v78) solo frases: la cabecera de Arona trae la fecha de hoy
    if not d:
        r = relativa(titulo + ' ' + tx, publicado)
        a_, _, b_ = r.partition('|'); b_ = b_ or a_
        if r and b_ >= HOY.isoformat():
            d, h = a_, b_
    # (v135) «… hasta el (próximo) 8 de diciembre» en una noticia publicada antes: va desde la publicación hasta ese día
    m = re.search(r'\bhasta el (?:pr[oó]ximo )?(\d{1,2} de ' + M + r'(?: de \d{4})?)', titulo + ' ' + tx[:600], re.I)
    if m and publicado and d and d == h and fechas(m.group(1), True)[0] == d and publicado.isoformat() < d:
        d = publicado.isoformat()
    if not d and (fechas(titulo)[0] or fechas(tx)[0] or re.search(r'\b(hoy|ayer|este (viernes|s[aá]bado|domingo)|celebr[oó]|reuni[oó]|cerr[oó]|despide)\b', titulo + ' ' + tx[:300], re.I)):
        return None  # solo trae fechas ya pasadas (o habla de algo que ya ocurre/ocurrió): no es un aviso útil
    return aviso(muni, 'noticia', f'rv-{pref}-{id_}', titulo, url, d, h, extracto=texto(cuerpo)[:5000] if cuerpo else '')


def arona():
    out = []
    for it in re.findall(r'<item>(.*?)</item>', get('https://www.arona.org/DesktopModules/Agenda/Feed.ashx?format=rss'), re.S):
        g = lambda p: (re.search(p, it, re.S) or [None, ''])[1]
        ini = g(r'<xCal:dtstart><xCal:date-time>([\d-]+)'); fin = g(r'<xCal:dtend><xCal:date-time>([\d-]+)')
        lat, lon = g(r'<xCal:latitude>([-\d.]+)'), g(r'<xCal:longitude>([-\d.]+)')
        out.append(aviso('Arona', 'agenda', 'rv-aro-' + g(r'Agenda/(\d+)</guid>'), g(r'<title>(.*?)</title>'),
                         html.unescape(g(r'<link>(.*?)</link>')), ini, fin or ini, g(r'<xCal:location>(.*?)</xCal:location>'),
                         html.unescape(g(r'<description>(.*?)</description>')), g(r'<enclosure url="([^"]+)"'),
                         float(lat) if lat else None, float(lon) if lon else None))
    rss = get('https://www.arona.org/DesktopModules/Noticias/Feed.ashx?format=rss')
    for it in re.findall(r'<item>(.*?)</item>', rss, re.S)[:60]:
        g = lambda p: (re.search(p, it, re.S) or [None, ''])[1]
        pub = g(r'<pubDate>[A-Za-z]{3}, (\d{1,2} [A-Za-z]{3} \d{4})')
        pub = datetime.datetime.strptime(pub, '%d %b %Y').date() if pub else None
        n = de_noticia('Arona', 'aron', g(r'Noticias/(\d+)</guid>'), html.unescape(g(r'<title>(.*?)</title>')),
                       html.unescape(g(r'<link>(.*?)</link>')), html.unescape(g(r'<description>(.*?)</description>')), pub, pagina=True)
        if n:
            out.append(n)
    return out


def adeje():
    ids = []
    for p in range(1, 4):
        nuevos = [i for i in re.findall(r'/evento/(\d+)', get(f'https://www.adeje.es/agenda?pag={p}&TipoEvento=99&ViewStyle=LIST')) if i not in ids]
        if not nuevos:
            break
        ids += nuevos; time.sleep(1)
    out = []
    for i in dict.fromkeys(ids):
        pag = get(f'https://www.adeje.es/evento/{i}'); time.sleep(1)
        og = lambda k: html.unescape((re.search(r'<meta property="og:%s" content="([^"]*)"' % k, pag) or [None, ''])[1])
        s = texto(pag); m = re.search(r'Fecha: \| ([^|]{6,90})', s)
        d, h = fechas(m.group(1)) if m else ('', '')
        cuerpo = (re.search(r'Descripci[oó]n[^|]*\| (.{20,600}?) \|', s) or [None, ''])[1]
        out.append(aviso('Adeje', 'agenda', f'rv-ade-{i}', og('title'), f'https://www.adeje.es/evento/{i}', d, h,
                         extracto=cuerpo, foto=og('image')))
    return out


def orotava():
    out, base = [], 'https://www.laorotava.es'
    for u in dict.fromkeys(re.findall(r'href="(/es/agenda/[^"#?]+)"', get(base + '/es/agenda'))):
        pag = get(base + u); time.sleep(1)
        og = lambda k: html.unescape((re.search(r'<meta property="og:%s" content="([^"]*)"' % k, pag) or [None, ''])[1])
        s = texto(pag); m = re.search(r'Fechas?: ([^|]{6,120})', s)
        cuerpo = texto((re.search(r'<article.*?</article>', pag, re.S) or [''])[0])[:3000]
        d, h = fechas(m.group(1)) if m else fechas(cuerpo, True)
        if not m and not d and fechas(cuerpo)[0]:
            continue  # solo fechas ya pasadas
        tit = og('title') or limpia((re.search(r'<h1[^>]*>(.*?)</h1>', pag, re.S) or [None, ''])[1]) or limpia((re.search(r'<title>(.*?)</title>', pag, re.S) or [None, ''])[1])
        out.append(aviso('La Orotava', 'agenda', 'rv-oro-' + slug(u.split('/')[-1])[:50], re.sub(r'\s*\|.*$', '', tit), base + u, d, h,
                         extracto=og('description'), foto=og('image')))
    for u in dict.fromkeys(re.findall(r'href="(/es/noticias/[^"#?]+)"', get(base + '/es/noticias'))):
        tit = u.split('/')[-1].replace('-', ' ')
        if not es_evento(tit):
            continue
        pag = get(base + u); time.sleep(1)
        og = lambda k: html.unescape((re.search(r'<meta property="og:%s" content="([^"]*)"' % k, pag) or [None, ''])[1])
        t2 = og('title') or limpia((re.search(r'<title>(.*?)</title>', pag, re.S) or [None, ''])[1]).split(' | ')[0]
        n = de_noticia('La Orotava', 'oron', slug(u.split('/')[-1])[:50], t2 or tit, base + u,
                       (re.search(r'<article.*?</article>', pag, re.S) or [''])[0])
        if n:
            n['foto'] = og('image'); out.append(n)
    return out


def puerto():
    out = []
    try:
        posts = json.loads(get('https://www.puertodelacruz.es/wp-json/wp/v2/posts?per_page=40&_fields=id,date,link,title,excerpt,content') or '[]')
    except ValueError:
        posts = []
    for p in posts:
        n = de_noticia('Puerto de la Cruz', 'pue', str(p['id']), limpia(p['title']['rendered']), p['link'],
                       p.get('content', {}).get('rendered', '') or p.get('excerpt', {}).get('rendered', ''),
                       datetime.date.fromisoformat(p['date'][:10]) if p.get('date') else None)
        if n:
            out.append(n)
    return out


def wp_noticias(muni, pref, base):
    """Noticias de un WordPress municipal por su API pública (/wp-json/wp/v2/posts)."""
    out = []
    try:
        posts = json.loads(get(base + '/wp-json/wp/v2/posts?per_page=40&_fields=id,date,link,title,excerpt,content') or '[]')
    except ValueError:
        posts = []
    for p in posts if isinstance(posts, list) else []:
        n = de_noticia(muni, pref, str(p['id']), limpia(p['title']['rendered']), p['link'],
                       p.get('content', {}).get('rendered', '') or p.get('excerpt', {}).get('rendered', ''),
                       datetime.date.fromisoformat(p['date'][:10]) if p.get('date') else None)
        if n:
            out.append(n)
    return out


def tribe(muni, pref, base):
    """(v134) Agenda de un WordPress con «The Events Calendar» (/wp-json/tribe/events/v1/events): eventos con su fecha."""
    out, pag = [], 1
    while pag <= 4:
        try:
            d = json.loads(get(f'{base}/wp-json/tribe/events/v1/events?per_page=50&page={pag}&start_date={HOY.isoformat()}') or '{}')
        except ValueError:
            break
        for e in d.get('events', []):
            v = e.get('venue') if isinstance(e.get('venue'), dict) else {}
            lugar = ', '.join(x for x in [v.get('venue', ''), v.get('city', '')] if x)
            img = e.get('image') if isinstance(e.get('image'), dict) else {}
            foto = ((img.get('sizes') or {}).get('medium') or {}).get('url') or img.get('url', '')
            lat, lon = v.get('geo_lat'), v.get('geo_lng')
            a = aviso(muni, 'agenda', f'rv-{pref}-{e["id"]}', e.get('title', ''), e.get('url', ''), (e.get('start_date') or '')[:10],
                      (e.get('end_date') or '')[:10], lugar, e.get('description', ''), foto,
                      float(lat) if lat else None, float(lon) if lon else None)
            if not NO_EVENTO.search(a['titulo']):
                out.append(a)
        if not d.get('next_rest_url'):
            break
        pag += 1; time.sleep(1)
    return out


def guimar():
    """(v176) Güímar: las 2 primeras páginas de sus noticias (Drupal): titular, foto, entradilla y día («09 Dec», sin año)."""
    out, base, mes = [], 'https://www.guimar.es', 'jan feb mar apr may jun jul aug sep oct nov dec'.split()
    for p in (0, 1):
        lista = get(base + '/noticias' + (f'?page={p}' if p else '')); time.sleep(2)
        for art in re.findall(r'<li class="view-list-item".*?</li>', lista, re.S):
            ut = re.search(r'post-title">\s*<a href="(/[^"?#]+)"[^>]*>(.*?)</a>', art, re.S)
            fp = re.search(r'class="date">(\d{1,2})</span>\s*<span class="date">(\w{3})', art)
            if not ut or not fp or fp.group(2).lower() not in mes:
                continue
            pub = datetime.date(HOY.year, mes.index(fp.group(2).lower()) + 1, int(fp.group(1)))
            pub = pub.replace(year=pub.year - 1) if pub > HOY else pub
            tit = limpia(ut.group(2)); cuerpo = ''
            if es_evento(tit):  # en la lista el texto viene cortado
                pag = get(base + ut.group(1)); time.sleep(2)
                cuerpo = (re.search(r'<div property="schema:text"[^>]*field--name-body[^>]*>(.*?)</div>', pag, re.S) or [None, ''])[1]
            n = de_noticia('Güímar', 'gui', slug(ut.group(1))[:50], tit, base + ut.group(1), cuerpo, pub)
            if n:
                foto = re.search(r'<img[^>]+src="([^"]+)"', art)
                n['foto'] = urllib.parse.urljoin(base, html.unescape(foto.group(1))) if foto else ''; out.append(n)
    return out


def arafo():
    """(v178) Arafo: su web no tiene agenda ni fecha de publicación; las páginas nuevas se añaden al final del sitemap. Solo las que llevan el
    día escrito en el texto y de este año o el que viene."""
    out = []
    for u in re.findall(r'<loc>(https://www\.arafo\.es/[^<]+)</loc>', get('https://www.arafo.es/sitemap.xml'))[-12:]:
        nom = urllib.parse.unquote(u.rsplit('/', 1)[-1]).rsplit('.', 1)[0].replace('-', ' ')
        if not es_evento(nom) or re.search(r'campamento|beca', nom, re.I):
            continue
        pag = get(u); time.sleep(2)
        cuerpo = (re.search(r'id="imContent".*?(?=id="imFooter")', re.sub(r'<ul.*?</ul>', '', pag, flags=re.S), re.S) or [''])[0]
        n = de_noticia('Arafo', 'ara', slug(nom)[:50], limpia((re.search(r'<title>(.*?)</title>', pag, re.S) or [None, nom])[1]).split(' - ')[0], u, cuerpo)
        if n and n['desde']:
            out.append(n)
    return out


# (v178) Fiestas de Arafo y Fasnia en Festivales de España (schema.org «Event») y su mes. Se miran desde dos meses antes. La Navidad de Arafo, no: lagenda.org la da por horas.
FESTIVALES = {
    'Arafo': {'romeria-de-san-isidro-arafo-arafo': 5, 'noche-canaria-de-arafo-arafo': 5, 'fiesta-de-la-cruz-el-aserradero-la-cruz-arafo': 5, 'feria-comarcal-de-artesania-villa-de-arafo': 3,
              'fiestas-de-san-juanito-playa-de-lima-arafo': 6, 'fiestas-de-la-virgen-del-carmen-arafo-arafo': 7, 'baile-de-taifas-de-arafo': 7, 'romeria-de-san-agustin-arafo-arafo': 8,
              'fiestas-patronales-arafo-san-juan-degollado-san-agustin-san-bernardo': 8, 'fiestas-de-san-andres-la-hidalga-el-carreton-arafo': 11},
    'Fasnia': {'fiesta-rural-de-san-valent-in-fuente-nueva-la-zarza-fasnia': 2, 'fiesta-de-los-faroles-la-zarza-fasnia-fasnia': 5, 'fiesta-rural-de-san-antonio-archifira-fasnia': 6,
               'fiestas-de-la-zarza-nuestra-senora-del-carmen-fasnia': 7, 'fiestas-de-las-eras-nuestra-senora-del-carmen-fasnia': 7, 'fiestas-patronales-de-fasnia-san-joaquin-y-santa-ana-fasnia': 7,
               'baile-de-magos-fasnia': 8, 'fiestas-de-el-roque-san-roque-fasnia': 8, 'romeria-de-los-roques-fasnia': 9, 'fiestas-de-nuestra-senora-del-rosario-fasnia': 10}}
# Muchas fichas son «previsiblemente», «en torno al…»: con la fecha a ojo no entran.
DUDOSA = re.compile(r'previsi|previst|en torno|por confirmar|pendiente|tercera semana|segunda semana|a finales|a principios|se celebrar[aá]n? en (julio|agosto)|entre julio|calendario tradicional', re.I)


def festivales(muni):
    out = []
    for s, mes in FESTIVALES[muni].items():
        if (mes - HOY.month) % 12 > 2:
            continue
        u = 'https://www.festivalesdeespana.com/festival/' + s; pag = get(u); time.sleep(2)
        for b in re.findall(r'<script type="application/ld\+json">(.*?)</script>', pag, re.S):
            try:
                e = json.loads(b)
            except ValueError:
                continue
            if not isinstance(e, dict) or e.get('@type') != 'Event' or DUDOSA.search(e.get('description', '')) or 'Scheduled' not in e.get('eventStatus', ''):
                continue
            a = aviso(muni, 'agenda', f'rv-fe-{s}', re.sub(r'\s+20\d\d$', '', e.get('name', '')), u, e.get('startDate', '')[:10], e.get('endDate', '')[:10],
                      (e.get('location') or {}).get('name', ''), e.get('description', ''))
            a['fuente'] = 'Festivales de España'; out.append(a); break
    return out


def laguna():
    out, base = [], 'https://www.aytolalaguna.es'
    urls = re.findall(r'href="(/actualidad/eventos/[^"?#]+/)"', get(base + '/') + get(base + '/actualidad/eventos/'))
    for u in dict.fromkeys(urls):
        pag = get(base + u); time.sleep(1)
        s = texto(pag)
        tit = limpia((re.search(r'<h1[^>]*>(.*?)</h1>', pag, re.S) or [None, ''])[1]) or u.strip('/').split('/')[-1].replace('-', ' ')
        ini = (re.search(r'Inicio: \| ([^|]{6,60})', s) or [None, ''])[1]
        fin = (re.search(r'Fin(?:al)?: \| ([^|]{6,60})', s) or [None, ''])[1]
        d, _ = fechas(ini); h, _ = fechas(fin) if fin else (d, '')
        lugar = (re.search(r'Lugar: \| ([^|]{3,90})', s) or [None, ''])[1]
        cuerpo = (re.search(r'Informaci[oó]n del evento \|.*?\| (.{40,600}?) \|', s) or [None, ''])[1]
        foto = (re.search(r'<meta property="og:image" content="([^"]+)"', pag) or [None, ''])[1]
        out.append(aviso('San Cristóbal de La Laguna', 'agenda', 'rv-lag-' + slug(u.strip('/').split('/')[-1])[:50], tit, base + u,
                         d, h, lugar, cuerpo, foto))
    # (v135) Noticias: la página de cada noticia carga el texto con JavaScript (no se ve), pero la lista trae la fecha de
    # publicación, el titular y la entradilla («La plaza de la Concepción acoge este fin de semana…»). 3 páginas de la lista.
    for pagina in (1, 2, 3):
        lista = get(base + '/actualidad/noticias/' + (f'?searchPage={pagina}' if pagina > 1 else '')); time.sleep(1)
        for art in re.findall(r'<article>(.*?)</article>', lista, re.S):
            ut = re.search(r'href="(/actualidad/noticias/[^"?#]+/)"[^>]*title="([^"]{15,300})"', art)
            u, tit = (ut.group(1), limpia(ut.group(2))) if ut else ('', '')
            plano = limpia(art)
            fp = re.search(r'(\d{1,2}) de ' + M + r' de (\d{4})', plano, re.I)
            if not u or not tit or not fp:
                continue
            pub = datetime.date(int(fp.group(3)), MESES[fp.group(2).lower()], int(fp.group(1)))
            entradilla = plano[plano.find(tit) + len(tit):].strip() if tit in plano else ''
            foto = (re.search(r'<img[^>]+src="([^"]+)"', art) or [None, ''])[1]
            n = de_noticia('San Cristóbal de La Laguna', 'lagn', slug(u.strip('/').split('/')[-1])[:50], tit, base + u, entradilla, pub)
            if n:
                if foto and not n.get('foto'):
                    n['foto'] = base + foto if foto.startswith('/') else foto
                out.append(n)
    return out


def foto_pagina(t, base):
    """(v150) La foto o cartel de una página municipal: la que declara (og:image) o la primera de su contenido. Nunca escudos ni logos."""
    og = re.search(r'<meta property="og:image" content="([^"]+)"', t)
    zona = re.search(r'(?:tribe-events-content|entry-content|<article)(.*)', t, re.S)
    cand = ([og.group(1)] if og else []) + re.findall(r'["\'(](/sites/default/files/(?!css|js|documentos)[^"\')?]+\.(?:jpe?g|png|webp))', t, re.I) \
        + re.findall(r'<img[^>]+src="([^"]+/wp-content/uploads/[^"]+)"', zona.group(1) if zona else t)
    for u in cand:
        u = urllib.parse.urljoin(base, html.unescape(u.strip()))
        if not re.search(r'logo|escudo|favicon|ayuntamiento|footer|\.svg|\.gif', u.split('/')[-1], re.I):
            return re.sub(r'^http://', 'https://', u)
    return ''


def completar_fotos(avisos, antes, tope=60):
    """Avisos con fecha y sin foto: la que ya se encontró otro día o, si no, la de su página (una visita por aviso y día como mucho)."""
    previas = {a['id']: a.get('foto', '') for a in antes}; FALLOS.clear()
    for a in avisos:
        a['foto'] = urllib.parse.urljoin(a['url'], a.get('foto') or previas.get(a['id'], '')) if a.get('foto') or previas.get(a['id']) else ''
        if a['foto'] or a.get('fuente') or not a['desde'] or tope <= 0 or len(FALLOS) >= 3:  # si las webs no responden, mañana será
            continue
        tope -= 1; a['foto'] = foto_pagina(get(a['url']), a['url']); time.sleep(1)


def main():
    ruta = os.path.join(REPO, 'data', 'revision.json')
    antes = leer(ruta, 'avisos'); previos = {a['id']: a.get('visto', '') for a in antes}
    avisos, notas = [], ['Santa Cruz de Tenerife: su web no responde a programas', 'El Sauzal: su robots.txt no deja entrar a programas']
    limite = (HOY - datetime.timedelta(days=45)).isoformat()
    for nombre, f in [('Arona', arona), ('Adeje', adeje), ('La Orotava', orotava), ('Puerto de la Cruz', puerto), ('La Laguna', laguna), ('Güímar', guimar),
                    ('Arafo', lambda: arafo() + festivales('Arafo')), ('Fasnia', lambda: festivales('Fasnia')),
                    ('Candelaria', lambda: tribe('Candelaria', 'can', 'https://www.candelaria.es')),
                    ('Tacoronte', lambda: wp_noticias('Tacoronte', 'tac', 'https://www.tacoronte.es'))]:
        FALLOS.clear(); r, mal = [], ''
        try:
            r = f()
        except Exception as e:  # una web caída no para a las demás
            mal = type(e).__name__
        viejos = [a for a in antes if nombre in a['municipio']]
        if not mal and (FALLOS or (not r and len(viejos) >= 3)):
            mal = f'{len(FALLOS)} páginas sin respuesta' if FALLOS else 'no ha dado nada'
        ids = {a['id'] for a in r}
        guardados = [{**a, 'viejo': True} for a in viejos if a['id'] not in ids and (a['hasta'] or a.get('visto') or '') >= (HOY.isoformat() if a['hasta'] else limite)] if mal else []
        avisos += r + guardados; print(nombre, len(r), f'({mal}: se conservan {len(guardados)})' if mal else '')
        if mal:
            notas.append(f'{nombre}: no se pudo leer entero ({mal})')
    hoy, vistos, salida, por_titulo = HOY.isoformat(), set(), [], {}
    for a in sorted(avisos, key=lambda a: a['desde'] or '9999'):
        if not a['titulo'] or a['id'] in vistos or (a['hasta'] and a['hasta'] < hoy):
            continue  # ya pasados o repetidos
        if a['desde'] and a['desde'] > (HOY + datetime.timedelta(days=366)).isoformat():
            continue
        if a['desde'] and (datetime.date.fromisoformat(a['hasta']) - datetime.date.fromisoformat(a['desde'])).days > 45:
            continue  # programas de meses (cursos, «programación de otoño»): no son un plan de finde
        if re.match(r'partido de', a['titulo'], re.I):
            continue  # partidos de liga local
        clave = (a['municipio'], slug(re.sub(r'^entradas agotadas\s*-\s*', '', a['titulo'], flags=re.I)))
        if clave in por_titulo:  # el mismo evento en varias fechas (p. ej. un ciclo semanal): un solo aviso
            o = por_titulo[clave]; o['otras'] = o.get('otras', 0) + (1 if a['desde'] != o['desde'] and not a.get('viejo') and not o.get('viejo') else 0); continue
        vistos.add(a['id']); a['visto'] = previos.get(a['id'], hoy); salida.append(a); por_titulo[clave] = a
    salida.sort(key=lambda a: (a['desde'] or '9999', a['municipio'], a['titulo']))
    for a in salida:  # (v147) antes de guardar: se hacía después y este texto nunca llegaba a la app
        if a.get('otras') and not a.pop('viejo', False):
            a['extracto'] = (f"Y {a['otras']} fecha{'s' if a['otras'] > 1 else ''} más en la agenda. " + a['extracto'])[:300]
        a.pop('viejo', None)
    completar_fotos(salida, antes)
    with open(ruta, 'w') as fh:
        json.dump({'fuente': 'Webs de los ayuntamientos (agendas y noticias)', 'actualizado': datetime.datetime.now(datetime.timezone.utc).strftime('%Y-%m-%dT%H:%MZ'),
                   'notas': notas, 'avisos': salida}, fh, ensure_ascii=False, indent=0)
    print(len(salida), 'avisos;', sum(1 for a in salida if not a['desde']), 'sin fecha;', notas)


if __name__ == '__main__':
    main()
