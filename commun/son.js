// Réglage du son, partagé par le hub et tous les jeux : un haut-parleur pour couper et une barre pour le volume.
// Dans la page : <div data-son></div> à l'endroit où mettre le réglage.
// Dans le jeu  : const audio = SON.creer(); à la place de new Audio().
(() => {
  "use strict";
  const CLE = "commun.son.";          // début des noms dans le stockage du navigateur
  const PAR_DEFAUT = 60;              // volume de 0 à 100 tant que le joueur n'a rien choisi
  // Sur iPhone et iPad, la page n'a pas le droit de changer audio.volume : il faut passer par Web Audio.
  // Web Audio reste muet quand la page est ouverte par double-clic, donc on ne l'utilise qu'en ligne.
  const IOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const WEB_AUDIO = IOS && location.protocol.startsWith("http") && Boolean(window.AudioContext);

  const audios = [];
  const reglages = [];                // les réglages affichés dans la page
  let volume = PAR_DEFAUT;
  let coupe = false;
  let contexte = null;
  let gain = null;

  function lire() {
    try {
      const v = localStorage.getItem(CLE + "volume");
      if (v !== null && v >= 0 && v <= 100) volume = Number(v);
      coupe = localStorage.getItem(CLE + "coupe") === "1";
    } catch { /* stockage indisponible : tant pis */ }
  }
  function ecrire() {
    try {
      localStorage.setItem(CLE + "volume", String(volume));
      localStorage.setItem(CLE + "coupe", coupe ? "1" : "0");
    } catch { /* stockage indisponible : tant pis */ }
  }

  const muet = () => coupe || volume === 0;
  // au carré : l'oreille entend alors une baisse régulière tout le long de la barre
  const force = () => (volume / 100) ** 2;

  function appliquer() {
    for (const a of audios) {
      a.muted = muet();
      if (!WEB_AUDIO) a.volume = force();
    }
    if (gain) gain.gain.value = force();
    for (const { bouton, barre } of reglages) {
      bouton.setAttribute("aria-pressed", String(muet()));
      bouton.title = muet() ? "Remettre le son" : "Couper le son";
      barre.value = coupe ? 0 : volume;
    }
  }

  function brancher(audio) {
    if (!contexte) {
      contexte = new AudioContext();
      gain = contexte.createGain();
      gain.connect(contexte.destination);
    }
    contexte.createMediaElementSource(audio).connect(gain);
    // le navigateur met Web Audio en pause tant que le joueur n'a rien touché
    audio.addEventListener("play", () => { contexte.resume().catch(() => { /* son bloqué : tant pis */ }); });
  }

  function creer() {
    const audio = new Audio();
    if (WEB_AUDIO) brancher(audio);
    audios.push(audio);
    appliquer();
    return audio;
  }

  function afficher(zone) {
    zone.classList.add("reglage-son");
    zone.innerHTML = `
      <button type="button" aria-label="Couper le son">
        <svg viewBox="0 0 64 64" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="5" stroke-linecap="round">
          <path d="M8 25h11l15-13v40L19 39H8z" fill="currentColor" stroke="none"/>
          <path class="ondes" d="M42 23q8 9 0 18M49 15q15 17 0 34"/>
          <path class="croix" d="M43 24l16 16M59 24L43 40"/>
        </svg>
      </button>
      <input type="range" min="0" max="100" step="5" aria-label="Volume du son">`;
    const [bouton, barre] = zone.children;
    reglages.push({ bouton, barre });
    bouton.addEventListener("click", () => {
      coupe = !muet();
      if (volume === 0) volume = PAR_DEFAUT;
      ecrire();
      appliquer();
    });
    barre.addEventListener("input", () => {
      volume = Number(barre.value);
      coupe = false;
      appliquer();
    });
    // quand le joueur lâche la barre : on garde le choix et on lui fait entendre le résultat
    barre.addEventListener("change", () => {
      ecrire();
      if (!muet()) window.SON.essai?.();
    });
  }

  // essai : fonction que la page peut donner pour jouer un son quand le volume change
  window.SON = { creer, essai: null };

  const css = document.createElement("style");
  css.textContent = `
    .reglage-son { display: inline-flex; align-items: center; gap: 4px; }
    .reglage-son button { flex: none; width: 44px; height: 44px; padding: 9px; border: 0; border-radius: 50%; background: none; color: inherit; cursor: pointer; touch-action: manipulation; }
    .reglage-son svg { display: block; }
    .reglage-son [aria-pressed="true"] .ondes, .reglage-son [aria-pressed="false"] .croix { display: none; }
    .reglage-son input { width: 96px; height: 44px; margin: 0; cursor: pointer; }`;
  document.head.prepend(css);         // au début : la page peut changer ce style

  lire();
  document.querySelectorAll("[data-son]").forEach(afficher);
  appliquer();
  // retour avec le bouton « Précédent » : le volume a pu changer dans une autre page
  window.addEventListener("pageshow", (e) => { if (e.persisted) { lire(); appliquer(); } });
})();
