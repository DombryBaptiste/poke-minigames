(() => {
  "use strict";

  // ---------- réglages ----------
  const CLE = "pokeMine.";          // début des noms dans le stockage du navigateur
  const COTE = 9;                   // nombre de blocs par ligne et par colonne
  const POINTS_MAX = 1000;          // points en jeu au premier coup, qui est gratuit
  const RESTE = 0.78;               // part des points gardée à chaque coup suivant (0.85 = plus généreux)
  const COUPS_MAX = 10;             // solidité de la pioche
  const DIAGONALES = true;          // false : les blocs en diagonale d'un trou peuvent être cassés
  const MANCHES = [3, 5, 10];       // choix possibles pour le nombre de galeries
  const NB_SUGGESTIONS = 6;         // noms proposés pendant la saisie (6 : Motisma et ses 5 formes)
  const FORMES_EN_DOUBLE = [10326]; // Méga-Mistigrix Femelle : même image que le mâle, impossible à deviner
  const RENOMMER = { 10314: "Méga-Mistigrix" };

  const COMMUN = "../commun/pokemon/";
  const $ = (id) => document.getElementById(id);
  const calme = matchMedia("(prefers-reduced-motion: reduce)");
  const souris = matchMedia("(hover: hover) and (pointer: fine)");
  const reglages = { manches: 5, gens: [0, 1, 2] };
  let partie = null;
  let manche = null;

  // points gagnés si le Pokémon est trouvé après n coups : 1000, 780, 610, 470...
  const points = (n) => Math.round(POINTS_MAX * RESTE ** (n - 1) / 10) * 10;

  // Tous les Pokémon à retrouver. « de » est le Pokémon d'origine : une forme suit sa génération et,
  // si elle n'a pas de cri à elle, prend son cri.
  const POKEMON = Object.entries(window.POKEMON_NOMS).map(([id, nom]) => ({ id: Number(id), de: Number(id), nom, cri: Number(id) }));
  const FORMES = { ...window.POKEMON_FORMES };
  for (const [id, r] of Object.entries(window.POKEMON_REGIONALES)) FORMES[id] ??= { nom: r.nom, de: r.espece, cri: false };
  for (const [cle, f] of Object.entries(FORMES)) {
    const id = Number(cle);
    if (!FORMES_EN_DOUBLE.includes(id)) POKEMON.push({ id, de: f.de, nom: RENOMMER[id] || f.nom, cri: f.cri ? id : f.de });
  }

  // les formes n'ont pas de grande image
  const imageDuMur = (p) => p.id === p.de ? window.IMAGES_POKEMON.grande(p.id) : window.IMAGES_POKEMON.adresse(p.id);

  // ---------- utilitaires ----------
  function melanger(liste) {
    const l = liste.slice();
    for (let i = l.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [l[i], l[j]] = [l[j], l[i]];
    }
    return l;
  }
  const hasard = (min, max) => min + Math.random() * (max - min);
  const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? "s" : ""}`;

  // « Évoli » et « evoli » doivent donner la même chose
  const simplifier = (texte) => texte.replace("♀", "f").replace("♂", "m").toLowerCase()
    .replaceAll("œ", "oe").normalize("NFD").replace(/[^a-z0-9]/g, "");

  function afficher(nom) {
    document.querySelectorAll(".ecran").forEach((e) => { e.hidden = e.id !== "ecran-" + nom; });
    $("infos-partie").hidden = nom !== "jeu";
    window.scrollTo(0, 0);
  }

  function lire(nom) {
    try { return localStorage.getItem(CLE + nom); } catch { return null; }
  }
  function ecrire(nom, v) {
    try { localStorage.setItem(CLE + nom, String(v)); } catch { /* stockage indisponible : tant pis */ }
  }
  // un record par combinaison de réglages, sinon ils ne seraient pas comparables
  const cleRecord = () => `record.10coups.${reglages.manches}.${reglages.gens.join("")}`;
  // Plus rien à casser : pioche cassée, ou tous les blocs restants touchent un trou (possible dès 9 trous).
  const muraille = () => !$("blocs").querySelector(".bloc:not(.trou, .bloque)");
  const dernierCoup = () => manche.trous.size >= COUPS_MAX || muraille();
  const lireRecord = () => Number(lire(cleRecord())) || 0;

  // ---------- son ----------
  const sonPioche = window.SON.creer();
  const sonCri = window.SON.creer();

  // fabrique le bruit de la pioche : un claquement et un choc sourd (fichier WAV créé dans la page)
  function bruitDePioche() {
    const freq = 22050, n = Math.floor(freq * 0.22);
    const vue = new DataView(new ArrayBuffer(44 + n * 2));
    const mot = (o, t) => [...t].forEach((c, i) => vue.setUint8(o + i, c.charCodeAt(0)));
    mot(0, "RIFF"); vue.setUint32(4, 36 + n * 2, true); mot(8, "WAVEfmt ");
    vue.setUint32(16, 16, true); vue.setUint16(20, 1, true); vue.setUint16(22, 1, true);
    vue.setUint32(24, freq, true); vue.setUint32(28, freq * 2, true);
    vue.setUint16(32, 2, true); vue.setUint16(34, 16, true);
    mot(36, "data"); vue.setUint32(40, n * 2, true);
    for (let i = 0; i < n; i++) {
      const t = i / freq;
      const v = hasard(-1, 1) * Math.exp(-t * 45) * 0.5
        + Math.sin(2 * Math.PI * 120 * t) * Math.exp(-t * 22) * 0.35
        + Math.sin(2 * Math.PI * 1900 * t) * Math.exp(-t * 60) * 0.15;
      vue.setInt16(44 + i * 2, v * 32000, true);
    }
    return URL.createObjectURL(new Blob([vue], { type: "audio/wav" }));
  }
  sonPioche.src = bruitDePioche();

  function jouer(audio) {
    audio.currentTime = 0;
    audio.play().catch(() => { /* son bloqué ou introuvable : le jeu continue sans */ });
  }
  function crier(id) {
    sonCri.src = `${COMMUN}cris/${id}.mp3`;
    jouer(sonCri);
  }
  window.SON.essai = () => jouer(sonPioche);

  // ---------- accueil ----------
  function creerChoix(zone, type, textes, coche, action) {
    $(zone).replaceChildren(...textes.map((texte, i) => {
      const label = document.createElement("label");
      const input = document.createElement("input");
      input.type = type;
      input.name = zone;
      input.checked = coche(i);
      input.addEventListener("change", () => action(i, input.checked));
      const span = document.createElement("span");
      span.textContent = texte;
      label.append(input, span);
      return label;
    }));
  }

  function changerGens(gens) {
    reglages.gens = gens.sort((a, b) => a - b);
    ecrire("gens", gens.join(","));
    majAccueil();
  }

  function majAccueil() {
    const toutes = reglages.gens.length === window.GENERATIONS.length;
    [...$("choix-gens").querySelectorAll("input")].forEach((e, i) => { e.checked = reglages.gens.includes(i); });
    $("btn-toutes").textContent = toutes ? "Tout enlever" : "Tout choisir";
    const vide = !reglages.gens.length;
    $("btn-jouer").disabled = vide;
    const r = vide ? 0 : lireRecord();
    $("record").textContent = vide ? "Choisis au moins une région pour jouer."
      : r ? `🏆 Record avec ces réglages : ${r} / ${reglages.manches * POINTS_MAX}` : "";
  }

  function accueil() {
    partie = manche = null;
    sonCri.pause();
    majAccueil();
    afficher("accueil");
  }

  function preparerAccueil() {
    const m = Number(lire("manches"));
    if (MANCHES.includes(m)) reglages.manches = m;
    const g = (lire("gens") || "").split(",").filter(Boolean).map(Number).filter((i) => window.GENERATIONS[i]);
    if (g.length) reglages.gens = g;
    creerChoix("choix-gens", "checkbox", window.GENERATIONS.map((x) => x.nom), () => false, (i, oui) =>
      changerGens(oui ? [...reglages.gens, i] : reglages.gens.filter((x) => x !== i)));
    creerChoix("choix-manches", "radio", MANCHES, (i) => MANCHES[i] === reglages.manches, (i) => {
      reglages.manches = MANCHES[i];
      ecrire("manches", MANCHES[i]);
      majAccueil();
    });
    $("btn-toutes").addEventListener("click", () => changerGens(
      reglages.gens.length === window.GENERATIONS.length ? [] : window.GENERATIONS.map((_, i) => i)));
    $("regle-max").textContent = POINTS_MAX;
    $("regle-coups").textContent = COUPS_MAX;
  }

  // ---------- partie ----------
  function demarrer() {
    const liste = reglages.gens.flatMap((i) => {
      const { de, a } = window.GENERATIONS[i];
      return POKEMON.filter((p) => p.de >= de && p.de <= a);
    });
    for (const p of liste) p.simple = simplifier(p.nom);
    partie = { liste, tires: melanger(liste).slice(0, reglages.manches), i: 0, score: 0, resultats: [] };
    afficher("jeu");
    lancerManche();
  }

  function lancerManche() {
    // proposition : le joueur a creusé et n'a pas encore proposé de nom pour ce coup
    const m = manche = { pokemon: partie.tires[partie.i], trous: new Set(), essais: [], proposition: false, finie: false, prete: false };
    sonCri.pause();
    $("mur").classList.remove("ouvert");
    $("blocs").replaceChildren(...Array.from({ length: COTE * COTE }, (_, i) => creerBloc(i)));
    $("eclats").replaceChildren();
    $("saisie").value = "";
    $("btn-suivant").hidden = true;
    $("btn-abandon").hidden = $("forme").hidden = false;
    $("message").textContent = "Un instant, on éclaire la galerie...";

    // on attend l'image : sinon un trou pourrait sembler vide à tort
    const img = $("cache");
    img.onload = () => {
      if (manche !== m) return;
      m.prete = true;
      $("message").textContent = "Choisis un bloc : le premier coup est gratuit !";
    };
    img.onerror = () => {
      if (manche !== m) return;
      // grande image absente : on se contente de la petite
      const petite = window.IMAGES_POKEMON.adresse(m.pokemon.id);
      if (img.src !== petite) img.src = petite;
      else $("message").textContent = "L'image ne charge pas. Vérifie ta connexion, puis quitte et relance.";
    };
    img.src = imageDuMur(m.pokemon);
    majJeu();
    const suite = partie.tires[partie.i + 1];
    if (suite) new Image().src = imageDuMur(suite);
  }

  function majJeu() {
    const n = manche.trous.size;
    $("info-manche").textContent = `Galerie ${partie.i + 1} / ${partie.tires.length}`;
    $("info-score").textContent = `${partie.score} pts`;
    $("enjeu").textContent = points(Math.max(n, 1));
    $("prochain").textContent =
      n === 0 ? "Premier coup gratuit" :
      n >= COUPS_MAX ? "Pioche cassée !" :
      muraille() ? "Tout est bloqué !" : `Prochain coup : −${points(n) - points(n + 1)}`;
    $("usure").setAttribute("aria-label", `Pioche : encore ${pluriel(COUPS_MAX - n, "coup")}`);
    $("usure").dataset.texte = `Pioche : ${COUPS_MAX - n} / ${COUPS_MAX}`;
    $("usure-barre").style.width = `${100 * (COUPS_MAX - n) / COUPS_MAX}%`;
    $("saisie").disabled = !manche.proposition;
    $("essais").replaceChildren(...manche.essais.map((p) => {
      const s = document.createElement("s");
      s.textContent = p.nom;
      return s;
    }));
    majSuggestions();
  }

  // ---------- creuser ----------
  function creerBloc(i) {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "bloc";
    b.tabIndex = i ? -1 : 0;        // au clavier : Tab entre dans le mur, puis les flèches
    const ligne = Math.floor(i / COTE);
    b.setAttribute("aria-label", `Bloc ligne ${ligne + 1}, colonne ${i % COTE + 1}`);
    // roche de plus en plus sombre vers le bas, avec des facettes au hasard
    b.style.setProperty("--teinte", `hsl(${215 + ligne * 5} ${14 + ligne}% ${58 - ligne * 2.6 + hasard(-3, 3)}%)`);
    b.style.setProperty("--angle", `${hasard(0, 360)}deg`);
    b.style.setProperty("--x", `${hasard(30, 70)}%`);
    b.style.setProperty("--y", `${hasard(30, 70)}%`);
    b.addEventListener("click", () => creuser(i));
    return b;
  }

  function voisins(i) {
    const l = Math.floor(i / COTE), c = i % COTE, liste = [];
    for (let dl = -1; dl <= 1; dl++) for (let dc = -1; dc <= 1; dc++) {
      if ((!dl && !dc) || (dl && dc && !DIAGONALES)) continue;
      if (l + dl >= 0 && l + dl < COTE && c + dc >= 0 && c + dc < COTE) liste.push((l + dl) * COTE + c + dc);
    }
    return liste;
  }

  function creuser(i) {
    if (!manche.prete || manche.finie || manche.trous.has(i)) return;
    const bloc = $("blocs").children[i];
    if (dernierCoup()) {
      $("message").textContent = "Tu ne peux plus creuser : fais ta dernière proposition !";
      return;
    }
    if (bloc.classList.contains("bloque")) {
      $("message").textContent = "Ce bloc touche un trou : il est bloqué. Creuse plus loin !";
      if (!calme.matches) bloc.animate({ translate: ["0", "-4px", "4px", "-2px", "0"] }, 220);
      return;
    }
    manche.trous.add(i);
    manche.proposition = true;
    bloc.classList.add("trou");
    bloc.setAttribute("aria-label", bloc.getAttribute("aria-label") + ", cassé");
    for (const v of voisins(i)) {
      const b = $("blocs").children[v];
      if (b.classList.contains("bloque")) continue;
      b.classList.add("bloque");
      b.setAttribute("aria-label", b.getAttribute("aria-label") + ", bloqué");
    }
    jouer(sonPioche);
    animerCoup(i);
    $("message").textContent = manche.trous.size >= COUPS_MAX
      ? "Crac, pioche cassée ! Dernière proposition."
      : dernierCoup() ? "Plus de bloc à casser ! Dernière proposition." : "Une idée ? Sinon, creuse encore.";
    $("saisie").value = "";
    majJeu();
    // pas sur téléphone : le clavier cacherait le mur à chaque coup
    if (souris.matches) $("saisie").focus({ preventScroll: true });
  }

  function animerCoup(i) {
    if (calme.matches) return;
    const zone = $("eclats");
    const x = (i % COTE + 0.5) / COTE * 100, y = (Math.floor(i / COTE) + 0.5) / COTE * 100;
    const ajouter = (classe, images, options) => {
      const e = document.createElement("span");
      e.className = classe;
      e.style.left = x + "%";
      e.style.top = y + "%";
      zone.append(e);
      e.animate(images, options).onfinish = () => e.remove();
    };
    ajouter("coup", [
      { rotate: "50deg", opacity: 1 }, { rotate: "-8deg", opacity: 1, offset: 0.35 },
      { rotate: "0deg", opacity: 1, offset: 0.75 }, { rotate: "0deg", opacity: 0 },
    ], { duration: 340, easing: "ease-in" });
    for (let k = 0; k < 9; k++) {
      const dx = hasard(-70, 70), dy = hasard(-60, 10);
      ajouter("eclat", [
        { translate: "0 0", rotate: "0deg", opacity: 1 },
        { translate: `${dx}px ${dy}px`, rotate: "160deg", opacity: 1, offset: 0.45 },
        { translate: `${dx * 1.4}px ${dy + 110}px`, rotate: "320deg", opacity: 0 },
      ], { duration: hasard(450, 750), easing: "ease-out" });
    }
  }

  // ---------- proposer un nom ----------
  function chercher(texte) {
    const t = simplifier(texte);
    if (!t) return [];
    const note = (p) => (p.simple === t ? 0 : p.simple.startsWith(t) ? 1 : 2);
    return partie.liste.filter((p) => p.simple.includes(t) && !manche.essais.includes(p))
      .sort((a, b) => note(a) - note(b)).slice(0, NB_SUGGESTIONS);
  }

  function majSuggestions() {
    const texte = $("saisie").value;
    const trouves = manche.proposition ? chercher(texte) : [];
    $("suggestions").replaceChildren(...trouves.map((p) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = p.nom;
      b.addEventListener("click", () => proposer(p));
      return b;
    }));
    if (!trouves.length && manche.proposition && simplifier(texte)) {
      $("suggestions").textContent = "Aucun Pokémon de ce nom dans tes régions.";
    }
  }

  function proposer(p) {
    if (!manche.proposition || manche.finie) return;
    manche.proposition = false;
    if (p === manche.pokemon) { finirManche(true); return; }
    manche.essais.push(p);
    $("saisie").value = "";
    if (dernierCoup()) { finirManche(false); return; }
    $("message").textContent = `Non, ce n'est pas ${p.nom}. Creuse encore !`;
    majJeu();
  }

  function finirManche(trouve) {
    if (manche.finie) return;
    manche.finie = true;
    manche.proposition = false;
    const { pokemon, trous } = manche;
    const gain = trouve ? points(trous.size) : 0;
    partie.score += gain;
    partie.resultats.push({ pokemon, coups: trous.size, gain });
    majJeu();
    $("enjeu").textContent = gain;
    $("prochain").textContent = trouve ? "Gagnés !" : "Perdus...";
    $("message").textContent = trouve
      ? `Bravo, c'est ${pokemon.nom} ! Trouvé en ${pluriel(trous.size, "coup")}.` : `C'était ${pokemon.nom}.`;
    // le reste du mur s'écroule, en commençant par le haut
    [...$("blocs").children].forEach((b, i) => {
      b.style.transitionDelay = `${Math.floor(i / COTE) * 45 + hasard(0, 120)}ms`;
      b.tabIndex = -1;
    });
    $("mur").classList.add("ouvert");
    crier(pokemon.cri);
    $("forme").hidden = $("btn-abandon").hidden = true;
    $("btn-suivant").textContent = partie.i + 1 < partie.tires.length ? "Galerie suivante" : "Remonter à la surface";
    $("btn-suivant").hidden = false;
    $("btn-suivant").focus({ preventScroll: true });
    if (!souris.matches) $("mur").scrollIntoView({ block: "nearest" });
  }

  function suivant() {
    partie.i++;
    if (partie.i < partie.tires.length) {
      lancerManche();
      window.scrollTo(0, 0);
    } else terminer();
  }

  function terminer() {
    const max = partie.tires.length * POINTS_MAX;
    const ancien = lireRecord();
    const nouveau = partie.score > ancien;
    if (nouveau) ecrire(cleRecord(), partie.score);
    const part = partie.score / max;
    $("score-final").textContent = `${partie.score} / ${max}`;
    $("commentaire").textContent =
      part === 1 ? "Un seul coup à chaque fois ? Tu vois à travers la roche !" :
      part >= 0.6 ? "Maître mineur ! Même Onix te demande son chemin." :
      part >= 0.35 ? "Beau travail, ta lampe éclaire bien." :
      part > 0 ? "Un bon début, apprenti mineur. La roche cache encore des secrets." :
      "Rien que des cailloux aujourd'hui. Retente ta chance !";
    $("record-final").textContent = nouveau ? "🏆 Nouveau record !" : ancien ? `Record : ${ancien} / ${max}` : "";
    $("bilan").replaceChildren(...partie.resultats.map(({ pokemon, coups, gain }) => {
      const li = document.createElement("li");
      const img = document.createElement("img");
      img.src = window.IMAGES_POKEMON.adresse(pokemon.id);
      img.alt = "";
      const nom = document.createElement("strong");
      nom.textContent = pokemon.nom;
      const detail = document.createElement("span");
      detail.textContent = gain ? pluriel(coups, "coup") : "pas trouvé";
      const pts = document.createElement("b");
      pts.textContent = `${gain} pts`;
      li.append(img, nom, detail, pts);
      return li;
    }));
    afficher("fin");
  }

  // ---------- branchements ----------
  preparerAccueil();
  $("btn-jouer").addEventListener("click", demarrer);
  $("btn-suivant").addEventListener("click", suivant);
  $("btn-rejouer").addEventListener("click", demarrer);
  $("btn-accueil").addEventListener("click", accueil);
  $("btn-quitter").addEventListener("click", accueil);
  $("btn-abandon").addEventListener("click", () => finirManche(false));
  $("saisie").addEventListener("input", majSuggestions);
  // sur téléphone, le clavier prend la moitié de l'écran : on remonte la saisie et le bas du mur
  $("saisie").addEventListener("focus", () => {
    if (!souris.matches) setTimeout(() => $("forme").scrollIntoView({ block: "start", behavior: "smooth" }), 300);
  });
  // Entrée propose le premier nom de la liste
  $("forme").addEventListener("submit", (e) => {
    e.preventDefault();
    const [premier] = chercher($("saisie").value);
    if (premier) proposer(premier);
  });
  $("blocs").addEventListener("keydown", (e) => {
    const pas = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] }[e.key];
    const blocs = [...$("blocs").children], i = blocs.indexOf(e.target);
    if (!pas || i < 0) return;
    e.preventDefault();
    const l = Math.floor(i / COTE) + pas[0], c = i % COTE + pas[1];
    if (l < 0 || c < 0 || l >= COTE || c >= COTE) return;
    const suite = blocs[l * COTE + c];
    e.target.tabIndex = -1;
    suite.tabIndex = 0;
    suite.focus();
  });

  accueil();
})();
