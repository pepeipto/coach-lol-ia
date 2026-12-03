#!/usr/bin/env python3
"""Genera las dos imágenes de la marca de sangre del aviso de gank (arte propio, hecho con ruido procedural).
Uso: python3 app/scripts/generar-sangre-gank.py  ->  escribe sangre.png y goteo.png en overlay/assets/peligro.
Hecho con ayuda de IA."""
import numpy as np
from pathlib import Path
from PIL import Image, ImageFilter

W, H = 1920, 1080
rng = np.random.default_rng(2612)
K = 0.78  # escala del tamaño de la marca (3.24.1: un ~22 % más pequeña a petición de Carlos)
OUT = Path(__file__).resolve().parents[1] / 'src/renderer/overlay/assets/peligro'


def fbm(octavas=((8, 1.0), (16, .55), (32, .3), (64, .15), (128, .08))):
    total = np.zeros((H, W), np.float32)
    peso = 0
    for celdas, amp in octavas:
        g = rng.random((int(celdas * H / W) + 2, celdas + 2)).astype(np.float32)
        im = Image.fromarray((g * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC)
        total += np.asarray(im, np.float32) / 255 * amp
        peso += amp
    return total / peso


def blur(a, r):
    im = Image.fromarray(np.clip(a * 255, 0, 255).astype(np.uint8))
    return np.asarray(im.filter(ImageFilter.GaussianBlur(r)), np.float32) / 255


yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
d = np.minimum.reduce([xx, W - 1 - xx, yy, H - 1 - yy])
# Esquinas más cargadas: la sangre se acumula allí.
esq = np.minimum(np.minimum(xx, W - 1 - xx) / 420, 1) + np.minimum(np.minimum(yy, H - 1 - yy) / 260, 1)
esq = np.clip(1 - esq / 1.1, 0, 1)
n = fbm()
grosor = 16 + 90 * np.maximum(n - 0.4, 0) * 1.6 + 70 * esq ** 1.6
grosor = np.maximum(grosor * K, 8)
# Borde líquido: transición corta (casi nítida) para que parezca sangre húmeda y no una sombra.
base = np.clip((grosor - d) / 5 + 0.5, 0, 1)

# Salpicaduras sueltas justo después del borde.
sal = Image.new('L', (W, H), 0)
from PIL import ImageDraw
dr = ImageDraw.Draw(sal)
for _ in range(520):
    lado = rng.integers(0, 4)
    t = rng.random()
    prof = ((rng.random() ** 2.2) * 230 + 20) * K
    if lado == 0: x, y = t * W, prof
    elif lado == 1: x, y = t * W, H - prof
    elif lado == 2: x, y = prof * 1.4, t * H
    else: x, y = W - prof * 1.4, t * H
    r = 1.5 + (rng.random() ** 3) * 11 * K * (1 - min(prof / K, 250) / 330)
    dr.ellipse([x - r, y - r * rng.uniform(.8, 1.5), x + r, y + r * rng.uniform(.8, 1.5)], fill=255)
sal = np.asarray(sal, np.float32) / 255
base = np.maximum(base, sal * (d < grosor + 260 * K))

# Goteo: chorros que bajan desde el borde de arriba (la gravedad manda), con punta redonda.
gt = Image.new('L', (W, H), 0)
dg = ImageDraw.Draw(gt)
for _ in range(26):
    x = rng.uniform(30, W - 30)
    ancho = rng.uniform(4, 12)
    largo = rng.uniform(50, 230) * K * (1 - 0.45 * abs(x - W / 2) / (W / 2) * 0)
    y0 = 0
    dg.rounded_rectangle([x - ancho / 2, y0, x + ancho / 2, largo], radius=ancho / 2, fill=255)
    dg.ellipse([x - ancho * .8, largo - ancho * .9, x + ancho * .8, largo + ancho * .9], fill=255)
    if rng.random() < .5:  # gota que se ha soltado
        dg.ellipse([x - ancho * .45, largo + 25, x + ancho * .45, largo + 25 + ancho * 1.1], fill=255)
gotas = np.asarray(gt.filter(ImageFilter.GaussianBlur(.9)), np.float32) / 255
gotas = np.clip((gotas - .5) * 3 + .5, 0, 1)
# El goteo hereda el borde superior irregular: se pega a la mancha.
gotas = np.maximum(gotas - base, 0)

def pintar(masa, profundidad):
    """RGBA de una máscara: rojo muy oscuro en el borde, más vivo hacia dentro, reflejo húmedo en el filo."""
    prof = np.clip(profundidad, 0, 1)
    r = 50 + 100 * prof ** 0.8
    g = 2 + 9 * prof
    b = 6 + 14 * prof
    # Reflejo especular: el filo interior de la mancha, desplazado hacia arriba-izquierda.
    desp = np.roll(np.roll(masa, 3, 0), 3, 1)
    brillo = np.clip(blur(masa, 2.2) - blur(desp, 2.2), 0, 1) * 3.2
    r = r + brillo * 120; g = g + brillo * 40; b = b + brillo * 40
    # Filo oscuro (sangre más espesa) en el contorno.
    borde = np.clip(masa - blur(masa, 4.5), 0, 1) * 1.8
    r = r * (1 - borde * .45); g = g * (1 - borde * .5)
    # Halo: el rojo se esparce suavemente más allá de la mancha, sin llegar al centro.
    halo = np.exp(-np.maximum(d - grosor, 0) / (140 * K)) * 0.42 * (d < grosor + 420 * K)
    alfa = np.maximum(masa * 0.88, halo * (1 - masa))
    img = np.dstack([r, g, b, alfa * 255]).clip(0, 255).astype(np.uint8)
    return Image.fromarray(img, 'RGBA')

profundidad = 1 - np.clip(d / np.maximum(grosor, 1), 0, 1)
sangre = pintar(base, profundidad)
union = np.maximum(base, gotas)
goteo = pintar(union, np.clip(1 - d / 260, 0, 1))
ga = np.asarray(goteo).copy()
ga[..., 3] = (gotas * 0.88 * 255).astype(np.uint8)
goteo = Image.fromarray(ga, 'RGBA')

OUT.mkdir(parents=True, exist_ok=True)
sangre.save(OUT / 'sangre.png', optimize=True)
goteo.save(OUT / 'goteo.png', optimize=True)
print('ok', (OUT / 'sangre.png').stat().st_size // 1024, 'KB', (OUT / 'goteo.png').stat().st_size // 1024, 'KB')
