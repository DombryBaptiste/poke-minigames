# Poké Minigames

Tous mes mini-jeux Pokémon de navigateur, au même endroit : **https://dombrybaptiste.github.io/poke-minigames/**

Aucune installation n'est nécessaire. Pour jouer sans internet, télécharge le dépôt et ouvre `index.html` (double-clic).

## Jeux

- [L'épreuve du lieu perdu](https://dombrybaptiste.github.io/poke-minigames/poke-lieu-perdu/) (dossier `poke-lieu-perdu/`)
- [Qui a crié ?](https://dombrybaptiste.github.io/poke-minigames/poke-cris/) (dossier `poke-cris/`)
- [Range ton équipe !](https://dombrybaptiste.github.io/poke-minigames/poke-classement/) (dossier `poke-classement/`)
- [Pokémon sous roche](https://dombrybaptiste.github.io/poke-minigames/poke-mine/) (dossier `poke-mine/`)
- [La grille](https://dombrybaptiste.github.io/poke-minigames/poke-grille/) (dossier `poke-grille/`)
- [Où ça joue ?](https://dombrybaptiste.github.io/poke-minigames/poke-musiques/) (dossier `poke-musiques/`)
- [Pokédex mystère](https://dombrybaptiste.github.io/poke-minigames/poke-pokedex/) (dossier `poke-pokedex/`)

## Organisation

- `index.html`, `style.css`, `hub.js`, `jeux.js`, `images/` : la page d'accueil, le hub.
- un dossier par jeu.
- `commun/pokemon/` : les images, cris, noms, statistiques et infos (types, taille, évolutions...) et descriptions des 1025 Pokémon, partagés par tous les jeux. Le style des images (dessins, 3D ou pixels) se choisit dans le hub.
- `commun/son.js` : le réglage du son (volume et coupure), partagé par le hub et les jeux qui ont du son.

## Ajouter un jeu au hub

1. Mets une image du jeu dans `images/` (format 16:10, par exemple 1200 × 750).
2. Dans `jeux.js`, copie un bloc `{ ... }` et change le nom, le texte, les infos, l'image et le lien.

Le premier jeu de la liste est affiché en grand.

## Sources

Les cartes et photos de L'épreuve du lieu perdu et les images de lieux de Où ça joue ? viennent de [Poképédia](https://www.pokepedia.fr/). Les images, cris, noms, statistiques et descriptions de `commun/pokemon/` viennent de [PokéAPI](https://github.com/PokeAPI). Pokémon, ses textes, ses images, ses sons et ses musiques appartiennent à Nintendo, Creatures Inc. et GAME FREAK. Projet de fan non officiel.
