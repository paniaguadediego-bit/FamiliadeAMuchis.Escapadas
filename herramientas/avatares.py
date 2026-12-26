"""Iconos de perfil en pixel art (v195), dibujados aquí: caras, animales, personas y trajes tradicionales. Originales, sin copiar a nadie.
Cada figura son formas (polígonos y óvalos) en un lienzo de 64x64; el volumen sale solo: luz de arriba a la izquierda y 5 tonos por color.
Uso: python3 herramientas/avatares.py  →  icons/avatares.png (hoja de 8 columnas) y la lista AVATARES de avatares.js
Trajes: Wikipedia «Trajes típicos de Canarias», diariopalmero.es (Daniel Reyes), comerciolaorotava.com, casa-balcones.com y, para
La Graciosa, un blog local; fallera y gallego: Wikipedia y edu.xunta.gal. Son dibujos inspirados en ellos, no reproducciones exactas."""
import numpy as np, colorsys, json, os, sys
from PIL import Image, ImageDraw
from scipy import ndimage as nd
N, K = 64, 8
def rgb(h): return tuple(int(h[i:i + 2], 16) for i in (1, 3, 5))
def rampa(h):
    r, g, b = (x / 255 for x in rgb(h)); H, L, S = colorsys.rgb_to_hls(r, g, b); out = []
    for dl, dh in ((-.24, .035), (-.12, .018), (0, 0), (.09, -.012), (.19, -.02)):  # sombras hacia el azul, luces hacia el amarillo
        l = min(.97, max(.05, L + dl * (.55 + .6 * min(L, 1 - L) * 2))); s = S if dl <= 0 else S * .95
        h2 = (H + (dh if .16 < H < .66 else -dh)) % 1 if S > .08 else .72
        out.append(tuple(round(c * 255) for c in colorsys.hls_to_rgb(h2, l, s if S > .08 else (.10 if dl < 0 else S))))
    return np.array(out)
class Lienzo:
    def __init__(s): s.img = np.zeros((N, N, 4), np.uint8)
    def mascara(s, f):
        m = Image.new('L', (N * K, N * K)); d = ImageDraw.Draw(m); f(d); a = np.asarray(m, float).reshape(N, K, N, K).mean((1, 3)); return a > 127
    def pon(s, m, col, plano=False, borde=True, fuerza=1.0):
        if not m.any(): return m
        R = rampa(col)
        if plano: tono = np.full(m.shape, 2)
        else:
            alto = np.sqrt(nd.distance_transform_edt(np.pad(m, 1))[1:-1, 1:-1]); alto = nd.gaussian_filter(alto, 1.1)
            gy, gx = np.gradient(alto); luz = (-(gx * -.55 + gy * -.8)) * -1
            yy = np.where(m.any(1))[0]; caida = (np.arange(N)[:, None] - yy[0]) / max(1, yy[-1] - yy[0])
            v = luz * 2.1 * fuerza - (caida - .45) * .55 * fuerza
            tono = np.clip(np.digitize(v, [-.62, -.2, .34, .8]), 0, 4)
        s.img[m, :3] = R[tono[m]]; s.img[m, 3] = 255
        if borde:  # línea interior más oscura, para separar piezas
            e = m & ~nd.binary_erosion(m, border_value=0); osc = (R[0] * .72).astype(np.uint8)
            lado = e & (np.roll(~m, -1, 0) | np.roll(~m, -1, 1)); s.img[lado, :3] = osc
        return m
    esc = None  # (factor, centro x, centro y) para las caras grandes
    def m(s, x, y): return (x, y) if not s.esc else (32 + (x - s.esc[1]) * s.esc[0], 33 + (y - s.esc[2]) * s.esc[0])
    def pol(s, pts, col, **k):
        pts = [s.m(*p) for p in pts]; return s.pon(s.mascara(lambda d: d.polygon([(x * K, y * K) for x, y in pts], fill=255)), col, **k)
    def ova(s, cx, cy, rx, ry, col, **k):
        (cx, cy), z = s.m(cx, cy), s.esc[0] if s.esc else 1; rx, ry = rx * z, ry * z; return s.pon(s.mascara(lambda d: d.ellipse([(cx - rx) * K, (cy - ry) * K, (cx + rx) * K, (cy + ry) * K], fill=255)), col, **k)
    def sobre(s, m, f, col):  # estampado dentro de una pieza ya pintada: conserva el volumen
        z = m & f; 
        if not z.any(): return
        lum = s.img[z, :3].astype(float).mean(1); med = np.median(s.img[m, :3].astype(float).mean(1)); R = rampa(col)
        s.img[z, :3] = R[np.clip(np.digitize(lum / max(med, 1), [.62, .86, 1.12, 1.3]), 0, 4)]
    def px(s, x, y, col, w=1, h=1): s.img[int(y):int(y + h), int(x):int(x + w)] = (*rgb(col), 255)
    def fin(s):
        a = s.img[..., 3] > 0; fuera = nd.binary_dilation(a) & ~a
        yy, xx = np.where(fuera)
        for y, x in zip(yy, xx):  # borde de color: el del vecino, muy oscuro
            y0, y1, x0, x1 = max(0, y - 1), y + 2, max(0, x - 1), x + 2; v = s.img[y0:y1, x0:x1][a[y0:y1, x0:x1]]
            c = v[:, :3].astype(float).mean(0) * .22 + np.array([14, 8, 24]) * .8; s.img[y, x] = (*c.astype(np.uint8), 255)
        return Image.fromarray(s.img, 'RGBA')
