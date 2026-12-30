/* =====================================================================
   script.js — Portfolio Issak Dirir (site en plusieurs pages)
   Le même fichier sert toutes les pages : chaque bloc vérifie d'abord
   que les éléments dont il a besoin existent sur la page affichée.
   1. Liens vers les documents (visionneuse document.html)
   2. Réalisations : liste, filtres, fiche d'une réalisation (projet.html)
   3. Tableau de synthèse E5, chiffres clés
   4. Visionneuse de PDF (document.html)
   5. Menu mobile, copie de l'e-mail
   6. Animations : apparition au défilement, compteurs, menu, survols…
   (la scène 3D de l'accueil est dans scene3d.js)
   ===================================================================== */

/* Respecte le réglage "réduire les animations" de l'ordinateur */
const moinsAnimations = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const $ = id => document.getElementById(id);
const codes = Object.keys(COMPETENCES);
const page = document.body.dataset.page;

/* ---------- 1. Liens vers les documents ---------- */
// Un PDF s'ouvre dans la visionneuse du site (même onglet), le reste se télécharge.
function lienDocument(doc) {
  if (doc.telecharger || !/\.pdf$/i.test(doc.href)) return { href: doc.href, attr: " download" };
  return { href: "document.html?f=" + encodeURIComponent(doc.href), attr: "" };
}
const pageProjet = p => "projet.html?ref=" + encodeURIComponent(p.ref);

/* ---------- 2a. Liste des réalisations (realisations.html) ---------- */
// Une carte illustrée par réalisation. Le visuel porte un nom de transition
// (view-transition-name) : en ouvrant la fiche, il « vole » jusqu'à sa place.
const nomVisuel = p => "visuel-" + p.ref.toLowerCase();
const grille = $("grille");
if (grille) {
  grille.className = "projets";
  PROJETS.forEach(function (projet, i) {
    const carte = document.createElement("a");
    carte.href = pageProjet(projet);
    carte.className = "projet reveal";
    carte.style.setProperty("--n", i % 3);        // décalage de l'animation d'apparition
    carte.style.viewTransitionName = "carte-" + projet.ref.toLowerCase();
    carte.dataset.competences = projet.competences.join(" ");
    carte.innerHTML =
      '<div class="projet-visuel" style="view-transition-name:' + nomVisuel(projet) + '">' +
        (projet.image ? '<img src="' + projet.image + '" alt="' + (projet.imageAlt || "") + '" loading="' + (i < 3 ? "eager" : "lazy") + '" decoding="async">' : "") +
        '<span class="projet-ref">' + projet.ref + "</span>" +
      "</div>" +
      '<div class="projet-texte">' +
        '<p class="projet-cadre">' + projet.cadre + " · " + projet.lieu + "</p>" +
        "<h3>" + projet.titre + "</h3>" +
        "<p>" + projet.resume + "</p>" +
        '<div class="tags">' + projet.competences.map(c => '<span class="tag">' + c + "</span>").join("") + "</div>" +
      "</div>" +
      '<span class="fleche" aria-hidden="true">→</span>';
    grille.appendChild(carte);
  });

  /* Filtres par compétence : les cartes se réorganisent en douceur (View Transitions) */
  const filtres = $("filtres");
  ["Toutes"].concat(codes).forEach(function (nom) {
    const bouton = document.createElement("button");
    bouton.type = "button";
    bouton.textContent = nom;
    bouton.setAttribute("aria-pressed", nom === "Toutes");
    bouton.addEventListener("click", function () {
      const appliquer = function () {
        filtres.querySelectorAll("button").forEach(b => b.setAttribute("aria-pressed", b === bouton));
        grille.classList.toggle("filtre", nom !== "Toutes");
        grille.querySelectorAll(".projet").forEach(function (carte) {
          carte.hidden = !(nom === "Toutes" || carte.dataset.competences.includes(nom));
          carte.classList.add("visible");
        });
      };
      if (document.startViewTransition && !moinsAnimations) document.startViewTransition(appliquer);
      else appliquer();
    });
    filtres.appendChild(bouton);
  });
}

