"""Dibujos de 🥔 la finca (v199): cultivos, suelo, casa y un adorno por municipio. Originales, con el pincel de avatares.py (64x64 por pieza).
Uso: python3 herramientas/finca.py [previa.png]  →  icons/finca.png (hoja de 8 columnas) y el orden FI_HOJA de juego.js"""
import json, os, sys
import numpy as np
from PIL import Image
import avatares as av
L_ = av.Lienzo
V, V2, V3, TR, MAD, PIE = '#4f9a3c', '#6fb54a', '#2f7a3a', '#8a5a36', '#9a6a3f', '#b9b2a6'
D = {}
def pieza(f, borde=True):
    L = L_(); f(L); return L.fin() if borde else Image.fromarray(L.img, 'RGBA')
def hoja(L, x, y, a, b, col=V):  # hoja con punta, de (x, y) hacia (x+a, y+b)
    nx, ny = -b * .22, a * .22; L.pol([(x, y), (x + a * .5 + nx, y + b * .5 + ny), (x + a, y + b), (x + a * .5 - nx, y + b * .5 - ny)], col)
def mata(L, cx=32, cy=44, r=13, col=V):
    for dx, dy, k in ((-9, 2, .7), (9, 2, .7), (0, -5, .85), (0, 4, .8)): L.ova(cx + dx * r / 13, cy + dy * r / 13, r * k, r * k * .8, col)
def tallo(L, x, y0, y1, col=V3, w=3): L.pol([(x - w / 2, y0), (x + w / 2, y0), (x + w / 2, y1), (x - w / 2, y1)], col)
def brote(L):
    for x in (18, 32, 46): tallo(L, x, 44, 52); hoja(L, x, 46, -7, -6, V2); hoja(L, x, 46, 7, -6, V2)
def papa(L, l):
    mata(L, r=15); [L.ova(x, y, 2, 2, '#f2ecff') for x, y in ((24, 36), (38, 34), (33, 42))]
    if l: L.ova(18, 54, 7, 5, '#c9995c'); L.ova(33, 56, 7, 5, '#d8ab6c'); L.ova(47, 54, 6, 5, '#c9995c')
def millo(L, l):
    for x in (20, 43):
        tallo(L, x, 12, 56, w=4); [hoja(L, x, y, s * 13, -9, V2 if s > 0 else V) for y, s in ((46, 1), (40, -1), (30, 1), (25, -1))]; hoja(L, x, 14, 0, -10, '#d9b45a')
        if l: L.ova(x + 5, 32, 5, 9, '#f5c33b'); hoja(L, x + 2, 43, 9, -9, V2)
def tomate(L, l):
    tallo(L, 32, 10, 58, MAD, 4); mata(L, 32, 34, 17); mata(L, 32, 22, 10, V2)
    if l: [L.ova(x, y, 5, 5, '#e2402f') for x, y in ((20, 38), (33, 44), (45, 36), (30, 28), (40, 24))]
def vina(L, l):
    for x in (10, 54): tallo(L, x, 16, 58, MAD, 4)
    L.pol([(6, 18), (58, 18), (58, 22), (6, 22)], MAD); tallo(L, 32, 22, 58, TR, 4); [L.ova(x, y, 9, 7, c) for x, y, c in ((15, 22, V), (27, 18, V2), (39, 21, V), (50, 19, V2))]
    if l:
        for cx in (19, 36, 49): [L.ova(cx + dx, 30 + dy, 3.4, 3.4, '#7a3f9e') for dx, dy in ((-4, 0), (0, 0), (4, 0), (-2, 5), (2, 5), (0, 10))]
def platano(L, l):
    L.pol([(27, 58), (37, 58), (35, 24), (29, 24)], '#a8b35a')
    for a, b in ((-24, -2), (24, -2), (-19, -14), (19, -14), (-22, 11), (22, 11), (0, -18)): hoja(L, 32, 25, a, b, V2 if b < 0 else V)
    if l:
        for i in range(3): [L.ova(41 + dx, 33 + i * 6, 2.8, 4.4, '#f5d033') for dx in (-4, 0, 4)]
        L.ova(41, 53, 3.5, 5, '#8c3a6b')
def calabaza(L, l):
    [L.ova(x, y, 9, 6, c) for x, y, c in ((14, 46, V), (28, 40, V2), (44, 44, V), (52, 50, V2), (20, 53, V))]
    if l: L.ova(24, 47, 8, 10, '#e2791f'); L.ova(44, 47, 8, 10, '#e2791f'); L.ova(34, 47, 9, 11, '#f08c2b'); tallo(L, 34, 31, 37, V3, 4)
    else: L.ova(36, 38, 4, 4, '#f5c33b')
def aguacate(L, l):
    L.pol([(29, 58), (36, 58), (34, 34), (30, 34)], TR); mata(L, 32, 26, 20, V3); mata(L, 28, 18, 9, V)
    if l: [(L.ova(x, y, 4.2, 6, '#33502b'), L.ova(x - 1, y - 2, 1.4, 1.8, '#7fae5a', borde=False)) for x, y in ((17, 34), (32, 38), (46, 33), (38, 24))]
