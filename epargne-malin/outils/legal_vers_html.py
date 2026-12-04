#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Extrait les six textes juridiques de l'annexe du brief et les met en page.

    python3 outils/legal_vers_html.py <chemin-du-brief.md>

Les textes ne sont PAS réécrits : ils sont découpés entre les repères
« début du texte » / « fin du texte » et convertis du Markdown vers le HTML,
caractère pour caractère. Un contrôle final recompte les mots pour vérifier
qu'aucun n'a été perdu ni ajouté.
"""
import html
import pathlib
import re
import sys

RACINE = pathlib.Path(__file__).resolve().parent.parent
SOURCE = RACINE / "source"

ORDRE = [
    ("mentions-legales", "/mentions-legales"),
    ("cgv", "/cgv"),
    ("remboursement", "/remboursement"),
    ("confidentialite", "/confidentialite"),
    ("cookies", "/cookies"),
    ("avertissement", "/avertissement"),
]
CHEMINS = {c: f"{n}.html" for n, c in ORDRE}

DEBUT = "<!-- début du texte, à reprendre tel quel -->"
FIN = "<!-- fin du texte -->"


def decouper(brief: str):
    """Rend les six blocs, dans l'ordre de l'annexe."""
    blocs = []
    i = 0
    while True:
        d = brief.find(DEBUT, i)
        if d == -1:
            break
        f = brief.find(FIN, d)
        if f == -1:
            raise SystemExit("repère « fin du texte » manquant")
        blocs.append(brief[d + len(DEBUT):f].strip("\n"))
        i = f + len(FIN)
    if len(blocs) != 6:
        raise SystemExit(f"{len(blocs)} textes trouvés dans l'annexe, 6 attendus")
    return blocs


# --------------------------------------------------------------- en-ligne --

def enligne(t: str) -> str:
    """Conversion du Markdown en ligne. L'échappement HTML passe d'abord."""
    t = html.escape(t, quote=False)
    # code `...` : les [À COMPLÉTER] prennent la classe dédiée
    def code(m):
        c = m.group(1)
        if c.startswith("[À COMPLÉTER") or c.startswith("[À COMPLÉTER"):
            return f'<span class="a-completer">{c}</span>'
        return f"<code>{c}</code>"
    t = re.sub(r"`([^`]+)`", code, t)
    # liens
    def lien(m):
        texte, cible = m.group(1), m.group(2)
        cible = CHEMINS.get(cible, cible)
        return f'<a href="{cible}">{texte}</a>'
    t = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", lien, t)
    t = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", t)
    t = re.sub(r"(?<!\*)\*([^*\n]+)\*(?!\*)", r"<em>\1</em>", t)
    return t


# ----------------------------------------------------------------- tableau --

def tableau(lignes):
    def cellules(l):
        return [c.strip() for c in l.strip().strip("|").split("|")]
    entete = cellules(lignes[0])
    corps = [cellules(l) for l in lignes[2:]]
    vide = all(c == "" for c in entete)
    out = ['<div class="tableau-legal">', "<table>"]
    if not vide:
        out.append("<thead><tr>" + "".join(
            f"<th scope=\"col\">{enligne(c)}</th>" for c in entete) + "</tr></thead>")
    out.append("<tbody>")
    for r in corps:
        if vide:
            cells = [f'<th scope="row">{enligne(r[0])}</th>'] + \
                    [f"<td>{enligne(c)}</td>" for c in r[1:]]
        else:
            cells = [f"<td>{enligne(c)}</td>" for c in r]
        out.append("<tr>" + "".join(cells) + "</tr>")
    out.append("</tbody></table></div>")
    return "\n".join(out)


# --------------------------------------------------------------- blocs -----

def convertir(md: str):
    lignes = md.split("\n")
    out, i, titre = [], 0, None
    while i < len(lignes):
        l = lignes[i]
        s = l.strip()

        if not s:
            i += 1
            continue

        if s.startswith("```"):
            bloc = []
            i += 1
            while i < len(lignes) and not lignes[i].strip().startswith("```"):
                bloc.append(html.escape(lignes[i], quote=False))
                i += 1
            i += 1
            out.append("<pre>" + "\n".join(bloc) + "</pre>")
            continue

        if s.startswith("|"):
            bloc = []
            while i < len(lignes) and lignes[i].strip().startswith("|"):
                bloc.append(lignes[i])
                i += 1
            out.append(tableau(bloc))
            continue

        if s.startswith(">"):
            bloc = []
            while i < len(lignes) and lignes[i].strip().startswith(">"):
                bloc.append(lignes[i].strip()[1:].strip())
                i += 1
            texte = " ".join(x for x in bloc if x)
            out.append(f"<blockquote><p>{enligne(texte)}</p></blockquote>")
            continue

        m = re.match(r"^(#{1,4})\s+(.*)$", s)
        if m:
            n = len(m.group(1))
            contenu = enligne(m.group(2))
            if n == 1:
                titre = m.group(2)
                out.append(f"<h1>{contenu}</h1>")
            else:
                out.append(f"<h{n}>{contenu}</h{n}>")
            i += 1
            continue

        if re.match(r"^[-*]\s+", s) or re.match(r"^\d+\.\s+", s):
            ordonnee = bool(re.match(r"^\d+\.\s+", s))
            items, courant = [], None
            while i < len(lignes):
                ll = lignes[i]
                ss = ll.strip()
                mm = re.match(r"^(?:[-*]|\d+\.)\s+(.*)$", ss)
                if mm:
                    if courant is not None:
                        items.append(courant)
                    courant = mm.group(1)
                elif ss and ll.startswith(("  ", "\t")) and courant is not None:
                    courant += " " + ss
                elif not ss:
                    nxt = lignes[i + 1].strip() if i + 1 < len(lignes) else ""
                    if not (re.match(r"^(?:[-*]|\d+\.)\s+", nxt)):
                        break
                else:
                    break
                i += 1
            if courant is not None:
                items.append(courant)
            bal = "ol" if ordonnee else "ul"
            out.append(f"<{bal}>" + "".join(f"<li>{enligne(x)}</li>" for x in items) + f"</{bal}>")
            continue

        # paragraphe : lignes consécutives recollées
        bloc = []
        while i < len(lignes):
            ss = lignes[i].strip()
            if (not ss or ss.startswith(("|", ">", "#", "```"))
                    or re.match(r"^(?:[-*]|\d+\.)\s+", ss)):
                break
            bloc.append(ss)
            i += 1
        out.append(f"<p>{enligne(' '.join(bloc))}</p>")

    return titre, "\n".join(out)


def mots(t: str, markdown: bool = False):
    """Suite des mots d'un texte, débarrassée de la syntaxe de présentation.

    Le même filtre est appliqué au Markdown d'entrée et au HTML de sortie :
    si les deux suites sont identiques, aucun mot n'a été perdu, ajouté ni
    déplacé pendant la mise en page."""
    if markdown:
        t = re.sub(r"^\s*\|?[\s:|-]*\|[\s:|-]*$", " ", t, flags=re.M)   # séparateurs de tableau
        t = re.sub(r"\[([^\]]+)\]\([^)]+\)", r"\1", t)                  # liens : on garde le libellé
        t = t.replace("|", " ")
        # l'ordre compte : « ## 3. Produits » est un titre dont le numéro est
        # conservé, pas un élément de liste numérotée dont le numéro disparaît
        t = re.sub(r"^\s*(?:[-*]|\d+\.)\s+", " ", t, flags=re.M)
        t = re.sub(r"^\s*#{1,6}\s*", " ", t, flags=re.M)
        t = re.sub(r"^\s*>\s?", " ", t, flags=re.M)
        t = re.sub(r"^\s*```.*$", " ", t, flags=re.M)
    else:
        # balises en ligne : supprimées sans espace, pour ne pas détacher
        # la ponctuation qui les suit ; balises de bloc : remplacées par un espace
        t = re.sub(r"</?(?:span|code|strong|em|a|br)\b[^>]*>", "", t)
        t = re.sub(r"<[^>]+>", " ", t)
        t = html.unescape(t)
    t = t.replace("`", "").replace("**", "").replace("*", "")
    t = t.replace("\u00a0", " ").replace("\u202f", " ")
    return re.findall(r"[^\s]+", t)


def main():
    if len(sys.argv) != 2:
        raise SystemExit(__doc__)
    brief = pathlib.Path(sys.argv[1]).read_text(encoding="utf-8")
    blocs = decouper(brief)

    for (nom, _), md in zip(ORDRE, blocs):
        titre, corps = convertir(md)
        # contrôle de fidélité : même nombre de mots en entrée et en sortie
        a, b = mots(md, markdown=True), mots(corps)
        if len(a) != len(b):
            import difflib
            ecarts = [x for x in difflib.unified_diff(a, b, lineterm="", n=1)][:30]
            raise SystemExit(
                f"{nom} : {len(a)} mots en entrée, {len(b)} en sortie.\n"
                + "\n".join(ecarts))
        if a != b:
            import difflib
            ecarts = [x for x in difflib.unified_diff(a, b, lineterm="", n=1)][:30]
            raise SystemExit(f"{nom} : les mots ne sont pas dans le même ordre.\n"
                             + "\n".join(ecarts))

        corps = "\n".join("          " + x for x in corps.split("\n"))
        page = f"""    <section class="legal">
      <div class="enveloppe">
        <div class="colonne">
          <p class="fil"><a href="index.html">← Revenir au livre</a></p>
{corps}
        </div>
      </div>
    </section>
"""
        (SOURCE / f"{nom}.html").write_text(page, encoding="utf-8")
        print(f"{nom}.html — {len(a)} mots, repris mot pour mot")


if __name__ == "__main__":
    main()
