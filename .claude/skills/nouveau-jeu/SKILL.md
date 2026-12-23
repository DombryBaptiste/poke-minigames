---
name: nouveau-jeu
description: Crée un nouveau mini-jeu de navigateur de A à Z dans ce dossier (idée, code à partir du modèle, test, fiche dans le hub, mise en ligne). À utiliser dès que l'utilisateur veut créer, commencer ou imaginer un nouveau jeu ou mini-jeu, ou publier un jeu qui vient d'être créé. Pas pour modifier un jeu existant.
argument-hint: "[idée du jeu]"
---

# Créer un nouveau mini-jeu

Explique avec des mots simples, sans jargon technique. Les règles communes sont dans le `CLAUDE.md` à la racine.

## 1. Cadrer l'idée

Il faut savoir : ce que fait le joueur, comment il gagne ou marque des points, et le thème. Déduis ce que tu peux. Ne pose des questions (3 au maximum, avec une proposition pour chacune) que si la réponse change vraiment le jeu. Sans idée de départ, propose 3 concepts courts et laisse choisir.

Résume ensuite le jeu en 3 ou 4 lignes, puis continue sans attendre, sauf si une question reste ouverte. Vise une première version petite et complète ; garde les autres idées pour la fin.

## 2. Copier le modèle

Choisis un nom de dossier court, en minuscules, sans accent, avec des tirets. Vérifie qu'il n'existe pas déjà, puis, depuis la racine du dépôt :

```bash
cp -r .claude/skills/nouveau-jeu/modele <nom-du-jeu>
```

Le modèle est un petit quiz qui marche déjà :

| Fichier | À garder | À changer |
|---|---|---|
| `index.html` | les 3 écrans (accueil, jeu, fin), le lien vers le hub | titre, description, textes, règles, contenu de `#zone-jeu` |
| `game.js` | navigation, score, record, manches | `CLE`, les réglages, le bloc « LE JEU » |
| `style.css` | la structure | les couleurs dans `:root`, puis le style propre au jeu |
| `data/contenu.js` | le principe | tout le contenu |
| `README.md` | le plan | tous les textes |

Remplace tous les `A_CHANGER` (`grep -rn A_CHANGER <nom-du-jeu>` ne doit plus rien trouver).

Le modèle est un point de départ, pas une contrainte. Pour un jeu sans manches (arcade, puzzle, temps réel), remplace la partie manches au lieu de tordre l'idée. Pour un jeu en temps réel : `requestAnimationFrame` avec le temps écoulé, jamais une vitesse par image, et pause quand l'onglet est caché.

Donne à chaque jeu sa propre ambiance (couleurs, ton des textes, retours visuels) en lien avec son thème. Il ne doit pas ressembler au quiz du modèle.

Pour un jeu Pokémon, les images, cris et noms français des 1025 Pokémon sont déjà dans `commun/pokemon/` (lis son README). Utilise-les avec `../commun/pokemon/...` au lieu d'en télécharger ou d'en copier. Pour les images, passe toujours par `IMAGES_POKEMON.adresse(id)` : le joueur choisit leur style dans le hub, et le jeu doit être joli avec les trois. `poke-cris/game.js` montre comment faire. Si le jeu a besoin d'autres données utiles à plusieurs jeux (types, tailles...), ajoute-les aussi dans `commun/pokemon/`.

Si le jeu a du son, charge `../commun/son.js`, mets `<div data-son></div>` dans la barre du haut et crée chaque son avec `SON.creer()` au lieu de `new Audio()` : le joueur règle ainsi le volume une fois pour tous les jeux. Un jeu sans son n'en a pas besoin.

Si le jeu demande beaucoup de contenu à placer ou régler à la main, propose un mode éditeur visible seulement en local, comme dans `poke-lieu-perdu/game.js` (`isLocal`).

N'invente pas de faits dans les données : vérifie ce dont tu n'es pas sûr, ou signale-le. S'il manque des images, dis précisément lesquelles et où les mettre.

## 3. Tester pour de vrai

L'outil ouvre le jeu dans Chrome ou Edge sans fenêtre, joue un scénario, signale les erreurs et prend des captures :

```bash
node .claude/skills/nouveau-jeu/outils/tester.mjs <nom-du-jeu> <dossier-captures> [scenario.js]
```

Écris le scénario et les captures dans le dossier temporaire, pas dans le jeu. Le scénario est du JavaScript exécuté dans la page, avec `clic(sélecteur)`, `attendre(ms)`, `verifier(condition, message)` et `await capture(nom)`. Exemple pour le modèle : `outils/exemple-scenario.js`.

Le scénario doit couvrir une partie complète, le score, la fin, « Rejouer » et le record. Regarde ensuite les captures (ordinateur et téléphone) avec Read : rien ne déborde, tout est lisible. Corrige et relance jusqu'à ce que tout passe.

Puis invite l'utilisateur à double-cliquer sur `index.html` pour essayer. C'est lui qui juge si le jeu est amusant : attends son retour avant de publier.

## 4. Ajouter au hub

Sur la même branche que le jeu, à la racine du dépôt :

1. Ajoute une image 1200 × 750 dans `images/`. L'outil de test produit `hub.png` à cette taille ; mieux vaut une capture prise en pleine partie (`await capture("hub", "hub")` dans le scénario). Enregistre-la en JPEG.
2. Ajoute la fiche dans `jeux.js` avec `nom`, `texte`, `infos`, `image` et `lien` (`<nom-du-jeu>/index.html`). Le premier jeu de la liste est affiché en grand : demande si le nouveau doit prendre cette place, sinon mets-le à la suite.
3. Ajoute le jeu à la liste du `README.md`, et complète les sources ainsi que le pied de page d'`index.html` si le jeu utilise des images ou marques d'autrui.
4. Teste aussi le hub : `node .claude/skills/nouveau-jeu/outils/tester.mjs . <dossier-captures>`.

## 5. Mettre en ligne

Tout ce qui est poussé est visible par tout le monde : fais-le seulement après un oui clair. Vérifie d'abord qu'aucun fichier privé n'est présent.

```bash
git switch main && git pull --ff-only && git switch -c ajoute-<nom-du-jeu>
git add <nom-du-jeu> commun jeux.js index.html README.md images && git status --short
git commit -m "Ajoute le jeu <titre du jeu>"
git push -u origin ajoute-<nom-du-jeu>
gh pr create --base main
```

Si l'envoi échoue avec une erreur 401 alors qu'il est lourd (beaucoup d'images ou de sons), relance avec `git -c http.postBuffer=104857600 push ...`.

Le jeu est en ligne une à deux minutes après la fusion de la pull request. Demande avant de fusionner, puis vérifie que `https://dombrybaptiste.github.io/poke-minigames/<nom-du-jeu>/` et le hub répondent bien avant de l'annoncer.

## 6. Finir

Donne le lien du jeu, comment ajouter du contenu, et deux ou trois idées d'amélioration.
