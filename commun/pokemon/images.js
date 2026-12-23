// Style des images de Pokémon, choisi dans le hub et utilisé par tous les jeux.
// IMAGES_POKEMON.adresse(25) donne l'image de Pikachu dans le style choisi par le joueur.
(() => {
  "use strict";
  const CLE = "pokeCommun.style";     // nom dans le stockage du navigateur
  const PAR_DEFAUT = "dessins";       // style utilisé tant que le joueur n'a rien choisi
  const STYLES = {
    dessins: { nom: "Dessins", dossier: "images-dessins", grand: "images-dessins-grandes" },
    home: { nom: "3D", dossier: "images", grand: "images-grandes" },
    pixels: { nom: "Pixels", dossier: "images-pixels", grand: "images-pixels" },
  };
  // dossier de ce fichier : l'adresse est bonne depuis le hub comme depuis un jeu
  const ICI = document.currentScript.src.replace(/[^/]*$/, "");
  let choisi = null;                  // garde le choix même si le stockage est indisponible

  function style() {
    if (!choisi) {
      try { choisi = localStorage.getItem(CLE); } catch { /* stockage indisponible : tant pis */ }
      if (!Object.hasOwn(STYLES, choisi ?? "")) choisi = PAR_DEFAUT;
    }
    return choisi;
  }

  window.IMAGES_POKEMON = {
    styles: STYLES,
    style,
    choisir(nom) {
      choisi = nom;
      try { localStorage.setItem(CLE, nom); } catch { /* stockage indisponible : tant pis */ }
    },
    adresse: (id, nom = style()) => `${ICI}${STYLES[nom].dossier}/${id}.webp`,
    // pour afficher un Pokémon en très grand (numéros 1 à 1025 seulement, sans les formes)
    grande: (id, nom = style()) => `${ICI}${STYLES[nom].grand}/${id}.webp`,
  };

  // les pixels restent nets quand ils sont agrandis
  const css = document.createElement("style");
  css.textContent = 'img[src*="/images-pixels/"] { image-rendering: pixelated; }';
  document.head.append(css);
})();
