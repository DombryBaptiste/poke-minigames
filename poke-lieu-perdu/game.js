(() => {
  "use strict";

  // ---------- réglages ----------
  const ZOOMS = [4, 2.5, 1.6, 1];          // niveaux de zoom de la photo
  const MULTS = [1, 0.85, 0.7, 0.55];       // gain max selon le nombre de dézooms
  const MAX_PTS = 1000;                     // points max par photo
  const PERFECT = 1.5;                      // distance (en % de carte) considérée "dans le mille"
  const MAP_ZOOM_MAX = 5;                   // zoom maximum sur la carte
  const DECAY = 7;                          // plus c'est grand, plus le score est indulgent

  const REGIONS = window.REGIONS || {};
  const $ = (id) => document.getElementById(id);

  let game = null;

  // ---------- utilitaires ----------
  const rand = (a, b) => a + Math.random() * (b - a);
  const round1 = (n) => Math.round(n * 10) / 10;

  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function show(name) {
    document.querySelectorAll(".screen").forEach((s) =>
      s.classList.toggle("hidden", s.id !== "screen-" + name));
    $("hud").classList.toggle("hidden", name !== "game");
  }

  function pointFromEvent(e, el) {
    const r = el.getBoundingClientRect();
    return {
      x: round1(((e.clientX - r.left) / r.width) * 100),
      y: round1(((e.clientY - r.top) / r.height) * 100),
    };
  }

  function addMarker(layer, p, cls, label) {
    const m = document.createElement("div");
    m.className = "marker " + cls;
    m.style.left = p.x + "%";
    m.style.top = p.y + "%";
    if (label) {
      m.title = label;
      if (cls === "truth") {
        const s = document.createElement("span");
        s.className = "label";
        s.textContent = label;
        m.append(s);
      }
    }
    layer.append(m);
  }

  // garde les proportions de la carte quelle que soit sa taille
  function fitMap(img) {
    img.addEventListener("load", () => {
      if (img.naturalWidth && img.naturalHeight) {
        img.closest(".map").style.setProperty("--ratio", img.naturalWidth / img.naturalHeight);
      }
    });
  }

  // zoom et déplacement sur une carte : molette, pincement, boutons, glisser
  function zoomableMap(map) {
    const view = map.querySelector(".map-view");
    const inner = map.querySelector(".map-inner");
    const pointers = new Map();             // doigts / souris posés sur la carte
    let z = 1, x = 0, y = 0;                // x, y : décalage, en fraction de la vue
    let start = null, moved = false;

    const controls = document.createElement("div");
    controls.className = "map-zoom";
    const button = (text, label, action) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = text;
      b.title = label;
      b.setAttribute("aria-label", label);
      b.addEventListener("click", action);
      controls.append(b);
      return b;
    };
    const plus = button("+", "Zoomer sur la carte", () => zoomAt(z * 1.5, 0.5, 0.5));
    const minus = button("−", "Dézoomer la carte", () => zoomAt(z / 1.5, 0.5, 0.5));
    controls.addEventListener("click", (e) => e.stopPropagation()); // ne place pas de repère
    map.append(controls);

    function render() {
      x = Math.min(0, Math.max(1 - z, x));  // la carte remplit toujours la vue
      y = Math.min(0, Math.max(1 - z, y));
      inner.style.width = inner.style.height = z * 100 + "%";
      inner.style.left = x * 100 + "%";
      inner.style.top = y * 100 + "%";
      view.classList.toggle("zoomed", z > 1);
      plus.disabled = z >= MAP_ZOOM_MAX;
      minus.disabled = z <= 1;
    }

    // zoome en gardant fixe le point (px, py) de la vue
    function zoomAt(newZ, px, py) {
      newZ = Math.min(MAP_ZOOM_MAX, Math.max(1, newZ));
      x = px - ((px - x) * newZ) / z;
      y = py - ((py - y) * newZ) / z;
      z = newZ;
      render();
    }

    function inView(p) {
      const r = view.getBoundingClientRect();
      return { x: (p.clientX - r.left) / r.width, y: (p.clientY - r.top) / r.height };
    }

    // centre des doigts et écart entre eux
    function gesture() {
      const [a, b = a] = [...pointers.values()];
      const p = inView({ clientX: (a.clientX + b.clientX) / 2, clientY: (a.clientY + b.clientY) / 2 });
      return { ...p, gap: Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY) };
    }

    view.addEventListener("wheel", (e) => {
      const before = z, p = inView(e);
      const delta = e.deltaY * (e.deltaMode === 1 ? 33 : 1);
      zoomAt(z * Math.exp(-delta * 0.002), p.x, p.y);
      if (z !== before) e.preventDefault(); // sinon la page défile normalement
    }, { passive: false });

    view.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      if (!pointers.size) { moved = false; start = e; }
      pointers.set(e.pointerId, e);
      if (pointers.size > 1) moved = true;
    });
    view.addEventListener("pointermove", (e) => {
      if (!pointers.has(e.pointerId) || pointers.size > 2) return;
      if (!moved) {
        if (z === 1 || Math.hypot(e.clientX - start.clientX, e.clientY - start.clientY) < 6) return;
        moved = true;
      }
      view.setPointerCapture(e.pointerId);
      view.classList.add("dragging");
      const a = gesture();
      pointers.set(e.pointerId, e);
      const b = gesture();
      x += b.x - a.x;
      y += b.y - a.y;
      zoomAt(a.gap && b.gap ? (z * b.gap) / a.gap : z, b.x, b.y);
    });
    const release = (e) => {
      pointers.delete(e.pointerId);
      if (!pointers.size) view.classList.remove("dragging");
    };
    window.addEventListener("pointerup", release);
    window.addEventListener("pointercancel", release);
    // un glissement ne doit pas placer de repère
    view.addEventListener("click", (e) => { if (moved) e.stopPropagation(); });

    const reset = () => { z = 1; x = y = 0; render(); };
    reset();
    return { reset };
  }

  // distance en % de la plus grande dimension de la carte
  function distance(a, b, img) {
    const w = img.naturalWidth || 1, h = img.naturalHeight || 1, m = Math.max(w, h);
    return Math.hypot(((a.x - b.x) * w) / m, ((a.y - b.y) * h) / m);
  }

  function scoreFor(d, zoomLevel) {
    const base = d <= PERFECT ? MAX_PTS : MAX_PTS * Math.exp(-(d - PERFECT) / DECAY);
    return Math.round(base * MULTS[zoomLevel]);
  }

  function verdict(d) {
    if (d <= PERFECT) return "🎯 En plein dans le mille !";
    if (d <= 6) return "🔥 Tout proche !";
    if (d <= 15) return "🙂 Pas loin...";
    if (d <= 30) return "😬 C'est loin, moussaillon";
    return "💀 Complètement perdu !";
  }

  const bestKey = (id) => "lieuPerdu.best." + id;
  function getBest(id) {
    try { return Number(localStorage.getItem(bestKey(id))) || 0; } catch { return 0; }
  }
  function setBest(id, v) {
    try { localStorage.setItem(bestKey(id), String(v)); } catch { /* ignoré */ }
  }

  function fillRegionSelect(sel, playableOnly) {
    sel.innerHTML = "";
    for (const [id, r] of Object.entries(REGIONS)) {
      const o = document.createElement("option");
      o.value = id;
      o.textContent = playableOnly ? `${r.nom} — ${r.lieux.length} lieu(x)` : r.nom;
      if (playableOnly && r.lieux.length === 0) o.disabled = true;
      sel.append(o);
    }
    const first = [...sel.options].find((o) => !o.disabled);
    if (first) sel.value = first.value;
  }

  // ---------- accueil ----------
  function goHome() {
    game = null;
    fillRegionSelect($("select-region"), true);
    updateHome();
    show("home");
  }

  function updateHome() {
    const id = $("select-region").value;
    const r = REGIONS[id];
    const playable = r && r.lieux.length > 0;
    $("btn-start").disabled = !playable;
    $("home-msg").textContent = playable ? ""
      : "Aucune région n'a encore de lieux : ajoute-en dans data/lieux.js (voir le README).";
    const best = playable ? getBest(id) : 0;
    $("best-score").textContent = best ? `🏆 Record sur ${r.nom} : ${best} pts` : "";
  }

  // ---------- partie ----------
  function startGame(regionId) {
    const id = regionId || $("select-region").value;
    const region = REGIONS[id];
    if (!region || !region.lieux.length) return;
    const n = Math.min(Number($("select-rounds").value), region.lieux.length);
    game = {
      id, region,
      picks: shuffle(region.lieux.slice()).slice(0, n),
      i: 0, total: 0, results: [],
    };
    $("map-img").src = region.carte;
    show("game");
    startRound();
  }

  function startRound() {
    const lieu = game.picks[game.i];
    Object.assign(game, {
      lieu, zoom: 0, guess: null, done: false,
      focus: lieu.focus || [rand(20, 80), rand(20, 80)],
    });

    const img = $("photo-img");
    img.style.visibility = "hidden";        // évite d'apercevoir la photo dézoomée
    $("photo-error").classList.add("hidden");
    applyZoom(true);
    img.onload = () => { img.style.visibility = "visible"; };
    img.onerror = () => {
      $("photo-error").textContent = `Image introuvable : ${lieu.image}`;
      $("photo-error").classList.remove("hidden");
    };
    img.src = lieu.image;

    $("map-markers").innerHTML = "";
    $("map-svg").innerHTML = "";
    mapZoom.reset();
    $("btn-validate").disabled = true;
    $("btn-validate").parentElement.classList.remove("hidden");
    $("round-result").classList.add("hidden");
    $("hud-round").textContent = `Photo ${game.i + 1} / ${game.picks.length}`;
    $("hud-score").textContent = `${game.total} pts`;
  }

  function applyZoom(instant) {
    const img = $("photo-img");
    const z = game.done ? ZOOMS.length - 1 : game.zoom;
    if (instant) img.classList.add("no-anim");
    img.style.transformOrigin = `${game.focus[0]}% ${game.focus[1]}%`;
    img.style.transform = `scale(${ZOOMS[z]})`;
    if (instant) { void img.offsetWidth; img.classList.remove("no-anim"); }

    $("btn-dezoom").disabled = game.done || game.zoom >= ZOOMS.length - 1;
    $("zoom-info").textContent = game.done ? ""
      : `Zoom ×${ZOOMS[game.zoom]} · gain max ${Math.round(MAX_PTS * MULTS[game.zoom])} pts`;
  }

  function dezoom() {
    if (!game || game.done || game.zoom >= ZOOMS.length - 1) return;
    game.zoom++;
    applyZoom();
  }

  function placeGuess(e) {
    if (!game || game.done) return;
    game.guess = pointFromEvent(e, $("map-img"));
    const layer = $("map-markers");
    layer.innerHTML = "";
    addMarker(layer, game.guess, "guess");
    $("btn-validate").disabled = false;
  }

  function validate() {
    if (!game || game.done || !game.guess) return;
    game.done = true;

    const lieu = game.lieu;
    const truth = { x: lieu.x, y: lieu.y };
    const d = distance(game.guess, truth, $("map-img"));
    const pts = scoreFor(d, game.zoom);
    game.total += pts;
    game.results.push({ nom: lieu.nom, pts });

    const g = game.guess;
    $("map-svg").innerHTML =
      `<line x1="${g.x}" y1="${g.y}" x2="${truth.x}" y2="${truth.y}"></line>`;
    addMarker($("map-markers"), truth, "truth", lieu.nom);
    mapZoom.reset();                        // montre le repère et la réponse ensemble
    applyZoom();

    $("result-title").textContent = verdict(d);
    $("result-place").textContent = lieu.nom;
    $("result-points").textContent = `+${pts} pts`;
    $("btn-next").textContent = game.i + 1 < game.picks.length ? "Photo suivante" : "Voir le bilan";
    $("round-result").classList.remove("hidden");
    $("btn-validate").parentElement.classList.add("hidden");
    $("hud-score").textContent = `${game.total} pts`;
    $("btn-next").focus();
  }

  function next() {
    if (!game || !game.done) return;
    game.i++;
    if (game.i < game.picks.length) startRound();
    else endGame();
  }

  function endGame() {
    const max = game.picks.length * MAX_PTS;
    const prev = getBest(game.id);
    const record = game.total > prev;
    if (record) setBest(game.id, game.total);

    $("end-score").textContent = `${game.total} / ${max} pts`;
    const ratio = game.total / max;
    $("end-comment").textContent =
      ratio >= 0.85 ? "Un vrai explorateur, tu connais la région par cœur !" :
      ratio >= 0.6 ? "Bien joué, tu as le sens de l'orientation !" :
      ratio >= 0.3 ? "Pas mal, mais il va falloir réviser ta carte." :
      "Moussaillon... tu avais le vertige ?";
    $("end-record").textContent = record ? "🏆 Nouveau record !" : prev ? `Record : ${prev} pts` : "";

    const list = $("end-list");
    list.innerHTML = "";
    for (const r of game.results) {
      const li = document.createElement("li");
      li.textContent = r.nom;
      const s = document.createElement("span");
      s.textContent = `${r.pts} pts`;
      li.append(s);
      list.append(li);
    }
    show("end");
  }

  // ---------- mode éditeur ----------
  const ed = { point: null, focus: null, added: [] };

  function edRegion() { return REGIONS[$("ed-region").value]; }

  function openEditor() {
    fillRegionSelect($("ed-region"), false);
    loadEditorRegion();
    show("editor");
  }

  function loadEditorRegion() {
    const id = $("ed-region").value;
    $("ed-map-img").src = edRegion().carte;
    edMapZoom.reset();
    Object.assign(ed, { point: null, focus: null, added: [] });
    $("ed-name").value = "";
    $("ed-image").value = `images/${id}/lieux/`;
    updatePreview();
    renderEditor();
  }

  function updatePreview() {
    const path = $("ed-image").value.trim();
    const img = $("ed-preview-img");
    ed.focus = null;
    if (/\.(png|jpe?g|gif|webp|svg)$/i.test(path)) img.src = path;
    else img.removeAttribute("src");
    renderEditor();
  }

  function renderEditor() {
    const r = edRegion();
    if (!r) return;
    const layer = $("ed-markers");
    layer.innerHTML = "";
    r.lieux.forEach((l) => addMarker(layer, l, "existing", l.nom));
    ed.added.forEach((l) => addMarker(layer, l, "added", l.nom));
    if (ed.point) addMarker(layer, ed.point, "guess");

    const pl = $("ed-preview-markers");
    pl.innerHTML = "";
    if (ed.focus) addMarker(pl, { x: ed.focus[0], y: ed.focus[1] }, "focus");

    $("ed-coords").textContent = ed.point
      ? `Position choisie : x = ${ed.point.x} · y = ${ed.point.y}`
      : "Clique sur la carte pour placer le lieu.";
    $("ed-focus-info").textContent = ed.focus
      ? `Le zoom de départ sera centré ici (${ed.focus[0]}%, ${ed.focus[1]}%).`
      : "Optionnel : clique sur l'aperçu pour choisir où zoomer au départ (sinon : au hasard).";
    $("ed-output").value = ed.added.map(toLine).join("\n");
  }

  function toLine(l) {
    const focus = l.focus ? `, focus: [${l.focus[0]}, ${l.focus[1]}]` : "";
    return `      { nom: ${JSON.stringify(l.nom)}, image: ${JSON.stringify(l.image)}, x: ${l.x}, y: ${l.y}${focus} },`;
  }

  function edAdd() {
    const nom = $("ed-name").value.trim();
    const image = $("ed-image").value.trim();
    if (!ed.point) return alert("Clique d'abord sur la carte pour placer le lieu.");
    if (!nom) return alert("Donne un nom au lieu.");
    if (!image) return alert("Indique le chemin de l'image.");
    ed.added.push({ nom, image, x: ed.point.x, y: ed.point.y, focus: ed.focus });
    ed.point = null;
    $("ed-name").value = "";
    $("ed-image").value = image.replace(/[^/]*$/, "");
    updatePreview();
  }

  async function edCopy() {
    const ta = $("ed-output");
    try { await navigator.clipboard.writeText(ta.value); }
    catch { ta.select(); document.execCommand("copy"); }
    $("btn-ed-copy").textContent = "Copié !";
    setTimeout(() => { $("btn-ed-copy").textContent = "Copier"; }, 1500);
  }

  // ---------- branchements ----------
  fitMap($("map-img"));
  fitMap($("ed-map-img"));
  const mapZoom = zoomableMap($("map"));
  const edMapZoom = zoomableMap($("ed-map"));

  $("logo").addEventListener("click", goHome);
  $("select-region").addEventListener("change", updateHome);
  $("btn-start").addEventListener("click", () => startGame());
  $("btn-dezoom").addEventListener("click", dezoom);
  $("map").addEventListener("click", placeGuess);
  $("btn-validate").addEventListener("click", validate);
  $("btn-next").addEventListener("click", next);
  $("btn-replay").addEventListener("click", () => startGame(game && game.id));
  $("btn-home").addEventListener("click", goHome);

  // l'éditeur n'est proposé qu'en local, pas sur le site en ligne
  const isLocal = location.protocol === "file:" || ["localhost", "127.0.0.1"].includes(location.hostname);
  if (isLocal) $("btn-editor").classList.remove("hidden");
  $("btn-editor").addEventListener("click", openEditor);
  $("ed-region").addEventListener("change", loadEditorRegion);
  $("ed-image").addEventListener("input", updatePreview);
  $("ed-map").addEventListener("click", (e) => {
    ed.point = pointFromEvent(e, $("ed-map-img"));
    renderEditor();
  });
  $("ed-preview-img").addEventListener("click", (e) => {
    if (!$("ed-preview-img").getAttribute("src")) return;
    const p = pointFromEvent(e, $("ed-preview-img"));
    ed.focus = [p.x, p.y];
    renderEditor();
  });
  $("btn-ed-add").addEventListener("click", edAdd);
  $("btn-ed-copy").addEventListener("click", edCopy);
  $("btn-ed-back").addEventListener("click", goHome);

  // Entrée = valider / photo suivante
  document.addEventListener("keydown", (e) => {
    if (e.key !== "Enter" || !game || $("screen-game").classList.contains("hidden")) return;
    if (e.target.tagName === "BUTTON") return; // le bouton gère déjà Entrée
    if (game.done) next(); else validate();
  });

  goHome();
})();
