# Pokémon sous roche

Un Pokémon est caché derrière un mur de 81 blocs. Casse la roche à coups de pioche et devine qui c'est, en creusant le moins possible.

## Jouer

En ligne : https://dombrybaptiste.github.io/poke-minigames/poke-mine/

Ou télécharge tout le dépôt et ouvre `poke-mine/index.html` dans ton navigateur (double-clic). Le jeu a besoin du dossier `commun/` placé à côté.

- Choisis les régions et le nombre de galeries : 3, 5 ou 10.
- Après chaque coup de pioche, tu peux proposer un seul nom, ou creuser encore.
- Un bloc collé à un trou (en haut, en bas, à gauche ou à droite) ne peut pas être cassé.
- La pioche tient 20 coups. Quand elle casse, il reste une dernière proposition.

## Points

Le premier coup est gratuit. Ensuite, chaque coup retire environ 14 % des points qui restent :

| Coups | 1 | 2 | 3 | 4 | 5 | 6 | 8 | 10 | 15 | 20 |
|---|---|---|---|---|---|---|---|---|---|---|
| Points | 1000 | 860 | 740 | 640 | 550 | 470 | 350 | 260 | 120 | 60 |

Une mauvaise réponse ne retire rien, mais il faut creuser encore pour en proposer une autre. Le record est enregistré dans ton navigateur, séparément pour chaque combinaison de réglages.

## Changer les réglages

En haut de `game.js` :

- `RESTE` : part des points gardée à chaque coup. `0.9` est plus généreux, `0.8` plus sévère.
- `COUPS_MAX` : solidité de la pioche.
- `DIAGONALES` : `true` pour bloquer aussi les blocs en diagonale d'un trou (mets alors `COUPS_MAX` à 9).

Les régions sont dans `data/generations.js`. Le style des images se choisit dans le hub.

## Sources

Images, cris et noms : [PokéAPI](https://github.com/PokeAPI). Pokémon, ses images et ses sons appartiennent à Nintendo, Creatures Inc. et GAME FREAK. Ce jeu est un projet de fan non officiel.
