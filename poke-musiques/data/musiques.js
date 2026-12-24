// Une ligne par musique. Le jeu ne mélange jamais deux générations ni deux catégories dans une question.
// - id : nom du fichier son, dans sons/gen<gen>/<id>.mp3
// - lieux : tous les endroits où cette musique joue. L'image est images/gen<gen>/<image>.webp
// Deux lieux qui partagent la même musique sont donc sur la même ligne : ils ne sont jamais proposés ensemble.
// Sources : https://github.com/pret/pokered (data/maps/songs.asm) pour Kanto,
// https://github.com/pret/pokediamond et https://github.com/pret/pokeplatinum (musique de chaque carte) pour Sinnoh.
(() => {
  "use strict";
  const lieu = (nom, image) => ({ nom, image });
  const routes = (...numeros) => numeros.map((n) => lieu("Route " + n, "route-" + n));

  window.REGIONS = [
    { gen: 1, nom: "Kanto", jeux: "Rouge et Bleu", prof: "Chen" },
    { gen: 4, nom: "Sinnoh", jeux: "Diamant, Perle et Platine", prof: "Sorbier" },
  ];

  window.CATEGORIES = [
    { id: "route", nom: "Routes" },
    { id: "ville", nom: "Villes" },
    { id: "donjon", nom: "Grottes et donjons" },
    { id: "batiment", nom: "Bâtiments" },
  ];

  window.MUSIQUES = [
    // ---------- 1re génération : Kanto ----------
    { gen: 1, categorie: "route", id: "route-1", lieux: routes(1, 2) },
    { gen: 1, categorie: "route", id: "route-3", lieux: routes(3, 4, 5, 6, 7, 8, 9, 10, 16, 17, 18, 22) },
    { gen: 1, categorie: "route", id: "route-11", lieux: routes(11, 12, 13, 14, 15) },
    { gen: 1, categorie: "route", id: "route-24", lieux: routes(24, 25) },
    // même morceau que le Plateau Indigo, qui est rangé dans les villes
    { gen: 1, categorie: "route", id: "plateau-indigo", lieux: routes(23) },

    { gen: 1, categorie: "ville", id: "bourg-palette", lieux: [lieu("Bourg Palette", "bourg-palette")] },
    { gen: 1, categorie: "ville", id: "jadielle", lieux: [lieu("Jadielle", "jadielle"), lieu("Argenta", "argenta"), lieu("Safrania", "safrania")] },
    { gen: 1, categorie: "ville", id: "azuria", lieux: [lieu("Azuria", "azuria"), lieu("Parmanie", "parmanie")] },
    { gen: 1, categorie: "ville", id: "carmin-sur-mer", lieux: [lieu("Carmin sur Mer", "carmin-sur-mer")] },
    { gen: 1, categorie: "ville", id: "lavanville", lieux: [lieu("Lavanville", "lavanville")] },
    { gen: 1, categorie: "ville", id: "celadopole", lieux: [lieu("Céladopole", "celadopole")] },
    { gen: 1, categorie: "ville", id: "cramois-ile", lieux: [lieu("Cramois'Île", "cramois-ile")] },
    { gen: 1, categorie: "ville", id: "plateau-indigo", lieux: [lieu("Plateau Indigo", "plateau-indigo")] },

    { gen: 1, categorie: "donjon", id: "foret-de-jade", lieux: [lieu("Forêt de Jade", "foret-de-jade"), lieu("Cave Taupiqueur", "cave-taupiqueur"), lieu("Îles Écume", "iles-ecume")] },
    { gen: 1, categorie: "donjon", id: "mont-selenite", lieux: [lieu("Mont Sélénite", "mont-selenite"), lieu("Route Victoire", "route-victoire")] },
    { gen: 1, categorie: "donjon", id: "repaire-rocket", lieux: [lieu("Repaire Rocket", "repaire-rocket"), lieu("Centrale", "centrale"), lieu("Grotte Inconnue", "grotte-inconnue")] },
    { gen: 1, categorie: "donjon", id: "tour-pokemon", lieux: [lieu("Tour Pokémon", "tour-pokemon")] },
    { gen: 1, categorie: "donjon", id: "manoir-pokemon", lieux: [lieu("Manoir Pokémon", "manoir-pokemon")] },
    { gen: 1, categorie: "donjon", id: "parc-safari", lieux: [lieu("Parc Safari", "parc-safari")] },

    { gen: 1, categorie: "batiment", id: "centre-pokemon", lieux: [lieu("Centre Pokémon", "centre-pokemon")] },
    { gen: 1, categorie: "batiment", id: "arene", lieux: [lieu("Arène", "arene")] },
    { gen: 1, categorie: "batiment", id: "labo-chen", lieux: [lieu("Labo du Prof. Chen", "labo-chen")] },
    { gen: 1, categorie: "batiment", id: "sylphe", lieux: [lieu("Sylphe SARL", "sylphe")] },
    { gen: 1, categorie: "batiment", id: "casino", lieux: [lieu("Casino", "casino")] },
    { gen: 1, categorie: "batiment", id: "l-oceane", lieux: [lieu("L'Océane", "l-oceane")] },

    // ---------- 4e génération : Sinnoh (Diamant, Perle et Platine), musiques de jour ----------
    { gen: 4, categorie: "route", id: "route-201", lieux: routes(201, 202, 219) },
    { gen: 4, categorie: "route", id: "route-203", lieux: routes(203, 204, 218) },
    { gen: 4, categorie: "route", id: "route-205", lieux: routes(205) },
    { gen: 4, categorie: "route", id: "route-206", lieux: [...routes(206, 207, 208, 221), lieu("Chenal 220", "chenal-220")] },
    { gen: 4, categorie: "route", id: "route-209", lieux: routes(209, 212, 222) },
    { gen: 4, categorie: "route", id: "route-210", lieux: [...routes(210, 214, 215, 224), lieu("Chenal 223", "chenal-223")] },
    { gen: 4, categorie: "route", id: "route-216", lieux: routes(216, 217) },
    { gen: 4, categorie: "route", id: "route-225", lieux: [...routes(225, 227), lieu("Chenal 226", "chenal-226")] },
    { gen: 4, categorie: "route", id: "route-228", lieux: [...routes(228, 229), lieu("Chenal 230", "chenal-230")] },
    // même morceau que l'Aire de Détente, qui est rangée dans les villes
    { gen: 4, categorie: "route", id: "aire-de-detente", lieux: routes(213) },
    // la Route 211 est absente exprès : elle a deux musiques, une de chaque côté du Mont Couronné

    { gen: 4, categorie: "ville", id: "bonaugure", lieux: [lieu("Bonaugure", "bonaugure")] },
    { gen: 4, categorie: "ville", id: "littorella", lieux: [lieu("Littorella", "littorella")] },
    { gen: 4, categorie: "ville", id: "feli-cite", lieux: [lieu("Féli-Cité", "feli-cite")] },
    { gen: 4, categorie: "ville", id: "charbourg", lieux: [lieu("Charbourg", "charbourg")] },
    { gen: 4, categorie: "ville", id: "floraville", lieux: [lieu("Floraville", "floraville")] },
    { gen: 4, categorie: "ville", id: "vestigion", lieux: [lieu("Vestigion", "vestigion"), lieu("Célestia", "celestia")] },
    { gen: 4, categorie: "ville", id: "unionpolis", lieux: [lieu("Unionpolis", "unionpolis")] },
    { gen: 4, categorie: "ville", id: "bonville", lieux: [lieu("Bonville", "bonville"), lieu("Verchamps", "verchamps")] },
    { gen: 4, categorie: "ville", id: "voilaroc", lieux: [lieu("Voilaroc", "voilaroc")] },
    { gen: 4, categorie: "ville", id: "joliberges", lieux: [lieu("Joliberges", "joliberges")] },
    { gen: 4, categorie: "ville", id: "frimapic", lieux: [lieu("Frimapic", "frimapic")] },
    { gen: 4, categorie: "ville", id: "rivamar", lieux: [lieu("Rivamar", "rivamar")] },
    { gen: 4, categorie: "ville", id: "ligue-pokemon", lieux: [lieu("Ligue Pokémon", "ligue-pokemon")] },
    { gen: 4, categorie: "ville", id: "aire-de-combat", lieux: [lieu("Aire de Combat", "aire-de-combat"), lieu("Aire de Survie", "aire-de-survie")] },
    { gen: 4, categorie: "ville", id: "aire-de-detente", lieux: [lieu("Aire de Détente", "aire-de-detente")] },
    { gen: 4, categorie: "ville", id: "square-paisible", lieux: [lieu("Square Paisible", "square-paisible")] },

    { gen: 4, categorie: "donjon", id: "foret-de-vestigion", lieux: [lieu("Forêt de Vestigion", "foret-de-vestigion"), lieu("Tour Perdue", "tour-perdue"), lieu("Ruines de Bonville", "ruines-bonville"), lieu("Temple de Frimapic", "temple-frimapic")] },
    { gen: 4, categorie: "donjon", id: "vieux-chateau", lieux: [lieu("Vieux Château", "vieux-chateau"), lieu("Grotte du Retour", "grotte-retour")] },
    { gen: 4, categorie: "donjon", id: "route-victoire", lieux: [lieu("Route Victoire", "route-victoire")] },
    { gen: 4, categorie: "donjon", id: "mine-charbourg", lieux: [lieu("Mine de Charbourg", "mine-charbourg"), lieu("Île de Fer", "ile-de-fer"), lieu("Forge Fuego", "forge-fuego")] },
    { gen: 4, categorie: "donjon", id: "entree-charbourg", lieux: [lieu("Entrée de Charbourg", "entree-charbourg"), lieu("Grotte Revêche", "grotte-reveche")] },
    // les grottes du bas du Mont Couronné ont la musique de l'Entrée de Charbourg : seul le sommet est proposé
    { gen: 4, categorie: "donjon", id: "mont-couronne", lieux: [lieu("Sommet du Mont Couronné", "sommet-mont-couronne")] },
    { gen: 4, categorie: "donjon", id: "colonnes-lances", lieux: [lieu("Colonnes Lances", "colonnes-lances")] },
    { gen: 4, categorie: "donjon", id: "mont-abrupt", lieux: [lieu("Mont Abrupt", "mont-abrupt")] },
    { gen: 4, categorie: "donjon", id: "lac", lieux: [lieu("Lac Vérité", "lac-verite"), lieu("Lac Savoir", "lac-savoir"), lieu("Lac Courage", "lac-courage")] },
    { gen: 4, categorie: "donjon", id: "grand-marais", lieux: [lieu("Grand Marais", "grand-marais")] },
    { gen: 4, categorie: "donjon", id: "qg-galaxie", lieux: [lieu("QG Galaxie", "qg-galaxie")] },
    // seulement dans Platine
    { gen: 4, categorie: "donjon", id: "monde-distorsion", lieux: [lieu("Monde Distorsion", "monde-distorsion")] },

    { gen: 4, categorie: "batiment", id: "centre-pokemon", lieux: [lieu("Centre Pokémon", "centre-pokemon")] },
    { gen: 4, categorie: "batiment", id: "arene", lieux: [lieu("Arène", "arene")] },
    { gen: 4, categorie: "batiment", id: "boutique", lieux: [lieu("Boutique Pokémon", "boutique")] },
    { gen: 4, categorie: "batiment", id: "labo-sorbier", lieux: [lieu("Labo du Prof. Sorbier", "labo-sorbier")] },
    { gen: 4, categorie: "batiment", id: "casino", lieux: [lieu("Casino de Voilaroc", "casino")] },
    { gen: 4, categorie: "batiment", id: "concours", lieux: [lieu("Salle des concours", "concours")] },
    // musique de Platine (elle est différente dans Diamant et Perle)
    { gen: 4, categorie: "batiment", id: "terminal-mondial", lieux: [lieu("Terminal Mondial", "terminal-mondial")] },
  ];
})();