def strelitzia(L, l):
    for a, b in ((-18, -26), (18, -26), (-9, -34), (9, -34), (-22, -14), (22, -14)): hoja(L, 32, 57, a, b, V3 if abs(a) > 15 else V)
    if l:
        for x, y, s in ((18, 22, -1), (44, 16, 1), (33, 30, 1)):
            hoja(L, x, y, s * 13, 2, '#5d8a4a'); [hoja(L, x, y, s * a, b, '#f28a1e') for a, b in ((2, -13), (7, -12), (11, -8))]; hoja(L, x, y, s * 12, -4, '#2c52b8')
C = dict(papa=papa, millo=millo, tomate=tomate, vina=vina, platano=platano, calabaza=calabaza, aguacate=aguacate, strelitzia=strelitzia)
def fr(L, k):
    if k == 'papa': L.ova(24, 38, 16, 12, '#c9995c'); L.ova(41, 28, 14, 11, '#d8ab6c'); [L.px(x, y, '#8a6236', 2, 2) for x, y in ((20, 36), (30, 42), (38, 26), (46, 31))]
    if k == 'millo': L.ova(32, 28, 11, 23, '#f5c33b'); [L.px(x, y, '#d39a1f', 2, 2) for x in (25, 30, 35, 39) for y in range(12, 44, 5)]; hoja(L, 32, 58, -18, -30, V); hoja(L, 32, 58, 18, -30, V2)
    if k == 'tomate': L.ova(32, 36, 21, 19, '#e2402f'); [hoja(L, 32, 19, a, b, V) for a, b in ((-12, 3), (12, 3), (-6, 9), (6, 9), (0, -9))]
    if k == 'vina': tallo(L, 32, 6, 18, TR, 4); [L.ova(x, y, 7, 7, '#7a3f9e') for x, y in ((18, 24), (32, 22), (46, 24), (25, 35), (39, 35), (32, 47))]; hoja(L, 33, 12, 17, -4, V)
    if k == 'platano':
        for dx, c in ((0, '#e3b920'), (8, '#f5d033'), (16, '#ffe05a')): L.pol([(16 + dx, 10), (22 + dx, 10), (25 + dx, 28), (35 + dx * .8, 44), (31 + dx * .8, 51), (17 + dx, 38), (12 + dx, 22)], c)
        L.pol([(15, 6), (40, 6), (38, 13), (16, 13)], TR)
    if k == 'calabaza': L.ova(17, 37, 13, 17, '#d96f1a'); L.ova(47, 37, 13, 17, '#d96f1a'); L.ova(32, 37, 14, 19, '#f08c2b'); tallo(L, 32, 9, 20, V3, 6)
    if k == 'aguacate': L.pol([(32, 7), (41, 15), (49, 36), (45, 52), (32, 58), (19, 52), (15, 36), (23, 15)], '#33502b'); L.ova(32, 37, 13, 17, '#d7e08a'); L.ova(32, 42, 7.5, 7.5, '#8a5a36')
    if k == 'strelitzia': tallo(L, 20, 34, 60, V3, 5); hoja(L, 14, 36, 42, 4, '#5d8a4a'); [hoja(L, 20, 34, a, b, '#f28a1e') for a, b in ((-2, -28), (11, -27), (23, -20))]; hoja(L, 20, 34, 33, -9, '#2c52b8')
D['brote'] = pieza(brote)
for k, f in C.items():
    D[k] = pieza(lambda L: f(L, False)); D[k + '_l'] = pieza(lambda L: f(L, True)); D[k + '_f'] = pieza(lambda L: fr(L, k))
def suelo(col, surco, seed, n=60):
    r = np.random.RandomState(seed); R = av.rampa(col); a = np.zeros((64, 64, 4), np.uint8); a[..., :3] = R[2]; a[..., 3] = 255
    for _ in range(n): x, y = r.randint(0, 62, 2); a[y:y + 2, x:x + 2, :3] = R[r.choice([1, 3])]
    if surco:
        for y in range(8, 64, 14): a[y:y + 3, 3:61, :3] = R[1]; a[y + 3:y + 5, 3:61, :3] = R[3]
        for b in (slice(0, 2), slice(62, 64)): a[b, :, :3] = R[0]; a[:, b, :3] = R[0]
    return Image.fromarray(a, 'RGBA')
D['seca'], D['mojada'], D['hierba'], D['hierba2'] = suelo('#a8703f', 1, 1), suelo('#6b4226', 1, 1), suelo('#7dbb55', 0, 2, 22), suelo('#7dbb55', 0, 5, 34)
def casa(L):
    L.pol([(6, 26), (58, 26), (58, 60), (6, 60)], '#f7f1e6'); L.pol([(2, 28), (10, 12), (54, 12), (62, 28)], '#c4572f'); [L.px(x, 14, '#93391d', 2, 13) for x in range(12, 54, 7)]
    L.pol([(26, 40), (38, 40), (38, 60), (26, 60)], '#2f6b4a'); [(L.pol([(x, 36), (x + 9, 36), (x + 9, 47), (x, 47)], '#2f6b4a'), L.px(x + 3, 38, '#bfe3f2', 4, 7)) for x in (11, 44)]; L.px(6, 57, '#b9b2a6', 20, 3); L.px(38, 57, '#b9b2a6', 20, 3)
