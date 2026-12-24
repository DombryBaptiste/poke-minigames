# La grille

Une grille de 3 × 3, avec une condition par ligne et par colonne (« type Feu », « 4e génération », « 2 m ou plus »...). Trouve pour chaque case un Pokémon qui convient aux deux.

## Jouer

En ligne : https://dombrybaptiste.github.io/poke-minigames/poke-grille/

Ou télécharge tout le dépôt et ouvre `poke-grille/index.html` dans ton navigateur (double-clic). Le jeu a besoin du dossier `commun/` placé à côté.

- **Grille du jour** : la même pour tout le monde, une nouvelle à minuit. Tu peux la quitter et la reprendre.
- **Entraînement** : des grilles au hasard, autant que tu veux.
- 2 erreurs au plus par case : à la deuxième, la case est perdue, mais tu continues les autres (`ERREURS_MAX` dans `game.js`).
- Quand tu te trompes, le jeu montre les vraies infos du Pokémon choisi : sa taille pour « 2 m ou plus », ses types pour « Plante »... Touche la case pour les revoir.
- Un Pokémon ne sert qu'une fois par grille.
- Le Pokémon crie quand ta réponse est bonne. Le volume se règle en haut de la page.
- À la fin, touche une case pour voir toutes ses réponses.

## Points

Un point par case trouvée, donc 9 au maximum. Le record, les grilles parfaites et la série de jours sont enregistrés dans ton navigateur.

## Changer les conditions

Elles sont dans `data/conditions.js`. Par exemple, pour ajouter les Pokémon très lourds :

```js
{ id: "tres-lourd", nom: "300 kg ou plus", detail: "poids", groupe: "gabarit", test: (p) => p.poids >= 300, info: poids },
```

`test` dit si un Pokémon convient, `info` donne le texte montré après une erreur.

Aucune grille n'est écrite à la main : le jeu les fabrique à partir de la date. Il vérifie que chaque case a au moins 4 réponses et que la grille entière peut être remplie. Ces réglages sont en haut de `game.js`.

Attention : changer les conditions ou ces réglages change la grille du jour, et remet à zéro celles déjà commencées.

## Bon à savoir

- Les formes régionales (Alola, Galar, Hisui, Paldea) comptent : Feunard va avec Feu, mais aussi avec Glace ou Fée grâce à sa forme d'Alola. Le joueur choisit « Feunard », et le jeu affiche la forme qui convient.
- Une même forme doit aller avec la ligne et la colonne : Feunard ne va pas dans une case Feu + Glace.
- Une forme régionale est de la génération où elle est apparue : 7e pour Alola, 8e pour Galar et Hisui, 9e pour Paldea.
- Les autres formes (Motisma, Deoxys...) ne comptent pas. Les Méga servent seulement à la condition « A une Méga-Évolution ».

## Sources

Images, cris, noms, types, tailles, poids, évolutions et statistiques : [PokéAPI](https://github.com/PokeAPI). Pokémon, ses images et ses sons appartiennent à Nintendo, Creatures Inc. et GAME FREAK. Ce jeu est un projet de fan non officiel.
