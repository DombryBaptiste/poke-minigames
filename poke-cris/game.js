(() => {
  "use strict";

  // ---------- réglages ----------
  const CLE = "pokeCris.";                  // début des noms dans le stockage du navigateur
  const ROUNDS = [5, 10, 20, 50];           // choix possibles pour le nombre de rounds
  const PROPOSITIONS = [1, 2, 3, 4, 5];     // choix possibles pour le nombre de propositions
  // Les mauvaises réponses sont tirées parmi les cris les plus ressemblants (24 par Pokémon).
  // Les tout premiers sont sautés pour que ça se ressemble « un peu » : 0 = plus dur.
  const SAUTER = 4;

  // images, cris et noms sont partagés avec les autres jeux
  const COMMUN = "../commun/pokemon/";
  const creerListe = (cris) => new Map(Object.entries(cris).map(([id, proches]) =>
    [Number(id), { id: Number(id), nom: window.POKEMON_NOMS[id] || window.POKEMON_FORMES[id].nom, proches }]));
  // sans ou avec les Méga et les formes qui ont leur propre cri
  const LISTES = [creerListe(window.CRIS_PROCHES), creerListe(window.CRIS_PROCHES_FORMES)];
  const $ = (id) => document.getElementById(id);
  const reglages = { rounds: 10, propositions: 4, formes: 0 };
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

  function afficher(nom) {
    document.querySelectorAll(".ecran").forEach((e) => { e.hidden = e.id !== "ecran-" + nom; });
    $("infos-partie").hidden = nom !== "jeu";
    window.scrollTo(0, 0);
  }

  function lire(nom) {
    try { return Number(localStorage.getItem(CLE + nom)) || 0; } catch { return 0; }
  }
  function ecrire(nom, v) {
    try { localStorage.setItem(CLE + nom, String(v)); } catch { /* stockage indisponible : tant pis */ }
  }
  // un record par combinaison de réglages, sinon ils ne seraient pas comparables
  const cleRecord = () => `record.${reglages.rounds}.${reglages.propositions}${reglages.formes ? ".formes" : ""}`;
  const decouverte = () => reglages.propositions === 1;

  // ---------- son ----------
  const audio = window.SON.creer();         // le volume est réglé par le joueur
  const arreterAnim = () => $("btn-ecouter").classList.remove("joue");
  for (const e of ["ended", "pause", "error"]) audio.addEventListener(e, arreterAnim);

  function crier(id) {
    const src = `${COMMUN}cris/${id}.mp3`;
    if (audio.getAttribute("src") !== src) audio.src = src;
    audio.currentTime = 0;
    audio.play().catch((e) => {
      if (e.name === "AbortError") return;   // un autre cri a pris la place
      arreterAnim();
      $("message").textContent = e.name === "NotAllowedError"
        ? "Touche le haut-parleur pour écouter le cri." : "Impossible de lire ce cri.";
    });
  }

  function ecouter() {
    if (!partie) return;
    crier(partie.pokemon.id);
    $("btn-ecouter").classList.add("joue");
  }

  // quand le joueur change le volume : le cri du round, ou Pikachu en dehors d'une partie
  window.SON.essai = () => { if ($("ecran-jeu").hidden) crier(25); else ecouter(); };

  // ---------- accueil ----------
  function creerChoix(nom, valeurs, textes = valeurs) {
    const garde = lire(nom);
    if (valeurs.includes(garde)) reglages[nom] = garde;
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

  function majAccueil() {
    $("aide-reglages").textContent = decouverte()
      ? "Une seule proposition : c'est le mode découverte, pour apprendre les cris sans compter les points." : "";
    const r = decouverte() ? 0 : lire(cleRecord());
    $("record").textContent = r ? `🏆 Record avec ces réglages : ${r} / ${reglages.rounds}` : "";
  }

  function accueil() {
    partie = null;
    audio.pause();
    majAccueil();
    afficher("accueil");
  }

  // ---------- partie ----------
  function preparerManche(pokemon, liste) {
    const pieges = melanger(pokemon.proches.slice(SAUTER)).slice(0, reglages.propositions - 1);
    return { pokemon, choix: melanger([pokemon, ...pieges.map((id) => liste.get(id))]) };
  }

  function demarrer() {
    const liste = LISTES[reglages.formes];
    partie = {
      manches: melanger([...liste.values()]).slice(0, reglages.rounds).map((p) => preparerManche(p, liste)),
      i: 0, score: 0, finie: false, resultats: [],
    };
    afficher("jeu");
    lancerManche();
  }

  function carte(p, action) {
    const b = document.createElement("button");
    b.className = "pokemon";
    b.dataset.id = p.id;
    const img = document.createElement("img");
    img.src = window.IMAGES_POKEMON.adresse(p.id);
    img.alt = "";
    const nom = document.createElement("span");
    nom.textContent = p.nom;
    b.append(img, nom);
    b.addEventListener("click", () => action(b));
    return b;
  }

  function lancerManche() {
    const manche = partie.manches[partie.i];
    partie.pokemon = manche.pokemon;
    partie.finie = false;
    $("message").textContent = decouverte() ? "Écoute bien, puis touche le Pokémon." : "Qui a crié ?";
    $("btn-suivant").hidden = true;
    $("propositions").replaceChildren(...manche.choix.map((p) => carte(p, (b) => repondre(p, b))));
    majInfos();
    ecouter();
    // charge à l'avance les images du round suivant
    const suite = partie.manches[partie.i + 1];
    if (suite) for (const p of suite.choix) new Image().src = window.IMAGES_POKEMON.adresse(p.id);
  }

  function repondre(p, bouton) {
    if (partie.finie) {                     // après la réponse : on compare les cris
      if (p === partie.pokemon) ecouter(); else crier(p.id);
      return;
    }
    partie.finie = true;
    const juste = p === partie.pokemon;
    if (juste) partie.score++;
    partie.resultats.push({ p: partie.pokemon, juste });
    for (const b of $("propositions").children) {
      b.classList.add(Number(b.dataset.id) === partie.pokemon.id ? "juste" : "autre");
    }
    if (!juste) bouton.classList.replace("autre", "faux");
    $("message").textContent =
      decouverte() ? `C'est le cri de ${p.nom}.` :
      juste ? `Bien entendu, c'était ${p.nom} ! Touche les autres pour comparer.` :
      `Raté, c'était ${partie.pokemon.nom}. Touche les Pokémon pour comparer.`;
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
    const total = partie.manches.length;
    const libre = decouverte();
    const ancien = libre ? 0 : lire(cleRecord());
    const nouveau = !libre && partie.score > ancien;
    if (nouveau) ecrire(cleRecord(), partie.score);
    const part = partie.score / total;
    $("score-final").textContent = libre ? `${total} cris écoutés` : `${partie.score} / ${total}`;
    $("commentaire").textContent =
      libre ? "Prêt pour le vrai défi ? Ajoute des propositions !" :
      part === 1 ? "Un sans-faute ! Tu as l'oreille d'un Maître Pokémon." :
      part >= 0.7 ? "Bravo, tu as l'ouïe fine !" :
      part >= 0.4 ? "Pas mal ! Encore un peu d'entraînement." :
      "Aïe, tu avais des boules de geyser dans les oreilles ?";
    $("record-final").textContent = nouveau ? "🏆 Nouveau record !" : ancien ? `Record : ${ancien} / ${total}` : "";
    $("bilan").replaceChildren(...partie.resultats.map(({ p, juste }) => {
      const c = carte(p, () => crier(p.id));
      if (!libre) {
        c.classList.add(juste ? "juste" : "faux");
        c.setAttribute("aria-label", `${p.nom}, ${juste ? "trouvé" : "raté"}, écouter`);
      }
      return c;
    }));
    afficher("fin");
  }

  function majInfos() {
    $("info-manche").textContent = `${partie.i + 1} / ${partie.manches.length}`;
    $("info-score").textContent = `${partie.score} pt${partie.score > 1 ? "s" : ""}`;
    $("info-score").hidden = decouverte();
  }

  // ---------- branchements ----------
  creerChoix("rounds", ROUNDS);
  creerChoix("propositions", PROPOSITIONS);
  creerChoix("formes", [0, 1], ["Sans", "Avec"]);
  $("btn-jouer").addEventListener("click", demarrer);
  $("btn-ecouter").addEventListener("click", ecouter);
  $("btn-suivant").addEventListener("click", suivant);
  $("btn-rejouer").addEventListener("click", demarrer);
  $("btn-accueil").addEventListener("click", accueil);
  $("btn-quitter").addEventListener("click", accueil);

  document.addEventListener("keydown", (e) => {
    if ($("ecran-jeu").hidden || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key.toLowerCase() === "r") ecouter();
    // e.code : les chiffres marchent aussi sans Maj sur un clavier français
    const chiffre = /^(?:Digit|Numpad)([1-5])$/.exec(e.code);
    if (chiffre) $("propositions").children[chiffre[1] - 1]?.click();
  });

  accueil();
})();
