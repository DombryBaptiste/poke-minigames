# Où ça joue ?

Une musique de Pokémon démarre : il faut retrouver le lieu où elle joue. Deux régions sont prêtes : Kanto (Rouge et Bleu) et Sinnoh (Diamant, Perle et Platine).

## Jouer

En ligne : https://dombrybaptiste.github.io/poke-minigames/poke-musiques/

Ou ouvre `index.html` dans ton navigateur (double-clic). Aucune installation n'est nécessaire.

## Ajouter les musiques

Les musiques ne sont pas dans le dépôt, car elles appartiennent à Nintendo : le jeu ne marche donc que sur un PC où elles ont été ajoutées. Ce qui reste à faire est noté dans [A_FAIRE.md](A_FAIRE.md).

Mets un fichier MP3 par musique dans `sons/gen1/` (Kanto) ou `sons/gen4/` (Sinnoh), avec exactement ces noms.

### Kanto : `sons/gen1/`

| Fichier | Où la musique joue dans Rouge et Bleu |
|---|---|
| `route-1.mp3` | Route 1, Route 2 |
| `route-3.mp3` | Route 3, Route 4, Route 5, Route 6, Route 7, Route 8, Route 9, Route 10, Route 16, Route 17, Route 18, Route 22 |
| `route-11.mp3` | Route 11, Route 12, Route 13, Route 14, Route 15 |
| `route-24.mp3` | Route 24, Route 25 |
| `plateau-indigo.mp3` | Route 23, Plateau Indigo |
| `bourg-palette.mp3` | Bourg Palette |
| `jadielle.mp3` | Jadielle, Argenta, Safrania |
| `azuria.mp3` | Azuria, Parmanie |
| `carmin-sur-mer.mp3` | Carmin sur Mer |
| `lavanville.mp3` | Lavanville |
| `celadopole.mp3` | Céladopole |
| `cramois-ile.mp3` | Cramois'Île |
| `foret-de-jade.mp3` | Forêt de Jade, Cave Taupiqueur, Îles Écume |
| `mont-selenite.mp3` | Mont Sélénite, Route Victoire |
| `repaire-rocket.mp3` | Repaire Rocket, Centrale, Grotte Inconnue |
| `tour-pokemon.mp3` | Tour Pokémon |
| `manoir-pokemon.mp3` | Manoir Pokémon |
| `parc-safari.mp3` | Parc Safari |
| `centre-pokemon.mp3` | Centre Pokémon |
| `arene.mp3` | Arène |
| `labo-chen.mp3` | Labo du Prof. Chen |
| `sylphe.mp3` | Sylphe SARL |
| `casino.mp3` | Casino |
| `l-oceane.mp3` | L'Océane |

### Sinnoh : `sons/gen4/`

Prends les versions de jour : la nuit, les villes et les routes ont une autre version de leur musique.

