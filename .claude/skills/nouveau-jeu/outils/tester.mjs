// Teste un jeu dans Chrome ou Edge sans fenêtre. Aucune installation : Node 22 ou plus suffit.
// Usage : node tester.mjs <dossier-du-jeu> <dossier-captures> [scenario.js]
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";

const [jeu, sortie, scenario] = process.argv.slice(2);
if (!jeu || !sortie) { console.error("Usage : node tester.mjs <dossier-du-jeu> <dossier-captures> [scenario.js]"); process.exit(2); }
const page = resolve(jeu, "index.html");
if (!existsSync(page)) { console.error("Introuvable : " + page); process.exit(2); }

const navigateur = [
  process.env.NAVIGATEUR,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
].find((c) => c && existsSync(c));
if (!navigateur) { console.error("Chrome ou Edge introuvable (indique son chemin dans la variable NAVIGATEUR)."); process.exit(2); }

const TAILLES = {
  ordi: { width: 1280, height: 800, deviceScaleFactor: 1, mobile: false },
  telephone: { width: 375, height: 700, deviceScaleFactor: 2, mobile: true },
  hub: { width: 1200, height: 750, deviceScaleFactor: 1, mobile: false },
};
const DELAI = 60_000;
const problemes = new Set();
const pause = (ms) => new Promise((r) => setTimeout(r, ms));

mkdirSync(sortie, { recursive: true });
const profil = mkdtempSync(join(tmpdir(), "test-jeu-")); // profil vide : pas de record enregistré
const proc = spawn(navigateur, ["--headless=new", "--remote-debugging-port=0", "--user-data-dir=" + profil,
  "--no-first-run", "--no-default-browser-check", "--mute-audio", "--autoplay-policy=no-user-gesture-required", "about:blank"], { stdio: ["ignore", "ignore", "pipe"] });

