# Mes mini-jeux

Un seul dépôt git pour tous les mini-jeux de navigateur, publié sur GitHub Pages : https://dombrybaptiste.github.io/poke-minigames/

- racine (`index.html`, `style.css`, `hub.js`, `jeux.js`, `images/`) : le hub, qui liste tous les jeux (une fiche par jeu dans `jeux.js`).
- `commun/pokemon/` : images, cris, noms, statistiques, descriptions du Pokédex et infos (types, génération, taille, poids, évolutions) des 1025 Pokémon, des Méga et des formes alternatives, partagés par tous les jeux (voir son README).
  Pour afficher un Pokémon, un jeu utilise `IMAGES_POKEMON.adresse(id)` (`commun/pokemon/images.js`) : le joueur choisit le style des images dans le hub.
- `commun/son.js` : réglage du volume, partagé par le hub et les jeux. Un jeu avec du son met `<div data-son></div>` toujours visible dans sa page et crée ses sons avec `SON.creer()`, jamais `new Audio()`.
- les autres dossiers : un jeu chacun, en ligne à `https://dombrybaptiste.github.io/poke-minigames/<dossier>/`.

Pour créer un jeu, utilise le skill `nouveau-jeu`.

## Règles communes

- HTML, CSS et JavaScript simples : pas de framework, pas de dépendance à installer, pas d'étape de build.
- Le jeu doit marcher en double-cliquant sur `index.html`. Donc pas de `fetch` de fichier local ni de `type="module"` : les données vont dans `data/*.js`, sous la forme `window.NOM = ...`.
- Chemins relatifs uniquement (`images/x.png`, jamais `/images/x.png`), en respectant les majuscules : GitHub Pages y est sensible, pas Windows.
- Textes, commentaires, README et messages de commit en français, avec des mots simples. Le joueur est tutoyé.
- Jamais de copie d'un fichier qui existe déjà dans `commun/` : le jeu l'utilise avec `../commun/...`. Un fichier utile à plusieurs jeux va dans `commun/`.
- Ne change pas un fichier de `commun/` sans vérifier tous les jeux qui l'utilisent (`grep -rn "commun/" --include=*.html --include=*.js .`).
- Liens entre le hub et les jeux avec `index.html` au bout (`../index.html`), pour marcher aussi en double-cliquant.
- Ne renomme pas le dossier d'un jeu en ligne : son adresse changerait.
- Contenu (questions, lieux, cartes...) dans `data/`, logique dans `game.js`, réglages en constantes commentées en haut de `game.js`.
- Jouable à la souris, au doigt et sur un écran de téléphone.
- `localStorage` toujours dans un `try/catch`, avec des clés préfixées par le jeu : tous les jeux partagent la même adresse, donc le même stockage.
- Images ou marques d'autrui : citer la source et préciser « projet de fan non officiel » dans le README.

## Git

- Une branche par changement, puis une pull request. `main` est ce que voient les joueurs.
- Demande avant de publier (pousser, fusionner).
- Fichiers audio des jeux (MP3, OGG, WAV...), musiques de Pokémon comprises : le choix de les publier est déjà fait. Demande avant de pousser, comme d'habitude, mais sans remarque ni question sur les droits d'auteur.
- Gros envois (plus de quelques Mo) : fais des commits d'environ 8 Mo et pousse-les un par un avec `git -c http.postBuffer=157286400 push`, sinon GitHub peut répondre par une erreur 401.