/* ---------- 2b. Fiche d'une réalisation (projet.html?ref=RP-05) ---------- */
const fiche = $("fiche-contenu");
if (fiche) {
  const ref = new URLSearchParams(location.search).get("ref");
  let i = PROJETS.findIndex(p => p.ref === ref);
  if (i < 0) {
    fiche.innerHTML = '<h1 class="fiche-titre">Réalisation introuvable</h1><p class="sous-titre">Cette réalisation n\'existe pas. <a class="lien-signal" href="realisations.html">Voir toutes les réalisations</a></p>';
  } else {
    const p = PROJETS[i];
    const liste = items => "<ul>" + items.map(m => "<li>" + m + "</li>").join("") + "</ul>";
    document.title = p.ref + " · " + p.titre + " · Issak Dirir";

    // La présentation (premier PDF) s'affiche dans la page ; les autres documents en boutons
    const docs = p.documents || [];
    const presentation = docs.find(d => /\.pdf$/i.test(d.href) && !d.telecharger);
    let html =
      '<header class="fiche-tete' + (p.image ? " avec-visuel" : "") + '"><div class="fiche-hero-texte">' +
      '<p class="kicker">' + p.ref + " · " + p.cadre + "</p>" +
      '<h1 class="fiche-titre">' + p.titre + "</h1>" +
      '<p class="cadre">' + p.lieu + (p.periode ? " · " + p.periode : "") + "</p>" +
      '<p class="fiche-resume">' + p.resume + "</p>";
    if (docs.length) {
      html += '<div class="documents">' + docs.map(function (doc, k) {
        const l = lienDocument(doc);
        const classe = k === 0 ? "pill pill-signal" : "pill pill-ligne";
        return '<a class="' + classe + '" href="' + l.href + '"' + l.attr + ">" + doc.label + "</a>";
      }).join("") + "</div>";
    }
    html += "</div>";
    if (p.image) {
      html += '<figure class="fiche-visuel" id="fiche-visuel"><div class="fiche-visuel-cadre" style="view-transition-name:' + nomVisuel(p) + '">' +
        '<img src="' + p.image + '" alt="' + (p.imageAlt || "") + '"></div></figure>';
    }
    html += "</header>";

    // Repères rapides : outils et compétences, en bande sous l'en-tête
    html += '<div class="fiche-reperes">' +
      '<div><h2>Compétences E5</h2><ul class="comp-liste">' + p.competences.map(c => "<li><b>" + c + "</b>" + COMPETENCES[c] + "</li>").join("") + "</ul></div>" +
      '<div><h2>Outils</h2><div class="tags">' + p.outils.map(o => '<span class="tag">' + o + "</span>").join("") + "</div></div>" +
      "</div>";

    // Le corps : une carte par rubrique
    // Les longues listes prennent toute la largeur ; les autres rubriques vont par deux,
    // et une rubrique restée seule sur sa ligne s'élargit (pas de trou dans la grille).
    const blocs = [{ titre: "Contexte", texte: p.contexte, large: true }];
    if (p.missions) blocs.push({ titre: "Missions", liste: p.missions });
    (p.details || []).forEach(d => blocs.push(Object.assign({}, d)));
    blocs.forEach(b => { if (b.liste && b.liste.length > 4) b.large = true; });
    let seuls = [];
    blocs.concat([{ large: true }]).forEach(function (b) {
      if (b.large) { if (seuls.length % 2) seuls[seuls.length - 1].large = true; seuls = []; }
      else seuls.push(b);
    });
    html += '<div class="fiche-blocs">' + blocs.map(b =>
      '<section class="bloc' + (b.large ? " bloc-large" : "") + '"><h2>' + b.titre + "</h2>" + (b.liste ? liste(b.liste) : "<p>" + b.texte + "</p>") + "</section>"
    ).join("") + "</div>";

    if (presentation) {
      html += '<section class="fiche-presentation"><h2>Présentation</h2>' +
        '<div class="visionneuse"><iframe src="' + presentation.href + '#view=FitH" title="Présentation ' + p.ref + '" loading="lazy"></iframe></div>' +
        '<p class="doc-mobile">Sur téléphone, ouvrez la présentation avec le bouton « ' + presentation.label + ' » plus haut.</p></section>';
    }
    fiche.innerHTML = html;

    // Réalisations précédente et suivante, avec leur visuel
    const prec = PROJETS[(i - 1 + PROJETS.length) % PROJETS.length];
    const suiv = PROJETS[(i + 1) % PROJETS.length];
    const voisin = (q, classe, etiquette) => '<a class="' + classe + '" href="' + pageProjet(q) + '">' +
      (q.image ? '<img src="' + q.image + '" alt="" loading="lazy">' : "") +
      "<span>" + etiquette + "</span><b>" + q.titre + "</b></a>";
    $("voisins").innerHTML = voisin(prec, "suite-prec", "← " + prec.ref) + voisin(suiv, "suite-suiv", suiv.ref + " →");
  }
}

