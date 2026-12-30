/* =====================================================================
   scene3d.js — Scène 3D de l'accueil (three.js)

   Un globe réseau : des équipements (points) reliés par des câbles
   (lignes), des paquets de données qui circulent, un cœur "système" et
   trois anneaux (Réseaux, Systèmes, Sécurité). Le tout posé au-dessus
   d'une grille qui défile vers nous.

   La scène est pilotée par le DÉFILEMENT : l'accueil est "épinglé"
   (position: sticky) sur 3 hauteurs d'écran, et la progression p (0 → 1)
   fait avancer l'histoire :
     0.00 – 0.30  le globe se forme entre les deux moitiés du nom
     0.30 – 0.60  les anneaux et les câbles s'allument : les 3 domaines
     0.60 – 1.00  le globe glisse sur le côté, la présentation arrive
   On peut aussi attraper le globe à la souris et le lancer (inertie).
   ===================================================================== */
import * as THREE from "three";

const hero = document.getElementById("hero");
const toile = document.getElementById("scene");
const etapes = hero.querySelectorAll(".etape");
const jauge = document.getElementById("jauge");
const moinsAnimations = matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------- Petits outils ---------- */
const lisse = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const melange = (a, b, t) => a + (b - a) * t;
const couleurCSS = nom => new THREE.Color(getComputedStyle(document.documentElement).getPropertyValue(nom).trim() || "#ffffff");

// Texture ronde et douce pour les points (sinon three.js dessine des carrés)
function texturePoint() {
  const c = document.createElement("canvas"); c.width = c.height = 64;
  const g = c.getContext("2d"), d = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  d.addColorStop(0, "rgba(255,255,255,1)"); d.addColorStop(0.35, "rgba(255,255,255,.85)");
  d.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = d; g.fillRect(0, 0, 64, 64);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/* ---------- Texte de l'accueil : quelle étape est visible ---------- */
let progression = 0;
function majEtapes(p) {
  const actives = [p < 0.28, p >= 0.3 && p < 0.58, p >= 0.6];
  etapes.forEach((e, i) => {
    e.classList.toggle("active", actives[i]);
    e.setAttribute("aria-hidden", actives[i] ? "false" : "true");
  });
  hero.style.setProperty("--p", p.toFixed(3));
  if (jauge) jauge.style.transform = "scaleX(" + p.toFixed(3) + ")";
}
function lireProgression() {
  const r = hero.getBoundingClientRect();
  const course = r.height - innerHeight;
  progression = course > 0 ? Math.min(1, Math.max(0, -r.top / course)) : 0;
  majEtapes(progression);
}
addEventListener("scroll", lireProgression, { passive: true });
addEventListener("resize", lireProgression);
lireProgression();

/* ---------- Mise en place de three.js ---------- */
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas: toile, antialias: true, powerPreference: "high-performance" });
} catch (err) {
  hero.classList.add("sans-3d");          // pas de WebGL : le CSS affiche un fond de secours
  throw err;
}
renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;

const NUIT = couleurCSS("--nuit"), SIGNAL = couleurCSS("--signal"), ACIER = couleurCSS("--acier"), CLAIR = couleurCSS("--encre");
renderer.setClearColor(NUIT, 1);

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(NUIT, 6, 16);              // le lointain se fond dans le noir
const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 60);
const sprite = texturePoint();

/* ---------- 1. Le globe ---------- */
const globe = new THREE.Group();
scene.add(globe);
const RAYON = 1.55, NB = 190;

// Points répartis régulièrement sur la sphère (spirale de Fibonacci)
const sommets = [];
for (let i = 0; i < NB; i++) {
  const y = 1 - (i / (NB - 1)) * 2, r = Math.sqrt(1 - y * y), a = i * Math.PI * (3 - Math.sqrt(5));
  sommets.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r).multiplyScalar(RAYON));
}
// Position "éclatée" de départ : le globe se forme à l'ouverture de la page
const eclates = sommets.map(v => v.clone().multiplyScalar(2.2 + Math.random() * 2.5)
  .add(new THREE.Vector3((Math.random() - .5) * 3, (Math.random() - .5) * 3, (Math.random() - .5) * 3)));

