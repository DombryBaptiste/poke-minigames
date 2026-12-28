"""Prépare les images, les cris, noms.js, stats.js, infos.js, descriptions.js et poke-cris/data/. formes.js est écrit à la main. Inutile pour jouer : sert seulement à refaire les données.

Usage : python preparer.py images|dessins|images-grandes|dessins-grandes|pixels|cris|stats|infos|descriptions <dossier-telecharge>
Besoin de : pip install numpy pillow soundfile
Le dossier téléchargé contient (N = numéro du Pokémon) :
  cris/N.ogg    github.com/PokeAPI/cries          cries/pokemon/latest/
  img/N.png     github.com/PokeAPI/sprites        sprites/pokemon/other/home/  (pour images et images-grandes)
                                                 sprites/pokemon/other/official-artwork/  (pour dessins et dessins-grandes)
                                                 sprites/pokemon/  (pour pixels)
  noms.csv      github.com/PokeAPI/pokeapi        data/v2/csv/pokemon_species_names.csv
  pokemon_stats.csv  (même endroit que noms.csv, seulement pour stats)
  pokemon.csv, pokemon_types.csv, pokemon_species.csv, pokemon_evolution.csv,
  pokemon_forms.csv, pokemon_stats.csv  (même endroit, seulement pour infos)
  pokemon_species_flavor_text.csv  (même endroit, seulement pour descriptions ; infos.js doit être à jour)
"""
import csv, json, re, sys, unicodedata
from collections import Counter
from concurrent.futures import ProcessPoolExecutor
from difflib import SequenceMatcher
from functools import partial
from pathlib import Path

ICI = Path(__file__).resolve().parent
PROCHES = ICI.parent.parent / "poke-cris/data"
NB = 1025
VOISINS = 24          # nombre de cris ressemblants gardés par Pokémon
QUASI_PAREIL = 0.35   # en dessous de cette part de la distance médiane : trop pareil, donc injuste
PARADOXES = range(984, 1024)  # Koraidon, Miraidon et les Pokémon Paradoxe (et quelques autres, sans effet pour eux)
TROP_PAREIL = 0.65    # deux descriptions qui se ressemblent plus que ça : on garde la plus récente

TYPES = ["Normal", "Combat", "Vol", "Poison", "Sol", "Roche", "Insecte", "Spectre", "Acier", "Feu", "Eau", "Plante",
         "Électrik", "Psy", "Glace", "Dragon", "Ténèbres", "Fée"]  # dans l'ordre des numéros de PokéAPI
# numéros des pierres sur PokéAPI : soleil, lune, feu, foudre, eau, plante, éclat, nuit, aube, glace
PIERRES = {"80", "81", "82", "83", "84", "85", "107", "108", "109", "885"}
REGIONS = {"alola": (" d'Alola", 7), "galar": (" de Galar", 8), "hisui": (" de Hisui", 8), "paldea": (" de Paldea", 9)}


def reduire(args, dossier, cote=256):
    from PIL import Image
    n, src = args
    im = Image.open(src / f"img/{n}.png").convert("RGBA")
    im.thumbnail((cote, cote), Image.LANCZOS)
    im.save(ICI / dossier / f"{n}.webp", quality=80, method=4)


