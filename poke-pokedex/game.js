(() => {
  "use strict";

  // ---------- réglages ----------
  const CLE = "pokePokedex.";             // début des noms dans le stockage du navigateur
  const POINTS = [1000, 700, 450, 250, 100];   // points selon l'essai : sans indice, puis avec 1, 2, 3 et 4 indices
  const MANCHES = [5, 10, 15];            // choix possibles pour le nombre de fiches
  const NB_SUGGESTIONS = 6;               // noms proposés pendant la saisie

  const $ = (id) => document.getElementById(id);
  const souris = matchMedia("(hover: hover) and (pointer: fine)");
  const POKEMON = Object.entries(window.POKEMON_NOMS).map(([id, nom]) => ({ id: Number(id), nom, simple: simplifier(nom) }));

  const nombre = (n) => n.toLocaleString("fr-FR");
  // Le premier indice : la génération, ou autre chose si le joueur n'en a choisi qu'une (il la connaît déjà).
  const INDICE_GENERATION = { nom: "Génération", valeur: (i) => `${i.gen} (${window.REGIONS[i.gen - 1]})` };
  const INDICE_UNE_SEULE = { nom: "Taille et poids", valeur: (i) => `${nombre(i.taille)} m, ${nombre(i.poids)} kg` };
  // Les suivants, dans l'ordre. En tout, il faut un indice de moins que de nombres dans POINTS.
  const INDICES_SUIVANTS = [
    { nom: "Type 1", valeur: (i) => i.types[0], type: true },
    { nom: "Type 2", valeur: (i) => i.types[1] || "Aucun", type: true },
    { nom: "Silhouette", valeur: () => "Dévoilée", phrase: "Regarde la silhouette", silhouette: true },
  ];

  let nbManches = MANCHES[0];
  let gens = window.REGIONS.map((_, i) => i + 1);   // générations choisies : toutes au départ
  let partie = null;
  let manche = null;

  // ---------- utilitaires ----------
  function melanger(liste) {
    const l = liste.slice();
    for (let i = l.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [l[i], l[j]] = [l[j], l[i]];
    }
    return l;
  }

  // « Évoli » et « evoli » doivent donner la même chose
  function simplifier(texte) {
    return texte.replace("♀", "f").replace("♂", "m").toLowerCase()
      .replaceAll("œ", "oe").normalize("NFD").replace(/[^a-z0-9]/g, "");
  }

  function creer(balise, texte = "", classe = "") {
    const e = document.createElement(balise);
    e.textContent = texte;
    if (classe) e.className = classe;
    return e;
  }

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
  const cleRecord = () => `record.${nbManches}.${gens.join("")}`;
  const lireRecord = () => Number(lire(cleRecord())) || 0;

  // ---------- son ----------
  const sonCri = window.SON.creer();
  function crier(id) {
    sonCri.src = `../commun/pokemon/cris/${id}.mp3`;
    sonCri.play().catch(() => { /* son bloqué ou introuvable : le jeu continue sans */ });
  }
  window.SON.essai = () => crier(25);

  // ---------- accueil ----------
  function majAccueil() {
    [...$("choix-gens").querySelectorAll("input")].forEach((e, i) => { e.checked = gens.includes(i + 1); });
    $("btn-toutes").textContent = gens.length === window.REGIONS.length ? "Tout enlever" : "Tout choisir";
    $("btn-jouer").disabled = !gens.length;
    const r = gens.length ? lireRecord() : 0;
    $("record").textContent = !gens.length ? "Choisis au moins une génération pour jouer."
      : r ? `🏆 Record avec ces réglages : ${r} / ${nbManches * POINTS[0]}` : "";
  }

  function changerGens(liste) {
    gens = liste.sort((a, b) => a - b);
    ecrire("gens", gens.join(","));
    majAccueil();
  }

  function creerChoix(type, nom, texte, action) {
    const label = creer("label");
    const input = creer("input");
    input.type = type;
    input.name = nom;
    input.addEventListener("change", () => action(input.checked));
    label.append(input, creer("span", texte));
    return label;
  }

  function preparerAccueil() {
    const garde = Number(lire("manches"));
    if (MANCHES.includes(garde)) nbManches = garde;
    $("choix-manches").replaceChildren(...MANCHES.map((n) => {
      const label = creerChoix("radio", "manches", n, () => {
        nbManches = n;
        ecrire("manches", n);
        majAccueil();
      });
      label.firstChild.checked = n === nbManches;
      return label;
    }));
    const gardees = (lire("gens") || "").split(",").map(Number).filter((g) => window.REGIONS[g - 1]);
    if (gardees.length) gens = gardees;
    $("choix-gens").replaceChildren(...window.REGIONS.map((region, i) =>
      creerChoix("checkbox", "gens", `${i + 1}. ${region}`, (oui) =>
        changerGens(oui ? [...gens, i + 1] : gens.filter((g) => g !== i + 1)))));
    $("btn-toutes").addEventListener("click", () =>
      changerGens(gens.length === window.REGIONS.length ? [] : window.REGIONS.map((_, i) => i + 1)));
    $("regle-points").textContent = POINTS.join(", ").replace(/, (\d+)$/, " ou $1");
  }

  function accueil() {
    partie = manche = null;
    sonCri.pause();
    majAccueil();
    afficher("accueil");
  }

  // ---------- partie ----------
  function demarrer() {
    const liste = POKEMON.filter((p) => gens.includes(window.POKEMON_INFOS[p.id].gen));
    const indices = [gens.length > 1 ? INDICE_GENERATION : INDICE_UNE_SEULE, ...INDICES_SUIVANTS];
    partie = { liste, indices, tires: melanger(liste).slice(0, nbManches), i: 0, score: 0, resultats: [] };
    afficher("jeu");
    lancerManche();
  }

  function lancerManche() {
    const pokemon = partie.tires[partie.i];
    const textes = window.POKEMON_DESCRIPTIONS[pokemon.id];
    manche = {
      pokemon,
      infos: window.POKEMON_INFOS[pokemon.id],
      texte: textes[Math.floor(Math.random() * textes.length)],
      rates: 0,       // essais ratés ou passés : c'est aussi le nombre d'indices dévoilés
      essais: [],
      finie: false,
    };
    sonCri.pause();
    $("image").hidden = true;
    $("image").removeAttribute("src");
    $("inconnu").hidden = false;
    $("nom").textContent = "Nom effacé";
    $("saisie").value = "";
    $("forme").hidden = $("btn-passer").hidden = false;
    $("btn-suivant").hidden = true;
    $("message").textContent = "Lis bien la fiche. Une idée ?";
    $("indices").replaceChildren(...partie.indices.map((x) => {
      const div = creer("div");
      div.append(creer("dt", x.nom), creer("dd", "?"));
      return div;
    }));
    ecrireDescription(false);
    majJeu();
    new Image().src = window.IMAGES_POKEMON.adresse(pokemon.id);
    if (souris.matches) $("saisie").focus({ preventScroll: true });
  }

  // dans les textes, {25} est la place du nom du Pokémon 25
  function ecrireDescription(devoiler) {
    $("description").replaceChildren(...manche.texte.split(/(\{\d+\})/).map((bout) => {
      if (!/^\{\d+\}$/.test(bout)) return bout;
      if (devoiler) return creer("strong", window.POKEMON_NOMS[bout.slice(1, -1)]);
      return creer("span", "?????", "masque");
    }));
  }

  function majJeu() {
    $("info-manche").textContent = `Fiche ${partie.i + 1} / ${partie.tires.length}`;
    $("info-score").textContent = `${partie.score} pts`;
    $("paliers").replaceChildren(...POINTS.map((p, i) => {
      const li = creer("li", `${p} pts`, i < manche.rates ? "perdu" : i === manche.rates ? "actuel" : "");
      if (i === manche.rates) li.setAttribute("aria-current", "step");
      return li;
    }));
    const suivant = partie.indices[manche.rates];
    $("btn-passer").textContent = suivant
      ? `Voir l'indice « ${suivant.nom} » (−${POINTS[manche.rates] - POINTS[manche.rates + 1]} pts)`
      : "Donner ma langue au Miaouss";
    $("essais").replaceChildren(...manche.essais.map((p) => creer("s", p.nom)));
    majSuggestions();
  }

  function montrerIndice(n) {
    const { nom, valeur, type, silhouette, phrase } = partie.indices[n];
    const case_ = $("indices").children[n];
    const texte = valeur(manche.infos);
    case_.classList.add("ouvert");
    case_.lastChild.textContent = texte;
    if (type) case_.style.background = window.COULEURS_TYPES[texte] || "";
    if (silhouette) montrerImage(true);
    return phrase || `${nom} : ${texte}`;
  }

  // l'image du Pokémon, ou seulement son ombre
  function montrerImage(ombre) {
    const img = $("image");
    img.classList.toggle("ombre", ombre);
    img.src = window.IMAGES_POKEMON.adresse(manche.pokemon.id);
    img.alt = ombre ? "Silhouette du Pokémon" : manche.pokemon.nom;
    img.hidden = false;
    $("inconnu").hidden = true;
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
    const trouves = chercher(texte);
    $("suggestions").replaceChildren(...trouves.map((p) => {
      const b = creer("button", p.nom);
      b.type = "button";
      b.addEventListener("click", () => proposer(p));
      return b;
    }));
    if (!trouves.length && simplifier(texte)) $("suggestions").textContent = "Aucun autre Pokémon avec ce nom dans tes générations.";
  }

  function proposer(p) {
    if (manche.finie) return;
    if (p === manche.pokemon) { finirManche(true); return; }
    manche.essais.push(p);
    rater(`Non, ce n'est pas ${p.nom}.`);
  }

  // une erreur ou un indice demandé : même prix, l'indice suivant se dévoile
  function rater(debut) {
    if (manche.finie) return;
    if (manche.rates >= partie.indices.length) { finirManche(false); return; }
    const indice = montrerIndice(manche.rates);
    manche.rates++;
    $("saisie").value = "";
    $("message").textContent = `${debut} ${indice}.${manche.rates === partie.indices.length ? " Dernier essai !" : ""}`.trim();
    majJeu();
    if (souris.matches) $("saisie").focus({ preventScroll: true });
    else {
      // sur téléphone, on ferme le clavier et on remonte pour voir la fiche et l'indice
      $("saisie").blur();
      window.scrollTo(0, 0);
    }
  }

  function finirManche(trouve) {
    if (manche.finie) return;       // évite de compter deux fois
    manche.finie = true;
    const { pokemon, rates } = manche;
    const gain = trouve ? POINTS[rates] : 0;
    partie.score += gain;
    partie.resultats.push({ pokemon, rates, gain });
    partie.indices.forEach((_, i) => montrerIndice(i));
    majJeu();
    if (!trouve) for (const li of $("paliers").children) li.className = "perdu";
    $("message").textContent = trouve ? `Bravo, c'est ${pokemon.nom} ! +${gain} pts` : `Raté ! C'était ${pokemon.nom}.`;
    $("nom").textContent = pokemon.nom;
    ecrireDescription(true);
    montrerImage(false);
    crier(pokemon.id);
    $("forme").hidden = $("btn-passer").hidden = true;
    $("btn-suivant").textContent = partie.i + 1 < partie.tires.length ? "Fiche suivante" : "Voir le score";
    $("btn-suivant").hidden = false;
    $("btn-suivant").focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }

  function suivant() {
    partie.i++;
    if (partie.i < partie.tires.length) {
      lancerManche();
      window.scrollTo(0, 0);
    } else terminer();
  }

  function terminer() {
    const max = partie.tires.length * POINTS[0];
    const ancien = lireRecord();
    const nouveau = partie.score > ancien;
    if (nouveau) ecrire(cleRecord(), partie.score);
    const part = partie.score / max;
    $("score-final").textContent = `${partie.score} / ${max}`;
    $("commentaire").textContent =
      part === 1 ? "Aucun indice ? Le Professeur Chen te demande des conseils !" :
      part >= 0.6 ? "Tu connais le Pokédex presque par cœur !" :
      part >= 0.3 ? "Belle mémoire, ton Pokédex est entre de bonnes mains." :
      part > 0 ? "Un bon début ! Il reste des fiches à relire." :
      "Le Pokédex garde ses secrets. Retente ta chance !";
    $("record-final").textContent = nouveau ? "🏆 Nouveau record !" : ancien ? `Record : ${ancien} / ${max}` : "";
    $("bilan").replaceChildren(...partie.resultats.map(({ pokemon, rates, gain }) => {
      const li = creer("li");
      const img = creer("img");
      img.src = window.IMAGES_POKEMON.adresse(pokemon.id);
      img.alt = "";
      const detail = !gain ? "pas trouvé" : !rates ? "sans indice" : `avec ${rates} indice${rates > 1 ? "s" : ""}`;
      li.append(img, creer("strong", pokemon.nom), creer("span", detail), creer("b", `${gain} pts`));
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
  $("btn-passer").addEventListener("click", () => rater(""));
  $("saisie").addEventListener("input", majSuggestions);
  // sur téléphone, le clavier prend la moitié de l'écran : on remonte la saisie pour voir les noms proposés
  $("saisie").addEventListener("focus", () => {
    if (!souris.matches) setTimeout(() => $("forme").scrollIntoView({ block: "start", behavior: "smooth" }), 300);
  });
  // Entrée propose le premier nom de la liste
  $("forme").addEventListener("submit", (e) => {
    e.preventDefault();
    const [premier] = chercher($("saisie").value);
    if (premier) proposer(premier);
  });

  accueil();
})();
