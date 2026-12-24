// Une ligne par musique. Le jeu ne mélange jamais deux catégories dans une question.
// - jeu : l'id du jeu dans JEUX (ci-dessous), qui donne aussi le dossier des sons et des images
// - id : nom du fichier son, dans sons/<dossier>/<id>.mp3
// - lieux : tous les endroits où cette musique joue. L'image est images/<dossier>/<image>.webp
// Deux lieux qui partagent la même musique sont donc sur la même ligne : ils ne sont jamais proposés ensemble.
// Dans HGSS, un même air a souvent plusieurs arrangements : ils comptent aussi comme une seule musique.
// Sources : https://github.com/pret/pokered (data/maps/songs.asm) pour Kanto,
// https://github.com/pret/pokediamond et https://github.com/pret/pokeplatinum (musique de chaque carte) pour Sinnoh,
// https://github.com/pret/pokeheartgold (src/data/map_headers.h) et https://github.com/pret/pokecrystal (data/maps/maps.asm) pour HGSS.
(() => {
  "use strict";
  const lieu = (nom, image) => ({ nom, image });
  const routes = (...numeros) => numeros.map((n) => lieu("Route " + n, "route-" + n));

  // etiquette : affichée sur les lieux quand les jeux sont mélangés
  window.JEUX = [
    { id: "rb", gen: 1, dossier: "gen1", etiquette: "RB", nom: "Kanto", jeux: "Rouge et Bleu", prof: "Chen" },
    { id: "dpp", gen: 4, dossier: "gen4", etiquette: "DPP", nom: "Sinnoh", jeux: "Diamant, Perle et Platine", prof: "Sorbier" },
    { id: "hgss", gen: 4, dossier: "hgss", etiquette: "HGSS", nom: "Johto et Kanto", jeux: "HeartGold et SoulSilver", prof: "Orme" },
  ];

  // Les choix de l'accueil. Les jeux d'une génération sont mélangés.
  // id : aussi utilisé dans le nom des records, à ne pas changer.
  window.GENERATIONS = [
    { id: "gen1", jeux: ["rb"], bouton: "1re génération" },
    { id: "gen4", jeux: ["dpp", "hgss"], bouton: "4e génération" },
    { id: "toutes", jeux: ["rb", "dpp", "hgss"], bouton: "Toutes" },
  ];

  window.CATEGORIES = [
    { id: "route", nom: "Routes" },
    { id: "ville", nom: "Villes" },
    { id: "donjon", nom: "Grottes et donjons" },
    { id: "batiment", nom: "Bâtiments" },
    { id: "combat", nom: "Combats" },   // ici, les « lieux » sont des adversaires
  ];

  window.MUSIQUES = [
    // ---------- 1re génération : Kanto ----------
    { jeu: "rb", categorie: "route", id: "route-1", lieux: routes(1, 2) },
    { jeu: "rb", categorie: "route", id: "route-3", lieux: routes(3, 4, 5, 6, 7, 8, 9, 10, 16, 17, 18, 22) },
    { jeu: "rb", categorie: "route", id: "route-11", lieux: routes(11, 12, 13, 14, 15) },
    { jeu: "rb", categorie: "route", id: "route-24", lieux: routes(24, 25) },
    // même morceau que le Plateau Indigo, qui est rangé dans les villes
    { jeu: "rb", categorie: "route", id: "plateau-indigo", lieux: routes(23) },

    { jeu: "rb", categorie: "ville", id: "bourg-palette", lieux: [lieu("Bourg Palette", "bourg-palette")] },
    { jeu: "rb", categorie: "ville", id: "jadielle", lieux: [lieu("Jadielle", "jadielle"), lieu("Argenta", "argenta"), lieu("Safrania", "safrania")] },
    { jeu: "rb", categorie: "ville", id: "azuria", lieux: [lieu("Azuria", "azuria"), lieu("Parmanie", "parmanie")] },
    { jeu: "rb", categorie: "ville", id: "carmin-sur-mer", lieux: [lieu("Carmin sur Mer", "carmin-sur-mer")] },
    { jeu: "rb", categorie: "ville", id: "lavanville", lieux: [lieu("Lavanville", "lavanville")] },
    { jeu: "rb", categorie: "ville", id: "celadopole", lieux: [lieu("Céladopole", "celadopole")] },
    { jeu: "rb", categorie: "ville", id: "cramois-ile", lieux: [lieu("Cramois'Île", "cramois-ile")] },
    { jeu: "rb", categorie: "ville", id: "plateau-indigo", lieux: [lieu("Plateau Indigo", "plateau-indigo")] },

    { jeu: "rb", categorie: "donjon", id: "foret-de-jade", lieux: [lieu("Forêt de Jade", "foret-de-jade"), lieu("Cave Taupiqueur", "cave-taupiqueur"), lieu("Îles Écume", "iles-ecume")] },
    { jeu: "rb", categorie: "donjon", id: "mont-selenite", lieux: [lieu("Mont Sélénite", "mont-selenite"), lieu("Route Victoire", "route-victoire")] },
    { jeu: "rb", categorie: "donjon", id: "repaire-rocket", lieux: [lieu("Repaire Rocket", "repaire-rocket"), lieu("Centrale", "centrale"), lieu("Grotte Inconnue", "grotte-inconnue")] },
    { jeu: "rb", categorie: "donjon", id: "tour-pokemon", lieux: [lieu("Tour Pokémon", "tour-pokemon")] },
    { jeu: "rb", categorie: "donjon", id: "manoir-pokemon", lieux: [lieu("Manoir Pokémon", "manoir-pokemon")] },
    { jeu: "rb", categorie: "donjon", id: "parc-safari", lieux: [lieu("Parc Safari", "parc-safari")] },

    { jeu: "rb", categorie: "batiment", id: "centre-pokemon", lieux: [lieu("Centre Pokémon", "centre-pokemon")] },
    { jeu: "rb", categorie: "batiment", id: "arene", lieux: [lieu("Arène", "arene")] },
    { jeu: "rb", categorie: "batiment", id: "labo-chen", lieux: [lieu("Labo du Prof. Chen", "labo-chen")] },
    { jeu: "rb", categorie: "batiment", id: "sylphe", lieux: [lieu("Sylphe SARL", "sylphe")] },
    { jeu: "rb", categorie: "batiment", id: "casino", lieux: [lieu("Casino", "casino")] },
    { jeu: "rb", categorie: "batiment", id: "l-oceane", lieux: [lieu("L'Océane", "l-oceane")] },

    // ---------- 4e génération : Sinnoh (Diamant, Perle et Platine), musiques de jour ----------
    { jeu: "dpp", categorie: "route", id: "route-201", lieux: routes(201, 202, 219) },
    { jeu: "dpp", categorie: "route", id: "route-203", lieux: routes(203, 204, 218) },
    { jeu: "dpp", categorie: "route", id: "route-205", lieux: routes(205) },
    { jeu: "dpp", categorie: "route", id: "route-206", lieux: [...routes(206, 207, 208, 221), lieu("Chenal 220", "chenal-220")] },
    { jeu: "dpp", categorie: "route", id: "route-209", lieux: routes(209, 212, 222) },
    { jeu: "dpp", categorie: "route", id: "route-210", lieux: [...routes(210, 214, 215, 224), lieu("Chenal 223", "chenal-223")] },
    { jeu: "dpp", categorie: "route", id: "route-216", lieux: routes(216, 217) },
    { jeu: "dpp", categorie: "route", id: "route-225", lieux: [...routes(225, 227), lieu("Chenal 226", "chenal-226")] },
    { jeu: "dpp", categorie: "route", id: "route-228", lieux: [...routes(228, 229), lieu("Chenal 230", "chenal-230")] },
    // même morceau que l'Aire de Détente, qui est rangée dans les villes
    { jeu: "dpp", categorie: "route", id: "aire-de-detente", lieux: routes(213) },
    // la Route 211 est absente exprès : elle a deux musiques, une de chaque côté du Mont Couronné

    { jeu: "dpp", categorie: "ville", id: "bonaugure", lieux: [lieu("Bonaugure", "bonaugure")] },
    { jeu: "dpp", categorie: "ville", id: "littorella", lieux: [lieu("Littorella", "littorella")] },
    { jeu: "dpp", categorie: "ville", id: "feli-cite", lieux: [lieu("Féli-Cité", "feli-cite")] },
    { jeu: "dpp", categorie: "ville", id: "charbourg", lieux: [lieu("Charbourg", "charbourg")] },
    { jeu: "dpp", categorie: "ville", id: "floraville", lieux: [lieu("Floraville", "floraville")] },
    { jeu: "dpp", categorie: "ville", id: "vestigion", lieux: [lieu("Vestigion", "vestigion"), lieu("Célestia", "celestia")] },
    { jeu: "dpp", categorie: "ville", id: "unionpolis", lieux: [lieu("Unionpolis", "unionpolis")] },
    { jeu: "dpp", categorie: "ville", id: "bonville", lieux: [lieu("Bonville", "bonville"), lieu("Verchamps", "verchamps")] },
    { jeu: "dpp", categorie: "ville", id: "voilaroc", lieux: [lieu("Voilaroc", "voilaroc")] },
    { jeu: "dpp", categorie: "ville", id: "joliberges", lieux: [lieu("Joliberges", "joliberges")] },
    { jeu: "dpp", categorie: "ville", id: "frimapic", lieux: [lieu("Frimapic", "frimapic")] },
    { jeu: "dpp", categorie: "ville", id: "rivamar", lieux: [lieu("Rivamar", "rivamar")] },
    { jeu: "dpp", categorie: "ville", id: "ligue-pokemon", lieux: [lieu("Ligue Pokémon", "ligue-pokemon")] },
    { jeu: "dpp", categorie: "ville", id: "aire-de-combat", lieux: [lieu("Aire de Combat", "aire-de-combat"), lieu("Aire de Survie", "aire-de-survie")] },
    { jeu: "dpp", categorie: "ville", id: "aire-de-detente", lieux: [lieu("Aire de Détente", "aire-de-detente")] },
    { jeu: "dpp", categorie: "ville", id: "square-paisible", lieux: [lieu("Square Paisible", "square-paisible")] },

    { jeu: "dpp", categorie: "donjon", id: "foret-de-vestigion", lieux: [lieu("Forêt de Vestigion", "foret-de-vestigion"), lieu("Tour Perdue", "tour-perdue"), lieu("Ruines de Bonville", "ruines-bonville"), lieu("Temple de Frimapic", "temple-frimapic")] },
    { jeu: "dpp", categorie: "donjon", id: "vieux-chateau", lieux: [lieu("Vieux Château", "vieux-chateau"), lieu("Grotte du Retour", "grotte-retour")] },
    { jeu: "dpp", categorie: "donjon", id: "route-victoire", lieux: [lieu("Route Victoire", "route-victoire")] },
    { jeu: "dpp", categorie: "donjon", id: "mine-charbourg", lieux: [lieu("Mine de Charbourg", "mine-charbourg"), lieu("Île de Fer", "ile-de-fer"), lieu("Forge Fuego", "forge-fuego")] },
    { jeu: "dpp", categorie: "donjon", id: "entree-charbourg", lieux: [lieu("Entrée de Charbourg", "entree-charbourg"), lieu("Grotte Revêche", "grotte-reveche")] },
    // les grottes du bas du Mont Couronné ont la musique de l'Entrée de Charbourg : seul le sommet est proposé
    { jeu: "dpp", categorie: "donjon", id: "mont-couronne", lieux: [lieu("Sommet du Mont Couronné", "sommet-mont-couronne")] },
    { jeu: "dpp", categorie: "donjon", id: "colonnes-lances", lieux: [lieu("Colonnes Lances", "colonnes-lances")] },
    { jeu: "dpp", categorie: "donjon", id: "mont-abrupt", lieux: [lieu("Mont Abrupt", "mont-abrupt")] },
    { jeu: "dpp", categorie: "donjon", id: "lac", lieux: [lieu("Lac Vérité", "lac-verite"), lieu("Lac Savoir", "lac-savoir"), lieu("Lac Courage", "lac-courage")] },
    { jeu: "dpp", categorie: "donjon", id: "grand-marais", lieux: [lieu("Grand Marais", "grand-marais")] },
    { jeu: "dpp", categorie: "donjon", id: "qg-galaxie", lieux: [lieu("QG Galaxie", "qg-galaxie")] },
    // seulement dans Platine
    { jeu: "dpp", categorie: "donjon", id: "monde-distorsion", lieux: [lieu("Monde Distorsion", "monde-distorsion")] },

    { jeu: "dpp", categorie: "batiment", id: "centre-pokemon", lieux: [lieu("Centre Pokémon", "centre-pokemon")] },
    { jeu: "dpp", categorie: "batiment", id: "arene", lieux: [lieu("Arène", "arene")] },
    { jeu: "dpp", categorie: "batiment", id: "boutique", lieux: [lieu("Boutique Pokémon", "boutique")] },
    { jeu: "dpp", categorie: "batiment", id: "labo-sorbier", lieux: [lieu("Labo du Prof. Sorbier", "labo-sorbier")] },
    { jeu: "dpp", categorie: "batiment", id: "casino", lieux: [lieu("Casino de Voilaroc", "casino")] },
    { jeu: "dpp", categorie: "batiment", id: "concours", lieux: [lieu("Salle des concours", "concours")] },
    // musique de Platine (elle est différente dans Diamant et Perle)
    { jeu: "dpp", categorie: "batiment", id: "terminal-mondial", lieux: [lieu("Terminal Mondial", "terminal-mondial")] },

    // combats. Giratina, les Regis et la Zone de Combat : musiques de Platine
    { jeu: "dpp", categorie: "combat", id: "combat-sauvage", lieux: [lieu("Pokémon sauvage", "combat-pokemon-sauvage")] },
    { jeu: "dpp", categorie: "combat", id: "combat-dresseur", lieux: [lieu("Dresseur", "combat-dresseur")] },
    { jeu: "dpp", categorie: "combat", id: "combat-rival", lieux: [lieu("Barry", "combat-barry")] },
    { jeu: "dpp", categorie: "combat", id: "combat-champion-arene", lieux: [lieu("Pierrick", "combat-pierrick"), lieu("Flo", "combat-flo"), lieu("Mélina", "combat-melina"), lieu("Kiméra", "combat-kimera"), lieu("Lovis", "combat-lovis"), lieu("Charles", "combat-charles"), lieu("Gladys", "combat-gladys"), lieu("Tanguy", "combat-tanguy")] },
    { jeu: "dpp", categorie: "combat", id: "combat-galaxie", lieux: [lieu("Sbire Galaxie", "combat-sbire-galaxie")] },
    { jeu: "dpp", categorie: "combat", id: "combat-commandant", lieux: [lieu("Mars", "combat-mars"), lieu("Jupiter", "combat-jupiter"), lieu("Saturne", "combat-saturne")] },
    { jeu: "dpp", categorie: "combat", id: "combat-helio", lieux: [lieu("Hélio", "combat-helio")] },
    { jeu: "dpp", categorie: "combat", id: "combat-conseil-4", lieux: [lieu("Aaron", "combat-aaron"), lieu("Terry", "combat-terry"), lieu("Adrien", "combat-adrien"), lieu("Lucio", "combat-lucio")] },
    { jeu: "dpp", categorie: "combat", id: "combat-cynthia", lieux: [lieu("Cynthia", "combat-cynthia")] },
    { jeu: "dpp", categorie: "combat", id: "combat-dialga-palkia", lieux: [lieu("Dialga", "combat-dialga"), lieu("Palkia", "combat-palkia")] },
    { jeu: "dpp", categorie: "combat", id: "combat-gardiens-lacs", lieux: [lieu("Créhelf", "combat-crehelf"), lieu("Créfollet", "combat-crefollet"), lieu("Créfadet", "combat-crefadet")] },
    { jeu: "dpp", categorie: "combat", id: "combat-legendaire", lieux: [lieu("Heatran", "combat-heatran"), lieu("Regigigas", "combat-regigigas"), lieu("Darkrai", "combat-darkrai"), lieu("Motisma", "combat-motisma")] },
    { jeu: "dpp", categorie: "combat", id: "combat-arceus", lieux: [lieu("Arceus", "combat-arceus")] },
    { jeu: "dpp", categorie: "combat", id: "combat-giratina", lieux: [lieu("Giratina", "combat-giratina")] },
    { jeu: "dpp", categorie: "combat", id: "combat-regis", lieux: [lieu("Regirock", "combat-regirock"), lieu("Regice", "combat-regice"), lieu("Registeel", "combat-registeel")] },
    { jeu: "dpp", categorie: "combat", id: "combat-zone-de-combat", lieux: [lieu("Dahlia", "combat-dahlia"), lieu("Percila et Parsley", "combat-percila-et-parsley")] },

    // ---------- 4e génération : Johto et Kanto (HeartGold et SoulSilver), musiques de jour ----------
    { jeu: "hgss", categorie: "route", id: "route-29", lieux: routes(29) },
    { jeu: "hgss", categorie: "route", id: "route-30", lieux: routes(30, 31, 32, 33) },
    { jeu: "hgss", categorie: "route", id: "route-34", lieux: [...routes(34, 35, 36, 37, 45, 46), lieu("Chenal 40", "chenal-40"), lieu("Chenal 41", "chenal-41")] },
    { jeu: "hgss", categorie: "route", id: "route-38", lieux: routes(38, 39) },
    { jeu: "hgss", categorie: "route", id: "route-42", lieux: [...routes(42, 43, 44), lieu("Lac Colère", "lac-colere")] },
    { jeu: "hgss", categorie: "route", id: "route-47", lieux: routes(47, 48) },
    { jeu: "hgss", categorie: "route", id: "route-26", lieux: routes(26, 27) },
    { jeu: "hgss", categorie: "route", id: "route-1", lieux: routes(1) },
    { jeu: "hgss", categorie: "route", id: "route-3", lieux: [...routes(3, 4, 5, 6, 7, 8, 9, 10, 16, 18, 22), lieu("Chenal 19", "chenal-19"), lieu("Chenal 20", "chenal-20"), lieu("Chenal 21", "chenal-21")] },
    { jeu: "hgss", categorie: "route", id: "route-11", lieux: routes(11, 12, 13, 14, 15) },
    { jeu: "hgss", categorie: "route", id: "route-24", lieux: routes(24, 25) },
    // même morceau que le Plateau Indigo, qui est rangé dans les villes
    { jeu: "hgss", categorie: "route", id: "plateau-indigo", lieux: routes(28) },
    // la Route 17 est absente exprès : on y entend la musique du vélo

    { jeu: "hgss", categorie: "ville", id: "bourg-geon", lieux: [lieu("Bourg Geon", "bourg-geon")] },
    { jeu: "hgss", categorie: "ville", id: "ville-griotte", lieux: [lieu("Ville Griotte", "ville-griotte"), lieu("Acajou", "acajou")] },
    { jeu: "hgss", categorie: "ville", id: "mauville", lieux: [lieu("Mauville", "mauville"), lieu("Oliville", "oliville")] },
    { jeu: "hgss", categorie: "ville", id: "ecorcia", lieux: [lieu("Écorcia", "ecorcia"), lieu("Ébènelle", "ebenelle")] },
    { jeu: "hgss", categorie: "ville", id: "doublonville", lieux: [lieu("Doublonville", "doublonville")] },
    { jeu: "hgss", categorie: "ville", id: "rosalia", lieux: [lieu("Rosalia", "rosalia")] },
    { jeu: "hgss", categorie: "ville", id: "irisia", lieux: [lieu("Irisia", "irisia")] },
    { jeu: "hgss", categorie: "ville", id: "bourg-palette", lieux: [lieu("Bourg Palette", "bourg-palette")] },
    { jeu: "hgss", categorie: "ville", id: "argenta", lieux: [lieu("Argenta", "argenta"), lieu("Jadielle", "jadielle"), lieu("Safrania", "safrania")] },
    { jeu: "hgss", categorie: "ville", id: "azuria", lieux: [lieu("Azuria", "azuria")] },
    { jeu: "hgss", categorie: "ville", id: "carmin-sur-mer", lieux: [lieu("Carmin sur Mer", "carmin-sur-mer")] },
    { jeu: "hgss", categorie: "ville", id: "lavanville", lieux: [lieu("Lavanville", "lavanville")] },
    { jeu: "hgss", categorie: "ville", id: "celadopole", lieux: [lieu("Céladopole", "celadopole")] },
    { jeu: "hgss", categorie: "ville", id: "cramois-ile", lieux: [lieu("Cramois'Île", "cramois-ile")] },
    { jeu: "hgss", categorie: "ville", id: "plateau-indigo", lieux: [lieu("Plateau Indigo", "plateau-indigo")] },

    { jeu: "hgss", categorie: "donjon", id: "tour-chetiflor", lieux: [lieu("Tour Chétiflor", "tour-chetiflor")] },
    { jeu: "hgss", categorie: "donjon", id: "caves-jumelles", lieux: [lieu("Caves Jumelles", "caves-jumelles"), lieu("Puits Ramoloss", "puits-ramoloss"), lieu("Bois aux Chênes", "bois-aux-chenes"), lieu("Mont Creuset", "mont-creuset"), lieu("Tourb'Îles", "tourb-iles"), lieu("Chutes Tohjo", "chutes-tohjo"), lieu("Mont Sélénite", "mont-selenite")] },
    { jeu: "hgss", categorie: "donjon", id: "ruines-alpha", lieux: [lieu("Ruines d'Alpha (salle souterraine)", "ruines-alpha")] },
    { jeu: "hgss", categorie: "donjon", id: "parc-naturel", lieux: [lieu("Parc Naturel", "parc-naturel")] },
    { jeu: "hgss", categorie: "donjon", id: "tour-cendree", lieux: [lieu("Tour Cendrée", "tour-cendree")] },
    { jeu: "hgss", categorie: "donjon", id: "tour-carillon", lieux: [lieu("Tour Carillon", "tour-carillon")] },
    { jeu: "hgss", categorie: "donjon", id: "phare", lieux: [lieu("Phare d'Oliville", "phare"), lieu("Grotte Argentée", "grotte-argentee")] },
    { jeu: "hgss", categorie: "donjon", id: "repaire-rocket", lieux: [lieu("Repaire Rocket", "repaire-rocket")] },
    { jeu: "hgss", categorie: "donjon", id: "route-de-glace", lieux: [lieu("Route de Glace", "route-de-glace"), lieu("Antre Noir", "antre-noir"), lieu("Îles Écume", "iles-ecume")] },
    { jeu: "hgss", categorie: "donjon", id: "antre-dragon", lieux: [lieu("Antre du Dragon", "antre-dragon")] },
    { jeu: "hgss", categorie: "donjon", id: "cave-taupiqueur", lieux: [lieu("Cave Taupiqueur", "cave-taupiqueur"), lieu("Caverne Azurée", "caverne-azuree")] },
    { jeu: "hgss", categorie: "donjon", id: "foret-de-jade", lieux: [lieu("Forêt de Jade", "foret-de-jade")] },
    { jeu: "hgss", categorie: "donjon", id: "route-victoire", lieux: [lieu("Route Victoire", "route-victoire")] },
    { jeu: "hgss", categorie: "donjon", id: "ruines-sinjoh", lieux: [lieu("Ruines Sinjoh", "ruines-sinjoh")] },
    { jeu: "hgss", categorie: "donjon", id: "parc-des-amis", lieux: [lieu("Parc des Amis", "parc-des-amis")] },

    { jeu: "hgss", categorie: "batiment", id: "centre-pokemon", lieux: [lieu("Centre Pokémon", "centre-pokemon")] },
    { jeu: "hgss", categorie: "batiment", id: "boutique", lieux: [lieu("Centre Commercial", "boutique")] },
    { jeu: "hgss", categorie: "batiment", id: "arene", lieux: [lieu("Arène", "arene")] },
    { jeu: "hgss", categorie: "batiment", id: "casino", lieux: [lieu("Casino de Doublonville", "casino")] },
    { jeu: "hgss", categorie: "batiment", id: "salle-de-danse", lieux: [lieu("Salle de Danse", "salle-de-danse")] },
    { jeu: "hgss", categorie: "batiment", id: "aquaria", lieux: [lieu("L'Aquaria", "aquaria")] },
    { jeu: "hgss", categorie: "batiment", id: "pokeathlon", lieux: [lieu("Dôme Pokéathlon", "pokeathlon")] },

    // combats. La Zone de Combat est absente exprès : elle semble avoir la même musique que dans Platine
    { jeu: "hgss", categorie: "combat", id: "combat-sauvage-johto", lieux: [lieu("Pokémon sauvage (Johto)", "combat-pokemon-sauvage-johto")] },
    { jeu: "hgss", categorie: "combat", id: "combat-dresseur-johto", lieux: [lieu("Dresseur (Johto)", "combat-dresseur-johto")] },
    { jeu: "hgss", categorie: "combat", id: "combat-rocket", lieux: [lieu("Sbire Rocket", "combat-sbire-rocket")] },
    { jeu: "hgss", categorie: "combat", id: "combat-silver", lieux: [lieu("Silver", "combat-silver")] },
    { jeu: "hgss", categorie: "combat", id: "combat-champion-johto", lieux: [lieu("Albert", "combat-albert"), lieu("Hector", "combat-hector"), lieu("Blanche", "combat-blanche"), lieu("Mortimer", "combat-mortimer"), lieu("Chuck", "combat-chuck"), lieu("Jasmine", "combat-jasmine"), lieu("Frédo", "combat-fredo"), lieu("Sandra", "combat-sandra"), lieu("Clément", "combat-clement"), lieu("Koga", "combat-koga"), lieu("Aldo", "combat-aldo"), lieu("Marion", "combat-marion")] },
    { jeu: "hgss", categorie: "combat", id: "combat-raikou", lieux: [lieu("Raikou", "combat-raikou")] },
    { jeu: "hgss", categorie: "combat", id: "combat-entei", lieux: [lieu("Entei", "combat-entei")] },
    { jeu: "hgss", categorie: "combat", id: "combat-ho-oh", lieux: [lieu("Ho-Oh", "combat-ho-oh")] },
    { jeu: "hgss", categorie: "combat", id: "combat-champion-kanto", lieux: [lieu("Pierre", "combat-pierre"), lieu("Ondine", "combat-ondine"), lieu("Major Bob", "combat-major-bob"), lieu("Erika", "combat-erika"), lieu("Jeannine", "combat-jeannine"), lieu("Morgane", "combat-morgane"), lieu("Auguste", "combat-auguste"), lieu("Blue", "combat-blue")] },
    { jeu: "hgss", categorie: "combat", id: "combat-sauvage-kanto", lieux: [lieu("Pokémon sauvage (Kanto)", "combat-pokemon-sauvage-kanto")] },
    { jeu: "hgss", categorie: "combat", id: "combat-suicune", lieux: [lieu("Suicune", "combat-suicune")] },
    { jeu: "hgss", categorie: "combat", id: "combat-dresseur-kanto", lieux: [lieu("Dresseur (Kanto)", "combat-dresseur-kanto")] },
    { jeu: "hgss", categorie: "combat", id: "combat-lugia", lieux: [lieu("Lugia", "combat-lugia")] },
    { jeu: "hgss", categorie: "combat", id: "combat-peter-red", lieux: [lieu("Peter", "combat-peter"), lieu("Red", "combat-red")] },
    { jeu: "hgss", categorie: "combat", id: "combat-super-anciens", lieux: [lieu("Kyogre", "combat-kyogre"), lieu("Groudon", "combat-groudon"), lieu("Rayquaza", "combat-rayquaza")] },
  ];
})();
