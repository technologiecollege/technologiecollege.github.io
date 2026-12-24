// L'atelier des machines : navigation, découverte, fabrication, choix et bilan.
{
const $ = i => document.getElementById(i);
const CLES = Object.keys(MACHINES);
const ETAPES = ['Découvrir', 'Fabriquer', 'Choisir', 'Bilan'];
const ADRESSES = ['', 'fabriquer', 'choisir', 'bilan'];
const melanger = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const pluriel = (n, un, des) => `${n} ${n > 1 ? des : un}`;

// ---------- État, gardé dans l'onglet ----------
const CLE = 'techno-machines';
const parMachine = f => Object.fromEntries(CLES.map(c => [c, f(c)]));
const debut = () => ({v: 1, e: 0, m: CLES[0], i: 0,
  d: parMachine(() => ({vu: [], q: null, i: 0, ok: 0, rate: false})),
  f: parMachine(c => ({coches: [], pret: false, r: {}, essais: 0, ok: false, ordre: melanger(PREPARER[c].map((_, i) => i))})),
  c: OBJETS.map(() => ({machine: false, raison: false, fautes: 0, ordre: melanger([0, 1, 2])}))});
let S = debut();
try { const x = JSON.parse(sessionStorage.getItem(CLE)); if (x && x.v === 1 && x.c.length === OBJETS.length) S = x; } catch {}
const garder = () => { try { sessionStorage.setItem(CLE, JSON.stringify(S)); } catch {} };

let piece = null, retour = '', faux = {}, resultat = null, image = 0, confirmer = false;
const dejaQuiz = d => d.q && d.i >= d.q.length;
const finie = [
  () => CLES.every(c => dejaQuiz(S.d[c])),
  () => CLES.every(c => S.f[c].ok),
  () => S.c.every(c => c.raison)
];

// ---------- Affichage ----------
function afficher() {
  cancelAnimationFrame(image); image = 0;
  garder();
  const M = MACHINES[S.m];
  $('missions').innerHTML = ETAPES.map((t, i) => `<button data-e="${i}" ${i === S.e ? 'aria-current="step"' : ''}>${i < 3 ? `${i + 1}. ` : ''}${t}${finie[i]?.() ? ' ✓' : ''}</button>`).join('');
  $('jeu').hidden = S.e === 3; $('bilan').hidden = S.e !== 3;
  $('outils').hidden = S.e > 1;
  $('outils').innerHTML = CLES.map(c => `<button data-machine="${c}" aria-pressed="${c === S.m}">${MACHINES[c].court}${(S.e ? S.f[c].ok : dejaQuiz(S.d[c])) ? ' ✓' : ''}<small>${MACHINES[c].modele}</small></button>`).join('');
  $('fiche').innerHTML = S.e ? '' : `<section><h3>La fiche de la machine</h3><dl>${M.fiche.map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl></section>
    <section class="securite"><h3>Sécurité</h3><p>${M.danger}</p><ul>${M.regles.map(r => `<li>${r}</li>`).join('')}</ul></section>`;
  $('sous').innerHTML = ''; $('legende').textContent = '';
  [decouvrir, fabriquer, choisir, bilan][S.e]();
}
const scene = (titre, svg) => { $('scene').setAttribute('aria-label', titre); $('dessin').innerHTML = svg; };

function decouvrir() {
  const M = MACHINES[S.m], d = S.d[S.m], quiz = d.q && !dejaQuiz(d);
  scene(`Dessin simplifié : ${M.nom}. Les pièces numérotées sont dans la liste sous le dessin.`, Dessins.machines[S.m]() + M.pieces.map(([k], i) => { const [x, y] = Dessins.reperes[S.m][i];
    return `<g class="repere ${d.vu.includes(k) && !quiz ? 'vu' : ''} ${piece === k ? 'choisie' : ''}" data-piece="${k}" transform="translate(${x} ${y})"><circle r="17"/><text>${i + 1}</text></g>`; }).join(''));
  document.querySelectorAll('.piece').forEach(g => g.classList.toggle('choisie', g.dataset.piece === piece));
  $('legende').textContent = 'Dessin simplifié : la vraie machine a d’autres détails.';
  $('sous').innerHTML = `<div class="pieces" role="group" aria-label="Pièces de la machine">${M.pieces.map(([k, n], i) => `<button data-piece="${k}" aria-pressed="${k === piece}"><b>${i + 1}</b>${n}</button>`).join('')}</div>`;
  const P = M.pieces.find(p => p[0] === piece);
  if (quiz) {
    $('panneau').innerHTML = `<h2>Question ${d.i + 1} sur ${d.q.length}</h2><p class="demande">Clique sur la pièce qui a ce rôle&nbsp;:</p><p class="explique">${M.pieces.find(p => p[0] === d.q[d.i])[2]}</p><p class="message non" role="status">${retour}</p>`;
    return;
  }
  const suivante = CLES.find(c => !dejaQuiz(S.d[c]));
  $('panneau').innerHTML = `<h2>${M.nom}</h2><p class="principe">${M.principe}.</p><p>${M.texte}</p>
    <div class="explique" role="status">${P ? `<h3>${P[1]}</h3><p>${P[2]}</p>` : '<p>Clique sur les numéros pour découvrir les pièces de la machine.</p>'}</div>
    <p class="doux">${d.vu.length} pièce${d.vu.length > 1 ? 's' : ''} découverte${d.vu.length > 1 ? 's' : ''} sur ${M.pieces.length}</p>` +
    (dejaQuiz(d) ? `<div class="reussi"><h3>${d.ok} sur ${d.q.length} du premier coup</h3>${suivante ? `<button class="bouton" data-machine="${suivante}">Machine suivante</button>` : '<button class="bouton" data-e="1">Passer à la fabrication</button>'}</div><button class="lien" data-quiz>Refaire les questions</button>`
      : `<button class="bouton ${d.vu.length < M.pieces.length ? 'contour' : ''}" data-quiz>Répondre aux 4 questions</button>`);
}
function toucher(k) {
  const M = MACHINES[S.m], d = S.d[S.m];
  if (d.q && !dejaQuiz(d)) {
    if (k === d.q[d.i]) { if (!d.rate) d.ok++; d.i++; d.rate = false; retour = ''; piece = null; }
    else { d.rate = true; const p = M.pieces.find(p => p[0] === k); retour = `Non, tu as cliqué sur : ${p[1].toLowerCase()}. Essaie encore.`; piece = k; }
  } else { piece = k; if (!d.vu.includes(k)) d.vu.push(k); }
  afficher();
}

function fabriquer() {
  const F = FABRIQUER[S.m], f = S.f[S.m];
  const montrer = t => scene(`${MACHINES[S.m].nom} : aperçu de la fabrication`, F.dessin(r, t, j));
  const defaut = parDefaut(F), r = {...defaut, ...f.r}, j = F.juger(r);
  $('legende').textContent = 'Simulation accélérée et simplifiée.';
  let h = `<h2>${MACHINES[S.m].court}</h2><p class="demande">${F.mission}</p>`;
  if (!f.pret) {
    scene(`Dessin simplifié : ${MACHINES[S.m].nom}`, Dessins.machines[S.m]());
    $('panneau').innerHTML = h + `<h3>Avant de lancer</h3><p>Coche seulement ce qu’il faut faire.</p><form id="form-prep"><ul class="coches">${f.ordre.map(i => { const p = PREPARER[S.m][i];
      return `<li><label><input type="checkbox" data-coche="${i}" id="c${i}" ${f.coches.includes(i) ? 'checked' : ''}>${p[0]}</label>${faux[i] ? `<p class="faux">${p[2]}</p>` : ''}</li>`; }).join('')}</ul><p class="message non" role="status">${retour}</p><button class="bouton">Vérifier</button></form>`;
    return;
  }
  if (resultat) {
    montrer(resultat.t);
    const reste = CLES.find(c => !S.f[c].ok);
    $('panneau').innerHTML = h + (resultat.j.ok
      ? `<div class="reussi"><h3>Pièce réussie</h3><p>${resultat.j.note}</p><p>${F.apres}</p>${reste ? `<button class="bouton" data-machine="${reste}">Machine suivante</button>` : '<button class="bouton" data-e="2">Choisir la bonne machine</button>'}</div><button class="lien" data-regler>Essayer d’autres réglages</button>`
      : `<div class="message non" role="status"><h3>Pièce ratée</h3><ul>${resultat.j.defauts.map(d => `<li>${d}</li>`).join('')}</ul></div><button class="bouton" data-regler>Changer les réglages</button>`);
    return;
  }
  montrer(0);
  const complet = Object.keys(F.reglages).every(k => f.r[k]);
  $('panneau').innerHTML = h + Object.entries(F.reglages).map(([k, [nom, choix]]) => `<fieldset class="options reglage"><legend>${nom}</legend>${Object.entries(choix).map(([v, t]) => `<button data-reglage="${k}" data-valeur="${v}" aria-pressed="${f.r[k] === v}">${t}</button>`).join('')}</fieldset>`).join('') +
    `<button class="bouton" data-lancer ${complet ? '' : 'disabled'}>Lancer la fabrication</button>${complet ? '' : '<p class="doux">Choisis tous les réglages pour lancer.</p>'}`;
}
const parDefaut = F => Object.fromEntries(Object.entries(F.reglages).map(([k, [, c]]) => [k, Object.keys(c)[0]]));
function lancer() {
  const m = S.m, F = FABRIQUER[m], f = S.f[m], r = {...f.r}, j = F.juger(r), fin = j.stop === 0 ? 1 : j.stop || 1;
  f.essais++;
  const terminer = () => { image = 0; if (j.ok) f.ok = true; resultat = {t: fin, j}; afficher(); $('panneau').querySelector('.bouton').focus({preventScroll: true}); };
  if (j.stop === 0 || matchMedia('(prefers-reduced-motion:reduce)').matches) return terminer();
  $('panneau').innerHTML = `<h2>${MACHINES[m].court}</h2><p class="demande">Fabrication en cours…</p><button class="bouton contour" data-passer>Passer l’animation</button>`;
  if (innerWidth <= 900) $('plan').scrollIntoView({block: 'nearest'});
  let t0 = null;
  const pas = t => { t0 ??= t; const x = Math.min(fin, (t - t0) / F.duree); $('dessin').innerHTML = F.dessin(r, x, {...j, ok: false}); if (x < fin) image = requestAnimationFrame(pas); else terminer(); };
  image = requestAnimationFrame(pas);
  passer = () => { cancelAnimationFrame(image); terminer(); };
}
let passer = () => {};

function choisir() {
  const o = OBJETS[S.i], c = S.c[S.i];
  scene(`Dessin : ${o.nom}`, `<g transform="translate(35 30) scale(1.9)">${Dessins.objets[S.i]}</g>`);
  $('sous').innerHTML = `<div class="pieces" role="group" aria-label="Objets à fabriquer">${OBJETS.map((x, i) => `<button data-objet="${i}" aria-pressed="${i === S.i}">${x.nom}${S.c[i].raison ? ' ✓' : ''}</button>`).join('')}</div>`;
  const suite = S.c.findIndex(x => !x.raison);
  $('panneau').innerHTML = `<h2>${o.nom}</h2><p class="demande">${o.texte}</p>` + (!c.machine
    ? `<fieldset class="options"><legend>Quelle machine choisis-tu ?</legend>${CLES.map(k => `<button data-choix="${k}">${MACHINES[k].court}</button>`).join('')}</fieldset>`
    : !c.raison ? `<p class="principe">Bonne machine : ${MACHINES[o.machine].court.toLowerCase().replace('3d', '3D')}.</p><fieldset class="options"><legend>Pourquoi ?</legend>${c.ordre.map(i => `<button data-raison="${i}">${o.raisons[i]}</button>`).join('')}</fieldset>`
    : `<div class="reussi"><h3>${MACHINES[o.machine].court}</h3><p>${o.raisons[0]}</p><button class="bouton" ${suite < 0 ? 'data-e="3"' : `data-objet="${suite}"`}>${suite < 0 ? 'Voir le bilan' : 'Objet suivant'}</button></div>`) +
    `<p class="message non" role="status">${retour}</p>
    <details id="rappel"><summary>Revoir les trois machines</summary><ul>${CLES.map(k => `<li><strong>${MACHINES[k].court}</strong> : ${MACHINES[k].principe.toLowerCase()}. ${MACHINES[k].fiche[3][1]}</li>`).join('')}</ul></details>`;
}

function bilan() {
  const tout = finie.every(f => f()), q = CLES.map(c => S.d[c]).filter(dejaQuiz), ok = S.c.filter(c => c.raison), un = ok.filter(c => !c.fautes).length;
  const lignes = [
    ['Découvrir', q.length ? `${pluriel(q.length, 'machine étudiée', 'machines étudiées')} sur 3, ${pluriel(q.reduce((a, d) => a + d.ok, 0), 'réponse juste', 'réponses justes')} du premier coup sur ${q.length * 4}` : 'Pas encore commencé'],
    ...CLES.map(c => [`Fabriquer : ${MACHINES[c].court.toLowerCase().replace('3d', '3D')}`, S.f[c].ok ? `Pièce réussie (${pluriel(S.f[c].essais, 'lancement', 'lancements')} en tout)` : S.f[c].essais ? 'Pas encore réussi' : 'Pas encore commencé']),
    ['Choisir', ok.length ? `${pluriel(ok.length, 'objet justifié', 'objets justifiés')} sur ${OBJETS.length}, dont ${un} sans erreur` : 'Pas encore commencé']
  ];
  const n = CLES.filter(c => S.f[c].ok).length;
  $('bilan').innerHTML = `<h2>Bilan</h2><p class="score">${pluriel(n, 'pièce fabriquée', 'pièces fabriquées')} sur 3</p><ul>${lignes.map(([a, b]) => `<li><strong>${a}</strong><span>${b}</span></li>`).join('')}</ul>
    <p>${tout ? 'Montre cet écran à ton professeur, ou fais-en une capture pour la déposer sur Moodle.' : 'Tu peux revenir sur une étape à terminer avec les boutons du haut.'}</p>
    <div class="rang"><button class="bouton" data-e="${Math.max(0, finie.findIndex(f => !f()))}">${tout ? 'Revoir les machines' : 'Continuer'}</button><button class="bouton contour" data-zero>${confirmer ? 'Confirmer : tout effacer' : 'Tout effacer pour un autre élève'}</button></div>`;
}

// ---------- Adresses : #imprimante-3d, #fraiseuse, #decoupeuse-laser, #fabriquer, #choisir, #bilan ----------
function vider() { piece = null; retour = ''; faux = {}; resultat = null; confirmer = false; }
function aller(e, m = S.m) {
  vider(); S.e = e; S.m = m; afficher();
  try { history.replaceState(null, '', '#' + (ADRESSES[e] || MACHINES[m].adresse)); } catch {}
}
function lireAdresse() {
  const h = location.hash.slice(1), m = CLES.find(c => MACHINES[c].adresse === h), e = ADRESSES.indexOf(h);
  if (m) aller(0, m); else if (e > 0) aller(e); else return false;
  return true;
}
addEventListener('hashchange', lireAdresse);

$('vue-machines').addEventListener('click', ev => {
  const p = ev.target.closest('[data-piece]');
  if (p) { if (S.e === 0) { toucher(p.dataset.piece); $('sous').querySelector(`[data-piece=${p.dataset.piece}]`).focus({preventScroll: true}); } return; }
  const b = ev.target.closest('button');
  if (!b) return;
  const d = b.dataset, actif = b.closest('#outils,#sous,#missions,.reglage');
  if (d.e) aller(+d.e);
  else if (d.machine) aller(S.e, d.machine);
  else if ('quiz' in d) { Object.assign(S.d[S.m], {q: melanger(MACHINES[S.m].pieces.map(p => p[0])).slice(0, 4), i: 0, ok: 0, rate: false}); vider(); afficher(); }
  else if (d.reglage) { S.f[S.m].r[d.reglage] = d.valeur; afficher(); }
  else if ('lancer' in d) return lancer();
  else if ('passer' in d) return passer();
  else if ('regler' in d) { resultat = null; afficher(); }
  else if (d.objet) { S.i = +d.objet; vider(); afficher(); }
  else if (d.choix) { const o = OBJETS[S.i], c = S.c[S.i]; if (d.choix === o.machine) { c.machine = true; retour = ''; } else { c.fautes++; retour = o.non[d.choix]; } afficher(); }
  else if (d.raison) { const c = S.c[S.i]; if (d.raison === '0') { c.raison = true; retour = ''; } else { c.fautes++; retour = 'Cette phrase est fausse. Relis la description de l’objet.'; } afficher(); }
  else if ('zero' in d) { if (confirmer) { S = debut(); aller(0); } else { confirmer = true; bilan(); $('bilan').querySelector('[data-zero]').focus(); } return; }
  else return;
  // Le contenu est redessiné : on rend le clavier au même bouton, sinon au premier du panneau.
  const cle = Object.keys(d).map(k => `[data-${k}="${d[k]}"]`).join('');
  (actif && document.querySelector(`#vue-machines button${cle}`) || $('panneau').querySelector('button,input'))?.focus({preventScroll: true});
});
$('panneau').addEventListener('change', e => { const i = e.target.dataset.coche; if (i === undefined) return; const f = S.f[S.m]; f.coches = e.target.checked ? [...f.coches, +i] : f.coches.filter(x => x !== +i); garder(); });
$('panneau').addEventListener('submit', e => {
  e.preventDefault();
  const f = S.f[S.m]; faux = {};
  PREPARER[S.m].forEach((p, i) => { if (p[1] !== f.coches.includes(i)) faux[i] = true; });
  const n = Object.keys(faux).length;
  retour = n ? `${pluriel(n, 'ligne est à revoir', 'lignes sont à revoir')}.` : '';
  if (!n) f.pret = true;
  afficher(); $('panneau').querySelector('button,input').focus({preventScroll: true});
});
$('saut').addEventListener('click', e => { e.preventDefault(); $('contenu').focus(); });
$('plein').addEventListener('click', () => { if (document.fullscreenElement) document.exitFullscreen(); else $('vue-machines').requestFullscreen?.().catch(() => {}); });
document.addEventListener('fullscreenchange', () => { $('plein').textContent = document.fullscreenElement ? 'Quitter le plein écran' : 'Plein écran'; });
if (!lireAdresse()) afficher();
}
