// Scénario pour le quiz du modèle : une partie sans faute, puis une deuxième.
const bonneReponse = () => {
  const m = window.CONTENU.find((c) => c.question === document.querySelector("#question").textContent);
  return [...document.querySelectorAll("#reponses button")].find((b) => b.textContent === m.reponses[0]);
};
clic("#btn-jouer");
await capture("jeu");
await capture("hub", "hub");
for (let i = 0; i < 3; i++) {
  bonneReponse().click();
  clic("#btn-suivant");
}
verifier(document.querySelector("#score-final").textContent === "300 / 300 pts", "score parfait = 300");
verifier(document.querySelector("#record-final").textContent.includes("Nouveau record"), "nouveau record annoncé");
await capture("fin");
clic("#btn-rejouer");
verifier(document.querySelector("#info-score").textContent === "0 pts", "Rejouer remet le score à zéro");
