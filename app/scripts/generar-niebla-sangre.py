#!/usr/bin/env python3
"""Niebla de sangre: bruma roja con vetas y gotitas finas pegada a los bordes (arte propio, ruido procedural).
Escribe niebla.png en overlay/assets/peligro. Hecho con ayuda de IA."""
import numpy as np
from pathlib import Path
from PIL import Image, ImageFilter

W, H = 1920, 1080
rng = np.random.default_rng(4017)
OUT = Path(__file__).resolve().parents[1] / 'src/renderer/overlay/assets/peligro'

def fbm(octavas, estira=1.0):
    t = np.zeros((H, W), np.float32); p = 0
    for c, a in octavas:
        g = rng.random((int(c * H / W / estira) + 3, c + 3)).astype(np.float32)
        t += np.asarray(Image.fromarray((g * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC), np.float32) / 255 * a
        p += a
    return t / p

yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
d = np.minimum.reduce([xx, W - 1 - xx, yy, H - 1 - yy])
esq = np.clip(1 - (np.minimum(np.minimum(xx, W - 1 - xx) / 380, 1) + np.minimum(np.minimum(yy, H - 1 - yy) / 240, 1)) / 1.1, 0, 1)
n1 = fbm([(6, 1), (12, .6), (24, .4), (48, .25), (96, .15)])
n2 = fbm([(40, 1), (80, .7), (160, .5)])          # vetas finas
alcance = 70 + 150 * (n1 - .3) * 1.4 + 110 * esq ** 1.4   # hasta dónde llega la niebla
alcance = np.maximum(alcance, 40)
caida = np.clip(1 - d / alcance, 0, 1) ** 1.6
densidad = np.clip(caida * (0.55 + 0.9 * (n2 - .35)), 0, 1)
# Gotitas finas suspendidas en la niebla
gt = np.zeros((H, W), np.float32)
for _ in range(900):
    lado = rng.integers(0, 4); t = rng.random(); pr = rng.random() ** 2 * 200 + 8
    x, y = [(t * W, pr), (t * W, H - pr), (pr * 1.4, t * H), (W - pr * 1.4, t * H)][lado]
    r = int(rng.integers(1, 4)); xi, yi = int(x), int(y)
    gt[max(yi - r, 0):yi + r, max(xi - r, 0):xi + r] = 1
gt = np.asarray(Image.fromarray((gt * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.0)), np.float32) / 255
densidad = np.clip(densidad + gt * 0.8 * (d < alcance + 80), 0, 1)
densidad = np.asarray(Image.fromarray((densidad * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2.2)), np.float32) / 255
r = 70 + 110 * (1 - caida) ** .7 + 25 * n2
g = 3 + 8 * (1 - caida); b = 6 + 12 * (1 - caida)
alfa = np.clip(densidad * 1.05, 0, 0.92) * 255
Image.fromarray(np.dstack([r, g, b, alfa]).clip(0, 255).astype(np.uint8), 'RGBA').save(OUT / 'niebla.png', optimize=True)
print('ok')
