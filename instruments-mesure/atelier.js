// Les instruments de mesure : manipulation, exercices et bilan.
{
const $ = i => document.getElementById(i);
const M = Mesures;
const borne = (v, a, b) => Math.min(b, Math.max(a, v));

const ETAPES = [
  {cle: 'regle', titre: 'La règle', aide: ['Pose le 0 de la règle sur le point A.', 'Fais tourner la règle pour qu’elle suive la ligne jusqu’à B.', 'Lis la graduation en face de B, puis convertis en millimètres.']},
  {cle: 'equerre', titre: 'L’équerre', aide: ['Pose le coin intérieur de l’équerre sur le coin de la pièce.', 'Aligne un bras avec un bord de la pièce.', 'Regarde l’autre bord : s’il suit l’autre bras, le coin est droit.']},
  {cle: 'rapporteur', titre: 'Le rapporteur', aide: ['Pose le centre du rapporteur sur la pointe de l’angle.', 'Aligne la ligne 0 à 180 avec un bord.', 'Pars du 0 posé sur ce bord et lis la même graduation jusqu’à l’autre bord.']},
  {cle: 'pac', titre: 'Le pied à coulisse', aide: ['Place l’instrument contre la pièce : le bec fixe s’appuie d’un côté.', 'Tire le coulisseau jusqu’au contact.', 'Millimètres : le dernier trait de la règle avant le 0 du vernier.', 'Dixièmes : le trait du vernier exactement aligné avec un trait de la règle.']},
  {cle: 'controle', titre: 'Contrôler une pièce', aide: ['Lis ce qu’on te demande : une longueur, un coin, un angle ?', 'Regarde la précision attendue.', 'Choisis l’instrument qui convient, puis mesure.']}
];
const BILAN = ETAPES.length;
const COINS = {ferme: 'Non, trop fermé', droit: 'Oui, il est droit', ouvert: 'Non, trop ouvert'};
const COURTS = {regle: 'Règle', equerre: 'Équerre', rapporteur: 'Rapporteur', pac: 'Pied à coulisse'};

// ---------- État, gardé dans l'onglet ----------
const CLE = 'techno-instruments-mesure';
const serie = i => { const q = M.series[ETAPES[i].cle](); return {i: 0, q, r: q.map(() => ({essais: 0, ok: false, vu: false}))}; };
const debut = () => ({v: 1, m: 0, e: ETAPES.map((_, i) => serie(i))});
let S = debut();
try { const x = JSON.parse(sessionStorage.getItem(CLE)); if (x && x.v === 1 && x.e.length === ETAPES.length) S = x; } catch {}
const garder = () => { try { sessionStorage.setItem(CLE, JSON.stringify(S)); } catch {} };
const E = () => S.e[S.m], Q = () => E().q[E().i], R = () => E().r[E().i];

let outil = null, p = {}, loupe = null, geste = null, retour = '', confirmer = false;

// ---------- Plan de travail ----------
function installer(o) {
  outil = o;
  p = o ? {...(Q().depart && Q().outil === o ? Q().depart : M.DEPARTS[o])} : {};
  dessinerPlan();
}
function dessinerPlan() {
  const q = Q(), pac = outil === 'pac';
  const prolonge = outil === 'rapporteur' && q.libre ? q.cotes || [] : [];
  $('monde').innerHTML = `<g id="piece">${Dessins.piece(q.piece)}${prolonge.map(a => { const b = M.vers(q.sommet, a, 58); return `<path d="M${q.sommet}L${b}" stroke="#fff" stroke-width=".35" stroke-dasharray="2 1.4"/>`; }).join('')}</g>` +
    (outil ? `<g id="instrument">${Dessins[outil]()}</g>` : '');
  const g = $('instrument');
  if (g) { g.setAttribute('tabindex', '0'); g.setAttribute('role', 'group'); g.setAttribute('aria-label', `${M.NOMS[outil]}. Flèches pour déplacer, plus et moins pour ${pac ? 'ouvrir et fermer' : 'tourner'}.`); }
  $('zoom').hidden = !pac;
  $('atelier').classList.toggle('avec-zoom', pac);
  if (pac) loupe = null;
  $('commandes').innerHTML = !outil ? '' : (pac
    ? '<button data-cmd="fermer">Fermer de 0,1 mm</button><button data-cmd="ouvrir">Ouvrir de 0,1 mm</button>'
    : '<button data-cmd="gauche">Tourner à gauche de 1°</button><button data-cmd="droite">Tourner à droite de 1°</button><button data-cmd="quart">Quart de tour</button><button data-cmd="loupe" aria-pressed="false">Loupe</button>') + '<button data-cmd="ranger">Remettre au départ</button>';
  placer();
}
function placer() {
  const g = $('instrument');
  if (g) g.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${p.r || 0})`);
  if (outil === 'pac') {
    $('coulisseau').setAttribute('transform', `translate(${p.d} 0)`);
    $('tige').setAttribute('x', 40 + p.d);
    $('tige').setAttribute('width', M.PAC.bout - 40);
    $('zoom-vue').setAttribute('viewBox', `${p.x + M.PAC.zero + p.d - 4.5} ${p.y + .6} 19 15.8`);
    const aligne = R().ok || R().vu || R().essais >= 2 ? Math.round(p.d * 10) % 10 : -1;
    document.querySelectorAll('#coulisseau .v').forEach(t => t.classList.toggle('aligne', Number(t.dataset.v) === aligne));
    $('contact').textContent = M.touche(Q().contact, p) ? 'Contact : l’instrument touche la pièce des deux côtés.' : 'Pas encore de contact des deux côtés.';
  }
  $('loupe').toggleAttribute('hidden', !loupe);
  document.querySelector('[data-cmd=loupe]')?.setAttribute('aria-pressed', !!loupe);
  if (loupe) {
    $('loupe').setAttribute('transform', `translate(${loupe.x} ${loupe.y})`);
    $('loupe-vue').setAttribute('transform', `scale(3) translate(${-loupe.x} ${-loupe.y})`);
  }
}

// L'instrument s'accroche aux points et aux bords utiles quand il en est très proche.
const tour = () => outil === 'equerre' ? 90 : 180;
function accrocherPoint(x, y, d) {
  const a = (Q().accroches || []).find(a => M.distance(a, [x, y]) <= d);
  return a ? {x: a[0], y: a[1]} : {x, y};
}
function accrocherAngle(r, d) {
  const a = (Q().dirs || []).map(a => M.ecart(a, r, tour())).sort((a, b) => Math.abs(a) - Math.abs(b))[0];
  return a !== undefined && Math.abs(a) <= d ? r + a : r;
}
function deplacer(x, y, d) {
  x = borne(x, outil === 'pac' ? -20 : 2, 216); y = borne(y, 2, 136);
  if (outil === 'pac') p = M.appuyer(Q().contact, {...p, x, y});
  else Object.assign(p, accrocherPoint(x, y, d));
}
function coulisser(d) {
  const [min, max] = M.bornes(Q().contact, p);
  p.d = Math.round(borne(d, min, max) * 10) / 10;
}
// Un pas au clavier ou au bouton : on s'arrête sur le bord s'il est sur le chemin.
function pivoter(pas) {
  const e = (Q().dirs || []).map(a => M.ecart(a, p.r, tour())).filter(a => Math.abs(a) > 1e-6 && Math.sign(a) === Math.sign(pas) && Math.abs(a) <= Math.abs(pas) + .3);
  p.r += Math.abs(pas) > 5 || !e.length ? pas : e.sort((a, b) => Math.abs(a) - Math.abs(b))[0];
}

const point = e => { const m = $('scene').getScreenCTM().inverse(); return [m.a * e.clientX + m.e, m.d * e.clientY + m.f]; };
$('scene').addEventListener('pointerdown', e => {
  const c = e.target.closest('[data-prise]');
  if (!c || geste) return;
  const [x, y] = point(e), prise = c.dataset.prise;
  geste = {id: e.pointerId, prise, dx: x - (prise === 'loupe' ? loupe.x : p.x), dy: y - (prise === 'loupe' ? loupe.y : p.y), d: x - p.d,
    a: Math.atan2(y - p.y, x - p.x) * 180 / Math.PI - (p.r || 0)};
  $('scene').setPointerCapture(e.pointerId);
  $('scene').classList.add('tire');
  if (prise !== 'loupe') $('instrument').focus({preventScroll: true});
  e.preventDefault();
});
$('scene').addEventListener('pointermove', e => {
  if (!geste || e.pointerId !== geste.id) return;
  const [x, y] = point(e);
  if (geste.prise === 'loupe') loupe = {x: borne(x - geste.dx, 4, 216), y: borne(y - geste.dy, 4, 136)};
  else if (geste.prise === 'tourner') p.r = accrocherAngle(Math.atan2(y - p.y, x - p.x) * 180 / Math.PI - geste.a, 2);
  else if (geste.prise === 'coulisse') coulisser(x - geste.d);
  else deplacer(x - geste.dx, y - geste.dy, 2.2);
  placer();
});
for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) $('scene').addEventListener(t, e => { if (geste?.id === e.pointerId) { geste = null; $('scene').classList.remove('tire'); } });

function commande(c) {
  const pas = {gauche: -1, droite: 1, quart: 90};
  if (c in pas) pivoter(pas[c]);
  if (c === 'ouvrir') coulisser(p.d + .1);
  if (c === 'fermer') coulisser(p.d - .1);
  if (c === 'loupe') loupe = loupe ? null : {x: borne(p.x, 4, 216), y: borne(p.y, 4, 136)};
  if (c === 'ranger') return installer(outil);
  placer();
}
$('commandes').addEventListener('click', e => { const b = e.target.closest('[data-cmd]'); if (b) commande(b.dataset.cmd); });
$('scene').addEventListener('keydown', e => {
  if (!e.target.closest('#instrument')) return;
  const f = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]}[e.key], n = e.shiftKey ? 10 : 1;
  if (f) deplacer(p.x + f[0] * n * (outil === 'pac' ? 4 : 1), p.y + f[1] * n, .75), placer();
  else if (e.key === '+' || e.key === '=') commande(outil === 'pac' ? 'ouvrir' : 'droite');
  else if (e.key === '-') commande(outil === 'pac' ? 'fermer' : 'gauche');
  else return;
  e.preventDefault();
});

// ---------- Panneaux ----------
const finie = e => e.r.every(r => r.ok || r.vu);
function aller(m, i) { S.m = m; if (m < BILAN) E().i = i ?? E().i; retour = ''; confirmer = false; loupe = null; afficher(true); }
function afficher(neuf) {
  garder();
  $('missions').innerHTML = [...ETAPES.map((t, i) => `${i + 1}. ${t.titre}${finie(S.e[i]) ? ' ✓' : ''}`), 'Bilan'].map((t, i) => `<button data-m="${i}" ${i === S.m ? 'aria-current="step"' : ''}>${t}</button>`).join('');
  const nav = $('missions'), on = nav.querySelector('[aria-current]');
  nav.scrollLeft = on.offsetLeft - nav.offsetLeft - (nav.clientWidth - on.offsetWidth) / 2;
  $('jeu').hidden = S.m === BILAN; $('bilan').hidden = S.m !== BILAN;
  if (S.m === BILAN) return bilan();
  const t = ETAPES[S.m], q = Q(), e = E();
  if (neuf) { installer(q.libre ? null : q.outil); $('aide').open = false; }
  $('consigne').innerHTML = `<h2>${t.titre}</h2><div class="pas" role="group" aria-label="Mesures">${e.q.map((_, i) => `<button data-q="${i}" class="${e.r[i].ok ? 'ok' : e.r[i].vu ? 'vu' : ''}" ${i === e.i ? 'aria-current="true"' : ''} aria-label="Mesure ${i + 1}${e.r[i].ok ? ', réussie' : e.r[i].vu ? ', réponse vue' : ''}">${i + 1}${e.r[i].ok ? ' ✓' : ''}</button>`).join('')}</div><p class="demande">${q.texte}</p>`;
  $('aide-liste').innerHTML = t.aide.map(x => `<li>${x}</li>`).join('');
  $('outils').hidden = !q.libre;
  $('outils').innerHTML = Object.entries(COURTS).map(([k, n]) => `<button data-outil="${k}" aria-pressed="${k === outil}">${n}</button>`).join('');
  $('invite').hidden = !!outil;
  repondre();
}
function repondre() {
  const q = Q(), r = R(), e = E();
  if (r.ok || r.vu) {
    const reste = e.r.findIndex(x => !x.ok && !x.vu);
    $('reponse').innerHTML = `<div class="reussi"><h3>${r.ok ? r.essais ? 'Mesure juste' : 'Juste du premier coup' : 'La réponse'}</h3>${r.note ? `<p>${r.note}</p>` : ''}<p>${M.expliquer(q)}</p>
      ${reste >= 0 ? `<button class="bouton" data-q="${reste}">Mesure suivante</button>` : `<button class="bouton" data-m="${S.m + 1}">${S.m + 1 < BILAN ? 'Étape suivante' : 'Voir le bilan'}</button>`}</div>
      ${reste < 0 ? '<button class="lien" data-refaire>Refaire avec d’autres pièces</button>' : ''}`;
    return;
  }
  $('reponse').innerHTML = (q.outil === 'equerre'
    ? `<fieldset class="choix"><legend>Ce coin est-il droit ?</legend>${Object.entries(COINS).map(([k, n]) => `<button class="bouton contour" data-coin="${k}">${n}</button>`).join('')}</fieldset>`
    : `<form id="form-mesure"><label for="valeur">Ta mesure, en ${q.unite === '°' ? 'degrés' : 'millimètres'}</label><div class="saisie"><input id="valeur" inputmode="decimal" autocomplete="off" maxlength="8"><span>${q.unite}</span><button class="bouton">Vérifier</button></div></form>`) +
    `<p id="retour" role="status">${retour}</p>${r.essais >= 3 ? '<button class="lien" data-voir>Voir la réponse</button>' : ''}`;
}
function verifier(valeur) {
  if (!outil) { retour = 'Choisis d’abord un instrument.'; return dire(); }
  const c = M.corriger(Q(), valeur, outil, p), r = R();
  if (c.ok) { r.ok = true; r.note = c.message; retour = ''; afficher(); placer(); $('reponse').querySelector('.bouton').focus({preventScroll: true}); return; }
  if (!c.pose) r.essais++;
  retour = c.message;
  garder(); dire(valeur); placer();
}
function dire(valeur) {
  repondre();
  const v = $('valeur');
  if (v) { v.value = valeur ?? ''; v.focus({preventScroll: true}); v.select(); }
  $('retour').textContent = ''; setTimeout(() => { if ($('retour')) $('retour').textContent = retour; });
}

function bilan() {
  const tous = S.e.flatMap(e => e.r), ok = tous.filter(r => r.ok).length;
  $('bilan').innerHTML = `<h2>Bilan</h2><p class="score">${ok} mesure${ok > 1 ? 's' : ''} juste${ok > 1 ? 's' : ''} sur ${tous.length}</p>
    <ul>${S.e.map((e, i) => { const j = e.r.filter(r => r.ok).length, un = e.r.filter(r => r.ok && !r.essais).length, vu = e.r.filter(r => r.vu).length;
      return `<li><strong>${ETAPES[i].titre}</strong><span>${j + vu ? `${j} sur ${e.r.length}, dont ${un} du premier coup${vu ? `, ${vu} réponse${vu > 1 ? 's' : ''} vue${vu > 1 ? 's' : ''}` : ''}` : 'Pas encore commencé'}</span></li>`; }).join('')}</ul>
    <p>${S.e.every(finie) ? 'Montre cet écran à ton professeur, ou fais-en une capture pour la déposer sur Moodle.' : 'Tu peux revenir sur une étape à terminer avec les boutons du haut.'}</p>
    <div class="rang"><button class="bouton" data-m="${Math.max(0, S.e.findIndex(e => !finie(e)))}">${S.e.every(finie) ? 'Revoir les mesures' : 'Continuer'}</button>
    <button class="bouton contour" data-zero>${confirmer ? 'Confirmer : tout effacer' : 'Tout effacer pour un autre élève'}</button></div>`;
}

$('vue-mesure').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  const d = b.dataset;
  if (d.m) aller(Number(d.m));
  else if (d.q) aller(S.m, Number(d.q));
  else if (d.outil) { retour = ''; installer(d.outil); afficher(); }
  else if (d.coin) verifier(d.coin);
  else if ('voir' in d) { R().vu = true; retour = ''; afficher(); placer(); }
  else if ('refaire' in d) { S.e[S.m] = serie(S.m); aller(S.m, 0); }
  else if ('zero' in d) { if (confirmer) { S = debut(); aller(0); } else { confirmer = true; bilan(); $('bilan').querySelector('[data-zero]').focus(); } }
});
$('reponse').addEventListener('submit', e => { e.preventDefault(); verifier($('valeur').value); });
$('plein').addEventListener('click', () => { if (document.fullscreenElement) document.exitFullscreen(); else $('vue-mesure').requestFullscreen?.().catch(() => {}); });
document.addEventListener('fullscreenchange', () => { $('plein').textContent = document.fullscreenElement ? 'Quitter le plein écran' : 'Plein écran'; });
afficher(true);
}
