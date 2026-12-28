# -*- coding: utf-8 -*-
"""Bascule la charte du vert sapin vers l'or, sur fonds chauds."""
import pathlib, sys

MAP = {
    # encres et neutres : passage en chaud
    "#16202A": "#1E1A14", "#3A4A57": "#4A4236", "#6B7A86": "#7D7466",
    "#D9E0E3": "#E5DFD2", "#F1F5F4": "#F5F2EA", "#EDF4F2": "#F5F0E4",
    # accent
    "#0E6B5C": "#A4761F", "#7FB9AC": "#D8BD8A", "#E9F4F0": "#F9F1DF",
    # extras de la feuille web, thème clair
    "#FBFCFB": "#FCFBF7", "#DDE4E6": "#E7E1D5", "#EDF2F2": "#F2EEE4",
    "rgba(22,32,42,": "rgba(30,26,20,", "rgba(10,18,24,": "rgba(26,21,14,",
    # thème sombre
    "#0E161C": "#14110C", "#16212A": "#1E1A13", "#1C2932": "#241F16",
    "#E8EFEE": "#F2EDE2", "#A8BAB7": "#BCB3A3", "#7A8C8A": "#8C8375",
    "#3FA38F": "#DFB15E", "#2A6659": "#6E5A2F", "#12282A": "#241E12",
    "#243039": "#302A20", "#1C262E": "#241F18",
}
TARGETS = ["build/book.css", "build/book-court.css", "build/book-mobile.css", "build/web.css"]

for f in TARGETS:
    p = pathlib.Path(f)
    t = p.read_text(encoding="utf-8"); n = 0
    for old, new in MAP.items():
        n += t.count(old); t = t.replace(old, new)
    p.write_text(t, encoding="utf-8")
    print(f"{f}: {n} valeurs")

# Les couvertures et le classeur portent les couleurs en dur
EXTRA = {
    "build/assemble.py": {"#F7F8F6": "#FBF8F1", "#16202A": "#1E1A14", "#0E6B5C": "#A4761F",
                          "#3A4A57": "#4A4236", "#6B7A86": "#7D7466", "#9FC4BB": "#D8BD8A",
                          "#D9E0E3": "#E5DFD2"},
    "build/assemble-court.py": {"#F7F8F6": "#FBF8F1", "#16202A": "#1E1A14", "#0E6B5C": "#A4761F",
                                "#3A4A57": "#4A4236", "#6B7A86": "#7D7466", "#9FC4BB": "#D8BD8A",
                                "#D9E0E3": "#E5DFD2"},
    "build/assemble-mobile.py": {"#F7F8F6": "#FBF8F1", "#16202A": "#1E1A14", "#0E6B5C": "#A4761F",
                                 "#3A4A57": "#4A4236", "#6B7A86": "#7D7466", "#9FC4BB": "#D8BD8A",
                                 "#D9E0E3": "#E5DFD2"},
    "classeur/build_classeur.py": {'"16202A"': '"1E1A14"', '"0E6B5C"': '"A4761F"',
                                   '"F7F8F6"': '"FBF8F1"', '"E9F4F0"': '"F9F1DF"',
                                   '"D9E0E3"': '"E5DFD2"', '"6B7A86"': '"7D7466"'},
}
for f, m in EXTRA.items():
    p = pathlib.Path(f)
    if not p.exists(): sys.exit("absent : " + f)
    t = p.read_text(encoding="utf-8"); n = 0
    for old, new in m.items():
        n += t.count(old); t = t.replace(old, new)
    p.write_text(t, encoding="utf-8")
    print(f"{f}: {n} valeurs")

# Les figures SVG portent l'accent dans le markdown
for d in ("content", "content-court"):
    for p in sorted(pathlib.Path(d).glob("*.md")):
        t = p.read_text(encoding="utf-8")
        if "#7FB9AC" in t or "#6B7A86" in t:
            t = t.replace("#7FB9AC", "#D8BD8A").replace("#6B7A86", "#7D7466")
            p.write_text(t, encoding="utf-8")
            print(f"{p}: repli des figures mis à jour")
print("bascule terminée")
