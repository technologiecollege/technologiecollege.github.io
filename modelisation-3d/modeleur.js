// Modéliser en 3D : cours, modeleur simulé, correction et bilan.
{
const $ = i => document.getElementById(i);
const N = EXERCICES.length, PAS = 5, {Vue} = Rendu;
const forme = ([f, d, [x, y, bas], o = {}]) => {
  const s = {f, d: [...d], c: [x, y, 0], m: Rendu.DROIT.map(v => [...v]), trou: !!o.trou, couleur: COULEURS[o.couleur] || COULEURS.jaune};
  if (o.couche) Rendu.basculer(s);
  s.c[2] = bas + Rendu.demi(s)[2];
  return s;
};
const nom = o => FORMES3D[o.f].nom;
const mesures = o => ['cylindre', 'cone', 'sphere'].includes(o.f) ? o.f === 'sphere' ? `⌀ ${o.d[0]}` : `⌀ ${o.d[0]} × ${o.d[2]}` : o.d.join(' × ');
const bornes = l => { const s = l.filter(o => !o.trou); return [0,1,2].map(k => [Math.min(...s.map(o => o.c[k] - Rendu.demi(o)[k])), Math.max(...s.map(o => o.c[k] + Rendu.demi(o)[k]))]); };

// ---------- État, gardé dans l'onglet ----------
// vue : 0 = cours, 1 à N = exercices, N + 1 = bilan. l : formes posées par l'élève.
const CLE = 'techno-modelisation-3d';
const neuf = () => ({l: [], essais: 0, fini: false, aide: false});
const debut = () => ({v: 1, vue: 0, x: EXERCICES.map(neuf)});
let S = debut();
try { const x = JSON.parse(sessionStorage.getItem(CLE)); if (x && x.v === 1 && x.x.length === N) S = x; } catch {}
const garder = () => { try { sessionStorage.setItem(CLE, JSON.stringify(S)); } catch {} };

// ---------- Traits et textes posés sur la 3D ----------
function etiquette(ctx, t, x, y) {
  ctx.font = '600 14px Lexend,Verdana,sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const l = ctx.measureText(t).width + 12;
  ctx.fillStyle = '#14183d'; ctx.beginPath(); ctx.roundRect ? ctx.roundRect(x - l/2, y - 11, l, 22, 6) : ctx.rect(x - l/2, y - 11, l, 22); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.fillText(t, x, y + 1);
}
function trait(ctx, a, b, couleur, pointille = []) { ctx.strokeStyle = couleur; ctx.lineWidth = 2; ctx.setLineDash(pointille); ctx.beginPath(); ctx.moveTo(...a); ctx.lineTo(...b); ctx.stroke(); ctx.setLineDash([]); }
// Les trois cotes d'une boîte englobante, du côté tourné vers l'élève.
function cotes(ctx, v, b, couleur = '#fff', ecart = 8) {
  const F = Rendu.axes(v.cam).F, [X, Y, Z] = b, y = F[1] > 0 ? Y[0] - ecart : Y[1] + ecart, x = F[0] > 0 ? X[0] - ecart : X[1] + ecart, bas = Z[0];
  const lignes = [[[X[0], y, bas], [X[1], y, bas], X], [[x, Y[0], bas], [x, Y[1], bas], Y]];
  // La hauteur se lit sur le coin le plus à droite de l'écran.
  const coin = [[0,0],[0,1],[1,0],[1,1]].map(([i, j]) => [X[i], Y[j]]).sort((p, q) => v.ecran([...q, 0])[0] - v.ecran([...p, 0])[0])[0];
  const h = [v.ecran([...coin, Z[0]]), v.ecran([...coin, Z[1]])].map(p => [p[0] + 12, p[1]]);
  for (const [p, q, d] of [...lignes.map(([p, q, d]) => [v.ecran(p), v.ecran(q), d]), [...h, Z]]) {
    const l = Math.hypot(p[0]-q[0], p[1]-q[1]);
    if (l < 14) continue;
    trait(ctx, p, q, couleur);
    const n = [-(q[1]-p[1])/l*5, (q[0]-p[0])/l*5];
    for (const e of [p, q]) trait(ctx, [e[0]-n[0], e[1]-n[1]], [e[0]+n[0], e[1]+n[1]], couleur);
    const m = [(p[0]+q[0])/2, (p[1]+q[1])/2];
    etiquette(ctx, String(+(d[1]-d[0]).toFixed(1)), d === Z ? Math.min(m[0] + 20, v.l - 24) : m[0], d === Z ? m[1] : Math.min(m[1] + 14, v.h - 14));
  }
}

// ---------- Cours ----------
let etape = 0;
const cle = CLE_EXEMPLE.filter(e => e.forme).map(e => forme(e.forme));
const vueCle = new Vue($('c-cle'), () => ({formes: cle.slice(0, etape + 1), groupe: etape === cle.length, couleur: COULEURS.jaune, plan: 70}), {largeur: 150, vise: [0, 0, 4], cam: {lacet: -.35, hauteur: .8}});
function cours() {
  $('e-texte').innerHTML = CLE_EXEMPLE[etape].texte;
  $('e-calcul').textContent = 'Clé = ' + CLE_EXEMPLE.slice(0, Math.min(etape + 1, cle.length)).map(e => `${e.signe} ${e.nom}`).join(' ').trim() + (etape < cle.length - 1 ? ' …' : '');
  $('e-avant').disabled = !etape;
  $('e-suite').textContent = etape === cle.length ? 'Recommencer' : etape === cle.length - 1 ? 'Regrouper' : 'Étape suivante';
  vueCle.demander();
}
$('e-suite').addEventListener('click', () => { etape = (etape + 1) % CLE_EXEMPLE.length; cours(); });
$('e-avant').addEventListener('click', () => { etape--; cours(); });

const DIM = {boite: [50,36,36], cylindre: [44,44,36], toit: [50,40,40], sphere: [46,46,46], cone: [46,46,46]};
$('bases').innerHTML = Object.entries(FORMES3D).map(([k, f]) => `<li><div class="passage"><svg viewBox="0 0 64 64" aria-hidden="true">${f.dessin}</svg><span class="fleche"></span><canvas class="vue3d" data-base="${k}" role="img" aria-label="${f.nom} en 3D"></canvas></div><h3>${f.nom}</h3><p><strong>À plat : ${f.plat}.</strong> ${f.texte}</p><p class="doux">Exemples : ${f.exemples}.</p></li>`).join('');
$('bases').querySelectorAll('canvas').forEach(c => { const o = forme([c.dataset.base, DIM[c.dataset.base], [0,0,0]]); new Vue(c, () => ({formes: [o], groupe: true}), {largeur: 84, vise: o.c, fixe: true}); });
$('operations').innerHTML = OPERATIONS.map(o => `<div><h3>${o.titre}</h3><p>${o.texte}</p><canvas class="vue3d" id="op-${o.id}" role="img" aria-label="${o.calcul}"></canvas><p class="calcul">${o.calcul}</p><button class="bouton" data-op="${o.id}">Regrouper</button></div>`).join('');
for (const o of OPERATIONS) {
  const l = o.formes.map(forme); let groupe = false;
  const v = new Vue($('op-' + o.id), () => ({formes: l, groupe, couleur: COULEURS.jaune, plan: 70}), {largeur: o.id === 'somme' ? 205 : 175, vise: [0, 0, o.id === 'somme' ? 44 : 12]});
  document.querySelector(`[data-op=${o.id}]`).addEventListener('click', e => { groupe = !groupe; e.target.textContent = groupe ? 'Séparer les formes' : 'Regrouper'; v.demander(); });
}
$('logiciels').innerHTML = LOGICIELS.map(l => `<div><dt>${l.nom}</dt><dd>${l.ou}</dd><dd>${l.texte}</dd></div>`).join('');

// ---------- Exercice ----------
let x, r, choisi = -1, groupe = false, coupe = false, points = [], message = '', passe = [], cible, vCible, vPlan, vignettes = [], cam;
const TEINTES = ['jaune', 'ciel', 'corail', 'blanc'];
const choix = () => r.l[choisi];

// Compare deux pièces, cube par cube (2,5 mm de côté). La position sur le plan et les quarts de tour ne comptent pas.
const CUBE = 2.5;
function cubes(l) {
  const b = bornes(l), n = b.map(([a, z]) => Math.round((z - a) / CUBE)), t = new Map();
  for (let i = 0; i < n[0]; i++) for (let j = 0; j < n[1]; j++) for (let k = 0; k < n[2]; k++) {
    const p = [i, j, k].map((v, e) => b[e][0] + (v + .5) * CUBE);
    if (Rendu.matiere(l, p)) t.set(p, [i, j, k]);
  }
  // On recadre sur la matière qui reste vraiment.
  const v = [...t.values()], min = [0,1,2].map(e => v.reduce((m, q) => Math.min(m, q[e]), 1e9)), max = [0,1,2].map(e => v.reduce((m, q) => Math.max(m, q[e]), -1));
  return {l: [...t].map(([p, q]) => ({p, q: q.map((a, e) => a - min[e])})), n: max.map((m, e) => m - min[e] + 1), min: min.map((m, e) => b[e][0] + m * CUBE)};
}
// Taille à annoncer : celle des formes, sauf si un perçage a vraiment raccourci la pièce.
const taille = (l, n) => bornes(l).map(([a, z], e) => Math.abs(z - a - n[e] * CUBE) <= 5 ? z - a : n[e] * CUBE);
function comparer(eleve, but) {
  const a = cubes(eleve), c = cubes(but), vu = q => q.join();
  if (!a.l.length) return {vide: true};
  const tailleA = taille(eleve, a.n), voulue = taille(but, c.n);
  const voulu = new Set(c.l.map(o => vu(o.q))); let mieux = null;
  for (let t = 0; t < 4; t++) {
    const [L, P] = a.n, T = [([i, j]) => [i, j], ([i, j]) => [P-1-j, i], ([i, j]) => [L-1-i, P-1-j], ([i, j]) => [j, L-1-i]][t], [u, w, h] = tailleA;
    const ici = new Set(), trop = [];
    for (const o of a.l) { const k = vu([...T(o.q), o.q[2]]); ici.add(k); if (!voulu.has(k)) trop.push(o.p); }
    // Les cubes manquants, remis dans le sens de la pièce de l'élève.
    const R = [([i, j]) => [i, j], ([i, j]) => [j, P-1-i], ([i, j]) => [L-1-i, P-1-j], ([i, j]) => [L-1-j, i]][t];
    const manque = c.l.filter(o => !ici.has(vu(o.q))).map(o => [...R(o.q), o.q[2]].map((v, e) => a.min[e] + (v + .5) * CUBE));
    const e = {trop, manque, taille: t % 2 ? [w, u, h] : tailleA, voulue};
    e.total = trop.length + manque.length; e.memes = vu(e.taille) === vu(e.voulue);
    if (!mieux || e.memes > mieux.memes || (e.memes === mieux.memes && e.total < mieux.total)) mieux = e;
  }
  return mieux;
}

// Remet la forme sur la grille : ses bords tombent tous les 5 mm.
function caler(o) {
  const h = Rendu.demi(o);
  o.c = o.c.map((c, k) => Math.max(k === 2 ? -60 : -100, Math.min(k === 2 ? 140 : 100, Math.round((c - h[k]) / PAS) * PAS)) + h[k]);
}
const copie = l => l.map(o => ({...o, d: [...o.d], c: [...o.c], m: o.m.map(v => [...v])}));
const noter = () => { passe.push(JSON.stringify(r.l)); if (passe.length > 60) passe.shift(); };
function changer(f) { noter(); f(); points = []; message = ''; groupe = false; garder(); bas(); }

function ajouter([f, d]) {
  if (r.l.length >= Rendu.MAX) return;
  changer(() => {
    const o = forme([f, d, [0, 0, 0], {couleur: TEINTES[r.l.length % TEINTES.length]}]), h = Rendu.demi(o);
    // Première place libre sur le plan, pour ne pas poser une forme dans une autre.
    const libre = r.l.length ? [[0,-60],[-60,-40],[60,-40],[-60,40],[60,40],[0,60]].find(([a, b]) => !r.l.some(q => { const g = Rendu.demi(q); return Math.abs(q.c[0]-a) < g[0]+h[0] && Math.abs(q.c[1]-b) < g[1]+h[1]; })) || [0,-60] : [0, 0];
    o.c[0] = libre[0]; o.c[1] = libre[1]; caler(o); r.l.push(o); choisi = r.l.length - 1;
  });
}
const ACTIONS = {
  solide: o => o.trou = false, percage: o => o.trou = true,
  tourner: o => Rendu.tourner(o), basculer: o => { const b = o.c[2] - Rendu.demi(o)[2]; Rendu.basculer(o); o.c[2] = b + Rendu.demi(o)[2]; },
  poser: o => o.c[2] = Rendu.demi(o)[2], monter: o => o.c[2] += PAS, descendre: o => o.c[2] -= PAS,
  // Les flèches suivent la vue : « gauche » va vers la gauche de l'écran.
  gauche: o => pousser(o, -1, 0), droite: o => pousser(o, 1, 0), fond: o => pousser(o, 0, 1), avant: o => pousser(o, 0, -1),
  dupliquer: o => { const c = copie([o])[0]; c.c[0] += Rendu.demi(o)[0] * 2 + PAS; caler(c); r.l.push(c); choisi = r.l.length - 1; },
  supprimer: () => { r.l.splice(choisi, 1); choisi = -1; }
};
function pousser(o, a, b) {
  const q = ((Math.round(cam.lacet / (Math.PI / 2)) % 4) + 4) % 4, [u, v] = [[a, b], [-b, a], [-a, -b], [b, -a]][q];
  o.c[0] += u * PAS; o.c[1] += v * PAS;
}
function agir(n) {
  if (r.fini) return;
  if (!choix() || (n === 'dupliquer' && r.l.length >= Rendu.MAX)) return;
  changer(() => { const o = choix(); ACTIONS[n](o); if (r.l.includes(o)) caler(o); });
}

function dessusPlan(ctx, v) {
  const o = !groupe && !r.fini && choix();
  if (o) {
    const h = Rendu.demi(o), b = o.c.map((c, k) => [c - h[k], c + h[k]]), s = [0,1,2,3,4,5,6,7].map(i => v.ecran([b[0][i & 1], b[1][i >> 1 & 1], b[2][i >> 2]]));
    for (const [i, j] of [[0,1],[0,2],[1,3],[2,3],[4,5],[4,6],[5,7],[6,7],[0,4],[1,5],[2,6],[3,7]]) trait(ctx, s[i], s[j], '#fff', [5, 4]);
    cotes(ctx, v, b, '#fff', 6);
    // Hauteur au-dessus du plan.
    if (b[2][0] > 0) { const p = v.ecran([o.c[0], o.c[1], 0]), q = v.ecran([o.c[0], o.c[1], b[2][0]]); if (Math.abs(p[1]-q[1]) > 8) { trait(ctx, p, q, '#ffd137', [3, 3]); etiquette(ctx, '↕ ' + b[2][0], p[0], p[1] + 12); } }
    const g = poignee(v);
    if (g) { ctx.fillStyle = '#ffd137'; ctx.strokeStyle = '#14183d'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(...g, 15, 0, 7); ctx.fill(); ctx.stroke(); ctx.beginPath(); ctx.moveTo(g[0]-5, g[1]-3); ctx.lineTo(g[0], g[1]-9); ctx.lineTo(g[0]+5, g[1]-3); ctx.moveTo(g[0]-5, g[1]+3); ctx.lineTo(g[0], g[1]+9); ctx.lineTo(g[0]+5, g[1]+3); ctx.stroke(); }
  }
  for (const [p, c] of points) { const [a, b] = v.ecran(p); ctx.fillStyle = c; ctx.beginPath(); ctx.arc(a, b, 3, 0, 7); ctx.fill(); }
}
// La poignée ronde au-dessus de la forme choisie : la tirer monte ou descend la forme.
function poignee(v) {
  const o = choix(); if (!o || groupe || r.fini || Math.cos(v.cam.hauteur) < .25) return null;
  const p = v.ecran([o.c[0], o.c[1], o.c[2] + Rendu.demi(o)[2]]);
  return [p[0], Math.max(20, p[1] - 30)];
}

// La forme choisie bouge sous la souris ou le doigt. Dans le vide, on tourne autour du plan.
function manipuler(c, v) {
  let g = null;
  const lieu = e => { const b = c.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  c.addEventListener('pointerdown', e => {
    if (e.button > 0 || groupe || r.fini) return;
    const [px, py] = lieu(e), h = poignee(v);
    if (h && Math.hypot(px - h[0], py - h[1]) < 22) g = {haut: true, y: py, z: choix().c[2]};
    else {
      const {o, d} = v.rayon(px, py); let t = 1e9, i = -1;
      r.l.forEach((q, k) => { const s = Rendu.traverse(q, o, d); if (s && s[0] < t - .01) { t = s[0]; i = k; } });
      if (i !== choisi) { choisi = i; bas(); }
      if (i < 0) return; // rien touché : la vue pivote
      g = {x: px, y: py, c: [...choix().c]};
    }
    e.preventDefault(); c.focus({preventScroll: true}); c.setPointerCapture(e.pointerId); g.avant = JSON.stringify(r.l);
  });
  c.addEventListener('pointermove', e => {
    if (!g) return;
    const [px, py] = lieu(e), o = choix(), a = Rendu.axes(v.cam), s = Math.sin(v.cam.hauteur);
    if (g.haut) o.c[2] = g.z + (g.y - py) / v.k / Math.cos(v.cam.hauteur);
    else {
      const u = (px - g.x) / v.k, w = (g.y - py) / v.k, plat = Math.abs(s) < .2;
      // Vue de dessus ou en perspective : on glisse sur le plan. Vue de face ou de côté : on monte et on descend.
      o.c = plat ? [g.c[0] + a.X[0]*u, g.c[1] + a.X[1]*u, g.c[2] + w] : [g.c[0] + a.X[0]*u - Math.sin(v.cam.lacet)*w/s, g.c[1] + a.X[1]*u + Math.cos(v.cam.lacet)*w/s, g.c[2]];
    }
    caler(o); points = []; v.demander(true);
  });
  for (const n of ['pointerup', 'pointercancel']) c.addEventListener(n, () => {
    if (g && g.avant !== JSON.stringify(r.l)) { passe.push(g.avant); message = ''; garder(); bas(); }
    g = null;
  });
  c.addEventListener('keydown', e => {
    const k = e.key.toLowerCase(), ctrl = e.ctrlKey || e.metaKey;
    const n = ctrl ? {arrowup: 'monter', arrowdown: 'descendre', d: 'dupliquer'}[k] : {arrowup: 'fond', arrowdown: 'avant', arrowleft: 'gauche', arrowright: 'droite', pageup: 'monter', pagedown: 'descendre', d: 'poser', h: 'percage', s: 'solide', delete: 'supprimer', backspace: 'supprimer'}[k];
    if (ctrl && k === 'z') { e.preventDefault(); return annuler(); }
    if (ctrl && k === 'g') { e.preventDefault(); return regrouper(); }
    if (n && choix()) { e.preventDefault(); agir(n); }
  });
}
function annuler() { if (r.fini || !passe.length) return; r.l = JSON.parse(passe.pop()); choisi = -1; groupe = false; points = []; message = ''; garder(); bas(); }
function regrouper() { if (!r.l.length || r.fini) return; groupe = !groupe; points = []; bas(); }
const calculer = l => l.map((o, i) => [o, i]).sort((a, b) => a[0].trou - b[0].trou);

// Ouvre un exercice : les deux vues sont créées une seule fois, le reste se met à jour dans bas().
function exercice() {
  const i = S.vue - 1; x = EXERCICES[i]; r = S.x[i];
  vCible?.fermer(); vPlan?.fermer(); vignettes.forEach(v => v.fermer()); vignettes = [];
  choisi = -1; groupe = r.fini; coupe = false; points = []; message = ''; passe = [];
  cible = x.solution.map(forme); cam = {...Rendu.ANGLE};
  $('exercice').innerHTML = `<div class="colonne">
      <h2>${i + 1}. ${x.nom}</h2><p>${x.texte}</p>
      <canvas id="c-cible" class="vue3d" role="img" aria-label="Pièce à retrouver : ${x.nom}"></canvas>
      <div class="outils"><button data-coupe aria-pressed="false">Couper en deux</button></div>
      <p class="etiquette">Les cotes, en millimètres</p><ul class="reperes">${x.reperes.map(t => `<li>${t}</li>`).join('')}</ul>
      <div><button class="lien" data-aller="cours">Revoir le cours</button></div>
    </div>
    <div class="colonne">
      <p><strong>${x.consigne}</strong></p>
      <div id="palette" role="group" aria-label="Formes à ajouter">${x.palette.map((p, k) => `<button data-ajouter="${k}"><canvas class="vue3d"></canvas><span>${FORMES3D[p[0]].nom}<small>${x.libre ? 'taille à régler' : mesures({f: p[0], d: p[1]})}</small></span></button>`).join('')}</div>
      <div class="outils" role="group" aria-label="Vues et actions"><button data-angle="3d">Vue 3D</button><button data-angle="dessus">Dessus</button><button data-angle="face">Face</button><button data-angle="cote">Côté</button><button class="pousse" data-annuler>Annuler</button><span id="valider" class="rang"></span></div>
      <div class="zone"><canvas id="c-plan" class="vue3d" tabindex="0" role="application" aria-label="Plan de construction. Les flèches déplacent la forme choisie, Ctrl et flèche haut ou bas la montent ou la descendent."></canvas><p class="vide">Clique sur une forme ci-dessus pour la poser ici.</p></div>
      <div id="calcul" role="group" aria-label="Ta construction"></div>
      <div id="bas"></div>
    </div>`;
  const b = bornes(cible), centre = b.map(([a, z]) => (a + z) / 2), taille = Math.hypot(...b.map(([a, z]) => z - a));
  vCible = new Vue($('c-cible'), () => ({formes: coupe ? [...cible, forme(['boite', [300,300,300], [0,-150,-150], {trou: true}])] : cible, groupe: true, couleur: COULEURS.jaune, plan: 0}),
    {largeur: taille * 1.55, vise: centre, cam, dessus: (ctx, v) => cotes(ctx, v, b)});
  vPlan = new Vue($('c-plan'), () => ({formes: r.l, groupe, couleur: COULEURS.jaune, plan: 100}), {largeur: 215 + Math.max(0, b[2][1] - 60), vise: [0, 0, Math.max(22, b[2][1] * .42)], cam, dessus: dessusPlan, fixe: true});
  manipuler($('c-plan'), vPlan); vPlan.pivoter();
  // Les deux vues tournent ensemble : la comparaison est plus facile.
  vCible.liees = vPlan.liees = [vCible, vPlan];
  $('palette').querySelectorAll('canvas').forEach((c, k) => { const o = forme([...x.palette[k], [0,0,0]]); vignettes.push(new Vue(c, () => ({formes: [o], groupe: true}), {largeur: Math.hypot(...o.d) * 1.25, vise: o.c, fixe: true})); });
  bas();
}

// Tout ce qui dépend de la construction en cours.
function bas() {
  const o = choix(), i = S.vue - 1, reste = S.x.findIndex(y => !y.fini), vide = !r.l.length;
  document.querySelector('.zone .vide').hidden = !vide;
  $('palette').querySelectorAll('button').forEach(b => b.disabled = r.fini || r.l.length >= Rendu.MAX);
  document.querySelector('[data-annuler]').disabled = r.fini || !passe.length;
  $('calcul').innerHTML = `<span>${x.nom.replace(/^(Le |La |L’)/, '').replace(/^./, c => c.toUpperCase())} =</span>` + (vide ? '<span class="doux">?</span>' : calculer(r.l).map(([q, k], n) => `${q.trou ? '<b>−</b>' : n ? '<b>+</b>' : ''}<button data-choisir="${k}" class="${q.trou ? 'trou' : ''}" aria-pressed="${k === choisi}" ${r.fini ? 'disabled' : ''}><i style="background:${q.couleur}"></i>${nom(q)} ${mesures(q)}</button>`).join(''));
  const rond = o && ['cylindre', 'cone', 'sphere'].includes(o.f);
  const champs = o && x.libre ? (o.f === 'sphere' ? [[0, 'Diamètre']] : rond ? [[0, 'Diamètre'], [2, 'Hauteur']] : [[0, 'Largeur'], [1, 'Profondeur'], [2, 'Hauteur']]) : [];
  $('bas').innerHTML = r.fini ? `<div class="reussi" tabindex="-1"><h3>${r.aide ? 'Pièce terminée avec la réponse' : r.essais === 1 ? 'Pièce juste du premier coup !' : `Pièce juste en ${r.essais} essais`}</h3><p>${x.retenir}</p><button class="bouton" data-vue="${reste < 0 ? N + 1 : reste + 1}">${reste < 0 ? 'Voir le bilan' : 'Exercice suivant'}</button></div><div><button class="lien" data-refaire>Refaire cet exercice</button></div>`
  : `<div class="colonne"><div id="message" role="status">${message}</div><div class="panneau">${groupe ? '<p><strong>Formes regroupées.</strong> Voici la pièce obtenue. Pour la modifier, sépare les formes.</p>' : !o ? `<p>${vide ? 'Aucune forme pour l’instant.' : 'Touche une forme pour la choisir. Fais glisser le fond pour tourner autour.'}</p>` : `
      <div class="rang"><span class="titre">${nom(o)} ${mesures(o)}</span><span class="duree" role="group" aria-label="Rôle de la forme"><button data-agir="solide" aria-pressed="${!o.trou}">Solide</button><button data-agir="percage" aria-pressed="${o.trou}">Perçage</button></span></div>
      ${champs.length ? `<div class="rang">${champs.map(([k, n]) => `<label class="cote-reglage">${n} <input type="number" inputmode="numeric" min="5" max="150" step="5" id="dim-${k}" value="${o.d[k]}"></label>`).join('')}</div>` : ''}
      <div class="rang"><span class="duree" role="group" aria-label="Déplacer de 5 mm"><button data-agir="gauche" aria-label="Vers la gauche">←</button><button data-agir="droite" aria-label="Vers la droite">→</button><button data-agir="fond" aria-label="Vers le fond">↑</button><button data-agir="avant" aria-label="Vers l’avant">↓</button></span><span class="duree"><button data-agir="monter">Monter</button><button data-agir="descendre">Descendre</button><button data-agir="poser">Au sol</button></span></div>
      <div class="rang"><button data-agir="tourner">Tourner</button><button data-agir="basculer">Basculer</button><button data-agir="dupliquer" ${r.l.length >= Rendu.MAX ? 'disabled' : ''}>Dupliquer</button><button data-agir="supprimer">Supprimer</button></div>`}</div>
    ${r.essais >= 3 ? '<div><button class="bouton contour" data-reponse>Voir la réponse</button></div>' : ''}</div>`;
  $('valider').innerHTML = r.fini ? '' : `<button data-regrouper ${vide ? 'disabled' : ''}>${groupe ? 'Séparer' : 'Regrouper'}</button><button class="verifier" data-verifier ${vide ? 'disabled' : ''}>Vérifier</button>`;
  onglets();
  vPlan.demander();
}

function verifier() {
  r.essais++; points = [];
  if (!r.l.some(o => !o.trou)) message = '<p class="non">Il n’y a aucune matière.</p><p>Un perçage enlève de la matière, mais il faut d’abord un solide.</p>';
  else {
    const e = comparer(r.l, cible), perce = r.l.some(o => o.trou), faut = cible.some(o => o.trou);
    if (e.vide) message = '<p class="non">Tes perçages ont enlevé toute la matière.</p>';
    else if (!e.total) { r.fini = true; choisi = -1; message = ''; }
    else {
      const m = [];
      if (faut && !perce) m.push('Il n’y a aucun perçage dans ta construction. Cette pièce a-t-elle un creux ou un trou ?');
      if (!faut && perce) m.push('Cette pièce n’a ni creux ni trou : as-tu besoin d’un perçage ?');
      if (!e.memes) m.push(`Ta pièce mesure ${e.taille.map(v => String(v).replace('.', ',')).join(' × ')} mm. Il faut ${e.voulue.join(' × ')} mm.`);
      else {
        m.push('La taille totale est bonne, mais les deux pièces ne sont pas pareilles.');
        const rare = (l, c) => { const p = Math.max(1, Math.ceil(l.length / 260)); return l.filter((_, i) => i % p === 0).map(q => [q, c]); };
        points = [...rare(e.trop, '#ff3b1f'), ...rare(e.manque, '#fff')];
      }
      if (r.essais >= 2) m.push(`<strong>Indice :</strong> ${x.indice}`);
      message = `<p class="non">Pas encore la bonne pièce.</p><ul>${m.map(t => `<li>${t}</li>`).join('')}</ul>${points.length ? `<p class="legende">${e.trop.length ? '<i style="background:#ff3b1f"></i>Matière en trop ' : ''}${e.manque.length ? '<i style="background:#fff"></i>Matière qui manque' : ''}</p>` : ''}`;
    }
  }
  groupe = true;
  garder(); bas();
  const c = r.fini ? document.querySelector('#exercice .reussi') : $('message'), b = c.getBoundingClientRect();
  if (b.top < 0 || b.bottom > innerHeight) c.scrollIntoView({block: 'nearest'});
  if (r.fini) c.focus({preventScroll: true});
}

// ---------- Bilan ----------
let confirmer = false;
function bilan() {
  const finis = S.x.filter(r => r.fini), n = finis.filter(r => !r.aide).length, premier = finis.filter(r => r.essais === 1 && !r.aide).length, reste = S.x.findIndex(r => !r.fini);
  $('bilan').innerHTML = `<h2>Bilan</h2><p class="score">${n} pièce${n > 1 ? 's' : ''} réussie${n > 1 ? 's' : ''} sur ${N}</p>${n ? `<p>Dont ${premier} du premier coup.</p>` : ''}
    <ul>${EXERCICES.map((x, i) => { const r = S.x[i]; return `<li><strong>${i + 1}. ${x.nom}</strong><span>${!r.fini ? r.essais ? 'Pas encore réussi' : 'Pas encore terminé' : r.aide ? 'Terminé avec la réponse' : r.essais === 1 ? 'Juste du premier coup' : `Juste en ${r.essais} essais`}</span></li>`; }).join('')}</ul>
    <p>${reste < 0 ? 'Montre cet écran à ton professeur, ou fais-en une capture pour la déposer sur Moodle.' : 'Tu peux revenir sur un exercice à terminer avec les boutons du haut.'}</p>
    <div class="rang"><button class="bouton" data-vue="${reste < 0 ? 0 : reste + 1}">${reste < 0 ? 'Revoir le cours' : 'Continuer'}</button><button class="bouton contour" data-zero>${confirmer ? 'Confirmer : tout effacer' : 'Tout effacer pour un autre élève'}</button></div>`;
}

// ---------- Navigation. Adresses : #cours, #exercice-1 à #exercice-6, #bilan ----------
const adresse = v => v === 0 ? 'cours' : v > N ? 'bilan' : 'exercice-' + v;
function onglets() {
  $('missions').innerHTML = Array.from({length: N + 2}, (_, v) => `<button data-vue="${v}" ${v === S.vue ? 'aria-current="step"' : ''} ${v > 0 && v <= N ? `aria-label="Exercice ${v} : ${EXERCICES[v - 1].nom}${S.x[v - 1].fini ? ', terminé' : ''}"` : ''}>${v === 0 ? 'Le cours' : v > N ? 'Bilan' : `Exercice ${v}${S.x[v - 1].fini ? ' ✓' : ''}`}</button>`).join('');
}
function aller(v, haut = true) {
  S.vue = v; confirmer = false; garder();
  $('cours').hidden = v !== 0; $('exercice').hidden = v < 1 || v > N; $('bilan').hidden = v <= N;
  onglets();
  v === 0 ? cours() : v > N ? bilan() : exercice();
  try { history.replaceState(null, '', '#' + adresse(v)); } catch {}
  $('missions').querySelector('[aria-current]').scrollIntoView({block: 'nearest', inline: 'center'});
  if (haut) scrollTo(0, document.querySelector(v > 0 && v <= N ? '#missions' : '.sim-titre').offsetTop - 12);
}
function lireAdresse() {
  for (let v = 0; v <= N + 1; v++) if (location.hash === '#' + adresse(v)) { aller(v, false); return true; }
  return false;
}
addEventListener('hashchange', lireAdresse);

$('vue-modele').addEventListener('click', ev => {
  const b = ev.target.closest('button');
  if (!b || b.disabled) return;
  const d = b.dataset;
  if (d.aller === 'exercice') { const i = S.x.findIndex(x => !x.fini); return aller(i < 0 ? 1 : i + 1); }
  if (d.aller === 'cours') return aller(0);
  if (d.vue) { const barre = b.closest('#missions'); aller(+d.vue, !barre); if (barre) $('missions').querySelector('[aria-current]').focus({preventScroll: true}); return; }
  if ('zero' in d) { if (confirmer) { S = debut(); etape = 0; return aller(0); } confirmer = true; bilan(); return $('bilan').querySelector('[data-zero]').focus(); }
  if (S.vue < 1 || S.vue > N) return;
  if (d.angle) { const [l, h] = {'3d': [-.6, .56], dessus: [0, Math.PI/2], face: [0, 0], cote: [Math.PI/2, 0]}[d.angle]; return vPlan.angle(l, h); }
  if ('coupe' in d) { coupe = !coupe; b.setAttribute('aria-pressed', coupe); b.textContent = coupe ? 'Revoir la pièce entière' : 'Couper en deux'; return vCible.demander(); }
  if ('verifier' in d) return verifier();
  if ('refaire' in d) { S.x[S.vue - 1] = neuf(); return aller(S.vue); }
  if ('reponse' in d) { r.l = copie(cible).map((o, i) => ({...o, couleur: COULEURS[TEINTES[i % 4]]})); Object.assign(r, {fini: true, aide: true}); groupe = true; choisi = -1; points = []; message = ''; garder(); bas(); return document.querySelector('#exercice .reussi').focus(); }
  if (d.ajouter) ajouter(x.palette[d.ajouter]);
  else if (d.choisir) { groupe = false; points = []; choisi = +d.choisir === choisi ? -1 : +d.choisir; bas(); }
  else if (d.agir) agir(d.agir);
  else if ('annuler' in d) annuler();
  else if ('regrouper' in d) regrouper();
  else return;
  // Le bas est redessiné : on rend le clavier au même bouton.
  const k = Object.keys(d)[0];
  if (!b.isConnected) document.querySelector(`#exercice button[data-${k}="${d[k]}"]`)?.focus({preventScroll: true});
});
// Exercice 6 : les dimensions choisies par l'élève, arrondies à 5 mm.
$('exercice').addEventListener('change', e => {
  if (!e.target.id.startsWith('dim-') || !choix()) return;
  const id = e.target.id, k = +id.slice(4), v = Math.max(5, Math.min(150, Math.round(+e.target.value / PAS) * PAS || PAS));
  changer(() => {
    const o = choix(), sol = o.c[2] - Rendu.demi(o)[2];
    if (o.f === 'sphere') o.d = [v, v, v]; else if (k === 0 && ['cylindre', 'cone'].includes(o.f)) o.d[0] = o.d[1] = v; else o.d[k] = v;
    o.c[2] = sol + Rendu.demi(o)[2]; caler(o);
  });
});

$('saut').addEventListener('click', e => { e.preventDefault(); $('contenu').focus(); });
$('plein').addEventListener('click', () => { if (document.fullscreenElement) document.exitFullscreen(); else $('vue-modele').requestFullscreen?.().catch(() => {}); });
document.addEventListener('fullscreenchange', () => { $('plein').textContent = document.fullscreenElement ? 'Quitter le plein écran' : 'Plein écran'; });
$('sans-3d').hidden = Rendu.disponible;
if (!lireAdresse()) aller(S.vue, false);
}
