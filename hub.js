(() => {
  "use strict";

  // Pokémon qui peuvent sortir des hautes herbes (numéros du Pokédex) : cinq au hasard à chaque visite
  const SAUVAGES = [1, 4, 7, 25, 39, 52, 54, 94, 133, 143, 152, 155, 158, 175, 196, 197, 252, 255, 258, 387, 390, 393, 448,
    495, 498, 501, 570, 650, 653, 656, 722, 725, 728, 778, 810, 813, 816, 906, 909, 912];
  const cri = SON.creer();
  function crier(id) {
    cri.src = `commun/pokemon/cris/${id}.mp3`;
    cri.play().catch(() => { /* son bloqué ou coupé par un autre cri : tant pis */ });
  }
  SON.essai = () => crier(25);       // Pikachu fait entendre le volume choisi
  for (let i = 0; i < 5; i++) {
    const [id] = SAUVAGES.splice(Math.floor(Math.random() * SAUVAGES.length), 1);
    const b = document.createElement("button");
    b.style.setProperty("--i", i);
    b.setAttribute("aria-label", `Écouter le cri de ${POKEMON_NOMS[id]}`);
    b.innerHTML = `<img src="${IMAGES_POKEMON.adresse(id)}" data-id="${id}" alt="" draggable="false">`;
    b.addEventListener("click", () => {
      crier(id);
      b.classList.remove("saute");
      void b.offsetWidth;            // relance l'animation même si elle est en cours
      b.classList.add("saute");
    });
    document.getElementById("sauvages").append(b);
  }

  // le style choisi est gardé dans le navigateur, et tous les jeux l'utilisent
  for (const [cle, s] of Object.entries(IMAGES_POKEMON.styles)) {
    const label = document.createElement("label");
    label.innerHTML = `<input type="radio" name="style" value="${cle}"><span><img src="${IMAGES_POKEMON.adresse(25, cle)}" alt="">${s.nom}</span>`;
    const input = label.firstChild;
    input.checked = cle === IMAGES_POKEMON.style();
    input.addEventListener("change", () => {
      IMAGES_POKEMON.choisir(cle);
      for (const img of document.querySelectorAll("#sauvages img")) img.src = IMAGES_POKEMON.adresse(img.dataset.id);
    });
    document.getElementById("styles").append(label);
  }

  document.getElementById("jeux").innerHTML = JEUX.map((j) => `
    <a class="jeu" href="${j.lien}">
      <img src="${j.image}" alt="">
      <div>
        <h3>${j.nom}</h3>
        <p>${j.texte}</p>
        <p class="infos">${j.infos.map((i) => `<span>${i}</span>`).join("")}</p>
        <span class="jouer">Jouer</span>
      </div>
    </a>`).join("");
})();
