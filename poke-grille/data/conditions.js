// Les conditions qui peuvent apparaître dans la grille.
// id : nom court et unique ; nom : ce que lit le joueur ; detail : précision en petit (facultatif) ;
// groupe : deux conditions du même groupe ne tombent jamais dans la même grille, sauf « type » et « gen » ;
// couleur : fond de l'étiquette (facultatif) ; test : dit si un Pokémon p convient.
// p est une forme normale ou régionale. Il contient ce qu'il y a dans commun/pokemon/infos.js, et aussi : stats, total, mega.
// Attention : ajouter, enlever ou déplacer une condition change la grille du jour.
(() => {
  "use strict";
  const TYPES = {
    "Normal": "#c9c6b0", "Feu": "#f79a55", "Eau": "#82b1f2", "Plante": "#8fd07c", "Électrik": "#f7d84a", "Glace": "#9fdcdc",
    "Combat": "#e88a7d", "Poison": "#cf9bd6", "Sol": "#e0b978", "Vol": "#b3c3f5", "Psy": "#f891ab", "Insecte": "#b9cc58",
    "Roche": "#cbbd85", "Spectre": "#a99bd0", "Dragon": "#a596f2", "Ténèbres": "#a89a8e", "Acier": "#b9c3cf", "Fée": "#f3b1d6",
  };
  const REGIONS = ["Kanto", "Johto", "Hoenn", "Sinnoh", "Unys", "Kalos", "Alola", "Galar et Hisui", "Paldea"];
  const stat = (id, nom, i, min) => ({ id, nom: `${nom}\u00a0: ${min} ou plus`, detail: "statistique de base", groupe: "stats", test: (p) => p.stats[i] >= min });

  window.CONDITIONS = [
    ...Object.entries(TYPES).map(([nom, couleur]) => ({
      id: "type-" + nom, nom, detail: "type", groupe: "type", couleur, test: (p) => p.types.includes(nom),
    })),
    ...REGIONS.map((region, i) => ({
      id: "gen-" + (i + 1), nom: `${i + 1}${i ? "e" : "re"} génération`, detail: region, groupe: "gen", test: (p) => p.gen === i + 1,
    })),

    { id: "un-type", nom: "Un seul type", groupe: "nombre", test: (p) => p.types.length === 1 },
    { id: "deux-types", nom: "Deux types", groupe: "nombre", test: (p) => p.types.length === 2 },

    { id: "evolue", nom: "Peut encore évoluer", groupe: "evolution", test: (p) => p.evolue },
    { id: "milieu", nom: "Au milieu de sa lignée", detail: "a évolué et évolue encore", groupe: "evolution", test: (p) => p.de && p.evolue },
    { id: "fini", nom: "A fini d'évoluer", detail: "après au moins une évolution", groupe: "evolution", test: (p) => p.de && !p.evolue },
    { id: "seul", nom: "Sans évolution", detail: "ni avant, ni après", groupe: "evolution", test: (p) => !p.de && !p.evolue },
    { id: "pierre", nom: "Obtenu avec une pierre", detail: "pierre feu, lune, glace...", groupe: "evolution", test: (p) => p.pierre },
    { id: "mega", nom: "A une Méga-Évolution", groupe: "evolution", test: (p) => p.mega },

    { id: "rare", nom: "Légendaire ou fabuleux", groupe: "rare", test: (p) => p.rare },

    { id: "petit", nom: "50 cm ou moins", detail: "taille", groupe: "gabarit", test: (p) => p.taille <= 0.5 },
    { id: "grand", nom: "2 m ou plus", detail: "taille", groupe: "gabarit", test: (p) => p.taille >= 2 },
    { id: "leger", nom: "5 kg ou moins", detail: "poids", groupe: "gabarit", test: (p) => p.poids <= 5 },
    { id: "lourd", nom: "100 kg ou plus", detail: "poids", groupe: "gabarit", test: (p) => p.poids >= 100 },

    stat("pv", "PV", 0, 100),
    stat("attaque", "Attaque", 1, 120),
    stat("defense", "Défense", 2, 120),
    stat("attaque-spe", "Att. Spé.", 3, 120),
    stat("defense-spe", "Déf. Spé.", 4, 120),
    stat("vitesse", "Vitesse", 5, 100),
    { id: "lent", nom: "Vitesse\u00a0: 30 ou moins", detail: "statistique de base", groupe: "stats", test: (p) => p.stats[5] <= 30 },
    { id: "total", nom: "Total\u00a0: 600 ou plus", detail: "les 6 statistiques de base", groupe: "stats", test: (p) => p.total >= 600 },
  ];
})();
