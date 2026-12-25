// Le portail automatisé : choix du niveau, missions, construction du programme, essais et bilan.
{
const $ = i => document.getElementById(i);
const copie = x => JSON.parse(JSON.stringify(x));
const melanger = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };

// ---------- État, gardé dans l'onglet ----------
const CLE = 'techno-portail';
const neuf = x => ({prog: x.prog && numeroter(copie(x.prog)), avant: [], tri: {}, triOk: false, places: [], banque: x.ordre ? melanger([...x.ordre.lignes.keys(), ...x.ordre.pieges.map((_, i) => -1 - i)]) : [], ordreOk: false, q: (x.questions || []).map(() => ({faux: []})), cycle: false, testsOk: false, essais: 0, aide: false, indice: false, fini: false, releve: []});
const debut = () => ({v: 2, n: Object.fromEntries(Object.entries(PARCOURS).map(([k, p]) => [k, p.missions.map(neuf)]))});
let S = debut();
try {
  const x = JSON.parse(sessionStorage.getItem(CLE));
  if (x && x.v === 2 && Object.entries(PARCOURS).every(([k, p]) => x.n[k]?.length === p.missions.length)) {
    S = x;
    // Les nouveaux blocs ne doivent pas reprendre un numéro déjà donné.
    for (const l of Object.values(S.n)) for (const r of l) for (const p of [r.prog, ...r.avant].filter(Boolean)) parcourir(p, b => { numero = Math.max(numero, +b.id.slice(1)); });
  }
} catch {}
const garder = () => { try { sessionStorage.setItem(CLE, JSON.stringify(S)); } catch {} };

let niveau = '', im = -1, bilan = false;
let X = null, R = null; // mission et résultats en cours
let curseur = null, resultats = null, fauxTri = {}, fauxPlaces = [], message = '', voirPython = false, noms = true;

// ---------- La simulation ----------
let partie = null, marche = false, vitesse = 1, dernier = 0, reste = 0, mesure = null, saisie = '';
const DEMO = numeroter({main: [toujours(jus('telecommande'), feu('clignoter'), ...ouvrir(), att(3), ...fermerSur(), feu('eteindre'))]});
const programme = () => X ? R.prog : DEMO;
const LIGNES = () => {
  const c = X?.commandes || ['tele'];
  return [...(c.includes('tele') ? ['telecommande'] : []), ...(c.includes('bpieton') ? ['pieton'] : []), ...(c.includes('digicode') ? ['code'] : []), 'occupe', 'ouvert', 'ferme', 'moteur', 'feu', ...(c.includes('lumiere') ? ['lampe'] : []), ...(c.includes('digicode') ? ['alarme'] : [])];
};
function remettre() {
  const lum = partie?.m.lum ?? 90;
  partie = new Partie(programme() || {main: [], defs: {}}, {depart: {lum: X && !X.commandes.includes('lumiere') ? 90 : lum}});
  marche = false; mesure = null; saisie = '';
  Scene.peindre(partie.m); surligner(null); boutonsMarche(); commandes(); graphe();
}
function lancer(essai) {
  if (!programme()) return;
  if (incomplet(programme())) { etat('Il reste une case « ? » à compléter dans le programme.', true); return false; }
  partie = new Partie(programme(), essai || {depart: {lum: partie.m.lum}});
  if (essai) partie.essai = essai;
  marche = true; mesure = null; reste = 0; saisie = '';
  boutonsMarche(); commandes(); etat(essai ? `Essai rejoué : ${essai.nom}` : 'Le programme tourne.');
  return true;
}
function etat(t, non) { $('etat').textContent = t; $('etat').classList.toggle('non', !!non); }
let brillant = null;
function surligner(id) {
  if (id === brillant) return;
  document.querySelectorAll('#travail .cours').forEach(e => e.classList.remove('cours'));
  if (id) document.querySelectorAll(`#travail [data-bloc="${id}"]`).forEach(e => e.classList.add('cours'));
  brillant = id;
}
function graphe() { if ($('donnees').open && !$('donnees').hidden) $('graphe').innerHTML = chronogramme(partie.m, LIGNES()); }
let tour = 0;
function image(t) {
  const ecart = Math.min(.1, (t - dernier) / 1000); dernier = t;
  if (marche) {
    reste += ecart * vitesse;
    while (reste >= PAS && marche) {
      reste -= PAS;
      const suite = partie.pas(); suivre();
      if (!suite) { marche = false; boutonsMarche(); if (partie.m.panne) etat(partie.m.panne, true); else etat('Essai terminé.'); graphe(); }
    }
    Scene.peindre(partie.m); surligner(partie.m.bloc);
    if (++tour % 12 === 0) { graphe(); lum(); }
  }
  requestAnimationFrame(image);
}
// Repère les cycles complets : pour la mission « Observer », et pour le tableau des essais.
function suivre() {
  const m = partie.m;
  if (!mesure && m.pos > 0) mesure = {ouvert: null, ferme: null};
  if (!mesure) return;
  if (mesure.ouvert === null && m.pos >= 100) mesure.ouvert = m.t;
  if (mesure.ouvert !== null && mesure.ferme === null && m.moteur === 'fermer') { mesure.ferme = m.t; mesure.occupe = m.occupe; }
  const clos = mesure.ferme !== null && m.pos <= 0;
  if (!clos && !m.panne) return;
  if (X && clos && !R.cycle) { R.cycle = true; garder(); if (X.parties.includes('cycle')) { fini(); travail(); } }
  if (X?.releve && !partie.essai && mesure.ouvert !== null) {
    let duree; parcourir(R.prog, b => { if (b.m) duree = b.s; });
    const passe = m.sortis.includes('poussette') ? 'Oui' : m.panne || m.objets.some(o => o.type === 'poussette') ? 'Non' : 'Pas testé';
    R.releve = [...R.releve, [duree + ' s', secondes((mesure.ferme ?? m.t) - mesure.ouvert), passe]].slice(-6); garder(); travail();
  }
  mesure = null;
}
function lum() { const e = $('lum-v'), v = $('v-erreurs'); if (e) e.textContent = partie.m.lum + ' %'; if (v) v.textContent = partie.m.erreurs; }