D['casa'] = pieza(casa)
# --- adornos: algo propio de cada municipio; los que no tienen, una maceta de geranios ---
def maceta(L):
    [L.ova(x, y, 6, 5, c) for x, y, c in ((23, 28, V), (40, 28, V), (32, 24, V2))]; [L.ova(x, y, 4, 4, '#e2405f') for x, y in ((21, 22), (32, 16), (42, 22), (30, 27))]; L.pol([(18, 34), (46, 34), (42, 56), (22, 56)], '#c4572f'); L.pol([(16, 32), (48, 32), (48, 38), (16, 38)], '#d86a3f')
def drago(L):
    L.pol([(27, 60), (38, 60), (36, 34), (29, 34)], '#a08a72'); [L.pol([(30, 38), (35, 38), (x + 2, 24), (x - 2, 24)], '#a08a72') for x in (14, 24, 40, 50)]; [L.ova(x, y, 11, 6, c) for x, y, c in ((13, 22, V3), (50, 22, V3), (24, 16, V), (41, 16, V), (32, 12, V2))]
def faro(L): L.pol([(24, 58), (40, 58), (37, 20), (27, 20)], '#f7f1e6'); [L.pol([(25, y), (39, y), (38.5, y - 6), (25.5, y - 6)], '#d6402f') for y in (52, 38)]; L.pol([(27, 20), (37, 20), (37, 11), (27, 11)], '#ffe27a'); L.pol([(24, 11), (40, 11), (32, 3)], '#d6402f')
def basilica(L): L.pol([(12, 30), (44, 30), (44, 58), (12, 58)], '#f3e6cc'); L.pol([(10, 31), (46, 31), (28, 18)], '#c4572f'); L.pol([(42, 14), (54, 14), (54, 58), (42, 58)], '#ead9b6'); L.pol([(40, 15), (56, 15), (48, 3)], '#c4572f'); L.pol([(23, 44), (33, 44), (33, 58), (23, 58)], TR); L.ova(28, 36, 3.5, 3.5, '#5f8fb8'); L.px(46, 20, '#5a4030', 5, 8)
def piramide(L): [L.pol([(4 + i * 8, 58 - i * 9), (60 - i * 8, 58 - i * 9), (58 - i * 8, 49 - i * 9), (6 + i * 8, 49 - i * 9)], c) for i, c in enumerate(('#6b5a52', '#7a675d', '#6b5a52', '#7a675d'))]; L.pol([(28, 58), (36, 58), (34, 22), (30, 22)], '#9b887c')
def auditorio(L): L.pol([(6, 58), (58, 58), (52, 44), (14, 44)], '#e7ecef'); L.ova(30, 42, 15, 12, '#f7fafb'); L.pol([(44, 58), (54, 56), (52, 34), (42, 16), (20, 6), (10, 14), (28, 15), (40, 28)], '#ffffff')
def torre(L): L.pol([(22, 60), (42, 60), (42, 16), (22, 16)], '#8d8378'); [L.pol([(20, y), (44, y), (44, y + 3), (20, y + 3)], '#b9b2a6') for y in (16, 30, 44)]; [L.px(x, y, '#2b2230', 4, 7) for x in (26, 34) for y in (21, 35)]; L.pol([(24, 16), (40, 16), (38, 9), (26, 9)], '#6b5a52'); L.ova(32, 7, 5, 4, '#6b5a52')
def barca(L): L.pol([(4, 38), (60, 38), (50, 54), (14, 54)], '#2c6fbf'); L.pol([(3, 36), (61, 36), (60, 41), (4, 41)], '#f5d033'); tallo(L, 30, 12, 37, MAD, 4); L.pol([(33, 14), (52, 33), (33, 33)], '#f7f1e6')
def barril(L): L.ova(32, 38, 19, 21, '#9a5b32'); [L.pol([(13, y), (51, y), (51, y + 4), (13, y + 4)], '#5a5560') for y in (26, 47)]; L.ova(32, 38, 4, 4, '#4a2a18')
def pino(L): L.pol([(28, 60), (37, 60), (35, 30), (30, 30)], TR); [L.pol([(32 - w, y), (32 + w, y), (32, y - 19)], c) for w, y, c in ((20, 48, V3), (17, 36, V), (13, 24, V3))]
def molino(L): L.pol([(30, 60), (35, 60), (33.5, 22), (31.5, 22)], '#e7ecef'); [hoja(L, 32, 21, a, b, '#f7fafb') for a, b in ((0, -19), (17, 11), (-17, 11))]; L.ova(32, 21, 3.5, 3.5, '#c9d2d8')
def vela(L): L.pol([(10, 52), (54, 52), (48, 58), (16, 58)], '#f5d033'); L.pol([(26, 52), (29, 52), (31, 5), (28, 5)], '#5a5560'); L.pol([(31, 7), (50, 26), (47, 44), (30, 46)], '#e2405f'); L.pol([(31, 24), (50, 26), (49, 33), (30, 33)], '#2c6fbf')
def almendro(L): L.pol([(28, 60), (36, 60), (34, 32), (30, 32)], '#6b4a3a'); mata(L, 32, 26, 20, '#f6b7cf'); [L.ova(x, y, 3, 3, '#fff0f6') for x, y in ((20, 24), (30, 14), (43, 22), (33, 32), (47, 33))]
def charco(L): [L.ova(x, y, r, r * .8, '#4c4450') for x, y, r in ((12, 44, 9), (52, 44, 9), (20, 32, 9), (42, 31, 10), (31, 29, 8), (22, 54, 8), (42, 54, 8))]; L.ova(32, 44, 16, 8, '#38a7c9'); L.px(24, 41, '#c9f1fa', 8, 2); L.px(34, 46, '#c9f1fa', 6, 2)
def tajinaste(L): [hoja(L, 32, 58, a, b, '#8fae7a') for a, b in ((-20, -8), (20, -8), (-14, -15), (14, -15))]; L.pol([(24, 54), (40, 54), (35, 14), (32, 4), (29, 14)], '#d8324a'); [L.px(x, y, '#ff8d97', 2, 2) for x, y in ((29, 46), (34, 40), (30, 33), (33, 26), (31, 18), (35, 49))]
def sombrilla(L): L.ova(32, 56, 24, 5, '#ecd49a'); tallo(L, 32, 18, 56, '#f7f1e6', 4); L.pol([(6, 30), (14, 16), (32, 8), (50, 16), (58, 30)], '#f28a1e'); L.pol([(22, 30), (26, 12), (32, 8), (38, 12), (42, 30)], '#f7f1e6')
AD = dict(maceta=maceta, drago=drago, faro=faro, basilica=basilica, piramide=piramide, auditorio=auditorio, torre=torre, barca=barca, barril=barril, pino=pino, molino=molino, vela=vela, almendro=almendro, charco=charco, tajinaste=tajinaste, sombrilla=sombrilla)
for k, f in AD.items(): D[k] = pieza(f)
# --- vecinos (v200): inventados, salvo el homenaje a Pepe Benavente, cantante de verbenas. Sin parecido con particulares ---
P = av.PIEL
def bartolo(L):  # carga con un saco de papas
    L.ova(47, 33, 11, 10, '#c9a56a'); L.pol([(44, 21), (52, 20), (51, 26), (45, 26)], '#a8844c'); av.cuerpo(L, P[1], pant='#4a5a7a', camisa='#c0392b', bota='#3a2a22'); av.cabeza(L, P[1], '#4a2c16', cej='#d5d3da', b='risa'); L.pol([(26, 33.5), (38, 33.5), (36, 36), (28, 36)], '#d5d3da')
    av.sombrero(L, '#2b2430', '#c0392b', ala=15)
