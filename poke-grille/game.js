(() => {
  "use strict";

  // ---------- réglages ----------
  // Changer COTE, les nombres de réponses ou le mélange des conditions change aussi la grille du jour.
  const CLE = "pokeGrille.";        // début des noms dans le stockage du navigateur
  const COTE = 3;                   // lignes et colonnes
  const ERREURS_MAX = 2;            // à la 2e erreur dans une case, elle est perdue
  const REPONSES_MIN = 4;           // chaque case a au moins ce nombre de réponses
  const REPONSES_FACILE = 12;       // une case est « facile » à partir de ce nombre de réponses
  const CASES_FACILES = 5;          // nombre minimum de cases faciles par grille
  const NB_SUGGESTIONS = 8;         // noms proposés pendant la saisie

  const $ = (id) => document.getElementById(id);
  const NB_CASES = COTE * COTE;
  let partie = null;                // grille affichée
  let ouverte = -1;                 // case dont la fenêtre est ouverte

  // ---------- Pokémon ----------
  // « Évoli » et « evoli » doivent donner la même chose
  const simplifier = (texte) => texte.replace("♀", "f").replace("♂", "m").toLowerCase()
    .replaceAll("œ", "oe").normalize("NFD").replace(/[^a-z0-9]/g, "");

  const POKEMON = Object.entries(window.POKEMON_INFOS).map(([n, infos]) => {
    const id = Number(n), nom = window.POKEMON_NOMS[id];
    return { ...infos, id, espece: id, nom, stats: window.POKEMON_STATS[id], mega: false };
  });
  const parId = new Map(POKEMON.map((p) => [p.id, p]));
  for (const f of Object.values(window.POKEMON_FORMES)) if (f.nom.startsWith("Méga-")) parId.get(f.de).mega = true;

  // Une forme régionale compte comme un Pokémon à part : Feunard d'Alola est Glace et Fée, 7e génération.
  // Le joueur, lui, choisit seulement « Feunard » : il suffit qu'une de ses formes aille avec les deux conditions.
  const FORMES = [...POKEMON, ...Object.entries(window.POKEMON_REGIONALES).map(([n, infos]) => ({ ...infos, id: Number(n), mega: false }))];
  for (const f of FORMES) f.total = f.stats.reduce((a, b) => a + b, 0);
  for (const p of POKEMON) {
    p.formes = FORMES.filter((f) => f.espece === p.id);   // la forme normale est en premier
    p.simples = p.formes.map((f) => simplifier(f.nom));
  }

  const CONDITIONS = window.CONDITIONS.map((c) => ({ ...c, formes: new Set(FORMES.filter(c.test)) }));
  const communs = (a, b) => [...a.formes].filter((f) => b.formes.has(f));

  // ---------- fabrication d'une grille ----------
  // hasard qui donne toujours la même suite pour le même texte : tout le monde a la même grille du jour
  function hasardFixe(texte) {
    let a = 2166136261;
    for (const c of texte) a = Math.imul(a ^ c.charCodeAt(0), 16777619);
    return () => {
      a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function melanger(liste, hasard) {
    const l = liste.slice();
    for (let i = l.length - 1; i > 0; i--) {
      const j = Math.floor(hasard() * (i + 1));
      [l[i], l[j]] = [l[j], l[i]];
    }
    return l;
  }

  // 2 ou 3 types, 1 ou 2 générations, et le reste pris dans des groupes tous différents
  function tirerConditions(hasard) {
    const melange = melanger(CONDITIONS, hasard);
    const choix = melange.filter((c) => c.groupe === "type").slice(0, hasard() < 0.5 ? 2 : 3);
    choix.push(...melange.filter((c) => c.groupe === "gen").slice(0, hasard() < 0.6 ? 1 : 2));
    for (const c of melange) {
      if (choix.length === COTE * 2) break;
      if (c.groupe !== "type" && c.groupe !== "gen" && !choix.some((x) => x.groupe === c.groupe)) choix.push(c);
    }
    return melanger(choix, hasard);
  }

  // peut-on remplir toutes les cases sans utiliser deux fois le même Pokémon ?
  function possible(reponses) {
    const prisPar = new Map();
    const placer = (i, vus) => reponses[i].some((id) => {
      if (vus.has(id)) return false;
      vus.add(id);
      if (prisPar.has(id) && !placer(prisPar.get(id), vus)) return false;
      prisPar.set(id, i);
      return true;
    });
    return reponses.every((_, i) => placer(i, new Set()));
  }

  function creerGrille(graine) {
    const hasard = hasardFixe(graine);
    for (;;) {
      const c = tirerConditions(hasard);
      const lignes = c.slice(0, COTE), colonnes = c.slice(COTE);
      const reponses = [];
      const ok = lignes.every((l) => colonnes.every((k) => {
        const formes = communs(l, k);
        const r = [...new Set(formes.map((f) => f.espece))];
        reponses.push(r);
        // si toute une condition est contenue dans l'autre, la case n'a pas d'intérêt
        return r.length >= REPONSES_MIN && formes.length < Math.min(l.formes.size, k.formes.size);
      }));
      if (ok && reponses.filter((r) => r.length >= REPONSES_FACILE).length >= CASES_FACILES && possible(reponses)) {
        return { lignes, colonnes, reponses };
      }
    }
  }

  // ---------- son ----------
  const sonCri = window.SON.creer();
  function crier(p) {
    // presque toutes les formes régionales ont le cri du Pokémon d'origine, donc pas de fichier à elles
    const id = window.POKEMON_FORMES[p.id]?.cri ? p.id : p.espece;
    sonCri.src = `../commun/pokemon/cris/${id}.mp3`;
    sonCri.play().catch(() => { /* son bloqué ou introuvable : le jeu continue sans */ });
  }
  window.SON.essai = () => crier(parId.get(25));

  // ---------- stockage ----------
  function lire(nom) {
    try { return JSON.parse(localStorage.getItem(CLE + nom)); } catch { return null; }
  }
  function ecrire(nom, v) {
    try { localStorage.setItem(CLE + nom, JSON.stringify(v)); } catch { /* stockage indisponible : tant pis */ }
  }

  // ---------- jours ----------
  const cleJour = (d) => [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, "0")).join("-");
  const aujourdhui = () => cleJour(new Date());
  function veille(jour) {
    const [a, m, j] = jour.split("-").map(Number);
    return cleJour(new Date(a, m - 1, j - 1));
  }
  function dateLisible(jour) {
    const [a, m, j] = jour.split("-").map(Number);
    return new Date(a, m - 1, j).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  }

  // ---------- partie ----------
  const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? "s" : ""}`;
  const score = (p) => p.cases.filter(Boolean).length;
  const perdue = (p, i) => !p.cases[i] && p.rates[i].length >= ERREURS_MAX;
  const complete = (p) => p.cases.every((id, i) => id || perdue(p, i));
  const signature = (g) => [...g.lignes, ...g.colonnes].map((c) => c.id).join(" ");

  // mode : « jour » ou « libre ». La grille n'est pas enregistrée : on la recalcule à partir de la graine.
  function nouvelle(mode, graine) {
    const grille = creerGrille(graine);
    return {
      mode, graine, grille, finie: false,
      cases: Array(NB_CASES).fill(0),                      // numéro du Pokémon trouvé, ou 0
      rates: Array.from({ length: NB_CASES }, () => []),   // mauvaises réponses de chaque case
    };
  }
  function sauver() {
    const { mode, graine, grille, finie, cases, rates } = partie;
    ecrire(mode, { graine, signature: signature(grille), finie, cases, rates });
  }
  function reprendre(mode) {
    const s = lire(mode);
    if (!s?.graine || (mode === "jour" && s.graine !== aujourdhui())) return null;
    const p = nouvelle(mode, s.graine);
    // les conditions du jeu ont changé depuis : les anciennes réponses n'ont plus de sens
    if (signature(p.grille) !== s.signature) return null;
    return Object.assign(p, { finie: s.finie, cases: s.cases, rates: s.rates });
  }

  function jouer(mode) {
    const ancienne = reprendre(mode);
    partie = ancienne && (mode === "jour" || !ancienne.finie) ? ancienne
      : nouvelle(mode, mode === "jour" ? aujourdhui() : "libre " + Math.random());
    sauver();
    installer();
    ecrireTexte("message", partie.finie ? commentaire() : "Touche une case pour proposer un Pokémon.");
    ecrireTexte("record-final", partie.finie ? texteBilan(mode) : "");
    $("correction").replaceChildren();
    afficher("jeu");
  }

  function finir() {
    partie.finie = true;
    const { mode, graine } = partie;
    const b = lire("bilan." + mode) ?? { record: 0, parfaites: 0, serie: 0, dernier: "" };
    const n = score(partie);
    const nouveau = n > b.record;
    b.record = Math.max(b.record, n);
    if (n === NB_CASES) b.parfaites++;
    if (mode === "jour") {
      b.serie = b.dernier === veille(graine) ? b.serie + 1 : 1;
      b.dernier = graine;
    }
    ecrire("bilan." + mode, b);
    sauver();
    maj();
    ecrireTexte("message", commentaire());
    ecrireTexte("record-final", nouveau ? "🏆 " + texteBilan(mode).replace("Record", "Nouveau record") : texteBilan(mode));
  }

  function commentaire() {
    const n = score(partie);
    const avis =
      n === NB_CASES ? "Grille parfaite, chapeau !" :
      n >= 7 ? "Il s'en est fallu de peu !" :
      n >= 4 ? "Jolie grille." :
      n > 0 ? "Elle était coriace." : "Page blanche aujourd'hui...";
    return `${avis} Touche une case pour voir toutes ses réponses.`;
  }

  function texteBilan(mode) {
    const b = lire("bilan." + mode);
    if (!b) return "";
    const morceaux = [`Record : ${b.record} / ${NB_CASES}`];
    if (b.parfaites) morceaux.push(pluriel(b.parfaites, "grille") + (b.parfaites > 1 ? " parfaites" : " parfaite"));
    // la série tient encore si la dernière grille finie est celle d'aujourd'hui ou d'hier
    if (mode === "jour" && (b.dernier === aujourdhui() || b.dernier === veille(aujourdhui()))) {
      morceaux.push(`série de ${pluriel(b.serie, "jour")}`);
    }
    return morceaux.join(" · ");
  }

  // ---------- affichage ----------
  function afficher(nom) {
    document.querySelectorAll(".ecran").forEach((e) => { e.hidden = e.id !== "ecran-" + nom; });
    $("btn-quitter").hidden = nom !== "jeu";
    window.scrollTo(0, 0);
  }

  function element(balise, classe, texte = "") {
    const e = document.createElement(balise);
    e.className = classe;
    e.textContent = texte;
    return e;
  }

  // garde les « ! », « : » et « / » collés au mot d'avant, même en fin de ligne
  const coller = (texte) => texte.replace(/ ([!?:»/+])/g, "\u00a0$1").replace(/([«/]) /g, "$1\u00a0");
  function ecrireTexte(id, texte) {
    $(id).textContent = coller(texte);
  }

  function etat(mode) {
    const p = reprendre(mode);
    if (mode === "libre") return p && !p.finie ? `À reprendre : ${score(p)} / ${NB_CASES}` : "Autant de grilles que tu veux";
    return !p ? "La même pour tout le monde"
      : p.finie ? `Terminée : ${score(p)} / ${NB_CASES}. Revoir`
      : `En cours : ${score(p)} / ${NB_CASES}`;
  }

  function accueil() {
    partie = null;
    sonCri.pause();
    $("date-du-jour").textContent = dateLisible(aujourdhui());
    $("etat-jour").textContent = etat("jour");
    $("etat-libre").textContent = etat("libre");
    ecrireTexte("record", texteBilan("jour"));
    afficher("accueil");
  }

  function etiquette(condition, classe) {
    const e = element("div", "etiquette " + classe);
    if (condition.couleur) {
      e.classList.add("type");
      e.style.setProperty("--couleur", condition.couleur);
    }
    e.append(element("strong", "", condition.nom));
    if (condition.detail) e.append(element("span", "", condition.detail));
    return e;
  }

  function installer() {
    const { lignes, colonnes } = partie.grille;
    const zone = $("grille");
    zone.replaceChildren(element("div", "coin"), ...colonnes.map((c) => etiquette(c, "colonne")));
    lignes.forEach((l, i) => {
      zone.append(etiquette(l, "rang"));
      colonnes.forEach((_, j) => {
        const b = element("button", "case");
        b.type = "button";
        b.addEventListener("click", () => ouvrir(i * COTE + j));
        zone.append(b);
      });
    });
    $("titre-grille").textContent = partie.mode === "jour" ? dateLisible(partie.graine) : "Entraînement";
    maj();
  }

  const casesAffichees = () => [...$("grille").querySelectorAll(".case")];
  const conditionsDe = (i) => [partie.grille.lignes[Math.floor(i / COTE)], partie.grille.colonnes[i % COTE]];
  const titreCase = (i) => conditionsDe(i).map((c) => c.nom).join(" + ");

  // la forme d'un Pokémon qui va dans la case i (rien si aucune ne va)
  function formePour(i, p) {
    const [l, c] = conditionsDe(i);
    return p.formes.find((f) => l.formes.has(f) && c.formes.has(f));
  }

  // Ce qui n'allait pas dans une mauvaise réponse : les vraies infos du Pokémon, en face des deux conditions de la case.
  // Avec des formes régionales, il y a un bloc par forme, sauf si elles disent toutes la même chose.
  function correction(i, p) {
    const blocs = new Map();
    for (const f of p.formes) {
      const infos = new Map();      // deux conditions sur le type donnent une seule ligne
      for (const c of conditionsDe(i)) {
        const texte = c.info(f);
        infos.set(texte, c.formes.has(f) && infos.get(texte) !== false);
      }
      const cle = JSON.stringify([...infos]);
      if (!blocs.has(cle)) blocs.set(cle, { nom: f.nom, infos });
    }
    const textes = element("div", "textes");
    for (const { nom, infos } of blocs.values()) {
      textes.append(element("strong", "", nom));
      for (const [texte, ok] of infos) {
        const ligne = element("span", ok ? "bon" : "mauvais", coller(texte));
        const signe = element("b", "", ok ? "✓" : "✕");
        signe.setAttribute("role", "img");
        signe.setAttribute("aria-label", ok ? "Bon :" : "Mauvais :");
        ligne.prepend(signe);
        textes.append(ligne);
      }
    }
    const carte = element("div", "correction");
    carte.append(image(p), textes);
    return carte;
  }
  const corrections = (i) => partie.rates[i].map((id) => correction(i, parId.get(id)));

  function maj() {
    casesAffichees().forEach((b, i) => {
      const p = partie.cases[i] ? formePour(i, parId.get(partie.cases[i])) : null;
      const rates = partie.rates[i].length;
      b.classList.toggle("trouvee", Boolean(p));
      const fermee = partie.finie || perdue(partie, i);
      b.classList.toggle("manquee", fermee && !p);
      b.disabled = Boolean(p) && !partie.finie;
      b.setAttribute("aria-label", `${titreCase(i)} : ${p ? p.nom : partie.finie ? "pas trouvé" : fermee ? "perdue, voir tes erreurs" : "à trouver"}`);
      if (p) {
        // ne pas recréer une image déjà là : elle clignoterait
        if (!b.querySelector("img")) b.replaceChildren(image(p), element("span", "nom", p.nom));
      } else {
        b.replaceChildren(element("span", "signe", partie.finie ? "Voir" : fermee ? "Perdue" : "+"));
        if (rates) b.append(element("span", "rates", "✕".repeat(rates)));
      }
    });
    $("info-score").textContent = `${score(partie)} / ${NB_CASES}`;
    const erreurs = partie.rates.flat().length;
    $("info-erreurs").textContent = erreurs;
    $("mot-erreurs").textContent = erreurs > 1 ? "erreurs" : "erreur";
    $("btn-abandon").hidden = partie.finie;
    $("fin").hidden = !partie.finie;
    $("btn-rejouer").textContent = partie.mode === "jour" ? "S'entraîner" : "Nouvelle grille";
  }

  function image(p) {
    const img = document.createElement("img");
    img.src = window.IMAGES_POKEMON.adresse(p.id);
    img.alt = "";
    img.loading = "lazy";
    return img;
  }

  // ---------- fenêtre d'une case ----------
  function ouvrir(i) {
    ouverte = i;
    const possibles = partie.grille.reponses[i];
    ecrireTexte("fenetre-titre", titreCase(i));
    const fermee = partie.finie || perdue(partie, i);
    const reste = ERREURS_MAX - partie.rates[i].length;
    ecrireTexte("fenetre-info", !partie.finie && fermee ? "Case perdue. Tu verras ses réponses à la fin de la grille."
      : pluriel(possibles.length, "réponse") + (possibles.length > 1 ? " possibles" : " possible")
        + (partie.finie ? "" : reste > 1 ? `. Case perdue à la ${ERREURS_MAX}e erreur.` : ". Dernière chance !"));
    $("forme").hidden = fermee;
    $("saisie").value = "";
    if (partie.finie) {
      $("liste").replaceChildren(...corrections(i), ...possibles.map((id) => {
        const d = element("div", "choix" + (id === partie.cases[i] ? " mien" : ""));
        const f = formePour(i, parId.get(id));
        d.append(image(f), element("span", "", f.nom));
        return d;
      }));
    } else majListe();
    $("fenetre").showModal();
    $("liste").scrollTop = 0;
    if (!fermee) $("saisie").focus();
  }

  // pourquoi ce Pokémon ne peut pas être proposé ici (rien si tout va bien)
  function refus(p) {
    return partie.cases.includes(p.id) ? "déjà placé" : partie.rates[ouverte].includes(p.id) ? "déjà essayé ici" : "";
  }

  function chercher() {
    const t = simplifier($("saisie").value);
    if (!t) return [];
    // on peut aussi taper « Feunard d'Alola »
    const note = (p) => (p.simples.includes(t) ? 0 : p.simples[0].startsWith(t) ? 1 : 2);
    return POKEMON.filter((p) => p.simples.some((s) => s.includes(t))).sort((a, b) => note(a) - note(b)).slice(0, NB_SUGGESTIONS);
  }

  function majListe() {
    if (!simplifier($("saisie").value)) {      // rien de tapé : on rappelle les erreurs déjà faites ici
      $("liste").replaceChildren(...corrections(ouverte));
      return;
    }
    const trouves = chercher();
    $("liste").replaceChildren(...trouves.map((p) => {
      const b = element("button", "choix");
      b.type = "button";
      b.append(image(p), element("span", "", p.nom));
      const non = refus(p);
      if (non) {
        b.disabled = true;
        b.append(element("small", "", non));
      }
      b.addEventListener("click", () => proposer(p));
      return b;
    }));
    if (!trouves.length) $("liste").textContent = "Aucun Pokémon ne porte ce nom.";
  }

  function proposer(p) {
    if (partie.finie || perdue(partie, ouverte) || refus(p)) return;
    const i = ouverte;
    const forme = formePour(i, p);
    const juste = Boolean(forme);
    if (juste) {
      partie.cases[i] = p.id;
      crier(forme);
    } else partie.rates[i].push(p.id);
    $("fenetre").close();
    const ratees = conditionsDe(i).filter((c) => !p.formes.some((f) => c.formes.has(f))).map((c) => `« ${c.nom} »`);
    $("correction").replaceChildren(...(juste ? [] : [correction(i, p)]));
    const resultat = juste ? `Oui, ${forme.nom} !`
      : ratees.length ? `Raté : ${p.nom} ne va pas avec ${ratees.join(" ni ")}.`
      : `Raté : aucune forme de ${p.nom} ne va avec les deux conditions à la fois.`;
    if (complete(partie)) {
      finir();
      ecrireTexte("message", `${resultat} ${commentaire()}`);
    } else {
      sauver();
      maj();
      ecrireTexte("message", resultat + (juste ? "" : perdue(partie, i) ? " Case perdue." : " Encore une chance pour cette case."));
    }
    const b = casesAffichees()[i];
    b.classList.remove("juste", "faux");
    void b.offsetWidth;             // relance l'animation même deux fois de suite
    b.classList.add(juste ? "juste" : "faux");
  }

  // ---------- branchements ----------
  $("regle-erreurs").textContent = ERREURS_MAX;
  $("btn-jour").addEventListener("click", () => jouer("jour"));
  $("btn-libre").addEventListener("click", () => jouer("libre"));
  $("btn-rejouer").addEventListener("click", () => jouer("libre"));
  $("btn-accueil").addEventListener("click", accueil);
  $("btn-quitter").addEventListener("click", accueil);
  $("btn-abandon").addEventListener("click", () => {
    if (window.confirm("Terminer cette grille et voir les réponses ?")) finir();
  });
  $("btn-fermer").addEventListener("click", () => $("fenetre").close());
  // un clic à côté de la fenêtre la ferme
  $("fenetre").addEventListener("click", (e) => { if (e.target === $("fenetre")) $("fenetre").close(); });
  $("saisie").addEventListener("input", majListe);
  // Entrée ne valide que s'il n'y a pas de doute : une erreur peut faire perdre la case
  $("forme").addEventListener("submit", (e) => {
    e.preventDefault();
    const trouves = chercher();
    const t = simplifier($("saisie").value);
    const choix = trouves.length === 1 ? trouves[0] : trouves.find((p) => p.simples.includes(t));
    if (choix) proposer(choix);
  });

  accueil();
})();