| Fichier | Où la musique joue dans Diamant, Perle et Platine |
|---|---|
| `route-201.mp3` | Route 201, Route 202, Route 219 |
| `route-203.mp3` | Route 203, Route 204, Route 218 |
| `route-205.mp3` | Route 205 |
| `route-206.mp3` | Route 206, Route 207, Route 208, Route 221, Chenal 220 |
| `route-209.mp3` | Route 209, Route 212, Route 222 |
| `route-210.mp3` | Route 210, Route 214, Route 215, Route 224, Chenal 223 |
| `route-216.mp3` | Route 216, Route 217 |
| `route-225.mp3` | Route 225, Route 227, Chenal 226 |
| `route-228.mp3` | Route 228, Route 229, Chenal 230 |
| `aire-de-detente.mp3` | Route 213, Aire de Détente |
| `bonaugure.mp3` | Bonaugure |
| `littorella.mp3` | Littorella |
| `feli-cite.mp3` | Féli-Cité |
| `charbourg.mp3` | Charbourg |
| `floraville.mp3` | Floraville |
| `vestigion.mp3` | Vestigion, Célestia |
| `unionpolis.mp3` | Unionpolis |
| `bonville.mp3` | Bonville, Verchamps |
| `voilaroc.mp3` | Voilaroc |
| `joliberges.mp3` | Joliberges |
| `frimapic.mp3` | Frimapic |
| `rivamar.mp3` | Rivamar |
| `ligue-pokemon.mp3` | Ligue Pokémon |
| `aire-de-combat.mp3` | Aire de Combat, Aire de Survie |
| `square-paisible.mp3` | Square Paisible |
| `foret-de-vestigion.mp3` | Forêt de Vestigion, Tour Perdue, Ruines de Bonville, Temple de Frimapic |
| `vieux-chateau.mp3` | Vieux Château, Grotte du Retour |
| `route-victoire.mp3` | Route Victoire |
| `mine-charbourg.mp3` | Mine de Charbourg, Île de Fer, Forge Fuego |
| `entree-charbourg.mp3` | Entrée de Charbourg, Grotte Revêche |
| `mont-couronne.mp3` | Sommet du Mont Couronné |
| `colonnes-lances.mp3` | Colonnes Lances |
| `mont-abrupt.mp3` | Mont Abrupt |
| `lac.mp3` | Lac Vérité, Lac Savoir, Lac Courage |
| `grand-marais.mp3` | Grand Marais |
| `qg-galaxie.mp3` | QG Galaxie |
| `monde-distorsion.mp3` | Monde Distorsion |
| `centre-pokemon.mp3` | Centre Pokémon |
| `arene.mp3` | Arène |
| `boutique.mp3` | Boutique Pokémon |
| `labo-sorbier.mp3` | Labo du Prof. Sorbier |
| `casino.mp3` | Casino de Voilaroc |
| `concours.mp3` | Salle des concours |
| `terminal-mondial.mp3` | Terminal Mondial |

Le Monde Distorsion et la musique du Terminal Mondial viennent de Platine.

Le jeu joue au plus les 30 premières secondes : des extraits courts suffisent, et la page se charge plus vite.
Quand tu ouvres le jeu sur ton PC, l'accueil affiche les fichiers qui manquent et le jeu n'utilise que ceux qui sont là. En ligne, si les musiques n'y sont pas, il affiche un message et le bouton « Jouer » est désactivé.

## Ajouter un lieu ou une génération

Tout est dans `data/musiques.js` : la liste `REGIONS`, puis une ligne par musique :

```js
{ gen: 1, categorie: "ville", id: "azuria", lieux: [lieu("Azuria", "azuria"), lieu("Parmanie", "parmanie")] },
```

- Le son est `sons/gen1/azuria.mp3`, les images sont `images/gen1/azuria.webp` et `images/gen1/parmanie.webp` (format 4:3).
- Les lieux qui partagent une musique vont sur la même ligne : ils ne sont jamais proposés ensemble.
- Les propositions viennent toujours de la même génération et de la même catégorie. Il faut donc au moins 4 musiques par catégorie.

## Points

3 points si tu trouves avant 5 secondes d'écoute, 2 points avant 12 secondes, 1 point ensuite. La pause ne coûte rien. Il y a un record par combinaison de réglages.

Les réglages se trouvent en haut de `game.js` : `ROUNDS`, `PROPOSITIONS`, `DUREE` et `PALIERS`.

## Sources

- Images : captures de Pokémon Rouge, Bleu, Jaune, Diamant, Perle et Platine venant de [Poképédia](https://www.pokepedia.fr/), recadrées pour ce jeu (celles de Kanto sont aussi recolorées).
- Liste des musiques par lieu : [pret/pokered](https://github.com/pret/pokered) (`data/maps/songs.asm`) pour Kanto, [pret/pokediamond](https://github.com/pret/pokediamond) et [pret/pokeplatinum](https://github.com/pret/pokeplatinum) pour Sinnoh.

Pokémon, ses images et ses musiques appartiennent à Nintendo, Creatures Inc. et GAME FREAK. Ce jeu est un projet de fan non officiel.
