# Pokédex mystère

Une description du Pokédex s'affiche, sans nom ni image. Retrouve de quel Pokémon elle parle, avec le moins d'indices possible.

## Jouer

En ligne : https://dombrybaptiste.github.io/poke-minigames/poke-pokedex/

Ou télécharge tout le dépôt et ouvre `poke-pokedex/index.html` dans ton navigateur (double-clic). Le jeu a besoin du dossier `commun/` placé à côté.

- Choisis les générations et le nombre de fiches : 5, 10 ou 15. Les Pokémon sont dans leur forme normale.
- Tu as 5 essais par fiche. Chaque erreur dévoile un indice : la génération, le premier type, le second (« Aucun » s'il n'en a pas), puis la silhouette.
- Avec une seule génération choisie, le premier indice est la taille et le poids, car la génération est déjà connue.
- Tu peux aussi demander l'indice suivant sans rien proposer. Cela compte comme un essai.
- Dans le texte, `?????` cache le nom du Pokémon ou d'un membre de sa famille d'évolution.

## Points

| Indices dévoilés | 0 | 1 | 2 | 3 | 4 |
|---|---|---|---|---|---|
| Points | 1000 | 700 | 450 | 250 | 100 |

Après la cinquième erreur, la fiche rapporte 0 point. Le record est enregistré dans ton navigateur, séparément pour chaque combinaison de réglages.

## Changer les réglages

En haut de `game.js` : les points (`POINTS`) et le nombre de fiches (`MANCHES`). Les noms des régions et les couleurs des types sont dans `data/pokedex.js`.

Les descriptions sont dans `commun/pokemon/descriptions.js`, créé par `commun/pokemon/preparer.py`.

## Sources

Descriptions, images, cris et noms : [PokéAPI](https://github.com/PokeAPI). Pokémon, ses textes, ses images et ses sons appartiennent à Nintendo, Creatures Inc. et GAME FREAK. Ce jeu est un projet de fan non officiel.