def pastor(L):  # manta esperancera y lata de salto
    L.pol([(50, 8), (52, 8), (53, 62), (51, 62)], '#8a5a36'); av.cuerpo(L, P[2], pant='#6b5a48', camisa='#f3ead8', bota='#4a2f20'); L.pol([(22, 32), (42, 32), (47, 53), (17, 53)], '#efe3cc'); L.pol([(18, 48), (46, 48), (46.6, 50.5), (17.4, 50.5)], '#2f4f7a'); av.cabeza(L, P[2], '#3a2416', cej='#4a3a30'); av.sombrero(L, '#5a4636', '#2a1c16')
def candelaria(L):
    av.cuerpo(L, P[1], falda='#7a4f8a', camisa='#f7f1e6', bota='#2b2430'); av.delantal(L, '#fbf6ee'); av.cabeza(L, P[1], '#4a2c16', cej='#b9b2c0', b='risa'); av.panuelo_cab(L, '#d9a441'); L.ova(48, 47, 8, 6, '#b5854a'); [L.ova(x, 42, 3, 3, c) for x, c in ((44, '#e2402f'), (49, '#f5c33b'), (53, '#6fb54a'))]
def benavente(L):  # traje de verbena y micrófono
    av.cuerpo(L, P[1], pant='#26222e', camisa='#2f55b8', bota='#15121a'); L.pol([(29, 32), (35, 32), (32, 41)], '#ffffff'); [L.px(x, y, '#ffe27a', 2, 2) for x, y in ((25, 36), (37, 38), (26, 42), (38, 34))]; av.cabeza(L, P[1], '#4a2c16', cej='#3a2a26', b='risa'); av.flequillo(L, 'raya', '#3a2a26')
    L.pol([(44, 40), (47, 38), (52, 47), (49, 48)], '#26222e'); L.ova(44, 37, 4, 4, '#c9ced8')
def gallina(L): L.pol([(14, 34), (6, 26), (10, 44)], '#b5622f'); L.ova(28, 42, 17, 13, '#c9743a'); L.ova(26, 41, 9, 7, '#a8572a'); L.ova(44, 28, 8, 9, '#d98a4c'); L.pol([(39, 21), (42, 14), (45, 19), (48, 14), (50, 22)], '#e2402f'); L.pol([(51, 27), (59, 30), (51, 33)], '#f5c33b'); L.px(46, 25, '#1b1026', 3, 3); [L.px(x, 54, '#f0a030', 2, 7) for x in (24, 32)]
def yeray(L):  # el joven, con gorra y camiseta
    av.cuerpo(L, P[1], pant='#3a4a6b', camisa='#1f9fb0', bota='#f3f3f3'); L.pol([(26, 37), (38, 37), (38, 39), (26, 39)], '#ffd400'); av.cabeza(L, P[1], '#4a2c16', cej='#2a1a18', b='risa'); L.pol([(20, 17), (21, 9), (27, 5), (37, 5), (43, 9), (44, 17)], '#e2405f'); L.pol([(19, 15), (45, 15), (49, 19), (17, 19)], '#a82a44')