def pixel(args):
    """Enlève le vide autour (sans trop grossir les petits) et garde les pixels exacts."""
    from PIL import Image
    n, src = args
    im = Image.open(src / f"img/{n}.png").convert("RGBA")
    g, h, d, b = im.getchannel("A").getbbox()
    cote = max(d - g, b - h, 56)
    carre = Image.new("RGBA", (cote, cote))
    carre.paste(im.crop((g, h, d, b)), ((cote - (d - g)) // 2, cote - (b - h)))  # posé en bas
    carre.save(ICI / f"images-pixels/{n}.webp", lossless=True, method=6)


def son(args):
    """Convertit le cri en MP3 et renvoie son empreinte (timbre au fil du temps, durée)."""
    import numpy as np, soundfile as sf
    n, src = args
    x, sr = sf.read(src / f"cris/{n}.ogg", always_2d=True)
    x = x.mean(axis=1)
    fort = np.flatnonzero(np.abs(x) > 0.02 * np.abs(x).max())
    x = x[fort[0]:fort[-1] + 1]
    if sr != 44100:  # même fréquence pour tous : le MP3 l'exige et les cris deviennent comparables
        x = np.fft.irfft(np.fft.rfft(x), round(len(x) * 44100 / sr))
        sr = 44100
    x = x / np.abs(x).max() * 0.8
    sf.write(ICI / f"cris/{n}.mp3", x, sr, format="MP3")

    taille, pas = int(sr * 0.03), int(sr * 0.01)
    if len(x) < taille + pas:
        x = np.pad(x, (0, taille + pas - len(x)))
    trames = np.lib.stride_tricks.sliding_window_view(x, taille)[::pas] * np.hanning(taille)
    spectre = np.abs(np.fft.rfft(trames, 4096)) ** 2
    mel = lambda f: 2595 * np.log10(1 + f / 700)
    bords = 700 * (10 ** (np.linspace(mel(80), mel(5000), 34) / 2595) - 1)
    freqs = np.fft.rfftfreq(4096, 1 / sr)
    filtres = np.array([np.interp(freqs, bords[i:i + 3], [0, 1, 0]) for i in range(32)])
    logmel = np.log(spectre @ filtres.T + 1e-4)
    k = np.arange(32)
    dct = np.cos(np.pi / 32 * (k + 0.5)[None, :] * np.arange(13)[:, None])
    mfcc = logmel @ dct.T
    t = np.linspace(0, len(mfcc) - 1, 16)
    courbe = np.array([np.interp(t, np.arange(len(mfcc)), c) for c in mfcc.T])
    return courbe, np.log(len(x) / sr)


def lire_formes():
    """Numéros des formes de formes.js, en séparant celles qui ont leur propre cri."""
    lignes = re.findall(r"^  (\d+): .*cri: (true|false)", (ICI / "formes.js").read_text(encoding="utf-8"), re.M)
    return [int(n) for n, _ in lignes], [int(n) for n, cri in lignes if cri == "true"]


def lire_regionales():
    """Numéros des formes régionales d'infos.js : elles ont toutes une image, même celles absentes de formes.js."""
    return [int(n) for n in re.findall(r"^  (\d+): { espece", (ICI / "infos.js").read_text(encoding="utf-8"), re.M)]


def ecrire_proches(fichier, variable, quoi, numeros, tout, mediane):
    """Pour chaque Pokémon, les numéros de ceux dont le cri ressemble (sans ceux qui sont trop pareils)."""
    import numpy as np
    carre = (tout ** 2).sum(axis=1)
    d = np.sqrt(np.maximum(0, carre[:, None] + carre[None] - 2 * tout @ tout.T))
    np.fill_diagonal(d, np.inf)
    lignes = []
    for i, n in enumerate(numeros):
        ordre = [j for j in np.argsort(d[i]) if d[i, j] >= QUASI_PAREIL * mediane][:VOISINS]
        lignes.append(f"  {n}: {[numeros[j] for j in ordre]},")
    (PROCHES / fichier).write_text(
        "// Fichier créé par commun/pokemon/preparer.py.\n"
        f"// Pour chaque {quoi} : les numéros de ceux dont le cri ressemble, du plus au moins ressemblant.\n"
        f"window.{variable} = {{\n" + "\n".join(lignes) + "\n};\n", encoding="utf-8", newline="\n")


def ecrire_donnees(src, numeros, empreintes):
    import numpy as np
    courbes = np.array([e[0] for e in empreintes])
    duree = np.array([e[1] for e in empreintes])
    # les 1025 Pokémon normaux, placés en premier, servent de référence
    courbes = (courbes - courbes[:NB].mean(axis=(0, 2), keepdims=True)) / courbes[:NB].std(axis=(0, 2), keepdims=True)
    timbre = courbes.reshape(len(numeros), -1) / np.sqrt(courbes[0].size)
    tout = np.column_stack([timbre, 0.6 * (duree - duree[:NB].mean()) / duree[:NB].std()])
    base = tout[:NB]
    carre = (base ** 2).sum(axis=1)
    d = np.sqrt(np.maximum(0, carre[:, None] + carre[None] - 2 * base @ base.T))
    mediane = np.median(d[~np.eye(NB, dtype=bool)])
    ecrire_proches("proches.js", "CRIS_PROCHES", "Pokémon", numeros[:NB], base, mediane)
    ecrire_proches("proches-formes.js", "CRIS_PROCHES_FORMES", "Pokémon, Méga et formes comprises", numeros, tout, mediane)

    noms = {}
    with open(src / "noms.csv", encoding="utf-8") as f:
        for l in csv.DictReader(f):
            if l["local_language_id"] == "5":
                noms[int(l["pokemon_species_id"])] = l["name"]
    (ICI / "noms.js").write_text(
        "// Fichier créé par preparer.py. Noms français : POKEMON_NOMS[25] donne Pikachu.\n"
        "window.POKEMON_NOMS = {\n"
        + "\n".join(f"  {n}: {json.dumps(noms[n], ensure_ascii=False)}," for n in range(1, NB + 1)) + "\n};\n",
        encoding="utf-8", newline="\n")


def ecrire_stats(src):
    stats = {n: [0] * 6 for n in range(1, NB + 1)}
    with open(src / "pokemon_stats.csv", encoding="utf-8") as f:
        for l in csv.DictReader(f):
            n, s = int(l["pokemon_id"]), int(l["stat_id"])
            if n <= NB and s <= 6:
                stats[n][s - 1] = int(l["base_stat"])
    assert all(all(v) for v in stats.values()), "il manque des statistiques"
    (ICI / "stats.js").write_text(
        "// Fichier créé par preparer.py. Statistiques de base (forme normale) de chaque Pokémon, dans cet ordre :\n"
        "// PV, Attaque, Défense, Attaque Spéciale, Défense Spéciale, Vitesse. POKEMON_STATS[25] donne celles de Pikachu.\n"
        "window.POKEMON_STATS = {\n"
        + "\n".join(f"  {n}: {v}," for n, v in stats.items()) + "\n};\n",
        encoding="utf-8", newline="\n")


def ecrire_infos(src):
    def lire(nom):
        with open(src / f"{nom}.csv", encoding="utf-8") as f:
            return list(csv.DictReader(f))

    noms = dict(re.findall(r'^  (\d+): "(.*)",$', (ICI / "noms.js").read_text(encoding="utf-8"), re.M))
    especes = {l["id"]: l for l in lire("pokemon_species")}
    code_forme = {l["id"]: l["identifier"] for l in lire("pokemon_forms")}

    def region(code):
        """La région d'une forme régionale, à partir de son nom anglais (rien pour les autres formes)."""
        m = re.search(r"-(alola|galar|hisui|paldea)", code)
        return m and not re.search(r"totem|cap|zen", code) and m[1]

    infos = {}   # nom anglais -> infos, pour les formes normales et régionales
    par_id = {}
    for l in lire("pokemon"):
        r = region(l["identifier"])
        if int(l["id"]) > NB and not r:
            continue
        e = especes[l["species_id"]]
        par_id[l["id"]] = infos[l["identifier"]] = {
            "id": int(l["id"]), "espece": int(e["id"]), "region": r, "types": [], "stats": [0] * 6,
            "nom": noms[e["id"]] + (REGIONS[r][0] if r else ""), "gen": REGIONS[r][1] if r else int(e["generation_id"]),
            "taille": int(l["height"]) / 10, "poids": int(l["weight"]) / 10, "de": int(e["evolves_from_species_id"] or 0),
            "evolue": False, "pierre": False, "rare": e["is_legendary"] == "1" or e["is_mythical"] == "1"}
    for l in sorted(lire("pokemon_types"), key=lambda l: int(l["slot"])):  # le type principal en premier
        if l["pokemon_id"] in par_id:
            par_id[l["pokemon_id"]]["types"].append(TYPES[int(l["type_id"]) - 1])
    for l in lire("pokemon_stats"):
        if l["pokemon_id"] in par_id and int(l["stat_id"]) <= 6:
            par_id[l["pokemon_id"]]["stats"][int(l["stat_id"]) - 1] = int(l["base_stat"])
    for l in lire("pokemon_evolution"):
        # sans forme régionale indiquée, il s'agit de la forme normale
        avant, apres = (code_forme.get(l[c], "") for c in ("required_pokemon_form_id", "evolved_pokemon_form_id"))
        avant = infos[avant] if region(avant) else par_id[especes[l["evolved_species_id"]]["evolves_from_species_id"]]
        apres = infos[apres] if region(apres) else par_id[l["evolved_species_id"]]
        avant["evolue"] = True
        apres["pierre"] |= l["trigger_item_id"] in PIERRES

    def ligne(i):
        assert i["types"] and i["taille"] and i["poids"] and all(i["stats"]), f"infos incomplètes : {i}"
        t = f"  {i['id']}: {{ "
        t += f'espece: {i["espece"]}, nom: {json.dumps(i["nom"], ensure_ascii=False)}, ' if i["region"] else ""
        t += f"types: {json.dumps(i['types'], ensure_ascii=False)}, gen: {i['gen']}, taille: {i['taille']:g}, poids: {i['poids']:g}"
        t += f", stats: {i['stats']}" if i["region"] else ""
        t += f", de: {i['de']}" if i["de"] else ""
        return t + "".join(f", {c}: true" for c in ("evolue", "pierre", "rare") if i[c]) + " },\n"

    toutes = sorted(infos.values(), key=lambda i: i["id"])
    (ICI / "infos.js").write_text(
        "// Fichier créé par preparer.py. Infos sur la forme normale de chaque Pokémon : POKEMON_INFOS[25] donne celles de Pikachu.\n"
        "// types : le principal en premier ; gen : génération ; taille en mètres ; poids en kilos ;\n"
        "// de : numéro du Pokémon dont il est l'évolution ; evolue : true s'il peut encore évoluer ;\n"
        "// pierre : true s'il s'obtient avec une pierre d'évolution ; rare : true s'il est légendaire ou fabuleux.\n"
        "// Ces quatre-là sont absents quand il n'y a rien à dire.\n"
        "window.POKEMON_INFOS = {\n" + "".join(ligne(i) for i in toutes if not i["region"]) + "};\n\n"
        "// Formes régionales, avec les mêmes infos. espece : numéro du Pokémon normal ; gen : génération où la forme est apparue ;\n"
        "// stats : dans le même ordre que stats.js. Toutes ont une image dans les trois styles.\n"
        "window.POKEMON_REGIONALES = {\n" + "".join(ligne(i) for i in toutes if i["region"]) + "};\n",
        encoding="utf-8", newline="\n")


def ecrire_descriptions(src):
    """Textes du Pokédex en français, sans les doublons, avec les noms de la famille remplacés par {numéro}."""
    noms = {int(n): nom for n, nom in re.findall(r'^  (\d+): "(.*)",$', (ICI / "noms.js").read_text(encoding="utf-8"), re.M)}
    infos = (ICI / "infos.js").read_text(encoding="utf-8")
    parent = {int(n): int(de) for n, de in re.findall(r"^  (\d+): { types.*?, de: (\d+)", infos, re.M)}
    de_hisui = {int(n) for n in re.findall(r"espece: (\d+), nom: \"[^\"]* de Hisui", infos)}

    def origine(n):
        while n in parent:
            n = parent[n]
        return n

    # certains jeux écrivent les noms en majuscules et sans accent : DRACAUFEU, MELO
    sans_accent = lambda t: "".join(c for c in unicodedata.normalize("NFD", t) if not unicodedata.combining(c))
    majuscules = {sans_accent(nom).upper().replace("Œ", "OE"): nom for nom in noms.values()}

    def pareil(a, b):
        """Vrai si deux textes se ressemblent trop. Les deux premiers calculs, rapides, évitent souvent le troisième."""
        s = SequenceMatcher(None, a, b, autojunk=False)
        return a == b or all(f() >= TROP_PAREIL for f in (s.real_quick_ratio, s.quick_ratio, s.ratio))

    familles = {}
    for n in noms:
        familles.setdefault(origine(n), []).append(n)

    def nettoyer(texte, n):
        texte = re.sub(r"[ \t\r\n\f]+", " ", texte.replace("\u00ad", "")).strip().replace("'", "’")
        texte = re.sub(r"(\w)- (?=\w)", r"\1-", texte)   # mot composé coupé en fin de ligne
        texte = re.sub(r"[A-Z]{3,}", lambda m: majuscules.get(m[0], m[0]), texte)
        for m in sorted(familles[origine(n)], key=lambda m: -len(noms[m])):
            nom = re.escape(noms[m].replace("'", "’"))
            texte = re.sub(rf"(?<!\w){nom}(?!\w)", f"{{{m}}}", texte)
        return texte

    textes = {n: [] for n in noms}
    with open(src / "pokemon_species_flavor_text.csv", encoding="utf-8") as f:
        lignes = [l for l in csv.DictReader(f) if l["language_id"] == "5"]
    for l in sorted(lignes, key=lambda l: -int(l["version_id"])):   # les textes récents d'abord
        n, version = int(l["species_id"]), int(l["version_id"])
        # avant HeartGold (15) : textes abîmés, repris proprement par les jeux suivants
        # Légendes Arceus (39) : décrit la forme de Hisui, qui n'a pas les mêmes types
        if n not in noms or version < 15 or (version == 39 and n in de_hisui):
            continue
        texte = nettoyer(l["flavor_text"], n)
        # « évoqué dans un livre ancien » : presque la même phrase pour tous, elle ne dit rien du Pokémon
        if n in PARADOXES and re.search("livre|récit d’exploration", texte):
            continue
        if texte not in textes[n] and not any(pareil(texte, t) for t in textes[n]):
            textes[n].append(texte)
    # un texte commun à plusieurs Pokémon ne permet pas de savoir duquel il parle
    vus = Counter(t for liste in textes.values() for t in liste)
    textes = {n: [t for t in liste if vus[t] == 1] for n, liste in textes.items()}
    assert all(textes.values()), "il manque des descriptions"
    (ICI / "descriptions.js").write_text(
        "// Fichier créé par preparer.py. Textes du Pokédex en français, tirés de plusieurs jeux : POKEMON_DESCRIPTIONS[25] donne ceux de Pikachu.\n"
        "// {25} remplace le nom du Pokémon 25 : c'est fait pour le Pokémon décrit et pour ceux de sa famille d'évolution.\n"
        "window.POKEMON_DESCRIPTIONS = {\n"
        + "\n".join(f"  {n}: {json.dumps(t, ensure_ascii=False)}," for n, t in textes.items()) + "\n};\n",
        encoding="utf-8", newline="\n")


if __name__ == "__main__":
    quoi, src = sys.argv[1], Path(sys.argv[2])
    if quoi == "stats":
        ecrire_stats(src)
        sys.exit()
    if quoi == "infos":
        ecrire_infos(src)
        sys.exit()
    if quoi == "descriptions":
        ecrire_descriptions(src)
        sys.exit()
    formes, avec_cri = lire_formes()
    if quoi != "cris":
        formes = sorted({*formes, *lire_regionales()})
    numeros = [*range(1, NB + 1), *(avec_cri if quoi == "cris" else formes)]
    taches = [(n, src) for n in numeros]
    with ProcessPoolExecutor(4) as ex:
        resultats = list(ex.map({
            "images": partial(reduire, dossier="images"),
            "dessins": partial(reduire, dossier="images-dessins"),
            "images-grandes": partial(reduire, dossier="images-grandes", cote=512),
            "dessins-grandes": partial(reduire, dossier="images-dessins-grandes", cote=512),
            "pixels": pixel,
            "cris": son,
        }[quoi], taches, chunksize=16))
    if quoi == "cris":
        ecrire_donnees(src, numeros, resultats)