const posNoeuds = new Float32Array(NB * 3);
const colNoeuds = new Float32Array(NB * 3);
const geoNoeuds = new THREE.BufferGeometry();
geoNoeuds.setAttribute("position", new THREE.BufferAttribute(posNoeuds, 3));
geoNoeuds.setAttribute("color", new THREE.BufferAttribute(colNoeuds, 3));
const noeuds = new THREE.Points(geoNoeuds, new THREE.PointsMaterial({
  size: 0.075, map: sprite, vertexColors: true, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending
}));
globe.add(noeuds);

// Câbles : chaque point est relié à ses 3 voisins les plus proches
const liens = [];
sommets.forEach((v, i) => {
  sommets.map((w, j) => ({ j, d: v.distanceToSquared(w) })).filter(o => o.j !== i)
    .sort((a, b) => a.d - b.d).slice(0, 3)
    .forEach(o => { if (!liens.some(l => (l[0] === o.j && l[1] === i) || (l[0] === i && l[1] === o.j))) liens.push([i, o.j]); });
});
const posLiens = new Float32Array(liens.length * 6);
const geoLiens = new THREE.BufferGeometry();
geoLiens.setAttribute("position", new THREE.BufferAttribute(posLiens, 3));
const matLiens = new THREE.LineBasicMaterial({ color: ACIER, transparent: true, opacity: 0.28, depthWrite: false });
globe.add(new THREE.LineSegments(geoLiens, matLiens));

// Une partie des câbles s'allume en couleur "signal" à l'étape des domaines
const allumes = liens.filter((_, k) => k % 4 === 0);
const posAllumes = new Float32Array(allumes.length * 6);
const geoAllumes = new THREE.BufferGeometry();
geoAllumes.setAttribute("position", new THREE.BufferAttribute(posAllumes, 3));
const matAllumes = new THREE.LineBasicMaterial({ color: SIGNAL, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending });
globe.add(new THREE.LineSegments(geoAllumes, matAllumes));

// Serveurs : quelques points plus gros qui "pulsent"
const serveurs = sommets.map((v, i) => i).filter(i => i % 17 === 5);
const halos = serveurs.map(() => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: sprite, color: SIGNAL, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  globe.add(s); return s;
});

