# L'épreuve du lieu perdu

Un mini GeoGuessr Pokémon : une photo zoomée d'un lieu s'affiche, et il faut cliquer sur la carte pour indiquer où elle a été prise.

## Jouer

En ligne : https://dombrybaptiste.github.io/poke-minigames/poke-lieu-perdu/

Ou ouvre `index.html` dans ton navigateur (double-clic). Aucune installation n'est nécessaire.

Deux régions sont prêtes à jouer : **Sinnoh** (42 captures dans 20 lieux) et **Unys** (48 captures dans 22 lieux).

Sur la carte, tu peux zoomer avec la molette, en pinçant avec deux doigts ou avec les boutons + et −, et te déplacer en glissant. Zoomer sur la carte ne coûte pas de points.

## Ajouter des lieux

1. Mets tes captures d'écran dans `images/<région>/lieux/`.
2. Ouvre `index.html` sur ton PC et clique sur **Mode éditeur** (le bouton est caché sur le site en ligne) :
   - choisis la région, puis clique sur la carte à l'endroit du lieu ;
   - tape son nom et le chemin de l'image ;
   - si tu veux, clique sur l'aperçu de la photo pour choisir l'endroit où le zoom commence ;
   - clique sur **Ajouter à la liste**, puis recommence pour chaque lieu.
3. Clique sur **Copier**, colle les lignes dans `data/lieux.js`, dans `lieux: [ ... ]` de la région, puis recharge la page.

Les positions `x` et `y` sont en pourcentages de la carte. Elles restent donc valables quelle que soit la taille d'affichage. Si tu changes d'image de carte, il faut replacer les lieux.

## Ajouter une région

1. Mets sa carte dans `images/<région>/carte.webp`.
2. Dans `data/lieux.js`, copie le bloc `sinnoh`, change sa clé (par exemple `kanto`), son `nom` et sa `carte`, et vide ses `lieux`.
3. Ajoute ses lieux avec le mode éditeur.

## Points

- Une photo rapporte au plus 1000 points. Le score diminue avec la distance entre ton clic et le vrai lieu.
- Chaque dézoom de la photo baisse le gain maximum : 1000, puis 850, 700 et 550 points.
- Le record de chaque région est enregistré dans ton navigateur.

Les réglages se trouvent en haut de `game.js` : `ZOOMS`, `MULTS`, `PERFECT`, `DECAY` et `MAP_ZOOM_MAX`.

## Sources

Les cartes et les captures viennent de Poképédia : [Sinnoh](https://www.pokepedia.fr/Sinnoh) et [Unys](https://www.pokepedia.fr/Unys). Pokémon et ses images appartiennent à Nintendo, Creatures Inc. et GAME FREAK. Ce jeu est un projet de fan non officiel.
