/* =====================================================================
   script.js — Portfolio Issak Dirir
   1. Génère les cartes des réalisations et le tableau E5 depuis projets.js
   2. Gère les filtres, la fenêtre de détail et la copie de l'e-mail
   3. Ajoute les animations : apparition au défilement, compteurs,
      barre de progression, menu actif, effets de survol à la souris
   ===================================================================== */

/* Respecte le réglage "réduire les animations" de l'ordinateur */
const moinsAnimations = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- 1. Cartes des réalisations ---------- */
const grille = document.getElementById("grille");

PROJETS.forEach(function (projet, i) {
  const carte = document.createElement("button");
  carte.type = "button";
  carte.className = "carte reveal";
  carte.style.setProperty("--n", i % 6);        // décalage de l'animation d'apparition
  carte.dataset.competences = projet.competences.join(" ");
  // Une ligne par réalisation : numéro, titre + résumé, cadre + compétences, flèche
  carte.innerHTML =
    '<span class="num">' + projet.ref.replace("RP-", "") + "</span>" +
    '<span class="corps"><h3>' + projet.titre + "</h3><p>" + projet.resume + "</p></span>" +
    '<span class="meta"><span class="cadre-ligne">' + projet.cadre + " — " + projet.lieu + "</span>" +
    '<span class="tags">' + projet.competences.map(c => '<span class="tag">' + c + "</span>").join("") + "</span></span>" +
    '<span class="fleche" aria-hidden="true">→</span>';
  carte.addEventListener("click", function () { ouvrirDetail(i); });
  grille.appendChild(carte);
});

/* ---------- 2. Filtres par compétence ---------- */
const filtres = document.getElementById("filtres");
["Toutes"].concat(Object.keys(COMPETENCES)).forEach(function (nom) {
  const bouton = document.createElement("button");
  bouton.type = "button";
  bouton.textContent = nom;
  bouton.setAttribute("aria-pressed", nom === "Toutes");
  bouton.addEventListener("click", function () {
    filtres.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b === bouton));
    grille.querySelectorAll(".carte").forEach(function (carte) {
      const garde = nom === "Toutes" || carte.dataset.competences.includes(nom);
      carte.classList.toggle("estompee", !garde);
    });
  });
  filtres.appendChild(bouton);
});

/* ---------- 3. Fenêtre de détail ---------- */
const fenetre = document.getElementById("detail");
const liste = items => "<ul>" + items.map(m => "<li>" + m + "</li>").join("") + "</ul>";

function ouvrirDetail(i) {
  const p = PROJETS[i];
  let html =
    '<span class="label">' + p.ref + "</span>" +
    '<h3 id="detail-titre">' + p.titre + "</h3>" +
    '<p class="cadre">' + p.cadre + " · " + p.lieu + (p.periode ? " · " + p.periode : "") + "</p>" +
    "<h4>Contexte</h4><p>" + p.contexte + "</p>";
  if (p.missions) html += "<h4>Missions</h4>" + liste(p.missions);
  // Rubriques libres (Mon rôle, Démarche, Résultat…) : texte ou liste
  (p.details || []).forEach(function (d) {
    html += "<h4>" + d.titre + "</h4>" + (d.liste ? liste(d.liste) : "<p>" + d.texte + "</p>");
  });
  html +=
    '<h4>Outils</h4><div class="tags">' + p.outils.map(o => '<span class="tag">' + o + "</span>").join("") + "</div>" +
    '<h4>Compétences</h4><div class="tags">' + p.competences.map(c => '<span class="tag">' + c + " · " + COMPETENCES[c] + "</span>").join("") + "</div>";
  // Documents liés (PDF, PowerPoint…)
  if (p.documents && p.documents.length) {
    html += '<div class="documents">' + p.documents.map(function (doc, k) {
      const classe = k === 0 ? "pill pill-signal" : "pill pill-ligne";
      const cible = doc.telecharger ? " download" : ' target="_blank" rel="noopener"';
      return '<a class="' + classe + '" href="' + doc.href + '"' + cible + ">" + doc.label + "</a>";
    }).join("") + "</div>";
  }
  document.getElementById("detail-contenu").innerHTML = html;
  fenetre.showModal();   // la touche Échap ferme la fenêtre automatiquement
  fenetre.scrollTop = 0;
}
fenetre.querySelector(".fermer").addEventListener("click", () => fenetre.close());
fenetre.addEventListener("click", function (e) { if (e.target === fenetre) fenetre.close(); }); // clic en dehors

/* ---------- 4. Tableau de synthèse E5 ---------- */
const codes = Object.keys(COMPETENCES);
let html = "<thead><tr><th scope='col' style='text-align:left'>Réalisation</th>";
codes.forEach(c => html += "<th scope='col'><b>" + c + "</b></th>");
html += "</tr></thead><tbody>";

