# Pokémon sous roche

Un Pokémon est caché derrière un mur de 81 blocs. Casse la roche à coups de pioche et devine qui c'est, en creusant le moins possible.

## Jouer

En ligne : https://dombrybaptiste.github.io/poke-minigames/poke-mine/

Ou télécharge tout le dépôt et ouvre `poke-mine/index.html` dans ton navigateur (double-clic). Le jeu a besoin du dossier `commun/` placé à côté.

- Choisis les régions et le nombre de galeries : 3, 5 ou 10.
- Les Méga et les formes alternatives (régionales, Motisma, Deoxys...) sont toujours dans le jeu, avec la région du Pokémon d'origine : Feunard d'Alola est avec Kanto. Il faut trouver la bonne forme.
- Après chaque coup de pioche, tu peux proposer un seul nom, ou creuser encore.
- Un bloc qui touche un trou, même en diagonale, ne peut pas être cassé.
- La pioche tient 10 coups. Quand elle casse, ou quand tous les blocs sont bloqués, il reste une dernière proposition.

## Points

Le premier coup est gratuit. Ensuite, chaque coup retire environ 22 % des points qui restent :

| Coups | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 |
|---|---|---|---|---|---|---|---|---|---|---|
| Points | 1000 | 780 | 610 | 470 | 370 | 290 | 230 | 180 | 140 | 110 |

Une mauvaise réponse ne retire rien, mais il faut creuser encore pour en proposer une autre. Le record est enregistré dans ton navigateur, séparément pour chaque combinaison de réglages.

## Changer les réglages

En haut de `game.js` :

- `RESTE` : part des points gardée à chaque coup. `0.85` est plus généreux, `0.7` plus sévère.
- `COUPS_MAX` : solidité de la pioche.
- `DIAGONALES` : `false` pour pouvoir casser les blocs en diagonale d'un trou.

Les régions sont dans `data/generations.js`. Le style des images se choisit dans le hub.

## Sources

Images, cris et noms : [PokéAPI](https://github.com/PokeAPI). Pokémon, ses images et ses sons appartiennent à Nintendo, Creatures Inc. et GAME FREAK. Ce jeu est un projet de fan non officiel.
