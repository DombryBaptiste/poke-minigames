# Qui a crié ?

Un quiz sur les cris de Pokémon : écoute le cri et retrouve qui l'a poussé, parmi des Pokémon dont les cris se ressemblent un peu. Les 1025 Pokémon y sont.

## Jouer

En ligne : https://dombrybaptiste.github.io/poke-minigames/poke-cris/

Ou télécharge tout le dépôt et ouvre `poke-cris/index.html` dans ton navigateur (double-clic). Le jeu a besoin du dossier `commun/` placé à côté.

- Rounds : 5, 10, 20 ou 50.
- Propositions : de 1 à 5. Avec une seule proposition, c'est un mode découverte sans points.
- Méga et formes spéciales : avec ou sans. Seules celles qui ont leur propre cri sont dans le jeu.
- Le cri se réécoute autant de fois que tu veux.
- Le volume se règle ou se coupe en haut de la page. Ton choix est gardé, et il est le même dans le hub.

## Points

Une bonne réponse rapporte 1 point. Le record est enregistré dans ton navigateur, séparément pour chaque combinaison de réglages.

## Changer la difficulté

Dans `data/proches.js` (et `data/proches-formes.js` avec les formes spéciales), chaque Pokémon a une liste : les 24 cris qui ressemblent le plus au sien, calculés par ordinateur (timbre, évolution du son, durée). Les cris presque identiques sont écartés.

En haut de `game.js`, `SAUTER` indique combien de cris très ressemblants sont ignorés. Mets `0` pour un jeu plus dur, `15` pour un jeu plus facile.

`../commun/pokemon/preparer.py` sert seulement à recréer les images, les sons et les données (par exemple pour une nouvelle génération).

## Sources

Cris, images et noms : [PokéAPI](https://github.com/PokeAPI) (dépôts `cries`, `sprites` et `pokeapi`). Pokémon, ses images et ses sons appartiennent à Nintendo, Creatures Inc. et GAME FREAK. Ce jeu est un projet de fan non officiel.