let n = 0;   // numéro de la coche, pour les faire apparaître l'une après l'autre
PROJETS.forEach(function (p, i) {
  html += "<tr data-i='" + i + "'><th scope='row'><small>" + p.ref + "</small>" + p.titre + "</th>";
  codes.forEach(function (c) {
    html += p.competences.includes(c)
      ? "<td><span class='coche' style='--n:" + (n++) + "' aria-label='oui'>✓</span></td>"
      : "<td class='vide'>–</td>";
  });
  html += "</tr>";
});

// Ligne "Total" calculée automatiquement
html += "</tbody><tfoot><tr><th>Total</th>";
codes.forEach(c => html += "<td>" + PROJETS.filter(p => p.competences.includes(c)).length + "</td>");
html += "</tr></tfoot>";

const tableau = document.getElementById("tableau");
tableau.innerHTML = html;
tableau.querySelectorAll("tbody tr").forEach(tr => tr.addEventListener("click", () => ouvrirDetail(Number(tr.dataset.i))));

document.getElementById("legende").innerHTML =
  codes.map(c => "<div><dt>" + c + "</dt><dd>" + COMPETENCES[c] + "</dd></div>").join("");

/* Chiffres clés calculés depuis les données */
const couvertes = codes.filter(c => PROJETS.some(p => p.competences.includes(c))).length;
document.getElementById("nb-projets").textContent = PROJETS.length;
document.getElementById("nb-competences").textContent = couvertes + "/" + codes.length;
// Tuile "réalisations" : une case par réalisation ; tuile "compétences" : anneau rempli à la bonne proportion
document.getElementById("cases").innerHTML = PROJETS.map((p, i) => '<i style="--i:' + i + '" title="' + p.ref + '"></i>').join("");
document.getElementById("anneau-comp").style.setProperty("--ratio", couvertes / codes.length);

/* ---------- 5. Copier l'adresse e-mail ---------- */
const toast = document.getElementById("toast");
function afficherMessage(texte) {
  toast.textContent = texte;
  toast.classList.add("montre");
  setTimeout(() => toast.classList.remove("montre"), 1800);
}
document.getElementById("copier").addEventListener("click", function () {
  const email = document.getElementById("email").textContent;
  navigator.clipboard.writeText(email)
    .then(() => afficherMessage("Adresse e-mail copiée"))
    .catch(() => afficherMessage(email));
});

/* =====================================================================
   ANIMATIONS DE LA PAGE
   (la scène 3D de l'accueil est dans scene3d.js)
   ===================================================================== */

/* ---------- 6. Apparition au défilement ---------- */
// Les titres de section montent derrière un masque, les blocs glissent doucement.
document.querySelectorAll(".titre, .geant").forEach(function (t) {
  // chaque ligne du titre (séparées par <br>) est enveloppée pour être révélée seule
  t.innerHTML = t.innerHTML.split(/<br\s*\/?>/i)
    .map((ligne, i) => '<span class="ligne-masque"><span style="--n:' + i + '">' + ligne + "</span></span>")
    .join("");
  t.classList.add("reveal-titre");
});
document.querySelectorAll(".kicker, .sous-titre, .ledger > li, .tuile, .travail, .table-scroll, .fil > li, .accordeon details, .ligne, .sources, .profil, .filtres")
  .forEach(function (el) {
    if (el.closest(".hero")) return;
    el.classList.add("reveal");
    el.style.setProperty("--n", Array.from(el.parentElement.children).indexOf(el) % 6);
  });