function boutonsMarche() {
  $('marche').innerHTML = `${programme() ? `<button class="bouton" data-marche>${marche ? 'Arrêter' : 'Lancer'}</button><button class="lien" data-zero>Remettre à zéro</button>` : ''}<button class="lien" data-noms>${noms ? 'Cacher les noms' : 'Montrer les noms'}</button>${programme() ? `<span class="vitesse" role="group" aria-label="Vitesse">${[1, 2, 4].map(v => `<button data-vitesse="${v}" aria-pressed="${v === vitesse}">×${v}</button>`).join('')}</span>` : ''}`;
}
function commandes() {
  const c = !X ? ['tele', 'velo'] : programme() ? X.commandes : [], deux = c.includes('bpieton'), velo = partie?.m.objets.some(o => o.type === 'velo');
  const B = {tele: `<button class="tele" data-c="tele">${deux ? 'Bouton « Voiture »' : 'Télécommande'}</button>`, bpieton: '<button class="tele" data-c="bpieton">Bouton « Piéton »</button>', voiture: '<button data-c="voiture">Faire venir une voiture</button>', pieton: '<button data-c="pieton">Faire venir un piéton</button>', poussette: '<button data-c="poussette">Faire venir la poussette</button>', velo: `<button data-c="velo" aria-pressed="${!!velo}">${velo ? 'Retirer le vélo' : 'Mettre un vélo dans le passage'}</button>`,
    lumiere: `<label for="lum">Luminosité <input id="lum" type="range" min="0" max="100" step="5" value="${partie?.m.lum ?? 90}"><output id="lum-v">${partie?.m.lum ?? 90} %</output></label>`,
    digicode: `<div class="clavier" role="group" aria-label="Digicode"><output id="ecran">${saisie.padEnd(4, '·')}</output>${[1, 2, 3, 4, 5, 6, 7, 8, 9, 0].map(n => `<button data-chiffre="${n}">${n}</button>`).join('')}<span>Variable erreurs : <b id="v-erreurs">${partie?.m.erreurs ?? 0}</b></span></div>`};
  $('commandes').innerHTML = c.map(k => B[k]).join('');
}
// Un appui sur une commande lance le programme s'il ne tourne pas.
function agir(f) { if (!marche && !lancer()) return; f(partie.m); }
$('simu').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if ('marche' in d) { if (marche) { remettre(); etat('Programme arrêté.'); } else lancer(); }
  else if ('zero' in d) { remettre(); etat(''); }
  else if ('noms' in d) { noms = !noms; Scene.noms(noms); boutonsMarche(); }
  else if (d.vitesse) { vitesse = +d.vitesse; boutonsMarche(); }
  else if (d.chiffre) { saisie += d.chiffre; const code = saisie; $('ecran').textContent = saisie.padEnd(4, '·'); if (saisie.length === 4) { agir(m => m.taper(+code)); etat(`Code ${code} envoyé.`); saisie = ''; setTimeout(() => { if (!saisie && $('ecran')) $('ecran').textContent = '····'; }, 700); } }
  else if (d.c === 'tele') agir(m => { m.appuyer(); etat('Appui sur la télécommande.'); });
  else if (d.c === 'bpieton') agir(m => { m.appuyerPieton(); etat('Appui sur le bouton « Piéton ».'); });
  else if (d.c === 'velo') agir(m => {
    if (m.objets.some(o => o.type === 'velo')) { m.retirer(); etat('Le vélo est parti.'); }
    else etat(m.poser() ? 'Un vélo est arrêté dans le passage.' : 'Le portail n’est pas assez ouvert pour le vélo.', !m.occupe);
    commandes();
  });
  else if (d.c) agir(m => { m.arriver(d.c); etat({voiture: 'La voiture attend l’ouverture.', pieton: 'Le piéton attend l’ouverture.', poussette: 'La personne avec la poussette attend l’ouverture.'}[d.c]); });
});
$('commandes').addEventListener('input', e => { if (e.target.id === 'lum') { partie.m.lum = +e.target.value; lum(); if (!marche) Scene.peindre(partie.m); } });
$('donnees').addEventListener('toggle', graphe);

