"""Prépare les images, les cris, noms.js, stats.js et poke-cris/data/. formes.js est écrit à la main. Inutile pour jouer : sert seulement à refaire les données.

Usage : python preparer.py images|dessins|images-grandes|dessins-grandes|pixels|cris|stats <dossier-telecharge>
Besoin de : pip install numpy pillow soundfile
Le dossier téléchargé contient (N = numéro du Pokémon) :
  cris/N.ogg    github.com/PokeAPI/cries          cries/pokemon/latest/
  img/N.png     github.com/PokeAPI/sprites        sprites/pokemon/other/home/  (pour images et images-grandes)
                                                 sprites/pokemon/other/official-artwork/  (pour dessins et dessins-grandes)
                                                 sprites/pokemon/  (pour pixels)
  noms.csv      github.com/PokeAPI/pokeapi        data/v2/csv/pokemon_species_names.csv
  pokemon_stats.csv  (même endroit que noms.csv, seulement pour stats)
"""
import csv, json, re, sys
from concurrent.futures import ProcessPoolExecutor
from functools import partial
from pathlib import Path

ICI = Path(__file__).resolve().parent
PROCHES = ICI.parent.parent / "poke-cris/data"
NB = 1025
VOISINS = 24          # nombre de cris ressemblants gardés par Pokémon
QUASI_PAREIL = 0.35   # en dessous de cette part de la distance médiane : trop pareil, donc injuste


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


if __name__ == "__main__":
    quoi, src = sys.argv[1], Path(sys.argv[2])
    if quoi == "stats":
        ecrire_stats(src)
        sys.exit()
    formes, avec_cri = lire_formes()
    if quoi.endswith("-grandes"):
        formes = []  # seulement les 1025 Pokémon normaux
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
