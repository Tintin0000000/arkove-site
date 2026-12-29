# -*- coding: utf-8 -*-
"""Extrait tous les chiffres réglementaires de l'annexe B et en fait une fiche
de vérification : valeur annoncée, source officielle, case à cocher.

Le guide est reconstruit à chaque modification du contenu ; cette fiche l'est
aussi, donc elle ne peut pas décrire une version périmée du livre.
"""
import pathlib, re, datetime

SRC = pathlib.Path("content-court/07-annexes.md")
OUT = pathlib.Path("VERIFICATION-ANNEXE-B.md")

# Où vérifier, selon la section de l'annexe
SOURCES = {
 "Épargne réglementée":        "service-public.fr — « Livret A », « LDDS », « LEP », « PEL »",
 "Enveloppes":                 "impots.gouv.fr — « PEA », « PER » ; service-public.fr",
 "Revenus du capital":         "impots.gouv.fr — « Prélèvement forfaitaire unique » ; Légifrance, art. L136-8 CSS",
 "Assurance-vie":              "impots.gouv.fr — « Assurance-vie : quelle fiscalité ? »",
 "Abattements":                "service-public.fr — « Droits de succession », « Droits de donation »",
 "Barème des droits":          "impots.gouv.fr — « Barème des droits de succession et de donation »",
 "Valeur de l'usufruit":       "Légifrance — art. 669 du Code général des impôts",
 "Délais":                     "service-public.fr — « Déclaration de succession »",
 "Autres repères":             "impots.gouv.fr — « Pacte Dutreil », « IFI »",
 "Repères immobiliers":        "service-public.fr — « Plus-value immobilière », « Déficit foncier »",
}

texte = SRC.read_text(encoding="utf-8")
section, lignes, total = None, [], 0

for ligne in texte.split("\n"):
    t = ligne.strip()
    m = re.match(r"^#{3,4} (.+)$", t) or re.match(r"^\*\*([^*]+)\*\*$", t)
    if m:
        titre = m.group(1).strip()
        src = next((v for k, v in SOURCES.items() if k.lower() in titre.lower()), None)
        if src:
            section = titre
            lignes.append(f"\n## {titre}\n\n*Où vérifier : {src}*\n")
        continue
    # lignes de tableau porteuses d'un chiffre
    if section and t.startswith("|") and t.count("|") >= 3 and "---" not in t:
        cells = [c.strip() for c in t.strip("|").split("|")]
        if len(cells) < 2 or cells[0] in ("Élément", "Situation", "Support", "Lien de parenté", "Âge révolu de l'usufruitier", "Fraction taxable, après abattement"):
            continue
        valeur = " · ".join(c for c in cells[1:] if c)
        if not re.search(r"\d", valeur):
            continue
        valeur = re.sub(r"\*\*(.+?)\*\*", r"\1", valeur)
        lignes.append(f"- [ ] **{cells[0]}** → {valeur}")
        total += 1

entete = f"""# Vérification de l'annexe B

Fiche générée le {datetime.date.today().strftime('%d/%m/%Y')} à partir du contenu réel
du guide. **{total} valeurs réglementaires à confronter à leur source officielle
avant la première vente.**

Pourquoi c'est le dernier risque sérieux du produit : un acheteur qui repère un
plafond périmé demande un remboursement, et le dit. Les chiffres ci-dessous sont
ceux qu'annonce le guide aujourd'hui — cochez quand la source officielle confirme,
notez l'écart sinon.

**Point ouvert connu.** Les prélèvements sociaux sont passés à 18,6 % au
1ᵉʳ janvier 2026. Le guide applique ce taux aux plus-values mobilières, aux
dividendes, aux intérêts et au PEA, et maintient 17,2 % pour l'assurance-vie, dont
le champ est discuté. **C'est la première chose à trancher.**

---
"""
OUT.write_text(entete + "\n".join(lignes) + "\n", encoding="utf-8")
print(f"{OUT} : {total} valeurs à vérifier")
