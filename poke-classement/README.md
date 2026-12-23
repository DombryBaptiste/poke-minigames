# Range ton équipe !

Des Pokémon arrivent un par un : range-les du plus faible au plus fort selon une statistique, sans voir leur valeur.

## Jouer

En ligne : https://dombrybaptiste.github.io/poke-minigames/poke-classement/

Ou télécharge tout le dépôt et ouvre `poke-classement/index.html` dans ton navigateur (double-clic). Le jeu a besoin du dossier `commun/` placé à côté.

- Pokémon à classer : 5, 10, 15 ou 20, en plus de celui du départ.
- Statistique : PV, Attaque, Défense, Attaque Spé., Défense Spé., Vitesse, Total, ou au hasard (la même pour toute la partie).
- Difficulté : plus c'est dur, plus les statistiques sont proches.
- Générations : toutes, ou celles que tu choisis.
- Méga et formes spéciales : avec ou sans. Elles suivent la génération du Pokémon d'origine.

Touche un « + » pour placer le Pokémon, ou fais-le glisser dans la rangée.

## Points

Un Pokémon bien placé rapporte 1 point. Une erreur ne rapporte rien, et le Pokémon va à sa vraie place. En cas d'égalité, les deux côtés sont bons. Le record est enregistré dans ton navigateur, séparément pour chaque combinaison de réglages.

## Changer la difficulté

En haut de `game.js`, `DIFFICULTES` indique l'écart voulu entre le nouveau Pokémon et le plus proche déjà posé : `min: 0.18` veut dire au moins 18 % de l'étendue de la statistique. Quand la rangée est bien remplie, les écarts se resserrent forcément.

## Sources

Images, noms et statistiques : [PokéAPI](https://github.com/PokeAPI). Ce sont les statistiques de base des jeux les plus récents, pour la forme normale de chaque Pokémon et pour les formes spéciales. Pokémon et ses images appartiennent à Nintendo, Creatures Inc. et GAME FREAK. Ce jeu est un projet de fan non officiel.
