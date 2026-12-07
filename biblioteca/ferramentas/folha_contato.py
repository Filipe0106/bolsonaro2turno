#!/usr/bin/env python3
"""Gera uma folha de contato rotulada a partir de uma pasta de imagens.
Uso: python3 folha_contato.py PASTA SAIDA.jpg [colunas]"""
import os, sys
from PIL import Image, ImageDraw
d, out = sys.argv[1], sys.argv[2]
cols = int(sys.argv[3]) if len(sys.argv) > 3 else 7
files = sorted(f for f in os.listdir(d) if f.endswith('.jpg'))
W, H = 180, 320
rows = (len(files) + cols - 1) // cols
img = Image.new('RGB', (cols * W, rows * (H + 16)), 'white')
dr = ImageDraw.Draw(img)
for i, f in enumerate(files):
    x, y = (i % cols) * W, (i // cols) * (H + 16)
    img.paste(Image.open(os.path.join(d, f)).convert('RGB').resize((W, H)), (x, y))
    dr.text((x + 2, y + H + 2), f[:-4][:30], fill='black')
img.save(out, quality=85)
