(() => {
  "use strict";

  // ---------- réglages ----------
  const CLE = "pokeClassement.";      // début des noms dans le stockage du navigateur
  const NOMBRES = [5, 10, 15, 20];    // choix possibles pour le nombre de Pokémon à classer
  // Écart entre le nouveau Pokémon et le plus proche déjà posé.
  // En part de l'étendue de la statistique : 0.1 = 10 % (environ 9 points de Vitesse).
  const DIFFICULTES = {
    facile: { nom: "Facile", min: 0.18, max: 1, aide: "Les Pokémon ont des statistiques bien différentes." },
    normal: { nom: "Normal", min: 0.07, max: 0.18, aide: "Les écarts sont moyens : il faut réfléchir un peu." },
    difficile: { nom: "Difficile", min: 0, max: 0.05, aide: "Ça se joue à quelques points près !" },
  };
  const RESERVE = 12;                 // tirage parmi au moins 12 Pokémon, pour varier les parties
  const PAUSE = 900;                  // millisecondes entre deux Pokémon

  // index : place dans POKEMON_STATS (le total additionne les six)
  const STATS = {
    pv: { nom: "PV", phrase: "PV", index: 0, couleur: "#1c7c4a" },
    attaque: { nom: "Attaque", index: 1, couleur: "#b5361f" },
    defense: { nom: "Défense", index: 2, couleur: "#8a5a00" },
    attspe: { nom: "Attaque Spé.", index: 3, couleur: "#7a3db0" },
    defspe: { nom: "Défense Spé.", index: 4, couleur: "#0f6f8c" },
    vitesse: { nom: "Vitesse", index: 5, couleur: "#b82468" },
    total: { nom: "Total", phrase: "au total", index: -1, couleur: "#17324d" },
  };
  const FINS_GENERATIONS = [151, 251, 386, 493, 649, 721, 809, 905, 1025]; // dernier numéro de chaque génération

  const $ = (id) => document.getElementById(id);
  const reglages = { nombre: "10", stat: "aleatoire", difficulte: "normal", formes: "non", generations: [] }; // [] = toutes
  let partie = null;

  // ---------- utilitaires ----------
  const hasard = (liste) => liste[Math.floor(Math.random() * liste.length)];

  function afficher(nom) {
    document.querySelectorAll(".ecran").forEach((e) => { e.hidden = e.id !== "ecran-" + nom; });
    $("infos-partie").hidden = nom !== "jeu";
    window.scrollTo(0, 0);
  }

  function lire(nom) {
    try { return localStorage.getItem(CLE + nom) || ""; } catch { return ""; }
  }
  function ecrire(nom, v) {
    try { localStorage.setItem(CLE + nom, String(v)); } catch { /* stockage indisponible : tant pis */ }
  }
  // un record par combinaison de réglages, sinon ils ne seraient pas comparables
  const cleRecord = () =>
    `record.${reglages.nombre}.${reglages.stat}.${reglages.difficulte}.${reglages.generations.join("-") || "toutes"}${reglages.formes === "oui" ? ".formes" : ""}`;

  // ---------- accueil ----------
  function creerCase(type, nom, valeur, texte, action) {
    const label = document.createElement("label");
    const input = document.createElement("input");
    input.type = type;
    input.name = nom;
    input.value = valeur;
    input.addEventListener("change", () => action(input));
    const span = document.createElement("span");
    span.textContent = texte;
    label.append(input, span);
    $("choix-" + nom).append(label);
    return input;
  }

  function creerChoix(nom, choix) {
    const garde = lire(nom);
    if (choix.some(([v]) => v === garde)) reglages[nom] = garde;
    for (const [valeur, texte] of choix) {
      const input = creerCase("radio", nom, valeur, texte, () => {
        reglages[nom] = valeur;
        ecrire(nom, valeur);
        majAccueil();
      });
      input.checked = valeur === reglages[nom];
    }
  }

  function creerGenerations() {
    reglages.generations = lire("generations").split(",").map(Number)
      .filter((g) => g >= 1 && g <= FINS_GENERATIONS.length);
    const changer = (input) => {
      const g = Number(input.value);
      let liste = g === 0 ? [] : reglages.generations.filter((x) => x !== g);
      if (g && input.checked) liste.push(g);
      if (liste.length === FINS_GENERATIONS.length) liste = [];   // toutes cochées = « Toutes »
      reglages.generations = liste.sort((a, b) => a - b);
      ecrire("generations", liste.join(","));
      majAccueil();
    };
    creerCase("checkbox", "generations", 0, "Toutes", changer);
    FINS_GENERATIONS.forEach((_, i) => {
      creerCase("checkbox", "generations", i + 1, i + 1, changer).setAttribute("aria-label", `Génération ${i + 1}`);
    });
  }

  function majAccueil() {
    for (const input of $("choix-generations").querySelectorAll("input")) {
      const g = Number(input.value);
      input.checked = g ? reglages.generations.includes(g) : !reglages.generations.length;
    }
    $("aide-difficulte").textContent = DIFFICULTES[reglages.difficulte].aide;
    const r = Number(lire(cleRecord()));
    $("record").textContent = r ? `🏆 Record avec ces réglages : ${r} / ${reglages.nombre}` : "";
  }

  function accueil() {
    partie = null;
    majAccueil();
    afficher("accueil");
  }

  // ---------- tirage ----------
  function pokemonPossibles(stat) {
    const gens = reglages.generations;
    const liste = Object.entries(window.POKEMON_STATS)
      .map(([id, stats]) => ({ id: Number(id), de: Number(id), nom: window.POKEMON_NOMS[id], stats }));
    if (reglages.formes === "oui") {
      for (const [id, f] of Object.entries(window.POKEMON_FORMES)) liste.push({ id: Number(id), ...f });
    }
    return liste
      .filter((p) => !gens.length || gens.includes(FINS_GENERATIONS.findIndex((fin) => p.de <= fin) + 1))
      .map(({ id, nom, stats }) => ({
        id, nom, valeur: stat.index < 0 ? stats.reduce((a, b) => a + b, 0) : stats[stat.index],
      }));
  }

  // Choisit un Pokémon dont l'écart avec les autres correspond à la difficulté.
  // S'il n'y en a pas assez (rangée bien remplie), prend ceux qui s'en approchent le plus.
  function tirer() {
    const { min, max } = DIFFICULTES[reglages.difficulte];
    const notes = partie.reserve.map((p) => {
      const ecart = Math.min(...partie.rangee.map((q) => Math.abs(q.valeur - p.valeur)));
      const part = ecart / partie.etendue;
      const defaut = ecart === 0 ? 10 : Math.max(min - part, part - max, 0); // égalité : en dernier recours
      return { p, defaut };
    }).sort((a, b) => a.defaut - b.defaut);
    const bons = notes.filter((n) => n.defaut === 0).length;
    const { p } = hasard(notes.slice(0, Math.max(bons, RESERVE)));
    partie.reserve = partie.reserve.filter((q) => q !== p);
    return p;
  }

  // ---------- partie ----------
  function demarrer() {
    const cle = reglages.stat === "aleatoire" ? hasard(Object.keys(STATS)) : reglages.stat;
    const stat = STATS[cle];
    const tous = pokemonPossibles(stat);
    const valeurs = tous.map((p) => p.valeur).sort((a, b) => a - b);
    const centile = (c) => valeurs[Math.floor(c * (valeurs.length - 1))];
    const premier = hasard(tous);
    partie = {
      stat, total: Number(reglages.nombre), i: 0, score: 0, bloque: false,
      reserve: tous.filter((p) => p !== premier),
      rangee: [premier],                       // toujours triée, du plus faible au plus fort
      etendue: centile(0.95) - centile(0.05),  // sans les cas extrêmes
      plusHaut: valeurs[valeurs.length - 1],
      nouveau: null,
    };
    document.documentElement.style.setProperty("--stat", stat.couleur);
    $("nom-stat").textContent = stat.nom;
    $("message").className = "message";
    $("message").textContent = `${premier.nom} ouvre la rangée. À toi !`;
    $("btn-bilan").hidden = true;
    afficher("jeu");
    suivant();
    centrer(premier.id, "instant");
  }

  function suivant() {
    partie.bloque = false;
    partie.nouveau = tirer();
    $("nouveau").replaceChildren(portrait(partie.nouveau), valeurCachee());
    $("nouveau").classList.remove("pose");
    dessiner();
    majInfos();
  }

  function placer(place) {
    if (!partie || partie.bloque) return;
    partie.bloque = true;
    const p = partie.nouveau, r = partie.rangee;
    const juste = (place === 0 || r[place - 1].valeur <= p.valeur) && (place === r.length || r[place].valeur >= p.valeur);
    const autre = r.findIndex((q) => q.valeur > p.valeur);
    const vraie = juste ? place : autre < 0 ? r.length : autre;
    const depart = $("piste").querySelectorAll(".place")[place].offsetLeft;

    p.juste = juste;
    r.splice(vraie, 0, p);
    partie.i++;
    if (juste) partie.score++;
    const s = `${p.nom} a ${p.valeur} ${partie.stat.phrase || "en " + partie.stat.nom}.`;
    $("message").className = "message " + (juste ? "juste" : "faux");
    $("message").textContent = juste ? `Bien rangé ! ${s}` : `Raté ! ${s} Il file à sa vraie place.`;
    $("nouveau").classList.add("pose");
    dessiner(p);
    majInfos();
    centrer(p.id, "smooth");
    if (!juste) glisser(p.id, depart);

    if (partie.i === partie.total) {
      $("nouveau").replaceChildren();
      $("btn-bilan").hidden = false;
      $("btn-bilan").focus({ preventScroll: true });
      $("btn-bilan").scrollIntoView({ block: "nearest" });
      return;
    }
    const enCours = partie;
    setTimeout(() => {
      if (partie !== enCours) return;          // la partie a été quittée entre-temps
      suivant();
      $("piste").querySelectorAll(".place")[vraie].focus({ preventScroll: true });
    }, PAUSE);
  }

  function terminer() {
    const { score, total, stat, rangee } = partie;
    const ancien = Number(lire(cleRecord()));
    const nouveau = score > ancien;
    if (nouveau) ecrire(cleRecord(), score);
    const part = score / total;
    $("score-final").textContent = `${score} / ${total}`;
    $("commentaire").textContent =
      part === 1 ? "Un sans-faute ! Le professeur te confie son laboratoire." :
      part >= 0.7 ? "Très beau rangement, tu connais tes Pokémon !" :
      part >= 0.4 ? "Pas mal ! Encore un petit effort." :
      "Oups, le laboratoire est sens dessus dessous !";
    $("record-final").textContent = nouveau ? "🏆 Nouveau record !" : ancien ? `Record : ${ancien} / ${total}` : "";
    $("titre-bilan").textContent = `Ta rangée : ${stat.nom}`;
    $("bilan").replaceChildren(...rangee.map((p) => colonne(p)));
    afficher("fin");
  }

  function majInfos() {
    $("info-manche").textContent = `${Math.min(partie.i + 1, partie.total)} / ${partie.total}`;
    $("info-score").textContent = `${partie.score} pt${partie.score > 1 ? "s" : ""}`;
  }

  // ---------- affichage de la rangée ----------
  function portrait(p) {
    const div = document.createElement("div");
    div.className = "portrait";
    const img = document.createElement("img");
    img.src = window.IMAGES_POKEMON.adresse(p.id);
    img.alt = "";
    img.draggable = false;
    const nom = document.createElement("span");
    nom.textContent = p.nom;
    div.append(img, nom);
    div.dataset.id = p.id;
    return div;
  }

  function valeurCachee() {
    const b = document.createElement("b");
    b.className = "cachee";
    b.textContent = "?";
    return b;
  }

  // un Pokémon posé sur un socle, d'autant plus haut que sa statistique est forte
  function colonne(p) {
    const div = document.createElement("div");
    div.className = "colonne" + (p.juste === undefined ? "" : p.juste ? " juste" : " faux");
    div.dataset.id = p.id;
    const socle = document.createElement("b");
    socle.className = "socle";
    socle.style.setProperty("--part", p.valeur / partie.plusHaut);
    socle.textContent = p.valeur;
    div.append(portrait(p), socle);
    if (p.juste !== undefined) {
      const signe = document.createElement("i");
      signe.textContent = p.juste ? "✓" : "✗";
      signe.setAttribute("aria-label", p.juste ? "bien placé" : "mal placé");
      signe.setAttribute("role", "img");
      div.append(signe);
    }
    return div;
  }

  function placeLibre(i) {
    const r = partie.rangee;
    const b = document.createElement("button");
    b.className = "place";
    b.textContent = "+";
    b.disabled = partie.bloque;
    b.setAttribute("aria-label",
      i === 0 ? `Placer avant ${r[0].nom}` :
      i === r.length ? `Placer après ${r[i - 1].nom}` : `Placer entre ${r[i - 1].nom} et ${r[i].nom}`);
    b.addEventListener("click", () => placer(i));
    return b;
  }

  function dessiner(dernier) {
    const elements = [placeLibre(0)];
    partie.rangee.forEach((p, i) => {
      const c = colonne(p);
      if (p === dernier) c.classList.add("dernier");
      elements.push(c, placeLibre(i + 1));
    });
    $("piste").replaceChildren(...elements);
  }

  const calme = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  const trouver = (id) => $("piste").querySelector(`.colonne[data-id="${id}"]`);

  function centrer(id, comportement) {
    const c = trouver(id), zone = $("rangee");
    zone.scrollTo({
      left: c.offsetLeft + c.offsetWidth / 2 - zone.clientWidth / 2,
      behavior: calme() ? "instant" : comportement,
    });
  }

  function glisser(id, depart) {
    if (calme()) return;
    const c = trouver(id);
    c.animate([{ transform: `translateX(${depart - c.offsetLeft}px)` }, { transform: "none" }],
      { duration: 650, easing: "cubic-bezier(.3, 0, .2, 1)" });
  }

  // ---------- glisser-déposer (souris et doigt) ----------
  let prise = null;

  function viser() {
    const zone = $("rangee").getBoundingClientRect();
    let choisie = null;
    if (prise.y > zone.top - 30 && prise.y < zone.bottom + 40) {
      let mieux = Infinity;
      for (const b of $("piste").querySelectorAll(".place")) {
        const r = b.getBoundingClientRect();
        const d = Math.abs(r.left + r.width / 2 - prise.x);
        if (d < mieux) { mieux = d; choisie = b; }
      }
    }
    if (choisie !== prise.cible) {
      prise.cible?.classList.remove("visee");
      choisie?.classList.add("visee");
      prise.cible = choisie;
    }
  }

  // près d'un bord, la rangée défile toute seule
  function defiler(temps) {
    if (!prise) return;
    const zone = $("rangee").getBoundingClientRect();
    const duree = Math.min(50, temps - (prise.temps ?? temps));
    prise.temps = temps;
    if (prise.cible) {
      const sens = prise.x < zone.left + 50 ? -1 : prise.x > zone.right - 50 ? 1 : 0;
      if (sens) $("rangee").scrollLeft += sens * duree * 0.5;
      viser();
    }
    requestAnimationFrame(defiler);
  }

  function lacher(poser) {
    if (!prise) return;
    const { cible } = prise;
    prise = null;
    cible?.classList.remove("visee");
    $("nouveau").classList.remove("prise");
    $("nouveau").style.transform = "";
    if (poser && cible) placer([...$("piste").querySelectorAll(".place")].indexOf(cible));
  }

  $("nouveau").addEventListener("pointerdown", (e) => {
    if (!partie || partie.bloque || prise || e.button !== 0) return;
    prise = { id: e.pointerId, x0: e.clientX, y0: e.clientY + scrollY, x: e.clientX, y: e.clientY, cible: null };
    try { $("nouveau").setPointerCapture(e.pointerId); } catch { /* pointeur déjà relâché */ }
    $("nouveau").classList.add("prise");
    requestAnimationFrame(defiler);
  });
  $("nouveau").addEventListener("pointermove", (e) => {
    if (!prise || e.pointerId !== prise.id) return;
    prise.x = e.clientX;
    prise.y = e.clientY;
    $("nouveau").style.transform = `translate(${prise.x - prise.x0}px, ${prise.y + scrollY - prise.y0}px)`;
    viser();
  });
  $("nouveau").addEventListener("pointerup", (e) => { if (prise?.id === e.pointerId) lacher(true); });
  $("nouveau").addEventListener("pointercancel", () => lacher(false));

  // ---------- branchements ----------
  creerChoix("nombre", NOMBRES.map((n) => [String(n), n]));
  creerChoix("stat", [["aleatoire", "Aléatoire"], ...Object.entries(STATS).map(([cle, s]) => [cle, s.nom])]);
  creerChoix("difficulte", Object.entries(DIFFICULTES).map(([cle, d]) => [cle, d.nom]));
  creerChoix("formes", [["non", "Sans"], ["oui", "Avec"]]);
  creerGenerations();
  $("btn-jouer").addEventListener("click", demarrer);
  $("btn-bilan").addEventListener("click", terminer);
  $("btn-rejouer").addEventListener("click", demarrer);
  $("btn-accueil").addEventListener("click", accueil);
  $("btn-quitter").addEventListener("click", () => { lacher(false); accueil(); });

  accueil();
})();