// ---------- Les parties d'une mission ----------
const PARTIES = {
  cycle: () => `<section><p class="${R.cycle ? 'dit ok' : 'consigne'}">${R.cycle ? 'Cycle complet observé.' : 'Pour commencer, appuie sur « Télécommande » et observe un cycle complet, jusqu’à la fermeture.'}</p></section>`,
  incident: () => `<section><div class="graphe">${chronogramme(simuler(X.prog, X.incident), ['telecommande', 'occupe', 'ouvert', 'ferme', 'moteur', 'feu'], 20)}</div><div><button class="lien" data-incident>Revoir l’incident en simulation</button></div></section>`,
  algo: () => `<section><h3>L’algorithme</h3><ol class="algo">${X.algo.map(([n, t]) => `<li style="padding-left:${n * 1.6}em">${t}</li>`).join('')}</ol></section>`,
  mesures: () => `<section><table><tr><th>Moment</th><th>Luminosité mesurée</th></tr>${X.mesures.map(([a, b]) => `<tr><td>${a}</td><td><b>${b}</b></td></tr>`).join('')}</table></section>`,
  modele: () => `<section><h3>Le programme en blocs</h3>${htmlProgramme(MODELE, {capteurs: X.capteurs, fige: true})}</section>`,
  texte: () => `<section><h3>Le même programme en Python, à compléter</h3>${python(R.prog, X.capteurs, true)}</section>`,
  releve: () => `<section><h3>Tes mesures</h3>${R.releve.length ? `<table><tr><th>Attente réglée</th><th>Temps ouvert</th><th>Poussette passée ?</th></tr>${R.releve.map(l => `<tr>${l.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>` : '<p>Chaque cycle complet s’ajoute ici : tu pourras comparer les réglages.</p>'}</section>`,
  prog: () => {
    const o = {capteurs: X.capteurs || [], curseur}, reglable = !X.palette && listesMarquees();
    return `<section>${X.rappel ? `<details><summary>Revoir l’algorithme</summary><ol class="algo">${algorithme().map(([n, t]) => `<li style="padding-left:${n * 1.6}em">${t}</li>`).join('')}</ol></details>` : ''}
      <h3>${X.palette || reglable ? 'Le programme' : 'Le programme (à lire)'}</h3>
      ${X.palette ? `<div class="palette"><p>Clique sur un bloc : il se place au trait orange. Tu peux aussi le faire glisser.</p>${X.palette.map(k => `<button class="g-${GENRE_PALETTE(k)}" data-modele="${k}">${ETIQUETTES[k]}</button>`).join('')}</div>` : ''}
      ${htmlProgramme(R.prog, o)}
      ${X.palette || reglable ? `<div class="rang"><button class="lien" data-annuler ${R.avant.length ? '' : 'disabled'}>Annuler</button><button class="lien" data-recommencer>Reprendre le programme de départ</button>${X.python ? `<button class="lien" data-python aria-pressed="${voirPython}">${voirPython ? 'Cacher le Python' : 'Voir en Python'}</button>` : ''}</div>` : ''}
      ${X.python && voirPython ? python(R.prog, X.capteurs, false) : ''}</section>`;
  },
  tests: () => `<section><h3>Les essais</h3><ul class="essais">${X.essais.map((e, i) => { const r = resultats?.[i], k = r === undefined ? '' : r ? 'non' : 'ok'; return `<li class="${k}"><i aria-label="${{ok: 'réussi', non: 'raté', '': 'pas encore fait'}[k]}">${{ok: '✓', non: '×', '': ''}[k]}</i><div><b>${e.nom}</b>${r ? `<p>${r}</p>` : ''}</div>${k ? `<button class="lien" data-rejouer="${i}">Voir l’essai</button>` : ''}</li>`; }).join('')}</ul>
      <div class="rang"><button class="bouton" data-tester>Vérifier le programme</button>${R.essais >= 3 && !R.testsOk ? '<button class="bouton contour" data-solution>Voir une réponse</button>' : ''}</div>${message ? `<p class="dit non">${message}</p>` : ''}</section>`,
  tri: () => `<section><h3>${X.tri.consigne}</h3>${X.tri.aide ? `<p>${X.tri.aide}</p>` : ''}<ul class="tri">${X.tri.items.map(([t, bon], i) => `<li><b>${t}</b><div class="options" role="group" aria-label="${t}">${X.tri.cases.map((c, j) => { const v = R.tri[i] === j; return `<button data-tri="${i} ${j}" aria-pressed="${v}" class="${v && R.triOk ? 'juste' : v && fauxTri[i] ? 'faux' : ''}" ${R.triOk ? 'disabled' : ''}>${c}</button>`; }).join('')}</div></li>`).join('')}</ul>
      ${R.triOk ? '<p class="dit ok">Toutes les réponses sont justes.</p>' : `<div class="rang"><button class="bouton" data-verif-tri ${Object.keys(R.tri).length < X.tri.items.length ? 'disabled' : ''}>Vérifier</button>${Object.keys(fauxTri).length ? `<p class="dit non">À corriger : ${Object.keys(fauxTri).length}.</p>` : ''}</div>`}</section>`,
  ordre: () => {
    const o = X.ordre, texte = i => i < 0 ? o.pieges[-1 - i] : o.lignes[i];
    return `<section><h3>L’algorithme</h3>${R.ordreOk ? '' : '<p>Clique sur les phrases dans l’ordre. Clique sur une phrase placée pour l’enlever.</p>'}
      <ol class="places">${o.lignes.map((_, i) => { const p = R.places[i]; return `<li style="padding-left:${o.retraits[i] * 2}em">${p === undefined || p === null ? `<button class="attend" disabled>${i + 1}</button>` : `<button data-enlever="${i}" class="${R.ordreOk ? 'juste' : fauxPlaces.includes(i) ? 'faux' : ''}" ${R.ordreOk ? 'disabled' : ''}>${texte(p)}</button>`}</li>`; }).join('')}</ol>
      ${R.ordreOk ? '<p class="dit ok">L’algorithme est juste.</p>' : `<div class="banque">${R.banque.filter(i => !R.places.includes(i)).map(i => `<button data-placer="${i}">${texte(i)}</button>`).join('')}</div>
      <div class="rang"><button class="bouton" data-verif-ordre ${o.lignes.every((_, i) => Number.isInteger(R.places[i])) ? '' : 'disabled'}>Vérifier</button>${fauxPlaces.length ? `<p class="dit non">${fauxPlaces.length} phrase${fauxPlaces.length > 1 ? 's' : ''} mal placée${fauxPlaces.length > 1 ? 's' : ''}.</p>` : ''}</div>`}</section>`;
  },
  questions: () => `<section>${X.questions.map((q, i) => { const r = R.q[i]; return `<div class="question"><h3>${q.q}</h3><div class="options" style="margin-top:10px">${q.choix.map((c, j) => `<button data-q="${i} ${j}" class="${r.ok && j === q.bon ? 'juste' : r.faux.includes(j) ? 'faux' : ''}" ${r.ok || r.faux.includes(j) ? 'disabled' : ''}>${c}</button>`).join('')}</div>${r.ok ? `<p class="dit ok">${q.dit}</p>` : r.faux.length ? '<p class="dit non">Ce n’est pas ça. Regarde de nouveau le programme ou la simulation.</p>' : ''}</div>`; }).join('')}</section>`
};
const listesMarquees = () => { let oui = false; parcourir(X.prog, b => { if (b.m || b.c?.m || b.c?.l.some(x => x.m)) oui = true; }); return oui; };
const algorithme = () => { const o = PARCOURS['3e'].missions[3].ordre; return o.lignes.map((t, i) => [o.retraits[i], t]); };
let MODELE = null;

function travail() {
  if (!X) {
    $('travail').innerHTML = `<h2>Choisis ton niveau</h2><div class="niveaux">${Object.entries(PARCOURS).map(([k, p]) => { const l = p.missions.filter(x => !x.libre), n = S.n[k].filter(r => r.fini).length; return `<a href="#${k}"><b>${k}</b><strong>${p.verbe}</strong><span>${p.texte}</span><small>${n ? `${n} mission${n > 1 ? 's' : ''} sur ${l.length} réussie${n > 1 ? 's' : ''}` : `${l.length} missions`}</small></a>`; }).join('')}</div>`;
    return;
  }
  const y = scrollY, foyer = document.activeElement?.id, l = PARCOURS[niveau].missions, suite = l[im + 1];
  $('travail').innerHTML = `<div><h2>${X.libre ? '' : im + 1 + '. '}${X.nom}</h2></div><p>${X.texte}</p>${X.consigne ? `<p class="consigne">${X.consigne}</p>` : ''}
    ${X.parties.map(p => PARTIES[p]()).join('')}
    ${R.fini ? `<div class="reussi" id="reussi" tabindex="-1"><h3>${R.aide ? 'Mission terminée avec la réponse' : 'Mission réussie !'}</h3><p>${X.bravo}</p><a class="bouton" href="#${!suite || suite.libre ? niveau + '-bilan' : niveau + '-' + (im + 2)}">${!suite || suite.libre ? 'Voir le bilan' : 'Mission suivante'}</a></div>` : ''}
    ${X.indice && !R.fini ? R.indice ? `<p class="indice"><b>Indice.</b> ${X.indice}</p>` : '' : ''}
    ${X.libre ? '' : `<div class="rang">${R.indice || R.fini ? '' : '<button class="lien" data-indice>Avoir un indice</button>'}<button class="lien" data-refaire>Refaire la mission</button></div>`}`;
  brillant = null; scrollTo(0, y);
  if (foyer) $(foyer)?.focus({preventScroll: true});
}
function fini() {
  if (R.fini || X.libre) return;
  const ok = {cycle: R.cycle, tri: R.triOk, ordre: R.ordreOk, tests: R.testsOk, questions: R.q.every(q => q.ok)};
  if (X.parties.every(p => ok[p] !== false)) { R.fini = true; onglets(); setTimeout(() => $('reussi')?.scrollIntoView({block: 'nearest', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth'})); }
}
// Toute modification du programme efface les anciens essais.
function modifier(f) {
  R.avant = [...R.avant, copie(R.prog)].slice(-40);
  f(); apresModif();
}
function apresModif() { resultats = null; message = ''; if (!R.fini) R.testsOk = false; garder(); remettre(); etat('Programme modifié.'); travail(); }
function inserer(cle, i, b) { const l = listeDe(R.prog, cle); numeroter({main: [b]}); l.splice(i, 0, b); curseur = b.b ? `${b.id} b 0` : `${cle} ${i + 1}`; }
const couper = c => { const k = c.lastIndexOf(' '); return [c.slice(0, k), +c.slice(k + 1)]; };

$('travail').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b || !X) return;
  const d = b.dataset;
  if (d.modele) { if (glisse) return; if (!curseur || !listeDe(R.prog, couper(curseur)[0])) curseur = premierVide(R.prog); modifier(() => inserer(...couper(curseur), MODELES[d.modele]())); }
  else if (d.ins) { curseur = d.ins; travail(); }
  else if (d.sup) modifier(() => { const x = trouver(R.prog, d.sup); x.l.splice(x.i, 1); curseur = null; parcourir(R.prog, z => { for (const k of ['b', 'e']) if (z[k] === x.l) curseur = `${z.id} ${k} ${x.i}`; }); });
  else if (d.plus) modifier(() => { const c = trouver(R.prog, d.plus).b.c; c.op ||= 'et'; c.l.push({s: ''}); });
  else if (d.moins) modifier(() => { trouver(R.prog, d.moins).b.c.l.pop(); });
  else if ('annuler' in d) { R.prog = R.avant.pop(); curseur = X.palette ? premierVide(R.prog) : null; apresModif(); }
  else if ('recommencer' in d) { modifier(() => { R.prog = numeroter(copie(X.prog)); }); curseur = X.palette ? premierVide(R.prog) : null; travail(); }
  else if ('python' in d) { voirPython = !voirPython; travail(); }
  else if ('tester' in d) tester();
  else if ('solution' in d) { modifier(() => { R.prog = numeroter(copie(X.solution)); R.aide = true; }); tester(); }
  else if (d.rejouer) { if (lancer(X.essais[d.rejouer])) montrer(); }
  else if ('incident' in d) { if (lancer({...X.incident, nom: 'l’incident'})) montrer(); }
  else if (d.tri) { const [i, j] = d.tri.split(' ').map(Number); R.tri[i] = j; delete fauxTri[i]; garder(); travail(); }
  else if ('verifTri' in d) { R.essais++; fauxTri = {}; X.tri.items.forEach(([, bon], i) => { if (R.tri[i] !== bon) fauxTri[i] = 1; }); R.triOk = !Object.keys(fauxTri).length; fini(); garder(); travail(); }
  else if (d.placer) { const i = X.ordre.lignes.findIndex((_, i) => !Number.isInteger(R.places[i])); if (i >= 0) R.places[i] = +d.placer; fauxPlaces = []; garder(); travail(); }
  else if (d.enlever) { R.places[d.enlever] = null; fauxPlaces = []; garder(); travail(); }
  else if ('verifOrdre' in d) {
    R.essais++;
    const o = X.ordre, l = i => o.lignes[i], groupe = i => (o.echanges || []).find(g => g.includes(i));
    // Deux phrases échangeables peuvent être dans un ordre ou dans l'autre. Deux phrases identiques se valent.
    const vus = {}; fauxPlaces = o.lignes.map((_, i) => i).filter(i => {
      const p = R.places[i]; if (p < 0) return true;
      const g = groupe(i), possibles = (g || [i]).map(l);
      if (!possibles.includes(l(p))) return true;
      if (g) { const k = g + l(p); if (vus[k]) return true; vus[k] = 1; }
      return false;
    });
    R.ordreOk = !fauxPlaces.length; fini(); garder(); travail();
  }
  else if (d.q) { const [i, j] = d.q.split(' ').map(Number); if (j === X.questions[i].bon) R.q[i].ok = true; else R.q[i].faux.push(j); fini(); garder(); travail(); }
  else if ('indice' in d) { R.indice = true; garder(); travail(); }
  else if ('refaire' in d) { S.n[niveau][im] = neuf(X); garder(); ouvrirMission(); }
});
$('travail').addEventListener('change', e => { const r = e.target.dataset.r; if (r) modifier(() => regler(R.prog, r, e.target.value)); });
function montrer() { if ($('simu').getBoundingClientRect().top < 0) $('simu').scrollIntoView({block: 'start'}); }
function tester() {
  message = '';
  if (incomplet(R.prog)) { message = 'Complète d’abord les cases « ? » du programme.'; resultats = null; return travail(); }
  if (!R.testsOk && !R.fini) R.essais++;
  resultats = X.essais.map(e => { const m = simuler(R.prog, e); return m.panne || e.ok(m); });
  R.testsOk = resultats.every(r => !r); fini(); garder(); travail();
}

// ---------- Glisser un bloc ----------
let prise = null, glisse = false;
addEventListener('pointerdown', e => {
  if (!X?.palette || e.button) return;
  const p = e.target.closest('[data-modele]'), l = e.target.closest('.libre>.ligne');
  if (p) prise = {modele: p.dataset.modele, texte: p.textContent};
  else if (l && !e.target.closest('select,input,button') && (e.pointerType === 'mouse' || e.target.closest('.poignee'))) { const b = l.parentElement; prise = {id: b.dataset.bloc, el: b, texte: ETIQUETTES[trouver(R.prog, b.dataset.bloc).b.t] || 'bloc'}; }
  if (prise) { prise.x = e.clientX; prise.y = e.clientY; glisse = false; }
});
addEventListener('pointermove', e => {
  if (!prise) return;
  if (!glisse) { if (Math.hypot(e.clientX - prise.x, e.clientY - prise.y) < 7) return; glisse = true; prise.f = document.createElement('div'); prise.f.id = 'fantome'; prise.f.textContent = prise.texte; $('vue-portail').append(prise.f); }
  e.preventDefault();
  prise.f.style.left = e.clientX + 'px'; prise.f.style.top = e.clientY + 'px';
  let mieux = null, dm = 70;
  for (const i of $('travail').querySelectorAll('.ins')) {
    if (prise.el?.contains(i)) continue;
    const r = i.getBoundingClientRect(), dx = Math.max(r.left - e.clientX, 0, e.clientX - r.right), dy = Math.max(r.top - e.clientY, 0, e.clientY - r.bottom), k = Math.hypot(dx * .6, dy) + Math.abs(r.left - e.clientX) * .02;
    if (k < dm) { dm = k; mieux = i; }
  }
  const jeter = prise.id && !!document.elementFromPoint(e.clientX, e.clientY)?.closest('.palette');
  if (jeter) mieux = null;
  $('travail').querySelector('.palette')?.classList.toggle('jeter', !!jeter); prise.jeter = jeter;
  if (prise.cible !== mieux) { prise.cible?.classList.remove('vise'); mieux?.classList.add('vise'); prise.cible = mieux; }
  if (e.clientY > innerHeight - 40) scrollBy(0, 12); else if (e.clientY < 40) scrollBy(0, -12);
});
const lacher = e => {
  const p = prise; prise = null; if (!p || !glisse) return;
  p.f.remove(); p.cible?.classList.remove('vise');
  setTimeout(() => { glisse = false; });
  $('travail').querySelector('.palette')?.classList.remove('jeter');
  if (e.type === 'pointercancel') return;
  if (p.jeter) return modifier(() => { const x = trouver(R.prog, p.id); x.l.splice(x.i, 1); curseur = premierVide(R.prog); });
  if (!p.cible) return;
  const [cle, i] = couper(p.cible.dataset.ins);
  if (p.modele) modifier(() => inserer(cle, i, MODELES[p.modele]()));
  else {
    const x = trouver(R.prog, p.id), l = listeDe(R.prog, cle), n = l === x.l && x.i < i ? i - 1 : i;
    if (l === x.l && n === x.i) return;
    modifier(() => { x.l.splice(x.i, 1); l.splice(n, 0, x.b); curseur = `${cle} ${n + 1}`; });
  }
};
addEventListener('pointerup', lacher); addEventListener('pointercancel', lacher);

// ---------- Navigation : #5e, #5e-2, #5e-bilan ----------
function onglets() {
  $('missions').hidden = !niveau;
  $('missions').innerHTML = niveau ? PARCOURS[niveau].missions.map((x, i) => `<button data-aller="${i + 1}" class="${S.n[niveau][i].fini ? 'fait' : ''}" ${!bilan && i === im ? 'aria-current="true"' : ''}>${x.libre ? '' : i + 1 + '. '}${x.nom}</button>`).join('') + `<button data-aller="bilan" ${bilan ? 'aria-current="true"' : ''}>Bilan</button>` : '';
}
$('missions').addEventListener('click', e => { const b = e.target.closest('button'); if (b) location.hash = `${niveau}-${b.dataset.aller}`; });
function ouvrirMission() {
  X = im >= 0 && !bilan ? PARCOURS[niveau].missions[im] : null; R = X && S.n[niveau][im];
  curseur = X?.palette ? premierVide(R.prog) : null; resultats = null; fauxTri = {}; fauxPlaces = []; message = ''; voirPython = false;
  MODELE = X?.modele ? numeroter(copie(X.modele)) : null;
  $('jeu-portail').hidden = bilan; $('bilan').hidden = !bilan; $('changer').hidden = !niveau;
  $('sous-titre').textContent = niveau ? `Niveau ${niveau} : ${PARCOURS[niveau].verbe.toLowerCase()}` : 'Un portail à programmer, trois niveaux';
  $('donnees').hidden = !X || !programme() || niveau === '5e'; $('donnees').open = !X?.incident;
  onglets(); etat('');
  if (bilan) return faireBilan();
  partie = null; remettre(); travail();
  $('missions').querySelector('[aria-current]')?.scrollIntoView({block: 'nearest', inline: 'nearest'});
}
function faireBilan() {
  marche = false;
  const p = PARCOURS[niveau], l = p.missions.map((x, i) => [x, S.n[niveau][i], i]).filter(([x]) => !x.libre), n = l.filter(([, r]) => r.fini && !r.aide).length;
  const dit = r => !r.fini ? 'Pas encore terminée' : r.aide ? 'Terminée avec la réponse' : `Réussie${r.essais > 1 ? ` après ${r.essais} vérifications` : ''}${r.indice ? ', avec l’indice' : ''}`;
  $('bilan').innerHTML = `<h2>Bilan du niveau ${niveau}</h2><p class="score">${n} mission${n > 1 ? 's' : ''} sur ${l.length} réussie${n > 1 ? 's' : ''}</p><ul>${l.map(([x, r, i]) => `<li><strong>${i + 1}. ${x.nom}</strong><span>${dit(r)}</span><span class="doux">${p.reperes[x.repere]}</span></li>`).join('')}</ul><div class="rang"><button class="bouton" data-reste>${l.every(([, r]) => r.fini) ? 'Revoir les missions' : 'Continuer les missions'}</button>${niveau === '3e' ? `<a class="bouton contour" href="#3e-${p.missions.length}">Programme libre</a>` : ''}<button class="bouton contour" data-effacer>Recommencer ce niveau à zéro</button></div>`;
}
$('bilan').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  if ('reste' in b.dataset) location.hash = `${niveau}-${Math.max(0, S.n[niveau].findIndex((r, i) => !r.fini && !PARCOURS[niveau].missions[i].libre)) + 1}`;
  else if (b.dataset.sur) { S.n[niveau] = PARCOURS[niveau].missions.map(neuf); garder(); location.hash = niveau + '-1'; }
  else { b.dataset.sur = 1; b.textContent = 'Clique encore pour tout effacer'; }
});
function aller() {
  const h = location.hash.slice(1); if (h === 'contenu') return;
  const [n, k] = h.split('-');
  niveau = n in PARCOURS ? n : ''; bilan = !!niveau && k === 'bilan';
  if (niveau) { const l = PARCOURS[niveau].missions; im = k > 0 && k <= l.length ? k - 1 : Math.max(0, S.n[niveau].findIndex(r => !r.fini)); } else im = -1;
  ouvrirMission();
}
$('saut').addEventListener('click', e => { e.preventDefault(); $('contenu').focus(); });
$('plein').addEventListener('click', () => { const v = $('vue-portail'); if (document.fullscreenElement) document.exitFullscreen(); else v.requestFullscreen?.().catch(() => {}); });
document.addEventListener('fullscreenchange', () => { $('plein').textContent = document.fullscreenElement ? 'Quitter le plein écran' : 'Plein écran'; });
addEventListener('hashchange', () => { aller(); scrollTo(0, 0); });
$('reperes').innerHTML = Object.entries(PARCOURS).map(([k, p]) => `<div><h3>${k}</h3><ul>${p.reperes.map(r => `<li>${r}</li>`).join('')}</ul></div>`).join('');
Scene.monter($('scene-portail'));
aller();
requestAnimationFrame(t => { dernier = t; image(t); });
}