let ws;
try {
  const adresse = await new Promise((ok, non) => {
    let texte = "";
    proc.stderr.on("data", (d) => {
      const m = (texte += d).match(/ws:\/\/[^\s]+/);
      if (m) ok(m[0]);
    });
    proc.on("error", non);
    proc.on("exit", () => non(new Error("Le navigateur s'est fermé.")));
    setTimeout(() => non(new Error("Le navigateur ne répond pas.")), 20_000).unref();
  });
  const cibles = await (await fetch(`http://${new URL(adresse).host}/json/list`)).json();
  ws = new WebSocket(cibles.find((c) => c.type === "page").webSocketDebuggerUrl);
  await new Promise((ok, non) => { ws.onopen = ok; ws.onerror = () => non(new Error("Connexion au navigateur impossible.")); });

  let numero = 0;
  const attentes = new Map(), ecouteurs = {};
  ws.onmessage = ({ data }) => {
    const m = JSON.parse(data);
    if (m.id) {
      const { ok, non } = attentes.get(m.id);
      attentes.delete(m.id);
      m.error ? non(new Error(m.error.message)) : ok(m.result);
    } else ecouteurs[m.method]?.(m.params);
  };
  const cdp = (method, params = {}) => new Promise((ok, non) => {
    const id = ++numero;
    attentes.set(id, { ok, non });
    ws.send(JSON.stringify({ id, method, params }));
    setTimeout(() => attentes.delete(id) && non(new Error(`Trop long (${DELAI / 1000} s) : ${method}`)), DELAI).unref();
  });

  let taille = "ordi";
  async function capturer(nom, format) {
    await cdp("Emulation.setDeviceMetricsOverride", TAILLES[format]);
    await pause(250);
    const { result } = await cdp("Runtime.evaluate", { returnByValue: true, expression: "document.documentElement.scrollWidth - innerWidth" });
    if (result.value > 1) problemes.add(`La page déborde en largeur de ${result.value} px (${nom}, ${format})`);
    const { data } = await cdp("Page.captureScreenshot", { format: "png" });
    const fichier = join(sortie, format === "hub" ? `${nom}.png` : `${nom}-${format}.png`);
    writeFileSync(fichier, Buffer.from(data, "base64"));
    console.log("Capture : " + fichier);
  }
  // sans format précisé : une capture ordinateur et une capture téléphone
  async function capturesDemandees(nom, format) {
    for (const f of format ? [format] : ["ordi", "telephone"]) await capturer(nom, f);
    await cdp("Emulation.setDeviceMetricsOverride", TAILLES[taille]);
  }

  ecouteurs["Runtime.exceptionThrown"] = ({ exceptionDetails: d }) => problemes.add("Erreur JavaScript : " + (d.exception?.description || d.text));
  ecouteurs["Runtime.consoleAPICalled"] = ({ type, args }) => {
    if (type === "error") problemes.add("console.error : " + args.map((a) => a.value ?? a.description).join(" "));
  };
  ecouteurs["Log.entryAdded"] = ({ entry }) => { if (entry.level === "error") problemes.add(`${entry.text} ${entry.url || ""}`); };
  ecouteurs["Page.javascriptDialogOpening"] = ({ message }) => {
    console.log("Fenêtre de message : " + message);
    cdp("Page.handleJavaScriptDialog", { accept: true }).catch(() => {});
  };
  ecouteurs["Runtime.bindingCalled"] = async ({ payload }) => {
    const { id, nom, format } = JSON.parse(payload);
    let erreur = null;
    try { await capturesDemandees(nom, format); } catch (e) { erreur = e.message; }
    cdp("Runtime.evaluate", { expression: `__captureFinie(${id}, ${JSON.stringify(erreur)})` }).catch(() => {});
  };

  await cdp("Runtime.enable");
  await cdp("Log.enable");
  await cdp("Page.enable");
  await cdp("Runtime.addBinding", { name: "__capture" });
  await cdp("Emulation.setDeviceMetricsOverride", TAILLES[taille]);
  const chargee = new Promise((ok) => { ecouteurs["Page.loadEventFired"] = ok; });
  await cdp("Page.navigate", { url: pathToFileURL(page).href });
  await Promise.race([chargee, pause(15_000).then(() => { throw new Error("La page met trop de temps à charger."); })]);
  await pause(300);
  await capturesDemandees("accueil");
  if (!scenario) await capturer("hub", "hub");

  if (scenario) {
    const code = `(async () => {
      const echecs = [];
      let n = 0; const enCours = {};
      window.__captureFinie = (id, erreur) => { erreur ? enCours[id][1](new Error(erreur)) : enCours[id][0](); };
      const attendre = (ms) => new Promise((r) => setTimeout(r, ms));
      const verifier = (condition, message) => { if (!condition) echecs.push(message); };
      const clic = (selecteur) => {
        const e = document.querySelector(selecteur);
        if (!e) throw new Error("Élément introuvable : " + selecteur);
        if (e.disabled) throw new Error("Bouton désactivé : " + selecteur);
        if (!e.getClientRects().length) throw new Error("Élément invisible : " + selecteur);
        e.click();
      };
      const capture = (nom, format) => new Promise((ok, non) => {
        enCours[++n] = [ok, non];
        __capture(JSON.stringify({ id: n, nom, format }));
      });
      ${readFileSync(scenario, "utf8")}
      ;return echecs;
    })()`;
    const r = await cdp("Runtime.evaluate", { expression: code, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) problemes.add("Scénario interrompu : " + (r.exceptionDetails.exception?.description || r.exceptionDetails.text));
    else for (const e of r.result.value) problemes.add("Vérification ratée : " + e);
  }
  await pause(200);
} catch (e) {
  problemes.add(e.message);
} finally {
  ws?.close();
  const ferme = new Promise((r) => (proc.exitCode !== null ? r() : proc.once("exit", r)));
  proc.kill();
  await Promise.race([ferme, pause(3000)]);
  try { rmSync(profil, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } catch { /* dossier temporaire */ }
}

if (problemes.size) {
  console.log(`\n${problemes.size} problème(s) :`);
  for (const p of problemes) console.log(" - " + p);
  process.exit(1);
}
console.log("\nTout est bon.");
process.exit(0);