def azada(L):  # mango abajo, hierro arriba: gira desde la mano (32, 58)
    L.pol([(30, 10), (34, 10), (34, 60), (30, 60)], MAD); L.pol([(28, 6), (52, 8), (54, 20), (47, 20), (44, 14), (28, 14)], '#9aa3b2')
def regadera(L): L.pol([(14, 28), (40, 28), (42, 54), (12, 54)], '#4f8fc9'); L.pol([(40, 44), (56, 24), (60, 27), (43, 53)], '#3a74ab'); L.pol([(53, 19), (63, 27), (60, 31), (50, 23)], '#9cc6ea'); L.pol([(16, 28), (20, 16), (34, 16), (38, 28), (34, 28), (31, 20), (23, 20), (20, 28)], '#3a74ab')
# --- muebles de las casas (v201) ---
R = lambda L, x, y, w, h, c: L.pol([(x, y), (x + w, y), (x + w, y + h), (x, y + h)], c)
def cama(L): R(L, 10, 6, 44, 16, TR); R(L, 12, 16, 40, 42, '#f7f1e6'); R(L, 12, 32, 40, 26, '#4f8fc9'); L.ova(23, 24, 8, 5, '#ffffff'); L.ova(41, 24, 8, 5, '#ffffff'); R(L, 10, 56, 4, 6, TR); R(L, 50, 56, 4, 6, TR)
def sofa(L): R(L, 8, 22, 48, 22, '#c0504d'); R(L, 8, 40, 48, 14, '#d9706a'); L.ova(9, 42, 6, 11, '#a83e3b'); L.ova(55, 42, 6, 11, '#a83e3b'); L.ova(24, 34, 7, 6, '#ffd98a'); [R(L, x, 54, 4, 5, TR) for x in (11, 49)]
def mesa(L): [R(L, x, 36, 5, 24, TR) for x in (9, 50)]; L.ova(32, 32, 29, 10, MAD); L.ova(26, 30, 6, 3, '#f7f1e6'); L.ova(41, 29, 4, 5, '#e2402f')
def silla(L): R(L, 18, 10, 28, 24, MAD); R(L, 16, 34, 32, 8, '#f0b429'); [R(L, x, 42, 4, 18, TR) for x in (17, 43)]
def tele(L): R(L, 8, 44, 48, 14, TR); R(L, 6, 12, 52, 30, '#2b2733'); R(L, 10, 16, 44, 22, '#6fc1ee'); L.pol([(18, 38), (30, 23), (42, 38)], '#8a7480')
def cocina(L): R(L, 10, 20, 44, 40, '#e8e6ee'); R(L, 15, 32, 34, 22, '#3a3440'); R(L, 19, 36, 26, 12, '#f08a3c'); [L.ova(x, 26, 2.4, 2.4, '#5d6076') for x in (18, 27, 37, 46)]; L.ova(32, 14, 11, 7, '#c0504d')
def nevera(L): R(L, 14, 4, 36, 56, '#dfe8f0'); R(L, 14, 22, 36, 2, '#8b8fa3'); [R(L, 19, y, 3, h, '#5d6076') for y, h in ((9, 9), (28, 16))]; R(L, 34, 30, 8, 8, '#ffd400')
def estanteria(L):
    R(L, 8, 4, 48, 56, TR); [R(L, 12, y, 40, 14, '#5a3a26') for y in (8, 25, 42)]
    for y in (8, 25, 42): [R(L, 13 + i * 6, y + i % 3, 5, 14 - i % 3, c) for i, c in enumerate(('#e2402f', '#4f8fc9', '#f0b429', '#6fb54a', '#b58ad0', '#e8e6ee'))]