/* ---------- 2c. Effet 3D : la carte s'incline vers la souris, le visuel suit en parallaxe ---------- */
if (!moinsAnimations && matchMedia("(hover: hover)").matches) {
  document.querySelectorAll(".projet, .fiche-visuel").forEach(function (el) {
    el.addEventListener("pointermove", function (e) {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      el.style.setProperty("--ry", (x * 10).toFixed(2) + "deg");
      el.style.setProperty("--rx", (-y * 8).toFixed(2) + "deg");
      el.style.setProperty("--mx", (e.clientX - r.left) + "px");
      el.style.setProperty("--my", (e.clientY - r.top) + "px");
    });
    el.addEventListener("pointerleave", function () {
      el.style.setProperty("--rx", "0deg"); el.style.setProperty("--ry", "0deg");
    });
  });
}

/* ---------- 3a. Tableau de synthèse E5 (synthese.html) ---------- */
const tableau = $("tableau");
if (tableau) {
  let html = "<thead><tr><th scope='col' style='text-align:left'>Réalisation</th>";
  codes.forEach(c => html += "<th scope='col'><b>" + c + "</b></th>");
  html += "</tr></thead><tbody>";
  let n = 0;   // numéro de la coche, pour les faire apparaître l'une après l'autre
  PROJETS.forEach(function (p, i) {
    html += "<tr data-i='" + i + "'><th scope='row'><a href='" + pageProjet(p) + "'><small>" + p.ref + "</small>" + p.titre + "</a></th>";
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
  tableau.innerHTML = html;
  // Un clic n'importe où sur la ligne ouvre la fiche de la réalisation
  tableau.querySelectorAll("tbody tr").forEach(tr => tr.addEventListener("click", () => { location.href = pageProjet(PROJETS[Number(tr.dataset.i)]); }));
  $("legende").innerHTML = codes.map(c => "<div><dt>" + c + "</dt><dd>" + COMPETENCES[c] + "</dd></div>").join("");
}

/* ---------- 3b. Chiffres clés de l'accueil, calculés depuis les données ---------- */
if ($("nb-projets")) {
  const couvertes = codes.filter(c => PROJETS.some(p => p.competences.includes(c))).length;
  $("nb-projets").textContent = PROJETS.length;
  $("nb-competences").textContent = couvertes + "/" + codes.length;
  // Tuile "réalisations" : une case par réalisation ; tuile "compétences" : anneau rempli à la bonne proportion
  $("cases").innerHTML = PROJETS.map((p, i) => '<i style="--i:' + i + '" title="' + p.ref + '"></i>').join("");
  $("anneau-comp").style.setProperty("--ratio", couvertes / codes.length);
}

/* ---------- 4. Visionneuse de PDF (document.html?f=fichier.pdf) ---------- */
const cadreDoc = $("doc-cadre");
if (cadreDoc) {
  // Seuls les PDF connus du site s'ouvrent : ceux des réalisations et ceux de DOCUMENTS
  const connus = Object.assign({}, DOCUMENTS);
  PROJETS.forEach(p => (p.documents || []).forEach(d => {
    if (/\.pdf$/i.test(d.href)) connus[d.href] = { titre: p.titre, rubrique: p.ref + " · " + d.label.replace(/\s*\(.*\)$/, ""), retour: pageProjet(p) };
  }));
  const f = new URLSearchParams(location.search).get("f");
  const info = connus[f];
  if (!info) {
    $("doc-titre").textContent = "Document introuvable";
    $("visionneuse").remove();
    $("doc-mobile").textContent = "Ce document n'existe pas ou n'est plus disponible.";
  } else {
    document.title = info.titre + " · Issak Dirir";
    $("doc-kicker").textContent = info.rubrique;
    $("doc-titre").textContent = info.titre;
    $("doc-retour").href = info.retour;
    $("doc-retour").textContent = info.retour === "index.html" ? "← Retour à l'accueil" : "← Retour";
    cadreDoc.src = f + "#view=FitH";
    $("doc-actions").innerHTML =
      '<a class="pill pill-signal" href="' + f + '">Ouvrir le PDF</a>' +
      '<a class="pill pill-ligne" href="' + f + '" download>Télécharger</a>';
  }
}

/* ---------- 5a. Menu sur mobile (bouton à deux traits) ---------- */
const nav = $("nav");
const burger = $("burger");
if (burger) {
  burger.addEventListener("click", function () {
    const ouvert = nav.classList.toggle("ouvert");
    burger.setAttribute("aria-expanded", ouvert);
    burger.setAttribute("aria-label", ouvert ? "Fermer le menu" : "Ouvrir le menu");
  });
  addEventListener("keydown", e => { if (e.key === "Escape" && nav.classList.contains("ouvert")) burger.click(); });
}

/* ---------- 5b. Copier l'adresse e-mail (contact.html) ---------- */
const toast = $("toast");
function afficherMessage(texte) {
  toast.textContent = texte;
  toast.classList.add("montre");
  setTimeout(() => toast.classList.remove("montre"), 1800);
}
if ($("copier")) {
  $("copier").addEventListener("click", function () {
    const email = $("email").textContent;
    navigator.clipboard.writeText(email)
      .then(() => afficherMessage("Adresse e-mail copiée"))
      .catch(() => afficherMessage(email));
  });
}

/* =====================================================================
   ANIMATIONS
   ===================================================================== */

/* ---------- 6. Apparition au défilement ---------- */
// Les titres montent derrière un masque, les blocs glissent doucement.
document.querySelectorAll(".titre, .geant").forEach(function (t) {
  // chaque ligne du titre (séparées par <br>) est enveloppée pour être révélée seule
  t.innerHTML = t.innerHTML.split(/<br\s*\/?>/i)
    .map((ligne, i) => '<span class="ligne-masque"><span style="--n:' + i + '">' + ligne + "</span></span>")
    .join("");
  t.classList.add("reveal-titre");
});
document.querySelectorAll(".kicker, .sous-titre, .ledger > li, .tuile, .travail, .porte, .table-scroll, .fil > li, .accordeon details, .ligne, .sources, .profil, .filtres, .suite a")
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

/* ---------- 8. Navigation : la pilule se compacte, barre de progression ---------- */
const barre = document.createElement("div");
barre.className = "progression";
document.body.prepend(barre);
// Sur l'accueil, la pilule reste transparente au-dessus de la scène 3D
const seuilCompacte = page === "index" ? innerHeight * 0.5 : 24;
function auDefilement() {
  const y = window.scrollY, h = document.documentElement.scrollHeight - innerHeight;
  barre.style.transform = "scaleX(" + (h > 0 ? y / h : 0) + ")";
  nav.classList.toggle("compacte", y > seuilCompacte);
}
addEventListener("scroll", auDefilement, { passive: true });
auDefilement();

/* ---------- 9. Bandeau d'outils : défilement infini, accéléré par le scroll ---------- */
const piste = $("bandeau");
if (piste) {
  const outils = [...new Set(PROJETS.flatMap(p => p.outils).concat(["PowerShell", "Bash", "Salesforce", "Office 365"]))];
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
}

/* ---------- 10. Carte de profil : inclinaison 3D vers la souris + reflet ---------- */
const profil = $("profil");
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
  haut.style.setProperty("--p", h > 0 ? scrollY / h : 0);
  haut.classList.toggle("montre", scrollY > innerHeight * 1.2);
}, { passive: true });

