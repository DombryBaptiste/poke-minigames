(() => {
  "use strict";

  // ---------- réglages ----------
  const CLE = "A_CHANGER.record";   // nom unique : tous les jeux partagent le même stockage
  const NB_MANCHES = 3;             // nombre de manches par partie
  const POINTS = 100;               // points par bonne réponse

  const $ = (id) => document.getElementById(id);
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
  }

  function lireRecord() {
    try { return Number(localStorage.getItem(CLE)) || 0; } catch { return 0; }
  }
  function ecrireRecord(v) {
    try { localStorage.setItem(CLE, String(v)); } catch { /* stockage indisponible : tant pis */ }
  }

  // ---------- déroulement ----------
  function accueil() {
    partie = null;
    const r = lireRecord();
    $("record").textContent = r ? `🏆 Record : ${r} pts` : "";
    afficher("accueil");
  }

  function demarrer() {
    partie = { manches: melanger(window.CONTENU).slice(0, NB_MANCHES), i: 0, score: 0, finie: false };
    afficher("jeu");
    lancerManche();
  }

  function lancerManche() {
    partie.finie = false;
    $("message").textContent = "";
    $("btn-suivant").hidden = true;
    majInfos();
    installerManche(partie.manches[partie.i]);
  }

  // à appeler par le jeu quand la manche est terminée
  function finirManche(points, message) {
    if (partie.finie) return;       // évite de compter deux fois
    partie.finie = true;
    partie.score += points;
    majInfos();
    $("message").textContent = message;
    $("btn-suivant").textContent = partie.i + 1 < partie.manches.length ? "Suivant" : "Voir le score";
    $("btn-suivant").hidden = false;
    $("btn-suivant").focus();
  }

  function suivant() {
    partie.i++;
    if (partie.i < partie.manches.length) lancerManche();
    else terminer();
  }

  function terminer() {
    const max = partie.manches.length * POINTS;
    const ancien = lireRecord();
    const nouveau = partie.score > ancien;
    if (nouveau) ecrireRecord(partie.score);
    const part = partie.score / max;
    $("score-final").textContent = `${partie.score} / ${max} pts`;
    $("commentaire").textContent =
      part === 1 ? "Un sans-faute, bravo !" :
      part >= 0.5 ? "Bien joué !" : "Retente ta chance !";
    $("record-final").textContent = nouveau ? "🏆 Nouveau record !" : ancien ? `Record : ${ancien} pts` : "";
    afficher("fin");
  }

  function majInfos() {
    $("info-manche").textContent = `${partie.i + 1} / ${partie.manches.length}`;
    $("info-score").textContent = `${partie.score} pts`;
  }

  // ---------- LE JEU (A_CHANGER) ----------
  // Prépare une manche, puis appelle finirManche(points, message) quand elle est jouée.
  function installerManche(manche) {
    const bonne = manche.reponses[0];
    $("question").textContent = manche.question;
    $("reponses").replaceChildren(...melanger(manche.reponses).map((texte) => {
      const b = document.createElement("button");
      b.className = "btn";
      b.textContent = texte;
      b.addEventListener("click", () => {
        const juste = texte === bonne;
        for (const autre of $("reponses").children) {
          autre.disabled = true;
          if (autre.textContent === bonne) autre.classList.add("juste");
        }
        if (!juste) b.classList.add("faux");
        finirManche(juste ? POINTS : 0, juste ? `Bravo ! +${POINTS} pts` : `Raté, c'était : ${bonne}`);
      });
      return b;
    }));
  }

  // ---------- branchements ----------
  $("btn-jouer").addEventListener("click", demarrer);
  $("btn-suivant").addEventListener("click", suivant);
  $("btn-rejouer").addEventListener("click", demarrer);
  $("btn-accueil").addEventListener("click", accueil);

  accueil();
})();