def lampara(L): R(L, 30, 24, 4, 34, '#5d6076'); L.ova(32, 59, 10, 3, '#5d6076'); L.pol([(22, 6), (42, 6), (50, 26), (14, 26)], '#ffd98a')
def alfombra(L): L.ova(32, 42, 30, 17, '#c0504d'); L.ova(32, 42, 23, 12, '#f3e3c8'); L.ova(32, 42, 14, 7, '#2f55b8')
def cesta(L): L.ova(32, 48, 24, 12, '#b5854a'); L.ova(32, 44, 18, 7, '#f6d0cf')
def hamaca(L): R(L, 4, 12, 4, 48, TR); R(L, 56, 12, 4, 48, TR); L.pol([(6, 18), (20, 34), (32, 38), (44, 34), (58, 18), (52, 42), (32, 52), (12, 42)], '#1f9fb0'); L.pol([(22, 35), (30, 38), (30, 51), (18, 46)], '#ffd400')
def surf(L): L.pol([(32, 2), (42, 14), (45, 34), (40, 60), (24, 60), (19, 34), (22, 14)], '#fff3d2'); R(L, 30, 8, 4, 50, '#ff7a59')
def acuario(L): R(L, 10, 44, 44, 16, TR); R(L, 8, 16, 48, 28, '#5fb8e0'); L.ova(24, 30, 6, 4, '#f08a3c'); L.ova(42, 26, 5, 3, '#ffd400'); [tallo(L, x, 32, 43, V, 3) for x in (15, 34, 50)]
def cuadro(L): R(L, 6, 12, 52, 38, MAD); R(L, 11, 17, 42, 28, '#96d4f4'); L.pol([(13, 45), (28, 24), (36, 24), (51, 45)], '#8a7480'); L.pol([(25, 28), (28, 24), (36, 24), (39, 28), (32, 31)], '#ffffff')
def ventana(L): R(L, 8, 6, 48, 50, '#3f7a4a'); R(L, 13, 11, 38, 40, '#96d4f4'); R(L, 13, 40, 38, 11, '#2f7fb8'); R(L, 30, 11, 4, 40, '#3f7a4a'); R(L, 13, 28, 38, 4, '#3f7a4a')
def timple(L): R(L, 29, 4, 6, 32, TR); R(L, 27, 2, 10, 8, '#5a3a26'); L.ova(32, 38, 9, 9, '#c9853f'); L.ova(32, 50, 12, 11, '#c9853f'); L.ova(32, 45, 3.4, 3.4, '#3a2416')
def farolillos(L): R(L, 0, 14, 64, 2, TR); [(L.ova(x, 26, 7, 9, c), R(L, x - 3, 15, 6, 3, '#5a3a26')) for x, c in ((11, '#e2405f'), (32, '#ffd400'), (53, '#4f8fc9'))]
# --- oficios (v202): peces de Canarias, lo del monte, platos y muebles de la tienda ---
def pez(cuerpo, panza, aleta, alto=13, largo=22, raya=None, extra=None):
    def f(L):
        L.pol([(47, 32), (61, 20), (58, 32), (61, 45)], aleta); L.pol([(22, 32 - alto + 2), (32, 32 - alto - 8), (44, 32 - alto + 5)], aleta); L.pol([(28, 32 + alto - 3), (36, 32 + alto + 6), (40, 32 + alto - 5)], aleta); L.ova(29, 32, largo, alto, cuerpo); L.ova(26, 32 + alto * .45, largo * .72, alto * .5, panza, borde=False)
        if raya:
            for x in (22, 30, 38, 45): L.pol([(x, 34 - alto), (x + 3, 34 - alto), (x + 2, 29 + alto), (x - 1, 29 + alto)], raya, borde=False)
        if extra: extra(L)
        L.ova(15, 29, 3.6, 3.6, '#ffffff'); L.px(14, 28, '#1b1026', 3, 3); L.px(8, 35, '#7a2433', 4)
    return f
PEZ = dict(chicharro=pez('#5f8fae', '#e6eef4', '#3a6480', 9), salema=pez('#c9ced8', '#f4f4f0', '#9aa3b2', 13, extra=lambda L: [R(L, 14, y, 30, 1.6, '#f0b429') for y in (26, 31, 36)]), sargo=pez('#c3c8d0', '#eef0f2', '#5d6076', 16, 20, '#3a3440'), cabrilla=pez('#b5622f', '#f0c9a0', '#8a4522', 13, 22, '#7a3a1c'), vieja=pez('#d9443a', '#f29a7a', '#ffd400', 14), bocinegro=pez('#f0a3a8', '#fbe3e0', '#d9667a', 16, 21), sama=pez('#e2665c', '#fbd9cc', '#b83a3a', 18, 23), medregal=pez('#4f7f9c', '#dfe8ee', '#d9a441', 14, 25, extra=lambda L: R(L, 12, 29, 36, 2.4, '#f0c040')))
def morena(L): L.pol([(6, 24), (18, 16), (30, 22), (38, 34), (48, 36), (60, 26), (58, 40), (46, 49), (32, 46), (24, 34), (16, 32), (8, 34)], '#6b4a2a'); [L.ova(x, y, 2.2, 2.2, '#f0c040') for x, y in ((22, 24), (29, 30), (34, 39), (44, 42), (53, 38), (17, 27))]; L.ova(13, 23, 3, 3, '#ffffff'); L.px(12, 22, '#1b1026', 2, 2)
def pulpo(L):
    for a, b in ((8, 50), (17, 58), (28, 60), (38, 60), (48, 57), (56, 49)): L.pol([(28 + (a - 32) * .2, 34), (36 + (a - 32) * .2, 34), (a + 4, b), (a - 3, b)], '#b8506a')
    L.ova(32, 24, 17, 17, '#d06a84'); [(L.ova(x, 26, 4, 5, '#ffffff'), L.px(x - 1, 25, '#1b1026', 3, 4)) for x in (25, 39)]
def cholla(L): L.ova(32, 32, 13, 27, '#1f9fb0'); L.ova(32, 32, 9, 22, '#7fd0dc'); L.pol([(31, 16), (34, 16), (43, 32), (39, 34), (32, 22), (25, 34), (21, 32)], '#ffd400')
def mora(L): [L.ova(x, y, 6, 6, '#5a2a6b') for x, y in ((22, 26), (33, 24), (43, 28), (27, 36), (38, 37), (32, 46))]; hoja(L, 32, 20, -14, -8, V); hoja(L, 32, 20, 14, -8, V2)
def tomillo(L):
    for x, a in ((32, 0), (28, -14), (36, 14), (30, -7), (34, 7)): L.pol([(x - 1, 58), (x + 1, 58), (32 + a * 1.4 + 1, 14 + abs(a)), (32 + a * 1.4 - 1, 14 + abs(a))], V3); [L.ova(32 + a * 1.4 * q + (x - 32) * (1 - q), 58 - (44 - abs(a)) * q, 3.4, 2.6, V2 if q < .9 else '#c9a0e0') for q in (.35, .55, .75, .95)]