// Paquets de données qui circulent sur les câbles
const NB_PAQUETS = 46;
const paquets = Array.from({ length: NB_PAQUETS }, () => ({ l: Math.floor(Math.random() * liens.length), t: Math.random(), v: 0.004 + Math.random() * 0.008 }));
const posPaquets = new Float32Array(NB_PAQUETS * 3);
const geoPaquets = new THREE.BufferGeometry();
geoPaquets.setAttribute("position", new THREE.BufferAttribute(posPaquets, 3));
const matPaquets = new THREE.PointsMaterial({ size: 0.09, map: sprite, color: SIGNAL, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
globe.add(new THREE.Points(geoPaquets, matPaquets));

// Cœur : un icosaèdre en fil de fer qui tourne en sens inverse
const coeur = new THREE.LineSegments(
  new THREE.EdgesGeometry(new THREE.IcosahedronGeometry(0.62, 1)),
  new THREE.LineBasicMaterial({ color: SIGNAL, transparent: true, opacity: 0.35, depthWrite: false })
);
globe.add(coeur);

// Trois anneaux en orbite : Réseaux, Systèmes, Sécurité
const anneaux = [0, 1, 2].map(k => {
  const m = new THREE.Mesh(
    new THREE.TorusGeometry(RAYON * (1.28 + k * 0.16), 0.006, 6, 160),
    new THREE.MeshBasicMaterial({ color: k === 1 ? CLAIR : SIGNAL, transparent: true, opacity: 0, depthWrite: false })
  );
  m.rotation.set(Math.PI / 2 + (k - 1) * 0.55, (k - 1) * 0.4, 0);
  scene.add(m); return m;
});
// Un petit satellite sur chaque anneau
const satellites = anneaux.map(() => {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: sprite, color: SIGNAL, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
  s.scale.setScalar(0.16); scene.add(s); return s;
});

/* ---------- 2. La grille au sol, qui défile vers nous ---------- */
const sol = new THREE.Group();
const geoGrille = new THREE.BufferGeometry(), ptsGrille = [];
const TAILLE = 30, PAS = 1;
for (let x = -TAILLE; x <= TAILLE; x += PAS) ptsGrille.push(x, 0, -TAILLE, x, 0, TAILLE);
for (let z = -TAILLE; z <= TAILLE; z += PAS) ptsGrille.push(-TAILLE, 0, z, TAILLE, 0, z);
geoGrille.setAttribute("position", new THREE.Float32BufferAttribute(ptsGrille, 3));
const matGrille = new THREE.LineBasicMaterial({ color: SIGNAL, transparent: true, opacity: 0.22 });
sol.add(new THREE.LineSegments(geoGrille, matGrille));
sol.position.y = -2.35;
scene.add(sol);

/* ---------- 3. Poussière en suspension ---------- */
const NB_POUSSIERE = 500, posPoussiere = new Float32Array(NB_POUSSIERE * 3);
for (let i = 0; i < NB_POUSSIERE; i++) {
  posPoussiere[i * 3] = (Math.random() - .5) * 22;
  posPoussiere[i * 3 + 1] = (Math.random() - .3) * 9;
  posPoussiere[i * 3 + 2] = (Math.random() - .5) * 22;
}
const geoPoussiere = new THREE.BufferGeometry();
geoPoussiere.setAttribute("position", new THREE.BufferAttribute(posPoussiere, 3));
const poussiere = new THREE.Points(geoPoussiere, new THREE.PointsMaterial({ size: 0.03, map: sprite, color: ACIER, transparent: true, opacity: 0.55, depthWrite: false }));
scene.add(poussiere);


/* ---------- 4. Comme dans les maquettes TAMAGO : arche néon, halo, reflet, traînée lumineuse ---------- */
// Arche néon derrière le globe (un tube lumineux en forme d'ogive)
function formeArche(l, h) {
  const pts = [], r = l / 2;
  for (let k = 0; k <= 40; k++) { const a = Math.PI + (k / 40) * Math.PI; pts.push(new THREE.Vector3(Math.cos(a) * r, h + Math.sin(-a) * r * 1.15, 0)); }
  return [new THREE.Vector3(-r, -0.2, 0), ...pts, new THREE.Vector3(r, -0.2, 0)];
}
const arche = new THREE.Group();
const courbeArche = new THREE.CatmullRomCurve3(formeArche(4.4, 1.6));
const tube = new THREE.Mesh(new THREE.TubeGeometry(courbeArche, 120, 0.018, 8, false),
  new THREE.MeshBasicMaterial({ color: SIGNAL, transparent: true, opacity: 0 }));
const tubeFlou = new THREE.Mesh(new THREE.TubeGeometry(courbeArche, 120, 0.09, 8, false),
  new THREE.MeshBasicMaterial({ color: SIGNAL, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
arche.add(tube, tubeFlou);
arche.position.set(0, -2.1, -2.2);
scene.add(arche);

// Halo doux derrière le globe
const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: sprite, color: SIGNAL, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
halo.scale.setScalar(7.5); halo.position.z = -1.5;
scene.add(halo);

// Traînée lumineuse au sol, sous le globe
function textureTrainee() {
  const c = document.createElement("canvas"); c.width = 256; c.height = 64;
  const g = c.getContext("2d"), d = g.createRadialGradient(128, 32, 0, 128, 32, 128);
  d.addColorStop(0, "rgba(255,255,255,1)"); d.addColorStop(0.25, "rgba(255,255,255,.5)"); d.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = d; g.fillRect(0, 0, 256, 64);
  return new THREE.CanvasTexture(c);
}
const trainee = new THREE.Mesh(new THREE.PlaneGeometry(7, 1.2),
  new THREE.MeshBasicMaterial({ map: textureTrainee(), color: SIGNAL, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending }));
trainee.rotation.x = -Math.PI / 2;
trainee.position.y = -2.33;
scene.add(trainee);

// Reflet du globe dans le sol (les mêmes géométries, retournées et très pâles)
const reflet = new THREE.Group();
const matRefletNoeuds = new THREE.PointsMaterial({ size: 0.06, map: sprite, vertexColors: true, transparent: true, opacity: 0.18, depthWrite: false, blending: THREE.AdditiveBlending });
const matRefletLiens = new THREE.LineBasicMaterial({ color: ACIER, transparent: true, opacity: 0.06, depthWrite: false });
reflet.add(new THREE.Points(geoNoeuds, matRefletNoeuds), new THREE.LineSegments(geoLiens, matRefletLiens));
scene.add(reflet);

/* ---------- Interaction : souris (parallaxe) et glisser-lancer ---------- */
let sourisX = 0, sourisY = 0, lisseX = 0, lisseY = 0;
let rotY = 0, rotX = 0, vitY = 0, vitX = 0, attrape = false, dernierX = 0, dernierY = 0;
addEventListener("pointermove", e => {
  sourisX = e.clientX / innerWidth - 0.5; sourisY = e.clientY / innerHeight - 0.5;
  if (!attrape) return;
  vitY = (e.clientX - dernierX) * 0.004; vitX = (e.clientY - dernierY) * 0.003;
  dernierX = e.clientX; dernierY = e.clientY;
});
toile.addEventListener("pointerdown", e => {
  if (e.pointerType !== "mouse") return;          // au doigt, on laisse défiler la page
  attrape = true; dernierX = e.clientX; dernierY = e.clientY; hero.classList.add("attrape");
});
addEventListener("pointerup", () => { attrape = false; hero.classList.remove("attrape"); });

/* ---------- Taille du canvas ---------- */
let mobile = false;
function dimensionner() {
  const w = toile.clientWidth, h = toile.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  mobile = w < 760;
  camera.fov = mobile ? 52 : 38;
  camera.updateProjectionMatrix();
}
addEventListener("resize", dimensionner);
dimensionner();

/* ---------- Boucle d'animation ---------- */
let visible = true;
new IntersectionObserver(e => { visible = e[0].isIntersecting; }, { threshold: 0 }).observe(hero);

const debut = performance.now();
const v = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3();
let pLisse = progression;

function image(maintenant) {
  const t = (maintenant - debut) / 1000;
  pLisse += (progression - pLisse) * (moinsAnimations ? 1 : 0.08);   // la scène suit le défilement en douceur
  const p = pLisse;

  // Formation du globe à l'ouverture (1,8 s), puis il "respire" légèrement
  const forme = moinsAnimations ? 1 : lisse(0, 1.8, t);
  const souffle = 1 + Math.sin(t * 1.3) * 0.012;
  const domaines = lisse(0.26, 0.42, p) * (1 - lisse(0.62, 0.78, p) * 0.55);

  for (let i = 0; i < NB; i++) {
    v.copy(eclates[i]).lerp(sommets[i], forme).multiplyScalar(souffle);
    posNoeuds[i * 3] = v.x; posNoeuds[i * 3 + 1] = v.y; posNoeuds[i * 3 + 2] = v.z;
    const c = serveurs.includes(i) ? SIGNAL : CLAIR;
    colNoeuds[i * 3] = c.r; colNoeuds[i * 3 + 1] = c.g; colNoeuds[i * 3 + 2] = c.b;
  }
  geoNoeuds.attributes.position.needsUpdate = true;
  geoNoeuds.attributes.color.needsUpdate = true;

  const point = i => v.set(posNoeuds[i * 3], posNoeuds[i * 3 + 1], posNoeuds[i * 3 + 2]);
  liens.forEach((l, k) => {
    point(l[0]).toArray(posLiens, k * 6);
    point(l[1]).toArray(posLiens, k * 6 + 3);
  });
  geoLiens.attributes.position.needsUpdate = true;
  allumes.forEach((l, k) => {
    point(l[0]).toArray(posAllumes, k * 6);
    point(l[1]).toArray(posAllumes, k * 6 + 3);
  });
  geoAllumes.attributes.position.needsUpdate = true;
  matLiens.opacity = 0.12 + forme * 0.18;
  matAllumes.opacity = domaines * 0.75;

  // Paquets
  paquets.forEach((pq, k) => {
    if (!moinsAnimations) pq.t += pq.v * (1 + domaines * 1.5);
    if (pq.t > 1) { pq.t = 0; pq.l = Math.floor(Math.random() * liens.length); }
    point(liens[pq.l][0]); a.copy(v); point(liens[pq.l][1]); b.copy(v);
    a.lerp(b, pq.t).toArray(posPaquets, k * 3);
  });
  geoPaquets.attributes.position.needsUpdate = true;
  matPaquets.opacity = forme * (0.55 + domaines * 0.45);

  // Serveurs qui pulsent
  serveurs.forEach((i, k) => {
    point(i); halos[k].position.copy(v);
    const pulse = (t * 0.7 + k * 0.37) % 1;
    halos[k].scale.setScalar(0.12 + pulse * 0.32);
    halos[k].material.opacity = forme * (1 - pulse) * 0.8;
  });

  // Cœur et anneaux
  coeur.rotation.x = -t * 0.25; coeur.rotation.y = -t * 0.35;
  coeur.material.opacity = forme * (0.18 + domaines * 0.45);
  anneaux.forEach((m, k) => {
    m.material.opacity = domaines * (k === 1 ? 0.45 : 0.7);
    m.scale.setScalar(0.8 + domaines * 0.2);
    m.rotation.z = t * (0.12 + k * 0.05) * (k % 2 ? -1 : 1);
    m.position.copy(globe.position);
    // satellite qui fait le tour de son anneau
    const ang = t * (0.6 + k * 0.25) + k * 2.1, R = RAYON * (1.28 + k * 0.16) * m.scale.x;
    satellites[k].position.set(Math.cos(ang) * R, Math.sin(ang) * R, 0).applyEuler(m.rotation).add(globe.position);
    satellites[k].material.opacity = domaines;
  });

  // Rotation : automatique + défilement + élan du glisser-lancer
  if (!attrape) { vitY *= 0.95; vitX *= 0.92; rotX *= 0.97; }
  rotY += vitY + (moinsAnimations ? 0 : 0.0016); rotX = Math.max(-0.8, Math.min(0.8, rotX + vitX));
  globe.rotation.y = rotY + p * Math.PI * 1.2;
  globe.rotation.x = rotX + 0.25;

  // Le globe glisse sur le côté pour laisser la place à la présentation
  const cote = lisse(0.58, 0.85, p);
  globe.position.x = mobile ? 0 : melange(0, 1.75, cote);
  globe.position.y = mobile ? melange(0.15, 1.35, cote) : melange(0.05, 0.1, cote);
  globe.scale.setScalar(mobile ? melange(0.82, 0.6, cote) : melange(1, 0.9, cote));


  // Arche, halo, traînée et reflet suivent le globe
  arche.position.x = globe.position.x;
  const archeVue = forme * (1 - domaines * 0.4);
  tube.material.opacity = archeVue * (0.85 + Math.sin(t * 9) * 0.04 * (Math.sin(t * 0.7) > 0.95 ? 6 : 1));
  tubeFlou.material.opacity = archeVue * 0.22;
  arche.scale.setScalar(mobile ? 0.7 : globe.scale.x);
  halo.position.x = globe.position.x; halo.position.y = globe.position.y;
  halo.material.opacity = forme * (0.12 + domaines * 0.1);
  trainee.position.x = globe.position.x + Math.sin(t * 0.4) * 0.3;
  trainee.rotation.z = Math.sin(t * 0.3) * 0.25;
  trainee.material.opacity = forme * 0.55;
  reflet.position.set(globe.position.x, 2 * sol.position.y - globe.position.y, globe.position.z);
  reflet.rotation.set(-globe.rotation.x, globe.rotation.y, 0);
  reflet.scale.set(globe.scale.x, -globe.scale.y, globe.scale.z);
  matRefletNoeuds.opacity = forme * 0.16; matRefletLiens.opacity = forme * 0.05;

  // Grille qui avance + poussière qui tourne lentement
  if (!moinsAnimations) sol.position.z = (t * 0.6 + p * 6) % PAS;
  matGrille.opacity = 0.1 + lisse(0, 0.5, p) * 0.18;
  poussiere.rotation.y = t * 0.01;

  // Caméra : parallaxe à la souris + travelling pendant le défilement
  lisseX += (sourisX - lisseX) * 0.05; lisseY += (sourisY - lisseY) * 0.05;
  camera.position.set(lisseX * 0.8, melange(0.35, 1.05, p) - lisseY * 0.5, melange(7.4, 6.2, lisse(0, 0.6, p)));
  camera.lookAt(globe.position.x * 0.55, globe.position.y * 0.6 - 0.1, 0);

  if (visible) renderer.render(scene, camera);
  if (!moinsAnimations || progression !== pLisse) requestAnimationFrame(image);
}
requestAnimationFrame(image);
// En mode "moins d'animations", on redessine seulement quand on défile
if (moinsAnimations) addEventListener("scroll", () => requestAnimationFrame(image), { passive: true });
hero.classList.add("pret");
