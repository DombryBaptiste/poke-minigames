# À faire : Où ça joue ?

Le jeu est terminé pour Kanto et Sinnoh, et sa fiche est dans le hub. En ligne, il affiche un message à la place du jeu, car ses musiques n'y sont pas. À revoir à la fin du développement.

## Pour qu'il soit jouable en ligne

- [ ] **Décider pour les musiques.** Les MP3 restent sur le PC (`.gitignore` les ignore), car l'OST appartient à Nintendo. Sans eux, le jeu ne marche pas en ligne. Pistes : garder le jeu en local, utiliser des reprises dont l'auteur autorise la réutilisation, ou composer des musiques originales.
- [ ] **Alléger les musiques.** 255 Mo en tout (59 pour Kanto, 196 pour Sinnoh), alors que le jeu joue au plus 30 secondes : couper les fichiers.

## Lieux manquants

- [ ] Kanto : Routes 19, 20 et 21 (même musique que la Route 3, image à trouver).
- [ ] Kanto : la grotte entre les Routes 9 et 10 (même musique que le Mont Sélénite).
- [ ] Sinnoh : Route 211. Elle a deux musiques : celle de la Route 205 à l'ouest, celle de la Route 210 à l'est.
- [ ] Sinnoh : bas du Mont Couronné (même musique que l'Entrée de Charbourg). Seul le sommet est dans le jeu.
- [ ] Sinnoh : quelques petits lieux, comme l'Île Pleine Lune (même musique que la Forêt de Vestigion).

## À vérifier à l'oreille

Ces musiques ont été associées d'après leur nom dans les données du jeu :

- [ ] QG Galaxie (Team Galactic HQ)
- [ ] Sommet du Mont Couronné (Mt. Coronet)
- [ ] Entrée de Charbourg et Grotte Revêche (Oreburgh Gate)
- [ ] Terminal Mondial (Global Terminal, version Platine)
- [ ] Aire de Détente et Route 213 (Valor Lakefront)

## À régler après essai

- [ ] Points : 3 avant 5 secondes, 2 avant 12 secondes, puis 1.
- [ ] Difficulté des routes, dont les images se ressemblent.