X, Y = np.meshgrid(np.arange(N), np.arange(N))
PIEL = ['#f6cfae', '#e9b48c', '#c98a5e', '#8d5a3b']
E = {}
def ojos(L, cx, cy, col, sep=6, h=6, cej=None, cerrado=False, w=4):
    for lado in (-1, 1):
        x = int(cx + lado * sep - w / 2 + (0 if lado < 0 else 0)); y = int(cy - h / 2)
        if cerrado: L.px(x, y + h - 2, '#2a1626', w); L.px(x - (lado < 0), y + h - 3, '#2a1626'); L.px(x + w - 1 + (lado > 0), y + h - 3, '#2a1626'); continue
        L.px(x, y, '#2a1626', w, h); R = rampa(col)
        for j in range(1, h - 1): L.img[y + j, x + (1 if lado > 0 else 1):x + w - 1, :3] = R[min(4, 1 + j * 3 // (h - 1))]
        L.px(x + (0 if lado < 0 else 0) + 1, y + 1, '#ffffff', 1, 2 if h > 5 else 1); L.px(x + w - 1 if lado > 0 else x, y + 1, '#ffffff', 1, h - 2)
        L.px(x - (lado < 0), y, '#2a1626', w + 1)
        if cej: L.px(x, y - 3, cej, w)
def boca(L, cx, cy, tipo='sonrisa'):
    if tipo == 'sonrisa': L.px(cx - 2, cy, '#8c3b3b'); L.px(cx - 1, cy + 1, '#8c3b3b', 2); L.px(cx + 1, cy, '#8c3b3b')
    elif tipo == 'risa': L.px(cx - 3, cy, '#7a2433', 6); L.px(cx - 2, cy + 1, '#c9414f', 4); L.px(cx - 1, cy + 2, '#f08a8a', 2); L.px(cx - 2, cy, '#ffffff', 4)
    elif tipo == 'seria': L.px(cx - 1, cy + 1, '#8c3b3b', 3)
def colorete(L, cx, cy, sep, col='#f09a8a', w=3):
    for l in (-1, 1): L.px(cx + l * sep - (w // 2 if l > 0 else w - 1 - w // 2), cy, col, w)

# ---------- personas de cuerpo entero (cabeza grande, como en los juegos de rol) ----------
def pelo_atras(L, tipo, c):
    if tipo == 'largo': L.pol([(19, 18), (45, 18), (48, 36), (45, 44), (40, 40), (24, 40), (19, 44), (16, 36)], c)
    elif tipo == 'media': L.pol([(19, 16), (45, 16), (47, 30), (43, 35), (21, 35), (17, 30)], c)
    elif tipo == 'coletas':
        for l in (-1, 1): L.pol([(32 + l * 12, 20), (32 + l * 19, 23), (32 + l * 20, 34), (32 + l * 16, 43), (32 + l * 14, 34)], c)
    elif tipo == 'trenza': 
        for i in range(5): L.ova(45 + (i % 2), 28 + i * 4, 3.1, 2.7, c)
    elif tipo == 'rizo':
        for a, b in [(18, 20), (17, 27), (20, 33), (46, 20), (47, 27), (44, 33), (22, 13), (42, 13), (32, 9)]: L.ova(a, b, 5.5, 5.5, c)
    elif tipo == 'monos':
        for l in (-1, 1): L.ova(32 + l * 13, 22, 4.6, 4.6, c); L.ova(32 + l * 13, 22, 2, 2, c)
        L.ova(32, 7.5, 5, 4, c)
def flequillo(L, tipo, c):
    if tipo == 'liso': L.pol([(19.5, 24), (19, 14), (25, 8.5), (32, 7.5), (40, 8.5), (45, 14), (44.5, 24), (42, 17), (38, 19), (35, 16), (30, 19), (26, 16), (22, 19)], c)
    elif tipo == 'lado': L.pol([(19.5, 26), (18.5, 14), (25, 8), (33, 7), (41, 8.5), (45.5, 15), (44.5, 25), (42.5, 18), (36, 17), (28, 13), (24, 19)], c)
    elif tipo == 'pinchos': L.pol([(19, 25), (15, 17), (19, 16), (16, 9), (23, 10), (24, 3), (30, 7), (35, 2), (37, 7), (44, 5), (43, 11), (49, 12), (45, 17), (47, 22), (44.5, 25), (42, 18), (38, 20), (35, 16), (30, 20), (27, 16), (22, 20)], c)
    elif tipo == 'raya': L.pol([(19.5, 25), (18.5, 14), (25, 8), (32, 7), (39, 8), (45.5, 14), (44.5, 25), (41, 17), (32, 11), (23, 17)], c)
    elif tipo == 'corto': L.pol([(20, 21), (19.5, 13), (25, 8), (32, 7), (39, 8), (44.5, 13), (44, 21), (42, 16), (37, 14.5), (27, 14.5), (22, 16)], c)
    elif tipo == 'rizo':
        for a, b in [(22, 14), (27, 11), (32, 10), (37, 11), (42, 14)]: L.ova(a, b, 4, 3.8, c)
def cabeza(L, piel, ojo, sep=6, cej=None, b='sonrisa', orejas=True):
    if orejas:
        for l in (-1, 1): L.ova(32 + l * 12, 23.5, 2, 2.8, piel)
    L.pol([(20, 18), (23, 10), (32, 8), (41, 10), (44, 18), (43.5, 25), (40, 30.5), (34, 33), (30, 33), (24, 30.5), (20.5, 25)], piel, fuerza=.55)
    ojos(L, 32, 23.5, ojo, sep, 6, cej); colorete(L, 32, 28, 9, rampa_col(piel)); boca(L, 32, 29, b)
def rampa_col(p): return {'#f6cfae': '#f3a898', '#e9b48c': '#e08f74', '#c98a5e': '#b86a4c', '#8d5a3b': '#a2573f'}.get(p, '#e08f74')
def cuerpo(L, piel, falda=None, pant=None, camisa='#ffffff', bota='#5a3a26', manga=None, bajo=None, largo=57, ancho=14):
    for l in (-1, 1):
        L.pol([(32 + l * 1.5, 46), (32 + l * 7, 46), (32 + l * 6.5, 57), (32 + l * 1.8, 57)], pant or piel)
        L.pol([(32 + l * 1.4, 56), (32 + l * 6.6, 56), (32 + l * 8.4, 61.6), (32 + l * 1.4, 61.6)], bota)
    m = {}
    if bajo: L.pol([(26, 43), (38, 43), (32 + ancho, largo + 2), (32 - ancho, largo + 2)], bajo)
    L.pol([(27, 32), (37, 32), (39.5, 36), (38, 45), (26, 45), (24.5, 36)], camisa)
    if falda: m['falda'] = L.pol([(26.5, 42), (37.5, 42), (32 + ancho + 1, largo - 1), (32 + ancho - 4, largo), (32, largo + .7), (32 - ancho + 4, largo), (32 - ancho - 1, largo - 1)], falda)
    mg = manga or camisa
    for l in (-1, 1):
        L.pol([(32 + l * 5.5, 33), (32 + l * 8.5, 34), (32 + l * 12.5, 42), (32 + l * 10, 44.5), (32 + l * 6, 39)], mg); L.ova(32 + l * 11.6, 44.6, 2.2, 2.2, piel)
    return m
def rayas(L, m, cols, paso=4.2):  # rayas de falda: siguen el vuelo desde la cintura
    ang = (X - 31.5) / np.maximum(4, Y - 30)
    k = np.floor(ang * 26 / paso + 100).astype(int) % (len(cols) + 1)
    for i, c in enumerate(cols): L.sobre(m, k == i + 1, c)
def franja(L, m, y0, y1, c): 
    curva = Y - (1 - ((X - 32) / 16.) ** 2) * 1.2; L.sobre(m, (curva >= y0) & (curva < y1), c)
def delantal(L, c, y1=54, w=6.5): return L.pol([(28, 43), (36, 43), (32 + w, y1), (32 - w, y1)], c)
def corpino(L, c, cordon=None):
    L.pol([(27.5, 34.5), (30, 36), (34, 36), (36.5, 34.5), (37.6, 44), (26.4, 44)], c)
    if cordon:
        for y in (37, 39, 41): L.px(31, y, cordon, 2); 
def panuelo_cab(L, c, nudo=True, cara=True):  # pañuelo que rodea la cara
    m = L.mascara(lambda d: d.polygon([(x * K, y * K) for x, y in [(18, 22), (19, 12), (25, 6.5), (39, 6.5), (45, 12), (46, 22), (44, 31), (38, 35.5), (26, 35.5), (20, 31)]], fill=255))
    hueco = L.mascara(lambda d: d.ellipse([21.5 * K, 11.5 * K, 42.5 * K, 33 * K], fill=255)); L.pon(m & ~hueco, c)
    if nudo: L.pol([(30, 33.5), (34, 33.5), (36.5, 39), (32, 36.5), (27.5, 39)], c)
def sombrero(L, c, cinta, ala=17, copa=8, y=11, alto=9, lazo=None, ry=3.6):
    L.ova(32, y, ala, ry, c); L.pol([(32 - copa, y), (32 - copa + .5, y - alto + 2.5), (32 - copa + 3, y - alto), (32 + copa - 3, y - alto), (32 + copa - .5, y - alto + 2.5), (32 + copa, y)], c)
    if cinta: L.pol([(32 - copa, y - 2.6), (32 + copa, y - 2.6), (32 + copa, y + .4), (32 - copa, y + .4)], cinta)
    if lazo: L.pol([(32 + copa - 1, y - 3), (32 + copa + 4, y - 5), (32 + copa + 2, y - 1.5), (32 + copa + 4.5, y + 1.5), (32 + copa - 1, y)], lazo)
def figura(f): L = Lienzo(); f(L); return L.fin()

# ---------- trajes tradicionales ----------
def tenerife(L):
    pelo_atras(L, 'trenza', '#4a2c1c'); m = cuerpo(L, PIEL[0], '#c4262e', camisa='#fbf6ee', bajo='#fdfaf4')
    rayas(L, m['falda'], ['#f0c02c', '#1d6b45', '#17151c', '#e9e2d0'], 3.3); corpino(L, '#26202c', '#d8433c'); delantal(L, '#fbf6ee', 50, 4.6)
    cabeza(L, PIEL[0], '#6b3f22'); flequillo(L, 'raya', '#4a2c1c'); panuelo_cab(L, '#f0b429', nudo=True); sombrero(L, '#e2c17c', '#26202c', 12, 6.5, 8, 6, ry=2.8)
def tenerife_h(L):
    cuerpo(L, PIEL[1], pant='#26202c', camisa='#fbf6ee', bota='#8a5a34'); 
    for l in (-1, 1): L.pol([(32 + l * 1.8, 51), (32 + l * 7, 51), (32 + l * 7, 57), (32 + l * 1.8, 57)], '#f5efe2')
    L.pol([(26, 42), (38, 42), (38, 45.5), (26, 45.5)], '#c4262e')
    m = L.pol([(25, 32), (39, 32), (46, 38), (48, 54), (39, 55), (36, 37), (28, 37), (25, 55), (16, 54), (18, 38)], '#f2e8d2')
    L.sobre(m, (Y > 49) & (Y < 51), '#2f4f8f'); L.sobre(m, (Y > 52) & (Y < 53.5), '#2f4f8f')
    cabeza(L, PIEL[1], '#4a3220', cej='#2f1d14'); L.pol([(27, 27), (32, 26), (37, 27), (36, 28.6), (32, 27.6), (28, 28.6)], '#2f1d14'); flequillo(L, 'corto', '#2f1d14'); sombrero(L, '#2c2630', '#0f0d13', 17, 8.5, 11.5, 8)
def grancanaria(L):
    pelo_atras(L, 'media', '#2b1a16'); m = cuerpo(L, PIEL[1], '#f7f2e8', camisa='#ffffff', bajo='#ffffff'); rayas(L, m['falda'], ['#cf2f36'], 3.0)
    d = delantal(L, '#fffdf8', 53, 6); L.sobre(d, (Y > 48) & (Y < 50), '#cf2f36'); corpino(L, '#cf2f36', '#fff3c8')
    cabeza(L, PIEL[1], '#3b6b3f'); flequillo(L, 'lado', '#2b1a16'); panuelo_cab(L, '#ffffff', nudo=False); sombrero(L, '#efe0b4', '#cf2f36', 14.5, 7.5, 9, 6.5, ry=3)
def lapalma(L):
    m = cuerpo(L, PIEL[0], '#7a4a2c', camisa='#fbf6ee', bajo='#fdfaf4'); franja(L, m['falda'], 52, 53.6, '#3f2416'); d = delantal(L, '#f3ead6', 52, 5.5); L.sobre(d, (Y > 48) & (Y < 50), '#b5533c')
    corpino(L, '#b0322f', '#f6d98a'); cabeza(L, PIEL[0], '#2f5fa8'); flequillo(L, 'raya', '#8a5530'); panuelo_cab(L, '#fffdf8')
    L.pol([(20, 13), (22, 7), (28, 3.5), (36, 3), (42, 6.5), (44.5, 13), (38, 10.5), (26, 10.5)], '#2c4f93'); L.pol([(19.5, 13.5), (26, 10), (38, 10), (44.8, 13.5), (38, 12.8), (26, 12.8)], '#c23a35')
def lagomera(L):
    pelo_atras(L, 'media', '#3a221a'); m = cuerpo(L, PIEL[1], '#c22f34', camisa='#ffffff', bajo='#ffffff', largo=57)
    L.pol([(26.5, 42), (37.5, 42), (44, 50), (46, 53.5), (38, 50.5), (32, 52.5), (26, 50.5), (18, 53.5), (20, 50)], '#2d5aa6'); franja(L, m['falda'], 55, 56, '#ffffff')
    corpino(L, '#221d28', '#e9e2d0'); L.pol([(25.5, 32), (38.5, 32), (39, 35), (33, 40), (31, 40), (25, 35)], '#f2bf2e'); cabeza(L, PIEL[1], '#5a3a1e'); flequillo(L, 'lado', '#3a221a'); sombrero(L, '#dfba72', '#221d28', 15, 7.5, 10.5, 7)
def elhierro(L):
    pelo_atras(L, 'media', '#a5642c'); m = cuerpo(L, PIEL[0], '#33508c', camisa='#ffffff', bajo='#ffffff'); rayas(L, m['falda'], ['#e9e2d0', '#b8323a'], 3.6); d = delantal(L, '#fffaf0', 53, 6); L.sobre(d, (Y > 49) & (Y < 51), '#33508c')
    corpino(L, '#7c2740', '#f3d98c'); cabeza(L, PIEL[0], '#2c7a6d'); flequillo(L, 'raya', '#a5642c'); panuelo_cab(L, '#d9483b'); sombrero(L, '#ecd08c', '#1d1922', 18.5, 9.5, 11, 9.5, lazo='#1d1922', ry=4)
def lanzarote(L):
    m = cuerpo(L, PIEL[2], '#8c2f39', camisa='#ffffff', bajo='#ffffff'); rayas(L, m['falda'], ['#e7b93c', '#2a2430', '#e9e2d0'], 3.4); corpino(L, '#1f1a25', '#ffffff'); cabeza(L, PIEL[2], '#4a2c16'); flequillo(L, 'raya', '#241612')
    L.pol([(17, 34), (18, 14), (24, 8), (21.5, 20), (22, 29), (26, 34), (22, 38)], '#fffdf6'); L.pol([(47, 34), (46, 14), (40, 8), (42.5, 20), (42, 29), (38, 34), (42, 38)], '#fffdf6'); sombrero(L, '#e6cb8b', '#1f1a25', 16, 8.5, 10.5, 8, ry=2.8)
def fuerteventura(L):
    pelo_atras(L, 'largo', '#22161a'); m = cuerpo(L, PIEL[1], '#2f5fa0', camisa='#ffffff', bajo='#ffffff', bota='#1b1720'); rayas(L, m['falda'], ['#f4efe4'], 4.4); franja(L, m['falda'], 54, 56, '#f4efe4'); corpino(L, '#5c3423', '#f1d28a')
    cabeza(L, PIEL[1], '#3f6d3c'); flequillo(L, 'lado', '#22161a'); panuelo_cab(L, '#fbf4e6'); sombrero(L, '#d8b767', '#5c3423', 21, 8, 11.5, 7.5, ry=4.4)
def lagraciosa(L):
    pelo_atras(L, 'largo', '#c98a3a'); m = cuerpo(L, PIEL[1], '#24202b', camisa='#ffffff', bajo=None); L.sobre(m['falda'], ((X // 2 + Y // 2) % 2 == 0), '#d9d5de'); L.pol([(25.5, 32), (38.5, 32), (39, 35), (33, 41), (31, 41), (25, 35)], '#f5c933')
    cabeza(L, PIEL[1], '#2d7fb0'); flequillo(L, 'lado', '#c98a3a'); L.pol([(21, 27), (20, 14), (22, 14), (23, 26), (27, 33), (37, 33), (41, 26), (42, 14), (44, 14), (43, 27), (38, 35), (26, 35)], '#f5c933'); L.ova(32, 11, 20, 5, '#f3e6bd'); L.pol([(24, 11), (26, 4), (30, 2.5), (34, 2.5), (38, 4), (40, 11)], '#f3e6bd'); L.pol([(24, 8.6), (40, 8.6), (40.4, 11.4), (23.6, 11.4)], '#3a7a55')
def fallera(L):
    pelo_atras(L, 'monos', '#4b2a1a'); m = cuerpo(L, PIEL[0], '#e58aa6', camisa='#e58aa6', bajo='#fff6ea', ancho=18, manga='#e58aa6')
    fl = m['falda']
    for x, y, c in [(20, 53, '#c23a5a'), (26, 48, '#f7d774'), (38, 48, '#c23a5a'), (44, 53, '#f7d774'), (17, 55, '#4f9a62'), (47, 55, '#4f9a62'), (22, 49, '#4f9a62'), (42, 49, '#4f9a62'), (40, 54, '#ffffff'), (24, 54, '#ffffff')]: L.sobre(fl, (abs(X - x) + abs(Y - y)) <= 1.5, c)
    d = delantal(L, '#fff4d6', 54, 7); L.sobre(d, ((X + Y) % 4 == 0) & (Y > 45), '#d9a52c'); L.sobre(d, Y > 52, '#d9a52c')
    for l in (-1, 1): L.ova(32 + l * 8, 41, 3.4, 1.8, '#fff6ea')
    L.pol([(25, 32), (39, 32), (39, 36), (33, 43), (31, 43), (25, 36)], '#fff4d6'); L.pol([(29, 34), (35, 34), (32, 38.5)], '#d9a52c')
    cabeza(L, PIEL[0], '#7a4a22'); flequillo(L, 'raya', '#4b2a1a'); L.pol([(26, 8), (27, 1), (30, 2.4), (32, .6), (34, 2.4), (37, 1), (38, 8)], '#e8b838')
    for l in (-1, 1): L.ova(32 + l * 14.3, 20, 2.4, 2.4, '#e8b838'); L.px(32 + l * 11 - (l > 0), 28, '#e8b838', 1, 3)
def galicia(L):
    pelo_atras(L, 'trenza', '#b5672c'); m = cuerpo(L, PIEL[0], '#cc2b33', camisa='#ffffff', bajo='#ffffff'); franja(L, m['falda'], 51, 52.4, '#1e1922'); franja(L, m['falda'], 53.6, 55, '#1e1922')
    d = delantal(L, '#25202b', 52, 7); L.sobre(d, (Y > 49) & (Y < 50.4), '#8a8296'); L.pol([(24.5, 33), (39.5, 33), (39.5, 37), (33.5, 43.5), (30.5, 43.5), (24.5, 37)], '#cc2b33'); L.pol([(24.5, 36), (32, 42.5), (39.5, 36), (39.5, 37.6), (32, 44), (24.5, 37.6)], '#1e1922')
    L.px(30, 35, '#f0c23c', 4); L.px(31, 36, '#f0c23c', 2); cabeza(L, PIEL[0], '#3f8a4f'); flequillo(L, 'raya', '#b5672c'); L.pol([(19, 25), (18.5, 13), (25, 6.5), (32, 5), (39, 6.5), (45.5, 13), (45, 25), (42, 15.5), (32, 11), (22, 15.5)], '#f4e3b8'); L.pol([(42, 22), (47, 24), (50, 33), (45, 30)], '#f4e3b8')


def lapalma_h(L):
    cuerpo(L, PIEL[2], pant='#fbf6ee', camisa='#ffffff', bota='#5a3a26')
    for l in (-1, 1): L.pol([(32 + l * 1.8, 50), (32 + l * 7.4, 50), (32 + l * 7.4, 57.5), (32 + l * 1.8, 57.5)], '#8a5a34')
    L.pol([(26, 32), (30.5, 33), (31.2, 44), (25.4, 44)], '#c4262e'); L.pol([(38, 32), (33.5, 33), (32.8, 44), (38.6, 44)], '#c4262e'); L.pol([(26, 43), (38, 43), (38, 46), (26, 46)], '#2c4f93')
    cabeza(L, PIEL[2], '#3b2416', cej='#1d1210', b='risa'); flequillo(L, 'corto', '#1d1210'); sombrero(L, '#5a3a26', '#26180f', 16, 8.5, 11.5, 8.5)

# ---------- caras ----------
def cara(L, piel, ojo, pelo, c, atras=None, b='sonrisa', cej=None, extra=None, cerrado=False):
    L.esc = (1.72, 32, 20.5)
    if atras: pelo_atras(L, atras, c)
    for l in (-1, 1): L.ova(32 + l * 12, 23.5, 2, 2.8, piel)
    L.pol([(20, 18), (23, 10), (32, 8), (41, 10), (44, 18), (43.5, 25), (40, 30.5), (34, 33), (30, 33), (24, 30.5), (20.5, 25)], piel, fuerza=.6)
    if extra == 'barba': L.pol([(20.4, 22), (22.5, 26), (27, 27.5), (37, 27.5), (41.5, 26), (43.6, 22), (43, 29), (38, 35), (32, 36.5), (26, 35), (21, 29)], c)
    ojos(L, 32, 38, ojo, 10, 11, cej, cerrado, 7); colorete(L, 32, 46, 15, rampa_col(piel), 5)
    if extra == 'barba': L.px(28, 50, '#7a2433', 8, 2); L.px(29, 50, '#ffffff', 6)
    elif b == 'risa': L.px(27, 48, '#7a2433', 10, 2); L.px(28, 50, '#c9414f', 8, 2); L.px(30, 52, '#f08a8a', 4); L.px(28, 48, '#ffffff', 8)
    else: L.px(28, 48, '#8c3b3b', 2); L.px(29, 49, '#8c3b3b', 6); L.px(34, 48, '#8c3b3b', 2)
    if pelo: flequillo(L, pelo, c)
    if extra == 'gafas':
        for l in (-1, 1):
            x = 32 + l * 10 - 6; L.px(x, 31, '#3a2a4a', 12); L.px(x, 44, '#3a2a4a', 12); L.px(x, 31, '#3a2a4a', 1, 14); L.px(x + 11, 31, '#3a2a4a', 1, 14)
        L.px(28, 35, '#3a2a4a', 8)
    if extra == 'pecas':
        for x in (17, 20, 18, 43, 46, 45): L.px(x, 44 + x % 2, '#c9763f')
    if extra == 'flor':
        for dx, dy in ((-3, 0), (3, 0), (0, -3), (0, 3)): L.ova(42 + dx * .8, 13 + dy * .8, 2.2, 2.2, '#ff7a9c')
        L.ova(42, 13, 1.5, 1.5, '#ffd400')
    if extra == 'gorra': L.pol([(19, 15), (21, 8), (28, 4.5), (36, 4.5), (43, 8), (45, 15)], '#2fb08a'); L.pol([(18, 14), (46, 14), (51, 18), (40, 17.5), (18, 17)], '#1d7d61')
    if extra == 'cinta': L.pol([(19, 14), (25, 11), (39, 11), (45, 14), (45, 17), (39, 14.4), (25, 14.4), (19, 17)], '#ffd400')
C = lambda *a, **k: (lambda L: cara(L, *a, **k))

# ---------- personas ----------
def capa(L, c): L.pol([(24, 32), (40, 32), (49, 52), (45, 58), (38, 55), (32, 59), (26, 55), (19, 58), (15, 52)], c)
def caballera(L):
    capa(L, '#b3263a'); pelo_atras(L, 'media', '#e8b84a'); cuerpo(L, PIEL[0], pant='#8f9bb3', camisa='#b9c4d8', bota='#6b7690'); L.pol([(26, 34), (38, 34), (36, 43), (28, 43)], '#dbe3f0'); L.pol([(25, 42), (39, 42), (42, 49), (22, 49)], '#3c5fa8'); L.pol([(25, 42), (39, 42), (39, 44), (25, 44)], '#ffd400')
    for l in (-1, 1): L.ova(32 + l * 8, 35, 3.6, 3, '#dbe3f0')
    L.pol([(47, 20), (49.5, 16), (52, 20), (51, 42), (48, 42)], '#dfe9f7'); L.pol([(44, 41), (55, 41), (55, 43.5), (44, 43.5)], '#ffd400'); L.pol([(48, 43), (51, 43), (51, 49), (48, 49)], '#6b3f22'); cabeza(L, PIEL[0], '#2f6fc2'); flequillo(L, 'pinchos', '#e8b84a')
def maga(L):
    capa(L, '#4a2f8a'); pelo_atras(L, 'largo', '#d982c9'); m = cuerpo(L, PIEL[0], '#6a45b8', camisa='#6a45b8', ancho=12); franja(L, m['falda'], 53, 54.6, '#ffd400'); L.pol([(26, 41), (38, 41), (38, 43.4), (26, 43.4)], '#ffd400')
    L.pol([(48, 22), (50, 22), (50, 60), (48, 60)], '#8a5a34'); L.ova(49, 18, 4.4, 4.4, '#54d3e0'); cabeza(L, PIEL[0], '#8a3fc2'); flequillo(L, 'lado', '#d982c9'); L.ova(32, 11.5, 18, 3.6, '#4a2f8a'); L.pol([(23, 11), (28, 4), (37, .5), (43, 3), (38, 5), (41, 11)], '#4a2f8a'); L.pol([(23, 8.6), (40.4, 8.6), (41, 11.4), (22.8, 11.4)], '#ffd400')
def arquera(L):
    capa(L, '#2c6b3f'); pelo_atras(L, 'coletas', '#c8502c'); m = cuerpo(L, PIEL[1], '#3f8a4f', pant='#7a5230', camisa='#3f8a4f', bota='#5a3a26', largo=50, ancho=9); L.pol([(26, 41), (38, 41), (38, 43.5), (26, 43.5)], '#7a4a2c')
    a = L.mascara(lambda d: d.arc([38 * K, 22 * K, 56 * K, 60 * K], -85, 85, fill=255, width=2 * K + 4)); L.pon(a, '#b5763c'); L.img[23:59, 47] = (*rgb('#f2ead8'), 255); cabeza(L, PIEL[1], '#3f8a4f'); flequillo(L, 'liso', '#c8502c'); L.pol([(19, 14), (25, 10.6), (39, 10.6), (45, 14), (45, 16.4), (39, 13), (25, 13), (19, 16.4)], '#ffd400')
def ninja(L):
    L.pol([(42, 22), (56, 18), (54, 23), (58, 26), (44, 27)], '#c4262e'); cuerpo(L, PIEL[1], pant='#2b3350', camisa='#2b3350', bota='#171b2c'); L.pol([(26, 42), (38, 42), (38, 45), (26, 45)], '#c4262e'); L.pol([(26, 33), (29, 32), (38, 42), (35, 43)], '#46507a')
    cabeza(L, PIEL[1], '#c2392f', cej='#171b2c'); L.pol([(20, 26.6), (26, 25.8), (38, 25.8), (44, 26.6), (42, 31), (35, 34), (29, 34), (22, 31)], '#2b3350'); flequillo(L, 'pinchos', '#2a2233'); L.pol([(19, 14), (25, 12), (39, 12), (45, 14), (45, 18), (39, 16), (25, 16), (19, 18)], '#c4262e')
def pirata(L):
    pelo_atras(L, 'media', '#2a1a18'); cuerpo(L, PIEL[2], pant='#4a3a5c', camisa='#f4ead2', bota='#2b1d18'); L.pol([(25, 32), (30, 33), (29, 50), (20, 50)], '#9c2734'); L.pol([(39, 32), (34, 33), (35, 50), (44, 50)], '#9c2734'); L.pol([(27, 42), (37, 42), (37, 45), (27, 45)], '#ffd400')
    cabeza(L, PIEL[2], '#4a2c16', b='risa'); flequillo(L, 'lado', '#2a1a18'); L.pol([(35, 20), (43, 20), (42.5, 25.5), (39, 27.4), (35.5, 25.5)], '#1b1720'); L.pol([(20, 14), (44, 21), (44, 22.4), (20, 15.6)], '#1b1720')
    L.pol([(13, 14), (18, 7), (26, 7), (32, 2), (38, 7), (46, 7), (51, 14), (40, 12), (24, 12)], '#26202c'); L.ova(32, 8, 2.4, 2.2, '#f4f0e6'); L.px(30, 11, '#f4f0e6', 4)
def senderista(L):
    L.pol([(20, 30), (44, 30), (47, 36), (46, 48), (18, 48), (17, 36)], '#2f6fc2'); L.ova(32, 30, 12, 3, '#f0b429'); cuerpo(L, PIEL[1], pant='#7c6a4a', camisa='#ff7a59', bota='#5a3a26'); 
    for l in (-1, 1): L.pol([(32 + l * 4, 32), (32 + l * 6.4, 32.6), (32 + l * 5.6, 43), (32 + l * 3.4, 43)], '#24508c')
    L.pol([(48, 30), (49.6, 30), (51, 61), (49.6, 61)], '#c9ced8'); L.pol([(47, 28), (50.6, 28), (50.6, 33), (47, 33)], '#26202c'); pelo_atras(L, 'media', '#6b3f22') if 0 else None
    cabeza(L, PIEL[1], '#4f7a2e', b='risa'); flequillo(L, 'raya', '#6b3f22'); L.ova(32, 12, 15.5, 3.6, '#8fae5a'); L.pol([(23, 12), (24.5, 5), (30, 3.4), (34, 3.4), (39.5, 5), (41, 12)], '#8fae5a'); L.pol([(23, 9.4), (41, 9.4), (41.4, 12), (22.8, 12)], '#5a3a26')
def surfista(L):
    L.pol([(48, 12), (52.5, 16), (55, 30), (54, 50), (49.5, 61), (45, 50), (44, 30), (45, 17)], '#fff3d2'); L.pol([(47.6, 14), (50, 14), (51, 59), (48.4, 59)], '#ff7a59'); pelo_atras(L, 'largo', '#f0d080'); cuerpo(L, PIEL[2], pant='#1f9fb0', camisa='#1f9fb0', bota=PIEL[2]); L.pol([(26, 34), (38, 34), (38, 37), (26, 37)], '#ffd400'); cabeza(L, PIEL[2], '#1f7fb0', b='risa'); flequillo(L, 'lado', '#f0d080')
def luchadora(L):
    pelo_atras(L, 'trenza', '#22161a'); cuerpo(L, PIEL[2], camisa='#1a5fbd', bota=PIEL[2]); L.pol([(25.5, 43), (38.5, 43), (40.5, 52), (33, 52), (32, 48), (31, 52), (23.5, 52)], '#fbf6ee'); L.pol([(29, 32), (35, 32), (32, 36)], '#ffd400'); cabeza(L, PIEL[2], '#4a2c16', cej='#22161a'); flequillo(L, 'raya', '#22161a')

# ---------- animales ----------
def bicho(L, c, panza, ojo, orejas=None, hocico=None, nariz='#2a1626', cola=None, patas=None, cuerpo_=True):
    if cola: L.pol(cola[0], cola[1])
    if cuerpo_:
        L.ova(32, 49, 11.5, 12, c); 
        if panza: L.ova(32, 51, 7, 9, panza)
        for l in (-1, 1): L.ova(32 + l * 7.4, 59, 5, 3, patas or c)
    if orejas: orejas()
    L.pol([(14, 25), (17, 15), (25, 10), (39, 10), (47, 15), (50, 25), (47, 34), (39, 39.5), (25, 39.5), (17, 34)], c, fuerza=.8)
    if hocico: L.ova(32, 33, *hocico)
    ojos(L, 32, 26, ojo, 9, 8, w=5)
    if nariz: L.px(30, 30, nariz, 4, 2); L.px(31, 32, nariz, 2, 2); L.px(28, 34, nariz, 3); L.px(33, 34, nariz, 3)
    colorete(L, 32, 32, 14, '#f2988c', 3)
def par(L, pts, c, dentro=None, z=.55):
    for l in (-1, 1):
        q = [(32 + l * x, y) for x, y in pts]; L.pol(q, c)
        if dentro: mx = sum(x for x, _ in q) / len(q); my = sum(y for _, y in q) / len(q) + 1; L.pol([(mx + (x - mx) * z, my + (y - my) * z) for x, y in q], dentro)
def perro(L): bicho(L, '#d99a55', '#fbe9cc', '#5a3a1e', lambda: par(L, [(13, 12), (19, 11), (23, 20), (22, 32), (17, 33), (15, 22)], '#9c5f2e'), (8, 5.4, '#fbe9cc'), cola=([(41, 52), (50, 44), (53, 38), (55, 45), (50, 54), (42, 57)], '#d99a55')); L.pol([(23, 39), (41, 39), (40, 42.4), (24, 42.4)], '#c4262e'); L.ova(32, 43.4, 2.2, 2.2, '#ffd400')
def gato(L):
    bicho(L, '#8b8fa3', '#eef0f6', '#4fa84f', lambda: par(L, [(6, 13), (15, 3), (18, 18)], '#8b8fa3', '#f2a7b0'), (6.5, 4.4, '#eef0f6'), nariz='#c9566a', cola=([(41, 55), (50, 52), (51, 42), (55, 40), (56, 52), (50, 59), (42, 60)], '#8b8fa3'))
    for x in (27, 32, 36): L.pol([(x, 10.4), (x + 1.6, 10.4), (x + 1.2, 16), (x + .4, 16)], '#5d6076')
def zorro(L):
    bicho(L, '#e8732c', '#fff3e2', '#6b3f12', lambda: par(L, [(6, 14), (15.5, 1.5), (18, 19)], '#e8732c', '#3a2320'), None, cola=([(40, 57), (47, 47), (54, 38), (59, 46), (56, 57), (47, 61)], '#e8732c'), patas='#3a2320', nariz=None); L.pol([(54, 38), (59, 46), (56, 50), (51, 44)], '#fff3e2')
    for l in (-1, 1): L.pol([(32 + l * 17.5, 27), (32 + l * 14, 31), (32, 31), (32, 39.6), (32 + l * 8, 39), (32 + l * 15, 34.5)], '#fff3e2')
    L.px(30, 32, '#2a1626', 4, 2); L.px(31, 34, '#2a1626', 2); L.px(29, 36, '#2a1626', 2); L.px(33, 36, '#2a1626', 2)
def panda(L):
    bicho(L, '#f7f5f0', None, '#3a2a3a', lambda: par(L, [(8, 12), (11, 5), (16, 5), (19, 10), (17, 16)], '#2b2733'), None, patas='#2b2733', nariz=None)
    for l in (-1, 1): L.ova(32 + l * 9.4, 27, 5.4, 6, '#2b2733'); L.pol([(32 + l * 9, 40), (32 + l * 12.5, 44), (32 + l * 12, 52), (32 + l * 7.5, 52)], '#2b2733')
    ojos(L, 32, 26, '#6b4a3a', 9, 7, w=4); L.px(30, 32, '#2b2733', 4, 2); L.px(31, 34, '#2b2733', 2); L.px(29, 36, '#2b2733', 2); L.px(33, 36, '#2b2733', 2)
def conejo(L): bicho(L, '#f3ddd0', '#fffaf4', '#c2475f', lambda: par(L, [(4, 13), (5, 1), (9, -2), (12.5, 1), (13, 13)], '#f3ddd0', '#f4a3ae', .6), (6, 4, '#fffaf4'), nariz='#d9667a', cola=([(41, 54), (45, 51), (48, 54), (46, 58), (42, 58)], '#fffaf4'))
def buho(L):
    bicho(L, '#8a5f3c', '#e9cfa4', '#e8a42c', lambda: par(L, [(8, 13), (17, 4), (18, 18)], '#8a5f3c'), None, patas='#f0a030', nariz=None)
    for l in (-1, 1): L.ova(32 + l * 8, 26, 8, 8.4, '#f0dcb8'); L.pol([(32 + l * 10, 40), (32 + l * 15, 46), (32 + l * 12, 57), (32 + l * 9, 50)], '#5f3f28')
    ojos(L, 32, 26, '#f0a030', 8, 9, w=6); L.pol([(29, 30), (35, 30), (32, 36)], '#f0a030')
    for y in (46, 50, 54): 
        for x in (28, 32, 36): L.px(x - (y == 50) * 2, y, '#b98a55', 2)
def tortuga(L):
    L.ova(32, 48, 18, 13, '#7a5230'); L.ova(32, 47, 14, 9.5, '#b5823f')
    for l in (-1, 1): L.ova(32 + l * 15, 56, 5, 4.4, '#5fae62')
    bicho(L, '#6fc070', None, '#3a5a2c', None, (8, 5, '#cdeba8'), nariz=None, cuerpo_=False); L.ova(32, 51, 8, 8, '#f0dc9a'); L.pol([(24.6, 47), (39.4, 47), (39.4, 48.4), (24.6, 48.4)], '#c9a85a')
    L.px(30, 31, '#2f6b3a'); L.px(33, 31, '#2f6b3a'); boca(L, 32, 34)
def loro(L):
    L.pol([(28, 54), (36, 54), (38, 63), (26, 63)], '#2f6fc2'); bicho(L, '#3fae4f', '#f6dc4a', '#2a1626', lambda: L.pol([(28, 12), (25, 3), (31, 6), (34, 0), (36, 7), (41, 4), (38, 12)], '#e8432f'), None, patas='#6b6470', nariz=None)
    for l in (-1, 1): L.ova(32 + l * 10, 26, 6.6, 7, '#fbf6ee'); L.pol([(32 + l * 10, 40), (32 + l * 16, 46), (32 + l * 12.5, 60), (32 + l * 8.5, 50)], '#2f6fc2')
    L.pol([(24, 11), (40, 11), (37, 19), (27, 19)], '#e8432f'); ojos(L, 32, 26, '#7a4a22', 10, 8, w=5); L.pol([(27.5, 27), (32, 24.6), (36.5, 27), (35.4, 34), (32, 38.5), (28.6, 34)], '#3a3440')
def delfin(L):
    L.pol([(30, 50), (36, 48), (43, 53), (52, 50), (47, 57), (50, 63), (41, 60), (33, 58)], '#3f8fc9'); L.pol([(29, 14), (37, 2), (43, 5), (41, 15)], '#2f73ab'); L.ova(32, 46, 11, 12, '#4fa3dc'); L.ova(31, 47, 7, 9, '#e6f4fb'); bicho(L, '#4fa3dc', None, '#1f3f6b', None, (10, 6, '#e6f4fb'), nariz=None, cuerpo_=False)
    par(L, [(10, 42), (20, 46), (21, 52), (12, 49)], '#3f8fc9'); L.px(26, 33, '#2f5a7a', 12); L.px(25, 32, '#2f5a7a'); L.px(38, 32, '#2f5a7a')
def lagarto(L):
    L.pol([(40, 55), (50, 56), (56, 49), (53, 40), (58, 42), (61, 51), (54, 61), (42, 62)], '#4a5a3c'); bicho(L, '#5a6b45', '#c9b87a', '#d9902c', None, (11, 5.6, '#c9b87a'), nariz=None); 
    for l in (-1, 1): L.ova(32 + l * 15.6, 33, 3, 2.6, '#2f7fd0'); L.ova(32 + l * 12, 47, 1.8, 1.8, '#2f7fd0')
    for x, y in ((25, 14), (31, 12), (37, 14), (28, 18), (35, 18)): L.px(x, y, '#38452b', 3, 2)
    L.px(29, 31, '#38452b'); L.px(34, 31, '#38452b'); L.px(25, 35, '#38452b', 14); L.px(24, 34, '#38452b'); L.px(39, 34, '#38452b')
def camello(L):
    L.ova(44, 40, 8, 8, '#c08a4c'); L.ova(38, 50, 15, 10, '#d9a566'); 
    for x in (27, 33, 43, 49): L.pol([(x - 2, 54), (x + 2, 54), (x + 2.4, 62), (x - 2.4, 62)], '#c08a4c')
    L.pol([(35, 41), (52, 41), (54, 50), (34, 50)], '#c4262e'); L.pol([(34, 46), (54, 46), (54, 48), (34, 48)], '#ffd400'); par(L, [(13, 12), (17, 7), (20, 12), (17, 18)], '#c08a4c', '#f2c2a8')
    L.pol([(15, 24), (18, 14), (25, 10), (39, 10), (46, 14), (49, 24), (45, 31), (43, 38), (36, 42), (28, 42), (21, 38), (19, 31)], '#d9a566', fuerza=.8); L.ova(32, 35, 10, 6.6, '#f0d2a2'); L.pol([(25, 12), (28, 6), (32, 9), (36, 5), (39, 12), (32, 15)], '#8a5a2c'); ojos(L, 32, 24, '#5a3a1e', 9, 7, w=5); L.px(28, 32, '#7a4a2c', 2); L.px(34, 32, '#7a4a2c', 2); L.px(29, 37, '#7a4a2c', 6); L.px(28, 36, '#7a4a2c'); L.px(35, 36, '#7a4a2c')
def cabra(L):
    bicho(L, '#f3ede2', '#ffffff', '#c98a1e', lambda: (par(L, [(5, 12), (7, 3), (13, -1), (18, 2), (12, 5), (11, 13)], '#8a7a66'), par(L, [(16, 16), (25, 17), (28, 23), (20, 24)], '#c9a27a', '#f2b8a8')), (8, 5.4, '#ffffff'), nariz='#8a5a5a', patas='#5a4a42'); L.pol([(29, 39), (35, 39), (32, 47)], '#d9cdb8'); L.pol([(24, 11), (32, 9.6), (32, 20), (26, 22)], '#a5744a')

GRUPOS = [
 ('Caras', [('rubia', C(PIEL[0], '#2f6fc2', 'liso', '#edc25a', 'media')), ('moreno', C(PIEL[1], '#4a2c16', 'corto', '#2a1a18', cej='#2a1a18', b='risa')), ('rizos', C(PIEL[3], '#4a2416', 'rizo', '#2a1c22', 'rizo', b='risa')), ('pelirroja', C(PIEL[0], '#3f8a4f', 'lado', '#d2592c', 'coletas', extra='pecas')),
   ('gafas', C(PIEL[1], '#5a3a1e', 'raya', '#4a2c1c', 'largo', extra='gafas')), ('barba', C(PIEL[1], '#3b6b8a', 'corto', '#7a4526', extra='barba')), ('canas', C(PIEL[0], '#5a7a9c', 'raya', '#d5d3da', 'media', extra='gafas', b='risa')), ('gorra', C(PIEL[2], '#4a2c16', 'corto', '#1f1618', extra='gorra', b='risa')),
   ('flor', C(PIEL[2], '#3a2416', 'lado', '#1f1618', 'largo', extra='flor')), ('pinchos', C(PIEL[0], '#8a3fc2', 'pinchos', '#4f7fd0', extra='cinta', cej='#2f4f8f'))]),
 ('Animales', [(f.__name__, f) for f in (perro, gato, zorro, panda, conejo, buho, tortuga, loro, delfin, lagarto, camello, cabra)]),
 ('Personajes', [(f.__name__, f) for f in (caballera, maga, arquera, ninja, pirata, senderista, surfista, luchadora)]),
 ('Trajes tradicionales', [('tenerife', tenerife), ('tenerife2', tenerife_h), ('grancanaria', grancanaria), ('lapalma', lapalma), ('lapalma2', lapalma_h), ('lagomera', lagomera), ('elhierro', elhierro), ('lanzarote', lanzarote), ('fuerteventura', fuerteventura), ('lagraciosa', lagraciosa), ('fallera', fallera), ('galicia', galicia)])]
NOMBRES = {'rubia': 'Rubia', 'moreno': 'Moreno', 'rizos': 'Con rizos', 'pelirroja': 'Pelirroja', 'gafas': 'Con gafas', 'barba': 'Con barba', 'canas': 'Con canas', 'gorra': 'Con gorra', 'flor': 'Con una flor', 'pinchos': 'Pelo de punta', 'perro': 'Perro', 'gato': 'Gato', 'zorro': 'Zorro', 'panda': 'Panda', 'conejo': 'Conejo', 'buho': 'Búho', 'tortuga': 'Tortuga', 'loro': 'Loro', 'delfin': 'Delfín', 'lagarto': 'Lagarto', 'camello': 'Camello', 'cabra': 'Cabra', 'caballera': 'Caballera', 'maga': 'Hechicera', 'arquera': 'Arquera', 'ninja': 'Ninja', 'pirata': 'Pirata', 'senderista': 'Senderista', 'surfista': 'Surfista', 'luchadora': 'Luchadora canaria', 'tenerife': 'Tenerife', 'tenerife2': 'Tenerife, con manta esperancera', 'grancanaria': 'Gran Canaria', 'lapalma': 'La Palma', 'lapalma2': 'La Palma, con chaleco rojo', 'lagomera': 'La Gomera', 'elhierro': 'El Hierro', 'lanzarote': 'Lanzarote', 'fuerteventura': 'Fuerteventura', 'lagraciosa': 'La Graciosa', 'fallera': 'Valencia, fallera', 'galicia': 'Galicia'}
if __name__ == '__main__':
    todos = [(g, k, f) for g, l in GRUPOS for k, f in l]; raiz = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
    filas = -(-len(todos) // 8); hoja = Image.new('RGBA', (8 * N, filas * N)); 
    for i, (_, _, f) in enumerate(todos): hoja.paste(figura(f), (i % 8 * N, i // 8 * N))
    hoja.save(os.path.join(raiz, 'icons', 'avatares.png'), optimize=True); print(len(todos), 'figuras', filas, 'filas', os.path.getsize(os.path.join(raiz, 'icons', 'avatares.png')) // 1024, 'KB')
    n = 0; js = []
    for g, l in GRUPOS: js.append([g, [[k, NOMBRES[k], n + i] for i, (k, _) in enumerate(l)]]); n += len(l)
    p = os.path.join(raiz, 'avatares.js'); t = open(p, encoding='utf-8').read(); a, b = '/*LISTA*/', '/*FIN*/'
    open(p, 'w', encoding='utf-8').write(t[:t.index(a) + len(a)] + json.dumps(js, ensure_ascii=False) + t[t.index(b):])
    if len(sys.argv) > 1:
        o = Image.new('RGB', (8 * 200, filas * 200), '#171a26'); a = hoja.resize((8 * 200, filas * 200), 0); o.paste(a, (0, 0), a); o.save(sys.argv[1])