const observateur = new IntersectionObserver(function (entrees) {
  entrees.forEach(function (e) {
    if (e.isIntersecting) { e.target.classList.add("visible"); observateur.unobserve(e.target); }
  });
}, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
document.querySelectorAll(".reveal, .reveal-titre").forEach(el => observateur.observe(el));

/* ---------- 7. Compteurs des chiffres clés ---------- */
function animerCompteur(el) {
  const texte = el.textContent, cible = parseInt(texte, 10), suite = texte.replace(String(cible), "");
  const debut = performance.now();
  (function etape(t) {
    const a = Math.min((t - debut) / 1400, 1), doux = 1 - Math.pow(1 - a, 4);
    el.textContent = Math.round(cible * doux) + suite;
    if (a < 1) requestAnimationFrame(etape);
  })(debut);
}
if (!moinsAnimations) {
  const obs = new IntersectionObserver(function (entrees) {
    entrees.forEach(function (e) { if (e.isIntersecting) { animerCompteur(e.target); obs.unobserve(e.target); } });
  }, { threshold: 0.6 });
  document.querySelectorAll(".tuile strong").forEach(el => obs.observe(el));
}

/* ---------- 8. Navigation : pilule qui se compacte, lien actif ---------- */
const nav = document.getElementById("nav");
const liens = document.querySelectorAll(".nav nav a");
const cibles = Array.from(liens).map(a => document.querySelector(a.getAttribute("href")));
const barre = document.createElement("div");
barre.className = "progression";
document.body.prepend(barre);
function auDefilement() {
  const y = window.scrollY, h = document.documentElement.scrollHeight - innerHeight;
  barre.style.transform = "scaleX(" + (h > 0 ? y / h : 0) + ")";
  nav.classList.toggle("compacte", y > innerHeight * 0.5);
  let actif = -1;
  cibles.forEach((s, i) => { if (s && s.getBoundingClientRect().top < innerHeight * 0.4) actif = i; });
  liens.forEach((a, i) => a.classList.toggle("actif", i === actif));
}
addEventListener("scroll", auDefilement, { passive: true });
auDefilement();

/* ---------- 9. Bandeau d'outils : défilement infini, accéléré par le scroll ---------- */
const outils = [...new Set(PROJETS.flatMap(p => p.outils).concat(["PowerShell", "Bash", "Salesforce", "Office 365"]))];
const piste = document.getElementById("bandeau");
piste.innerHTML = outils.concat(outils).map(o => "<span>" + o + "</span>").join("");
let decalage = 0, vitesse = 0, dernierY = scrollY, sens = -1;
(function defiler() {
  const y = scrollY, dy = y - dernierY;
  if (dy !== 0) sens = dy > 0 ? -1 : 1;                    // le bandeau suit le sens du défilement
  vitesse += (Math.abs(dy) * 0.35 - vitesse) * 0.08;
  dernierY = y;
  if (!moinsAnimations) decalage += sens * (0.6 + vitesse);
  const moitie = piste.scrollWidth / 2;
  if (moitie > 0) { if (-decalage >= moitie) decalage += moitie; if (decalage > 0) decalage -= moitie; }
  piste.style.translate = decalage + "px 0";
  requestAnimationFrame(defiler);
})();

/* ---------- 10. Carte de profil : inclinaison 3D vers la souris + reflet ---------- */
const profil = document.getElementById("profil");
if (profil && !moinsAnimations && matchMedia("(hover: hover)").matches) {
  profil.addEventListener("pointermove", function (e) {
    const r = profil.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
    profil.style.setProperty("--ry", (x * 14).toFixed(2) + "deg");
    profil.style.setProperty("--rx", (-y * 14).toFixed(2) + "deg");
    profil.style.setProperty("--gx", (50 + x * 100).toFixed(1) + "%");
    profil.style.setProperty("--gy", (50 + y * 100).toFixed(1) + "%");
  });
  profil.addEventListener("pointerleave", function () {
    profil.style.setProperty("--rx", "0deg"); profil.style.setProperty("--ry", "0deg");
  });
}

/* ---------- 11. Bouton "retour en haut" avec anneau de progression ---------- */
const haut = document.createElement("button");
haut.className = "haut";
haut.type = "button";
haut.setAttribute("aria-label", "Revenir en haut de la page");
haut.innerHTML = '<svg viewBox="0 0 48 48" aria-hidden="true"><circle class="piste" cx="24" cy="24" r="22"/><circle class="avance" cx="24" cy="24" r="22"/></svg>↑';
haut.addEventListener("click", () => scrollTo({ top: 0 }));
document.body.appendChild(haut);
addEventListener("scroll", function () {
  const h = document.documentElement.scrollHeight - innerHeight;
  haut.style.setProperty("--p", scrollY / h);
  haut.classList.toggle("montre", scrollY > innerHeight * 1.5);
}, { passive: true });

/* ---------- 12. Écran de connexion (court, se passe au clic) ---------- */
const connexion = document.getElementById("connexion");
if (connexion) {
  const fermerConnexion = () => { connexion.classList.add("fini"); setTimeout(() => connexion.remove(), 900); };
  if (moinsAnimations || sessionStorageLu("vu")) connexion.remove();
  else { setTimeout(() => connexion.classList.add("ok"), 650); setTimeout(fermerConnexion, 1250); connexion.addEventListener("click", fermerConnexion); }
}
function sessionStorageLu(cle) {
  try { const v = sessionStorage.getItem(cle); sessionStorage.setItem(cle, "1"); return v; } catch (e) { return null; }
}

/* ---------- 13. Domaines : la liste géante suit le défilement ---------- */
const services = document.getElementById("services");
const itemsServices = services.querySelectorAll(".services-liste li");
const visuels = services.querySelectorAll(".srv-svg");
const pointsServices = services.querySelectorAll(".services-points i");
let serviceActif = 0;
function majServices() {
  const r = services.getBoundingClientRect(), course = r.height - innerHeight;
  const p = course > 0 ? Math.min(0.999, Math.max(0, -r.top / course)) : 0;
  const i = Math.floor(p * itemsServices.length);
  if (i === serviceActif) return;
  serviceActif = i;
  [itemsServices, visuels, pointsServices].forEach(liste => liste.forEach((el, k) => el.classList.toggle("active", k === i)));
}
addEventListener("scroll", majServices, { passive: true });
// Un clic sur un domaine fait défiler jusqu'à lui
itemsServices.forEach((li, k) => li.addEventListener("click", () => {
  const course = services.offsetHeight - innerHeight;
  scrollTo({ top: services.offsetTop + course * (k + 0.5) / itemsServices.length });
}));

/* ---------- 14. Points de navigation sur le côté ---------- */
const points = document.querySelectorAll("#points a");
const sectionsPoints = Array.from(points).map(a => document.getElementById(a.dataset.cible));
function majPoints() {
  let actif = 0;
  sectionsPoints.forEach((s, i) => { if (s && s.getBoundingClientRect().top < innerHeight * 0.5) actif = i; });
  points.forEach((a, i) => a.classList.toggle("actif", i === actif));
  // sur fond clair (synthèse), les points passent en sombre
  const claire = document.getElementById("synthese").getBoundingClientRect();
  document.getElementById("points").classList.toggle("sur-clair", claire.top < innerHeight / 2 && claire.bottom > innerHeight / 2);
}
addEventListener("scroll", majPoints, { passive: true });
majPoints();

/* ---------- 15. Autres travaux : carrousel horizontal ---------- */
const pisteTravaux = document.getElementById("travaux-piste");
const cartesTravaux = pisteTravaux.querySelectorAll(".travail");
const compteur = document.getElementById("compteur");
function largeurPas() { return cartesTravaux[0].getBoundingClientRect().width + 16; }
document.getElementById("prec").addEventListener("click", () => pisteTravaux.scrollBy({ left: -largeurPas(), behavior: "smooth" }));
document.getElementById("suiv").addEventListener("click", () => pisteTravaux.scrollBy({ left: largeurPas(), behavior: "smooth" }));
pisteTravaux.addEventListener("scroll", () => {
  const i = Math.round(pisteTravaux.scrollLeft / largeurPas());
  compteur.textContent = Math.min(cartesTravaux.length, i + 1) + " / " + cartesTravaux.length;
}, { passive: true });
compteur.textContent = "1 / " + cartesTravaux.length;
// Glisser à la souris (au doigt, le défilement natif suffit)
let tire = false, tireX = 0, tireDepart = 0, aGlisse = false;
pisteTravaux.addEventListener("pointerdown", e => {
  if (e.pointerType !== "mouse") return;
  tire = true; aGlisse = false; tireX = e.clientX; tireDepart = pisteTravaux.scrollLeft; pisteTravaux.classList.add("tire");
});
addEventListener("pointermove", e => {
  if (!tire) return;
  if (Math.abs(e.clientX - tireX) > 5) aGlisse = true;
  pisteTravaux.scrollLeft = tireDepart - (e.clientX - tireX);
});
addEventListener("pointerup", () => { tire = false; pisteTravaux.classList.remove("tire"); });
pisteTravaux.addEventListener("click", e => { if (aGlisse) { e.preventDefault(); aGlisse = false; } }, true);
pisteTravaux.addEventListener("dragstart", e => e.preventDefault());

/* ---------- 16. Synthèse : un empilement de cubes 3D par compétence ---------- */
const cubes = document.getElementById("cubes");
cubes.innerHTML = codes.map(function (c) {
  const nb = PROJETS.filter(p => p.competences.includes(c)).length;
  let pile = "";
  for (let k = 0; k < nb; k++) pile += '<i class="cube" style="--k:' + k + '"><b></b><b></b><b></b></i>';
  return '<div class="colonne"><div class="pile" style="--nb:' + nb + '">' + pile + "</div>" +
    "<strong>" + nb + "</strong><span>" + c + "</span></div>";
}).join("");
cubes.classList.add("reveal");
observateur.observe(cubes);

/* ---------- 17. Tuiles des chiffres clés : lueur qui suit la souris ---------- */
document.querySelectorAll(".tuile").forEach(function (t) {
  t.addEventListener("pointermove", function (e) {
    const r = t.getBoundingClientRect();
    t.style.setProperty("--mx", (e.clientX - r.left) + "px");
    t.style.setProperty("--my", (e.clientY - r.top) + "px");
  });
});
