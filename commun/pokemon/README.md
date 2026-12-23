# Pokémon : fichiers partagés

Pour les 1025 Pokémon, `N` étant le numéro du Pokédex national :

| Quoi | Où | Depuis un jeu |
|---|---|---|
| Image (256 px, fond transparent) | `images/N.webp` | `../commun/pokemon/images/25.webp` |
| Cri | `cris/N.mp3` | `../commun/pokemon/cris/25.mp3` |
| Nom français | `noms.js` | `<script src="../commun/pokemon/noms.js"></script>` puis `POKEMON_NOMS[25]` |
| Statistiques de base (PV, Attaque, Défense, Att. Spé., Déf. Spé., Vitesse) | `stats.js` | `<script src="../commun/pokemon/stats.js"></script>` puis `POKEMON_STATS[25]` |

Plusieurs jeux utilisent ces fichiers : ne pas les renommer ni les modifier pour un seul jeu.

`preparer.py` les recrée, par exemple pour une nouvelle génération.

Source : [PokéAPI](https://github.com/PokeAPI). Pokémon, ses images et ses sons appartiennent à Nintendo, Creatures Inc. et GAME FREAK.