def berros(L): [tallo(L, x, 34, 58, V2, 3) for x in (22, 32, 42)]; [L.ova(x, y, 8, 7, c) for x, y, c in ((18, 32, V), (30, 24, V2), (44, 30, V), (25, 42, V2), (38, 42, V))]
def castana(L): L.pol([(32, 12), (50, 28), (50, 44), (40, 54), (24, 54), (14, 44), (14, 28)], '#7a3f1f'); L.pol([(17, 44), (47, 44), (40, 54), (24, 54)], '#d9b48a')
def almendra(L): [L.pol([(x, y - 17), (x + 10, y - 2), (x + 8, y + 11), (x, y + 16), (x - 8, y + 11), (x - 10, y - 2)], c) for x, y, c in ((22, 28, '#c98a4c'), (43, 38, '#b5743a'))]
def tuno(L): L.ova(32, 36, 15, 21, '#d9443a'); L.ova(32, 17, 9, 4, '#a83a5a'); [L.px(x, y, '#ffe9a0', 2, 2) for x, y in ((24, 28), (32, 26), (40, 29), (22, 38), (31, 37), (40, 40), (28, 48), (37, 49))]
def seta(L): L.pol([(26, 32), (38, 32), (40, 58), (24, 58)], '#f3e6cf'); L.pol([(8, 36), (13, 20), (24, 11), (40, 11), (51, 20), (56, 36)], '#b5743a'); [L.ova(x, y, 3, 2.4, '#e8c9a0') for x, y in ((22, 24), (34, 18), (44, 28))]
def plato(f, borde='#f7f7fb'):
    def g(L): L.ova(32, 44, 28, 14, borde); L.ova(32, 42, 21, 9, '#dfe4ee'); f(L)
    return g
def cuenco(col, tr): return lambda L: (L.pol([(6, 32), (58, 32), (50, 54), (40, 59), (24, 59), (14, 54)], '#b5622f'), L.ova(32, 32, 26, 9, col), [L.ova(x, y, 4, 3, c) for x, y, c in tr])
PL = dict(mermelada=lambda L: (R(L, 16, 20, 32, 38, '#7a3f9e'), R(L, 14, 10, 36, 11, '#e2405f'), R(L, 20, 32, 24, 14, '#fbf6ee')), bizcocho=plato(lambda L: (R(L, 14, 24, 36, 18, '#d9a35c'), L.ova(32, 24, 18, 6, '#b5743a'), [L.ova(x, 23, 3, 2, '#f7e6c8') for x in (22, 32, 42)])),
    arrugadas=plato(lambda L: ([L.ova(x, y, 7, 6, '#c9a06a') for x, y in ((20, 39), (32, 34), (44, 39), (30, 43))], L.ova(47, 48, 7, 4, '#d9443a'))), viejapapas=plato(lambda L: (L.pol([(42, 36), (54, 28), (54, 46)], '#ffd400'), L.ova(29, 37, 17, 8, '#d9443a'), L.ova(46, 46, 5, 4, '#c9a06a'), L.ova(20, 47, 5, 4, '#c9a06a'))),
    potaje=cuenco('#5f8a3a', ((22, 31, '#d8ab6c'), (34, 33, '#f5c33b'), (43, 30, V2))), escaldon=cuenco('#c99a55', ((25, 32, '#e8c98a'), (40, 31, '#e2402f'))), caldo=cuenco('#e8a050', ((22, 32, '#f7f1e6'), (34, 30, '#e2402f'), (43, 33, '#d8ab6c'))), crema=cuenco('#f08c2b', ((28, 31, '#ffd9a0'), (38, 33, V2))),
    ensalada=plato(lambda L: [L.ova(x, y, 7, 5, c) for x, y, c in ((20, 38, '#a8c95a'), (31, 34, '#7fae5a'), (43, 38, '#e2402f'), (32, 44, '#e2402f'), (24, 45, V2))]))
def gramola(L): R(L, 12, 34, 40, 26, TR); L.ova(32, 35, 17, 5, '#2b2733'); L.pol([(36, 32), (30, 18), (34, 4), (58, 8), (56, 24), (42, 24), (41, 32)], '#d9a441')
def chimenea(L): R(L, 6, 12, 52, 48, '#8b8fa3'); R(L, 3, 8, 58, 8, TR); R(L, 16, 28, 32, 32, '#26202c'); L.pol([(20, 58), (24, 42), (30, 48), (33, 34), (39, 47), (43, 43), (45, 58)], '#f08a3c'); L.pol([(27, 58), (32, 46), (38, 58)], '#ffd400')
def telescopio(L): [L.pol([(30, 34), (34, 34), (x + 3, 61), (x - 2, 61)], TR) for x in (16, 32, 48)]; L.pol([(8, 32), (12, 40), (48, 22), (42, 10)], '#4f6fae'); L.pol([(42, 8), (48, 23), (56, 19), (49, 4)], '#9cc6ea')
def futbolin(L): R(L, 6, 24, 52, 24, MAD); R(L, 11, 28, 42, 15, '#4fae5a'); [(R(L, x, 20, 2, 28, '#c9ced8'), L.ova(x + 1, 35, 3, 4, c)) for x, c in ((17, '#e2405f'), (27, '#4f8fc9'), (36, '#e2405f'), (45, '#4f8fc9'))]; [R(L, x, 48, 5, 13, TR) for x in (9, 50)]
for q in (PEZ, PL):
    for k, f in q.items(): f.__name__ = k; D[k] = pieza(f)
