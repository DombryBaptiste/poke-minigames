# Pokémon : fichiers partagés

Pour les 1025 Pokémon, `N` étant le numéro du Pokédex national :

| Quoi | Où | Depuis un jeu |
|---|---|---|
| Image, dans le style choisi par le joueur | `images.js` | `<script src="../commun/pokemon/images.js"></script>` puis `IMAGES_POKEMON.adresse(25)` |
| Grande image, pour l'afficher en très grand | `images.js` | `IMAGES_POKEMON.grande(25)` |
| Cri | `cris/N.mp3` | `../commun/pokemon/cris/25.mp3` |
| Nom français | `noms.js` | `<script src="../commun/pokemon/noms.js"></script>` puis `POKEMON_NOMS[25]` |
| Statistiques de base (PV, Attaque, Défense, Att. Spé., Déf. Spé., Vitesse) | `stats.js` | `<script src="../commun/pokemon/stats.js"></script>` puis `POKEMON_STATS[25]` |
| Types, génération, taille, poids, évolution, légendaire ou fabuleux (forme normale) | `infos.js` | `<script src="../commun/pokemon/infos.js"></script>` puis `POKEMON_INFOS[25]` |
| Les mêmes infos pour les formes régionales, avec leur nom et leurs stats | `infos.js` | `POKEMON_REGIONALES[10104]` |
| Descriptions du Pokédex en français (forme normale, plusieurs par Pokémon) | `descriptions.js` | `<script src="../commun/pokemon/descriptions.js"></script>` puis `POKEMON_DESCRIPTIONS[25]` |
| Méga et formes alternatives (nom, Pokémon d'origine, stats) | `formes.js` | `<script src="../commun/pokemon/formes.js"></script>` puis `POKEMON_FORMES[10033]` |

Les 95 Méga et 83 formes ont un numéro à partir de 10001 et leurs images dans les trois styles, comme les autres : `IMAGES_POKEMON.adresse(10033)`, ou `grande(10033)` en grand. Les 20 formes régionales qui sont seulement dans `infos.js` (Goupix d'Alola, Galopa de Galar...) ont aussi leurs images. Elles n'ont pas de fichier de cri, car c'est le même que celui du Pokémon d'origine (`espece`). Dans `formes.js`, une forme alternative n'est gardée que si son cri ou ses statistiques changent par rapport à l'original (et certaines sont écartées par choix). Quand `cri` vaut `false`, le cri est celui du Pokémon d'origine et il n'y a pas de fichier.

Dans les descriptions, le nom du Pokémon et ceux de sa famille d'évolution sont remplacés par leur numéro : « Quand {25} dort ». Un jeu peut ainsi les cacher ou les afficher avec `POKEMON_NOMS`. Les textes presque identiques d'un jeu à l'autre et ceux qui décrivent une forme de Hisui ne sont pas gardés. Le fichier pèse presque 1 Mo : charge-le seulement si le jeu s'en sert.

Les images existent en trois styles (fond transparent). Le joueur choisit dans le hub, et son choix est gardé dans le navigateur :

| Style | Dossier | Taille |
|---|---|---|
| Dessins officiels (par défaut) | `images-dessins/` | 256 px au plus |
| 3D, de Pokémon HOME | `images/` | 256 px au plus |
| Pixels | `images-pixels/` | 96 px au plus |

Les grandes images sont dans `images-dessins-grandes/` (475 px) et `images-grandes/` (512 px). Elles sont deux fois plus lourdes : utilise-les seulement quand un Pokémon remplit l'écran. Les pixels n'en ont pas besoin, ils restent nets agrandis.

Dans un jeu, passe toujours par `IMAGES_POKEMON.adresse(...)` : n'écris pas le dossier en dur. Le style par défaut se change en haut de `images.js` (`PAR_DEFAUT`).

Plusieurs jeux utilisent ces fichiers : ne pas les renommer ni les modifier pour un seul jeu.

`preparer.py` les recrée, par exemple pour une nouvelle génération.

Source : [PokéAPI](https://github.com/PokeAPI). Pokémon, ses images et ses sons appartiennent à Nintendo, Creatures Inc. et GAME FREAK.
