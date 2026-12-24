(() => {
  "use strict";

  // ---------- réglages ----------
  const CLE = "pokeMusiques.";              // début des noms dans le stockage du navigateur
  const ROUNDS = [5, 10, 20];               // choix possibles pour le nombre de rounds
  const PROPOSITIONS = [2, 3, 4];           // choix possibles pour le nombre de propositions
  const DUREE = 30;                         // secondes de musique jouées au plus à chaque écoute
  // points selon le temps d'écoute : avant 5 s, avant 12 s, puis après
  const PALIERS = [{ avant: 5, points: 3 }, { avant: 12, points: 2 }, { avant: Infinity, points: 1 }];

  const TOUT = "tout";
  const $ = (id) => document.getElementById(id);
  const reglages = { gen: window.REGIONS[0].gen, categorie: TOUT, rounds: 10, propositions: 4 };
  const isLocal = location.protocol === "file:" || ["localhost", "127.0.0.1"].includes(location.hostname);
  let disponibles = window.MUSIQUES;        // en local, seulement celles dont le fichier existe
  let partie = null;

  // ---------- utilitaires ----------
  function melanger(liste) {
    const l = liste.slice();
    for (let i = l.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [l[i], l[j]] = [l[j], l[i]];
    }
    return l;
  }
  const region = () => window.REGIONS.find((r) => r.gen === reglages.gen);
  const hasard = (liste) => liste[Math.floor(Math.random() * liste.length)];
  const son = (m) => `sons/gen${m.gen}/${m.id}.mp3`;
  const image = (m, lieu) => `images/gen${m.gen}/${lieu.image}.webp`;
  const pluriel = (n) => `${n} pt${n > 1 ? "s" : ""}`;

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
  const cleRecord = () => `record.gen${reglages.gen}.${reglages.categorie}.${reglages.rounds}.${reglages.propositions}`;
  const lireRecord = () => Number(lire(cleRecord())) || 0;

  // ---------- son ----------
  const audio = window.SON.creer();         // le volume est réglé par le joueur
  let enCours = null;                       // musique chargée dans le lecteur
  let dernierTemps = 0;

  function jouer(m) {
    if (enCours !== m) {
      enCours = m;
      audio.src = son(m);
    }
    if (audio.currentTime >= DUREE || audio.ended) audio.currentTime = 0;
    dernierTemps = audio.currentTime;
    audio.play().catch((e) => {
      if (e.name === "AbortError") return;  // une autre musique a pris la place
      $("message").textContent = e.name === "NotAllowedError"
        ? "Touche le bouton pour lancer la musique." : "Impossible de lire cette musique.";
    });
  }

  function basculer() {
    if (!partie) return;
    if (!audio.paused) audio.pause();
    else jouer(partie.finie ? enCours : partie.manche.musique);
  }

  function majLecteur() {
    const joue = !audio.paused && !audio.ended;
    $("btn-ecouter").classList.toggle("joue", joue);
    $("btn-ecouter").setAttribute("aria-label", joue ? "Mettre en pause" : "Écouter la musique");
  }
  for (const e of ["play", "pause", "ended", "error", "emptied"]) audio.addEventListener(e, majLecteur);

  audio.addEventListener("timeupdate", () => {
    const t = audio.currentTime;
    // on compte le temps vraiment écouté, même en plusieurs fois
    if (partie && !partie.finie && t > dernierTemps) {
      partie.ecoute += t - dernierTemps;
      majJauge();
    }
    dernierTemps = t;
    if (t >= DUREE) audio.pause();
  });

  // onglet caché : on ne fait pas perdre de points au joueur
  document.addEventListener("visibilitychange", () => { if (document.hidden) audio.pause(); });

  // quand le joueur change le volume
  window.SON.essai = () => {
    if (partie && audio.paused && !$("ecran-jeu").hidden) jouer(partie.finie ? enCours : partie.manche.musique);
  };

  const pointsActuels = () => PALIERS.find((p) => partie.ecoute < p.avant).points;

  function majJauge() {
    const points = pointsActuels();
    [...$("jauge").children].forEach((e, i) => {
      const debut = i ? PALIERS[i - 1].avant : 0;
      const fin = Math.min(PALIERS[i].avant, DUREE);
      const part = Math.min(1, Math.max(0, (partie.ecoute - debut) / (fin - debut)));
      e.style.setProperty("--part", part);
    });
    $("gain").textContent = `Réponds maintenant : ${pluriel(points)}`;
  }

  // ---------- accueil ----------
  function creerChoix(nom, valeurs, textes = valeurs) {
    const garde = valeurs.find((v) => String(v) === lire(nom));
    if (garde !== undefined) reglages[nom] = garde;
    for (const [i, v] of valeurs.entries()) {
      const label = document.createElement("label");
      const input = document.createElement("input");
      input.type = "radio";
      input.name = nom;
      input.value = v;
      input.checked = v === reglages[nom];
      input.addEventListener("change", () => {
        reglages[nom] = v;
        ecrire(nom, v);
        majAccueil();
      });
      const texte = document.createElement("span");
      texte.textContent = textes[i];
      label.append(input, texte);
      $("choix-" + nom).append(label);
    }
  }

  const musiquesChoisies = () =>
    disponibles.filter((m) =>
      m.gen === reglages.gen && (reglages.categorie === TOUT || m.categorie === reglages.categorie));

  function majAccueil() {
    const r = lireRecord();
    $("record").textContent = r ? `🏆 Record avec ces réglages : ${r} / ${reglages.rounds * PALIERS[0].points}` : "";
    $("btn-jouer").disabled = !musiquesChoisies().length;
    $("nom-region").textContent = region().nom;
    $("nom-jeux").textContent = region().jeux;
    majManquants();
  }

  // les fichiers son absents pour la région choisie (en ligne : toutes ou aucune)
  function majManquants() {
    const sons = (liste) => [...new Set(liste.filter((m) => m.gen === reglages.gen).map(son))];
    const tous = sons(window.MUSIQUES);
    const presents = sons(disponibles);
    const manquants = tous.filter((adresse) => !presents.includes(adresse));
    $("manquants").hidden = !manquants.length;
    $("manquants-details").hidden = !isLocal;
    $("manquants-titre").textContent = !isLocal ? "Ce jeu n'est pas encore jouable en ligne : ses musiques ne sont pas disponibles ici."
      : `Il manque ${manquants.length} musique${manquants.length > 1 ? "s" : ""} sur ${tous.length}`;
    $("manquants-liste").replaceChildren(...manquants.map((adresse) => {
      const li = document.createElement("li");
      li.textContent = adresse;
      return li;
    }));
  }

  // Regarde quels fichiers son sont là. En ligne, le premier suffit : ils y sont tous, ou aucun.
  function chercherSons() {
    const etats = new Map();
    const essais = [...new Set(window.MUSIQUES.map(son))].slice(0, isLocal ? undefined : 1).map((adresse) => new Promise((fini) => {
      const a = document.createElement("audio");   // ne sert qu'à vérifier, ne joue rien
      const note = (ok) => { etats.set(adresse, ok); fini(); };
      a.addEventListener("loadedmetadata", () => note(true));
      a.addEventListener("error", () => note(false));
      a.preload = "metadata";
      a.src = adresse;
    }));
    return Promise.all(essais).then(() => {
      disponibles = window.MUSIQUES.filter((m) => etats.get(isLocal ? son(m) : son(window.MUSIQUES[0])));
      majAccueil();
    });
  }

  function accueil() {
    partie = null;
    audio.pause();
    majAccueil();
    afficher("accueil");
  }

  // ---------- partie ----------
  // Toutes les musiques passent une fois avant qu'une seule revienne.
  function tirer(musiques, nombre) {
    const tirage = [];
    while (tirage.length < nombre) {
      const paquet = melanger(musiques);
      if (paquet.length > 1 && paquet[0] === tirage.at(-1)) paquet.push(paquet.shift());
      tirage.push(...paquet);
    }
    return tirage.slice(0, nombre);
  }

  function preparerManche(musique) {
    // pièges : même génération, même catégorie, mais toujours une autre musique
    const autres = window.MUSIQUES.filter((m) =>
      m.gen === musique.gen && m.categorie === musique.categorie && m.id !== musique.id);
    const pieges = melanger(autres).slice(0, reglages.propositions - 1);
    const choix = [musique, ...pieges].map((m) => ({ musique: m, lieu: hasard(m.lieux) }));
    return { musique, lieu: choix[0].lieu, choix: melanger(choix) };
  }

  function demarrer() {
    const musiques = musiquesChoisies();
    if (!musiques.length) return;
    partie = {
      manches: tirer(musiques, reglages.rounds).map(preparerManche),
      i: 0, score: 0, finie: false, ecoute: 0, resultats: [],
    };
    afficher("jeu");
    lancerManche();
  }

  function carte({ musique, lieu }, action) {
    const b = document.createElement("button");
    b.className = "lieu";
    b.dataset.musique = musique.id;
    const img = document.createElement("img");
    img.src = image(musique, lieu);
    img.alt = "";
    const nom = document.createElement("span");
    nom.textContent = lieu.nom;
    b.append(img, nom);
    b.addEventListener("click", () => action(b));
    return b;
  }

  function lancerManche() {
    partie.manche = partie.manches[partie.i];
    partie.finie = false;
    partie.ecoute = 0;
    $("message").textContent = "Où entend-on cette musique ?";
    $("aussi").textContent = "";
    $("btn-suivant").hidden = true;
    $("propositions").replaceChildren(...partie.manche.choix.map((c) => carte(c, (b) => repondre(c, b))));
    majInfos();
    majJauge();
    enCours = null;                         // repart du début, même si c'est la même musique
    jouer(partie.manche.musique);
    // charge à l'avance les images du round suivant
    const suite = partie.manches[partie.i + 1];
    if (suite) for (const c of suite.choix) new Image().src = image(c.musique, c.lieu);
  }

  function comparer(musique) {
    if (disponibles.includes(musique)) jouer(musique);
  }

  function repondre(choix, bouton) {
    if (partie.finie) {                     // après la réponse : on compare les musiques
      comparer(choix.musique);
      return;
    }
    const { musique, lieu } = partie.manche;
    const juste = choix.musique === musique;
    const points = juste ? pointsActuels() : 0;
    partie.finie = true;
    partie.score += points;
    partie.resultats.push({ musique, lieu, juste });
    for (const b of $("propositions").children) {
      b.classList.add(b.dataset.musique === musique.id ? "juste" : "autre");
    }
    if (!juste) bouton.classList.replace("autre", "faux");
    $("message").textContent = juste ? `Bien joué ! C'est : ${lieu.nom}. +${pluriel(points)}` : `Raté, c'était : ${lieu.nom}.`;
    const memes = musique.lieux.filter((l) => l !== lieu).map((l) => l.nom);
    $("aussi").textContent = (memes.length ? `Même musique : ${memes.join(", ")}. ` : "") + "Touche les autres lieux pour comparer.";
    $("gain").textContent = juste ? `Trouvé en ${Math.max(1, Math.round(partie.ecoute))} s d'écoute` : "0 pt";
    $("btn-suivant").textContent = partie.i + 1 < partie.manches.length ? "Suivant" : "Voir le bilan";
    $("btn-suivant").hidden = false;
    $("btn-suivant").focus({ preventScroll: true });
    $("btn-suivant").scrollIntoView({ block: "nearest" });
    majInfos();
  }

  function suivant() {
    partie.i++;
    if (partie.i < partie.manches.length) lancerManche();
    else terminer();
  }

  function terminer() {
    audio.pause();
    const max = partie.manches.length * PALIERS[0].points;
    const trouves = partie.resultats.filter((r) => r.juste).length;
    const ancien = lireRecord();
    const nouveau = partie.score > ancien;
    if (nouveau) ecrire(cleRecord(), partie.score);
    const part = partie.score / max;
    $("score-final").textContent = `${partie.score} / ${max}`;
    $("commentaire").textContent = `${trouves} lieu${trouves > 1 ? "x" : ""} trouvé${trouves > 1 ? "s" : ""} sur ${partie.manches.length}. ` + (
      part === 1 ? "Parfait ! Tu as usé la batterie de ta console, avoue." :
      part >= 0.7 ? `Bravo, tu connais ${region().nom} les yeux fermés !` :
      part >= 0.4 ? "Pas mal ! Encore une balade dans les hautes herbes ?" :
      `Tu t'es perdu... Prof. ${region().prof} te prête une carte ?`);
    $("record-final").textContent = nouveau ? "🏆 Nouveau record !" : ancien ? `Record : ${ancien} / ${max}` : "";
    $("bilan").replaceChildren(...partie.resultats.map((r) => {
      const c = carte(r, () => comparer(r.musique));
      c.classList.add(r.juste ? "juste" : "faux");
      c.setAttribute("aria-label", `${r.lieu.nom}, ${r.juste ? "trouvé" : "raté"}, écouter`);
      return c;
    }));
    afficher("fin");
  }

  function majInfos() {
    $("info-manche").textContent = `${partie.i + 1} / ${partie.manches.length}`;
    $("info-score").textContent = pluriel(partie.score);
  }

  // ---------- branchements ----------
  creerChoix("gen", window.REGIONS.map((r) => r.gen), window.REGIONS.map((r) => r.nom));
  creerChoix("categorie", [TOUT, ...window.CATEGORIES.map((c) => c.id)], ["Tout", ...window.CATEGORIES.map((c) => c.nom)]);
  creerChoix("rounds", ROUNDS);
  creerChoix("propositions", PROPOSITIONS);
  for (const [i, p] of PALIERS.entries()) {
    const zone = document.createElement("span");
    zone.style.flexGrow = Math.min(p.avant, DUREE) - (i ? PALIERS[i - 1].avant : 0);
    zone.textContent = p.points;
    $("jauge").append(zone);
  }
  $("btn-jouer").addEventListener("click", demarrer);
  $("btn-ecouter").addEventListener("click", basculer);
  $("btn-suivant").addEventListener("click", suivant);
  $("btn-rejouer").addEventListener("click", demarrer);
  $("btn-accueil").addEventListener("click", accueil);
  $("btn-quitter").addEventListener("click", accueil);

  document.addEventListener("keydown", (e) => {
    if ($("ecran-jeu").hidden || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key.toLowerCase() === "p") basculer();
    // e.code : les chiffres marchent aussi sans Maj sur un clavier français
    const chiffre = /^(?:Digit|Numpad)([1-4])$/.exec(e.code);
    if (chiffre) $("propositions").children[chiffre[1] - 1]?.click();
  });

  accueil();
  chercherSons();
})();
