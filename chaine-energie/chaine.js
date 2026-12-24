// La chaîne d'énergie : cours, exercices à compléter et bilan.
{
const $ = i => document.getElementById(i);
const N = EXERCICES.length;
const melanger = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const icone = e => `<svg class="ico" style="--c:${ENERGIES[e].couleur}" viewBox="0 0 24 24" aria-hidden="true">${ENERGIES[e].icone}</svg>`;

// ---------- État, gardé dans l'onglet ----------
// vue : 0 = cours, 1 à N = exercices, N + 1 = bilan. p : étiquettes posées, ok : cases vérifiées justes.
const CLE = 'techno-chaine-energie';
const debut = () => ({v: 2, vue: 0, x: EXERCICES.map(x => ({p: {}, ok: [], essais: 0, fini: false, aide: false, ordre: melanger(x.trous.some(t => t[0] === 'c') ? [...x.blocs.map(b => b.c), ...x.pieges] : [])}))});
let S = debut();
try { const x = JSON.parse(sessionStorage.getItem(CLE)); if (x && x.v === 2 && x.x.length === N) S = x; } catch {}
const garder = () => { try { sessionStorage.setItem(CLE, JSON.stringify(S)); } catch {} };

// ---------- Cours ----------
let gachette = false, pleine = true, bloc = 0;
const REPERES = [[338, 236], [211, 236], [120, 226], [34, 330]];
function cours() {
  const marche = gachette && pleine, atteint = !pleine ? -1 : gachette ? 9 : 0;
  $('trottinette').innerHTML = Dessins.trottinette({pleine}) + EXEMPLE.blocs.map((b, i) => `<g class="repere ${i === bloc ? 'choisi' : ''}" data-bloc="${i}" transform="translate(${REPERES[i]})"><circle r="17"/><text y="7">${i + 1}</text></g>`).join('');
  $('trottinette').classList.toggle('marche', marche);
  $('b-gachette').textContent = gachette ? 'Relâcher l’accélérateur' : 'Accélérer';
  $('b-batterie').textContent = pleine ? 'Vider la batterie' : 'Recharger la batterie';
  $('etat').textContent = marche ? 'L’énergie circule de la batterie jusqu’à la roue arrière : la trottinette avance.' : !pleine ? 'Batterie vide : aucune énergie n’entre dans la chaîne, la trottinette ne peut pas avancer.' : 'La batterie est pleine, mais le variateur coupe le passage : l’énergie n’arrive pas au moteur.';
  $('chaine-cours').innerHTML = `<ol class="chaine">${EXEMPLE.blocs.map((b, i) => `<li class="enveloppe ${i > atteint ? 'eteint' : ''}"><button class="bloc" data-bloc="${i}" aria-pressed="${i === bloc}"><span class="fonction">${i + 1}. ${FONCTIONS[b.f].nom}</span><span class="constituant">${b.c}</span></button></li><li class="passe ${i > atteint ? 'eteint' : ''}"><span class="energie">${icone(b.s)}${ENERGIES[b.s].nom}</span></li>`).join('')}<li class="action ${marche ? '' : 'eteint'}">${EXEMPLE.action}</li></ol>`;
  $('detail').innerHTML = `<strong>${EXEMPLE.blocs[bloc].c}.</strong> ${EXEMPLE.blocs[bloc].texte}`;
}
$('fonctions').innerHTML = Object.values(FONCTIONS).map(f => `<div><dt>${f.nom}</dt><dd>${f.texte}</dd><dd>Exemples : ${f.exemples}.</dd></div>`).join('');
$('formes').innerHTML = Object.entries(ENERGIES).map(([k, e]) => `<li>${icone(k)}<strong>${e.nom}</strong>${e.texte}</li>`).join('');
$('conversions').innerHTML = CONVERSIONS.map(([n, a, b]) => `<li><span>${ENERGIES[a].nom}${icone(a)}</span><b>${n}</b><span>${icone(b)}${ENERGIES[b].nom}</span></li>`).join('');

// ---------- Exercices ----------
// Le dessin est refait à chaque étiquette posée : cette horloge lui fait reprendre l'animation où elle en était.
let debutCycle = 0, pause = null;
const horloge = () => (pause ?? performance.now()) - debutCycle;
let actif = null, faux = {}, message = '';
const genre = t => t[0] === 'c' ? 'c' : t[0] === 'f' ? 'f' : 'e';
const reponses = (x, t) => t === 'e' ? [x.entree] : { c: b => [b.c], f: b => [b.f], s: b => b.s }[t[0]](x.blocs[t[1]]);
const nomDe = (g, v) => g === 'c' ? v : g === 'f' ? FONCTIONS[v].nom : ENERGIES[v].nom;
const GENRES = {c: 'constituant', f: 'fonction', e: 'énergie'};
// Ordre de lecture des cases : entrée, puis bloc par bloc.
const cases = x => ['e', ...x.blocs.flatMap((_, i) => ['f' + i, 'c' + i, 's' + i])].filter(t => x.trous.includes(t));

function contenu(x, r, t, classe) {
  const g = genre(t), rep = reponses(x, t)[0], v = x.trous.includes(t) ? r.p[t] : rep;
  const dedans = v ? (g === 'e' ? icone(v) + ENERGIES[v].nom : nomDe(g, v)) : '<span class="vide" aria-hidden="true">?</span>';
  if (!x.trous.includes(t)) return `<span class="${classe}">${dedans}</span>`;
  const juste = r.ok.includes(t), ou = t === 'e' ? 'à l’entrée' : g === 'e' ? `après le bloc ${+t[1] + 1}` : `du bloc ${+t[1] + 1}`;
  return `<button class="${classe} trou ${v ? 'plein' : ''} ${juste ? 'juste' : ''} ${faux[t] ? 'faux' : ''} ${t === actif ? 'actif' : ''}" data-trou="${t}" ${juste ? 'disabled' : ''} aria-label="Case ${GENRES[g]} ${ou} : ${v ? nomDe(g, v) : 'vide'}${juste ? ', juste' : faux[t] ? ', à corriger' : ''}">${dedans}</button>`;
}

function exercice() {
  const i = S.vue - 1, x = EXERCICES[i], r = S.x[i], genres = ['f', 'c', 'e'].filter(g => x.trous.some(t => genre(t) === g));
  if (!actif && !r.fini) actif = cases(x).find(t => !r.p[t]) || null;
  const pris = Object.fromEntries(Object.entries(r.p).filter(([t]) => t[0] === 'c').map(([t, v]) => [v, t])); // étiquette : case où elle est posée
  const vides = x.trous.filter(t => !r.p[t]).length, reste = S.x.findIndex(y => !y.fini);
  const aide = { c: 'Constituants', f: 'Fonctions (une étiquette peut servir plusieurs fois)', e: 'Énergies (une étiquette peut servir plusieurs fois)' };
  const liste = { c: () => r.ordre, f: () => Object.keys(FONCTIONS), e: () => Object.keys(ENERGIES) };
  $('exercice').innerHTML = `<section class="duo">
      <div class="plan"><svg viewBox="0 0 520 300" class="${r.fini ? 'marche' : x.cycle ? 'cycle' : ''} ${pause !== null && !r.fini ? 'pause' : ''}" style="--t:${-Math.round(horloge())}ms" role="img" aria-label="Dessin simplifié : ${x.nom}">${Dessins.scenes[x.cle]()}</svg></div>
      <div class="texte"><h2>${i + 1}. ${x.nom}</h2><p>${x.texte}</p><p><strong>${x.consigne}</strong></p><div class="rang"><button class="lien" data-aller="cours">Revoir le cours</button>${x.cycle && !r.fini ? `<button class="lien" data-pause>${pause !== null ? 'Relancer l’animation' : 'Arrêter l’animation'}</button>` : ''}</div></div>
    </section>
    <ol class="chaine">${x.entree ? `<li class="source">${x.source}</li><li class="passe">${contenu(x, r, 'e', 'energie')}</li>` : ''}${x.blocs.map((_, n) => `<li class="bloc">${contenu(x, r, 'f' + n, 'fonction')}${contenu(x, r, 'c' + n, 'constituant')}</li><li class="passe">${contenu(x, r, 's' + n, 'energie')}</li>`).join('')}<li class="action">${x.action}</li></ol>
    ${r.fini ? `<div class="reussi" tabindex="-1"><h3>${r.aide ? 'Chaîne complétée avec la réponse' : r.essais === 1 ? 'Chaîne juste du premier coup !' : `Chaîne juste en ${r.essais} essais`}</h3><p>${x.retenir}</p><button class="bouton" data-vue="${reste < 0 ? N + 1 : reste + 1}">${reste < 0 ? 'Voir le bilan' : 'Exercice suivant'}</button></div><div><button class="lien" data-refaire>Refaire cet exercice</button></div>`
      : `<div id="message" role="status">${message}</div>
      <div id="banque" data-genre="${actif ? genre(actif) : ''}">${genres.map(g => `<div class="groupe" data-g="${g}"><h3>${aide[g]}</h3><div class="etiquettes">${liste[g]().map(v => `<button data-poser="${v}" data-genre="${g}" ${g === 'c' && pris[v] ? r.ok.includes(pris[v]) ? 'disabled' : 'class="pris"' : ''}>${g === 'e' ? icone(v) : ''}${nomDe(g, v)}</button>`).join('')}</div></div>`).join('')}</div>
      <div class="rang"><button class="bouton" data-verifier ${vides ? 'disabled' : ''}>Vérifier</button>${r.essais >= 3 ? '<button class="bouton contour" data-reponse>Voir la réponse</button>' : ''}<p class="doux">${vides ? `Choisis une case, puis l’étiquette qui va dedans. Avec une souris, tu peux aussi la faire glisser. Encore ${vides} case${vides > 1 ? 's' : ''}.` : 'Toutes les cases sont remplies.'}</p></div>`}`;
}

function poser(t, v, g) {
  const x = EXERCICES[S.vue - 1], r = S.x[S.vue - 1];
  if (!t || genre(t) !== g || r.ok.includes(t)) return false;
  // Un constituant n'existe qu'une fois : s'il est déjà posé ailleurs, il change de case.
  if (g === 'c') for (const k in r.p) if (k[0] === 'c' && r.p[k] === v) delete r.p[k];
  r.p[t] = v; delete faux[t]; message = '';
  const l = cases(x), apres = [...l.slice(l.indexOf(t)), ...l].filter(k => !r.p[k]);
  // On reste d'abord sur la même sorte d'étiquette.
  actif = apres.find(k => genre(k) === g) || apres[0] || null;
  afficher();
  // Sur petit écran, la case suivante ne doit pas rester cachée sous les étiquettes.
  document.querySelector('.trou.actif')?.scrollIntoView({block: 'nearest'});
  return true;
}

function expliquer(x, r, t) {
  const v = r.p[t], g = genre(t), n = +t[1], b = x.blocs[n];
  if (t === 'e') return `Énergie à l’entrée : ${x.aideEntree}`;
  if (g === 'c') return ROLES[v] + (x.pieges.includes(v) ? '' : x.trous.includes('f' + n) ? ` Est-ce bien le bloc ${n + 1} de l’histoire ?` : ` Ici, il faut un élément pour ${FONCTIONS[b.f].nom.toLowerCase()}.`);
  if (g === 'f') return x.aidesF?.[t]?.[v] || `« ${FONCTIONS[v].nom} » veut dire ${FONCTIONS[v].sens}. Ce n’est pas ce que fait le bloc ${n + 1}.`;
  return `Énergie après le bloc ${n + 1} : ${b.aide || 'ce bloc ne change pas la forme de l’énergie. La même énergie entre et sort.'}`;
}
function verifier() {
  const x = EXERCICES[S.vue - 1], r = S.x[S.vue - 1];
  r.essais++; faux = {};
  const l = cases(x), mauvaises = l.filter(t => !reponses(x, t).includes(r.p[t]));
  r.ok = l.filter(t => !mauvaises.includes(t));
  if (!mauvaises.length) { r.fini = true; actif = null; message = ''; }
  else {
    mauvaises.forEach(t => faux[t] = true);
    actif = mauvaises[0];
    message = `<p class="non">${mauvaises.length === 1 ? 'Une case est à corriger.' : `${mauvaises.length} cases sont à corriger.`}</p><ul>${[...new Set(mauvaises.map(t => expliquer(x, r, t)))].slice(0, 3).map(m => `<li>${m}</li>`).join('')}</ul>`;
  }
  afficher();
  const cible = r.fini ? document.querySelector('#exercice .reussi') : $('message');
  const b = cible.getBoundingClientRect();
  if (b.top < 0 || b.bottom > innerHeight - (r.fini ? 0 : 160)) cible.scrollIntoView({block: 'center'});
  if (r.fini) cible.focus({preventScroll: true});
}

// ---------- Bilan ----------
let confirmer = false;
function bilan() {
  const finis = S.x.filter(r => r.fini), n = finis.filter(r => !r.aide).length, premier = finis.filter(r => r.essais === 1 && !r.aide).length, reste = S.x.findIndex(r => !r.fini);
  $('bilan').innerHTML = `<h2>Bilan</h2><p class="score">${n} chaîne${n > 1 ? 's' : ''} d’énergie réussie${n > 1 ? 's' : ''} sur ${N}</p>${n ? `<p>Dont ${premier} du premier coup.</p>` : ''}
    <ul>${EXERCICES.map((x, i) => { const r = S.x[i]; return `<li><strong>${i + 1}. ${x.nom}</strong><span>${!r.fini ? r.essais ? 'Pas encore réussi' : 'Pas encore terminé' : r.aide ? 'Complété avec la réponse' : r.essais === 1 ? 'Juste du premier coup' : `Juste en ${r.essais} essais`}</span></li>`; }).join('')}</ul>
    <p>${reste < 0 ? 'Montre cet écran à ton professeur, ou fais-en une capture pour la déposer sur Moodle.' : 'Tu peux revenir sur un exercice à terminer avec les boutons du haut.'}</p>
    <div class="rang"><button class="bouton" data-vue="${reste < 0 ? 0 : reste + 1}">${reste < 0 ? 'Revoir le cours' : 'Continuer'}</button><button class="bouton contour" data-zero>${confirmer ? 'Confirmer : tout effacer' : 'Tout effacer pour un autre élève'}</button></div>`;
}

// ---------- Navigation. Adresses : #cours, #exercice-1 à #exercice-8, #bilan ----------
const adresse = v => v === 0 ? 'cours' : v > N ? 'bilan' : 'exercice-' + v;
function afficher() {
  garder();
  $('missions').innerHTML = Array.from({length: N + 2}, (_, v) => `<button data-vue="${v}" ${v === S.vue ? 'aria-current="step"' : ''} ${v > 0 && v <= N ? `aria-label="Exercice ${v} : ${EXERCICES[v - 1].nom}${S.x[v - 1].fini ? ', terminé' : ''}"` : ''}>${v === 0 ? 'Le cours' : v > N ? 'Bilan' : `Exercice ${v}${S.x[v - 1].fini ? ' ✓' : ''}`}</button>`).join('');
  $('cours').hidden = S.vue !== 0; $('exercice').hidden = S.vue < 1 || S.vue > N; $('bilan').hidden = S.vue <= N;
  S.vue === 0 ? cours() : S.vue > N ? bilan() : exercice();
}
function aller(v, haut = true) {
  S.vue = v; actif = null; faux = {}; message = ''; confirmer = false; debutCycle = performance.now(); pause = null;
  afficher();
  try { history.replaceState(null, '', '#' + adresse(v)); } catch {}
  $('missions').querySelector('[aria-current]').scrollIntoView({block: 'nearest', inline: 'center'});
  if (haut) scrollTo(0, document.querySelector('.sim-titre').offsetTop - 12);
}
function lireAdresse() {
  for (let v = 0; v <= N + 1; v++) if (location.hash === '#' + adresse(v)) { aller(v, false); return true; }
  return false;
}
addEventListener('hashchange', lireAdresse);

let glisse = null, vientDeGlisser = false;
$('vue-chaine').addEventListener('click', ev => {
  if (vientDeGlisser) { vientDeGlisser = false; return; }
  const b = ev.target.closest('button,.repere');
  if (!b || b.disabled) return;
  const d = b.dataset, r = S.x[S.vue - 1];
  let cle = Object.keys(d).map(k => `[data-${k}="${d[k]}"]`).join('');
  if (b.id === 'b-gachette') { gachette = !gachette; return cours(); }
  if (b.id === 'b-batterie') { pleine = !pleine; return cours(); }
  if (d.bloc) { bloc = +d.bloc; cours(); }
  else if (d.aller === 'exercice') { const i = S.x.findIndex(x => !x.fini); return aller(i < 0 ? 1 : i + 1); }
  else if (d.aller === 'cours') return aller(0);
  else if (d.vue) { aller(+d.vue, !b.closest('#missions')); }
  else if (d.trou) { if (actif === d.trou && r.p[d.trou]) { delete r.p[d.trou]; delete faux[d.trou]; } actif = d.trou; afficher(); }
  else if (d.poser) {
    const g = d.genre, l = cases(EXERCICES[S.vue - 1]);
    const t = actif && genre(actif) === g ? actif : l.find(k => genre(k) === g && !r.p[k]);
    if (!poser(t, d.poser, g)) { message = '<p>Choisis d’abord la case à remplacer.</p>'; afficher(); }
    if (!cases(EXERCICES[S.vue - 1]).some(k => !r.p[k])) cle = '[data-verifier]';
  }
  else if ('pause' in d) { if (pause === null) pause = performance.now(); else { debutCycle += performance.now() - pause; pause = null; } afficher(); }
  else if ('verifier' in d) return verifier();
  else if ('reponse' in d) { const x = EXERCICES[S.vue - 1]; x.trous.forEach(t => r.p[t] = reponses(x, t)[0]); Object.assign(r, {ok: [...x.trous], fini: true, aide: true}); faux = {}; actif = null; message = ''; afficher(); document.querySelector('#exercice .reussi').focus(); return; }
  else if ('refaire' in d) { S.x[S.vue - 1] = debut().x[S.vue - 1]; return aller(S.vue); }
  else if ('zero' in d) { if (confirmer) { S = debut(); aller(0); return; } confirmer = true; bilan(); }
  else return;
  // Le contenu est redessiné : on rend le clavier au même bouton.
  const c = [...document.querySelectorAll(`#vue-chaine button${cle}`)].find(e => !e.disabled) || document.querySelector('.trou.actif');
  c?.focus({preventScroll: true});
});

// Glisser une étiquette, à la souris ou au stylet. Au doigt, on touche la case puis l'étiquette.
$('vue-chaine').addEventListener('pointerdown', e => {
  vientDeGlisser = false;
  const b = e.target.closest('[data-poser]');
  if (b && !b.disabled && e.pointerType !== 'touch' && e.button === 0) glisse = {b, x: e.clientX, y: e.clientY, f: null};
});
const caseSous = e => { const t = document.elementFromPoint(e.clientX, e.clientY)?.closest('.trou'); return t && !t.disabled && genre(t.dataset.trou) === glisse.b.dataset.genre ? t : null; };
addEventListener('pointermove', e => {
  if (!glisse) return;
  if (!glisse.f) {
    if (Math.hypot(e.clientX - glisse.x, e.clientY - glisse.y) < 6) return;
    glisse.f = Object.assign(document.createElement('div'), {id: 'fantome', textContent: glisse.b.textContent});
    $('vue-chaine').append(glisse.f);
  }
  e.preventDefault();
  Object.assign(glisse.f.style, {left: e.clientX + 'px', top: e.clientY + 'px'});
  document.querySelectorAll('.vise').forEach(t => t.classList.remove('vise'));
  caseSous(e)?.classList.add('vise');
});
const lacher = e => {
  if (glisse?.f) {
    glisse.f.remove();
    const t = e.type === 'pointerup' && caseSous(e), {poser: v, genre: g} = glisse.b.dataset;
    // Le clic qui suit parfois le lâcher ne doit pas poser une deuxième étiquette.
    vientDeGlisser = true; setTimeout(() => { vientDeGlisser = false; });
    document.querySelectorAll('.vise').forEach(c => c.classList.remove('vise'));
    if (t) poser(t.dataset.trou, v, g);
  }
  glisse = null;
};
addEventListener('pointerup', lacher); addEventListener('pointercancel', lacher);

$('saut').addEventListener('click', e => { e.preventDefault(); $('contenu').focus(); });
$('plein').addEventListener('click', () => { if (document.fullscreenElement) document.exitFullscreen(); else $('vue-chaine').requestFullscreen?.().catch(() => {}); });
document.addEventListener('fullscreenchange', () => { $('plein').textContent = document.fullscreenElement ? 'Quitter le plein écran' : 'Plein écran'; });
if (!lireAdresse()) afficher();
}