/* ---------- 12. Écran de connexion de l'accueil (une fois par visite) ---------- */
const connexion = $("connexion");
if (connexion) {
  const fermerConnexion = () => { connexion.classList.add("fini"); setTimeout(() => connexion.remove(), 900); };
  if (moinsAnimations || sessionStorageLu("vu")) connexion.remove();
  else { setTimeout(() => connexion.classList.add("ok"), 650); setTimeout(fermerConnexion, 1250); connexion.addEventListener("click", fermerConnexion); }
}
function sessionStorageLu(cle) {
  try { const v = sessionStorage.getItem(cle); sessionStorage.setItem(cle, "1"); return v; } catch (e) { return null; }
}

/* ---------- 13. Domaines de l'accueil : la liste géante suit le défilement ---------- */
const services = $("services");
if (services) {
  const itemsServices = services.querySelectorAll(".services-liste li");
  const visuels = services.querySelectorAll(".srv-svg");
  const pointsServices = services.querySelectorAll(".services-points i");
  let serviceActif = 0;
  const majServices = function () {
    const r = services.getBoundingClientRect(), course = r.height - innerHeight;
    const p = course > 0 ? Math.min(0.999, Math.max(0, -r.top / course)) : 0;
    const i = Math.floor(p * itemsServices.length);
    if (i === serviceActif) return;
    serviceActif = i;
    [itemsServices, visuels, pointsServices].forEach(liste => liste.forEach((el, k) => el.classList.toggle("active", k === i)));
  };
  addEventListener("scroll", majServices, { passive: true });
  // Un clic sur un domaine fait défiler jusqu'à lui
  itemsServices.forEach((li, k) => li.addEventListener("click", () => {
    const course = services.offsetHeight - innerHeight;
    scrollTo({ top: services.offsetTop + course * (k + 0.5) / itemsServices.length });
  }));
}