# --- animales para criar (v203) ---
def pinzon(L):  # pinzón azul
    B = '#4f7fb8'; L.pol([(40, 50), (57, 46), (59, 52), (42, 58)], '#33547f'); L.ova(32, 47, 14, 13, B); L.ova(32, 51, 8, 8, '#b9d0e6'); [L.pol([(32 + l * 11, 38), (32 + l * 19, 44), (32 + l * 15, 57), (32 + l * 9, 52)], '#33547f') for l in (-1, 1)]; [L.pol([(32 + l * 13, 46), (32 + l * 17.5, 47), (32 + l * 17, 49.6), (32 + l * 12.6, 48.6)], '#eef4fa') for l in (-1, 1)]
    [L.pol([(32 + l * 4 - 1.4, 58), (32 + l * 4 + 1.4, 58), (32 + l * 6 + 2, 62), (32 + l * 6 - 3, 62)], '#8a6a52') for l in (-1, 1)]; L.pol([(28, 12), (32, 4), (37, 12)], B); L.ova(32, 25, 18, 16, B); av.ojos(L, 32, 26, '#2a1626', 9, 8, w=5); L.pol([(27, 30), (37, 30), (32, 38)], '#8f9bb0'); av.colorete(L, 32, 32, 13, '#e79aa8', 3)
def presa(L):  # presa canario, bardino
    av.bicho(L, '#9a6a3a', '#e8d5b5', '#5a3a1e', lambda: av.par(L, [(10, 14), (17, 8), (22, 16), (18, 24), (13, 20)], '#5a3a22'), (9, 6.4, '#3a2a26'), cola=([(41, 52), (52, 44), (56, 46), (48, 56), (42, 58)], '#9a6a3a')); [L.px(x, y, '#5a3a22', w, 1) for x, y, w in ((20, 15, 5), (28, 13, 4), (36, 15, 6), (18, 19, 3), (43, 19, 4), (22, 46, 4), (38, 47, 4), (21, 50, 3), (40, 51, 3))]; L.px(28, 36, '#fbf6ee', 1, 2); L.px(35, 36, '#fbf6ee', 1, 2)
def cochino(L):  # cochino negro
    av.bicho(L, '#3a3440', '#5a505f', '#7a4a22', lambda: av.par(L, [(8, 12), (15, 5), (21, 14), (17, 23), (10, 19)], '#2b2630', '#8a5a66'), None, cola=([(41, 50), (50, 46), (54, 41), (56, 45), (51, 51), (43, 55)], '#3a3440'), patas='#2b2630', nariz=None); L.ova(32, 33, 8, 5.4, '#d98a94'); L.px(28, 32, '#7a3a46', 2, 3); L.px(34, 32, '#7a3a46', 2, 3)
for k, f in dict(lagarto=av.lagarto, pinzon=pinzon, presa=presa, cabra=av.cabra, camello=av.camello, cochino=cochino).items(): D['bi_' + k] = pieza(f)
for f in (morena, pulpo, cholla, mora, tomillo, berros, castana, almendra, tuno, seta, gramola, chimenea, telescopio, futbolin): D[f.__name__] = pieza(f)
for f in (bartolo, pastor, candelaria, benavente, gallina, yeray, azada, regadera, cama, sofa, mesa, silla, tele, cocina, nevera, estanteria, lampara, alfombra, cesta, hamaca, surf, acuario, cuadro, ventana, timple, farolillos): D[f.__name__] = pieza(f)
if __name__ == '__main__':
    raiz = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); ks = list(D); fil = -(-len(ks) // 8); o = Image.new('RGBA', (512, fil * 64))
    for i, k in enumerate(ks): o.paste(D[k], (i % 8 * 64, i // 8 * 64))
    o.quantize(200, method=Image.Quantize.FASTOCTREE).save(os.path.join(raiz, 'icons', 'finca.png'), optimize=True)
    p = os.path.join(raiz, 'juego.js')
    if os.path.exists(p):
        t = open(p, encoding='utf-8').read(); a, b = '/*HOJA*/', '/*FIN*/'; open(p, 'w', encoding='utf-8').write(t[:t.index(a) + len(a)] + json.dumps(' '.join(ks)) + t[t.index(b):])
    if len(sys.argv) > 1: f = Image.new('RGBA', o.size, '#7dbb55'); f.alpha_composite(o); f.resize((1024, fil * 128), 0).convert('RGB').save(sys.argv[1])
    print(len(ks), 'dibujos,', fil, 'filas,', os.path.getsize(os.path.join(raiz, 'icons', 'finca.png')) // 1024, 'KB')
