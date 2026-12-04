#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Recompresse les captures pleine page en WebP, sans les redimensionner."""
import pathlib
from PIL import Image

Image.MAX_IMAGE_PIXELS = None
RACINE = pathlib.Path(__file__).resolve().parent.parent / "captures"
LIMITE = 16383  # hauteur maximale d'une image WebP

avant = apres = 0
for p in sorted(RACINE.rglob("*.png")):
    avant += p.stat().st_size
    im = Image.open(p).convert("RGB")
    if im.height > LIMITE:
        print(f"  {p.name} : {im.height} px de haut, laissé en PNG")
        apres += p.stat().st_size
        continue
    out = p.with_suffix(".webp")
    im.save(out, "WEBP", quality=88, method=4)
    apres += out.stat().st_size
    p.unlink()
print(f"Captures : {avant / 1048576:.1f} Mo → {apres / 1048576:.1f} Mo")