/* ---------- 14. Autres travaux : carrousel horizontal ---------- */
const pisteTravaux = $("travaux-piste");
if (pisteTravaux) {
  const cartesTravaux = pisteTravaux.querySelectorAll(".travail");
  const compteur = $("compteur");
  const largeurPas = () => cartesTravaux[0].getBoundingClientRect().width + 16;
  $("prec").addEventListener("click", () => pisteTravaux.scrollBy({ left: -largeurPas(), behavior: "smooth" }));
  $("suiv").addEventListener("click", () => pisteTravaux.scrollBy({ left: largeurPas(), behavior: "smooth" }));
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
}

/* ---------- 15. Synthèse : un empilement de cubes 3D par compétence ---------- */
const cubes = $("cubes");
if (cubes) {
  cubes.innerHTML = codes.map(function (c) {
    const nb = PROJETS.filter(p => p.competences.includes(c)).length;
    let pile = "";
    for (let k = 0; k < nb; k++) pile += '<i class="cube" style="--k:' + k + '"><b></b><b></b><b></b></i>';
    return '<div class="colonne"><div class="pile" style="--nb:' + nb + '">' + pile + "</div>" +
      "<strong>" + nb + "</strong><span>" + c + "</span></div>";
  }).join("");
  cubes.classList.add("reveal");
  observateur.observe(cubes);
}

/* ---------- 16. Tuiles et portes : lueur qui suit la souris ---------- */
document.querySelectorAll(".tuile, .porte").forEach(function (t) {
  t.addEventListener("pointermove", function (e) {
    const r = t.getBoundingClientRect();
    t.style.setProperty("--mx", (e.clientX - r.left) + "px");
    t.style.setProperty("--my", (e.clientY - r.top) + "px");
  });
});

/* ---------- 18. Présentation à l'oral : flèches ← → pour changer de page ---------- */
// Comme un diaporama : → page suivante, ← page précédente (sauf dans un champ de saisie).
(function () {
  const suivant = document.querySelector(".suite-suiv, .voisins .suite-suiv");
  const precedent = document.querySelector(".suite-prec, .voisins .suite-prec");
  const accueil = document.body.dataset.page === "index";
  addEventListener("keydown", function (e) {
    if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
    if (/^(input|textarea|select)$/i.test(e.target.tagName) || document.querySelector("dialog[open]")) return;
    if (e.key === "ArrowRight") {
      const cible = suivant ? suivant.href : (accueil ? "parcours.html" : null);
      if (cible) { e.preventDefault(); location.href = cible; }
    } else if (e.key === "ArrowLeft") {
      const cible = precedent ? precedent.href : (document.body.dataset.page === "contact" ? "veille.html" : null);
      if (cible) { e.preventDefault(); location.href = cible; }
    }
  });
  // Petite aide dans le pied de page
  const pied = document.querySelector(".pied-inner");
  if (pied) pied.insertAdjacentHTML("beforeend", '<span class="clavier"><kbd>←</kbd><kbd>→</kbd> pour changer de page</span>');
})();
