// Octets et débits : les unités, la course des données, la portée, les défis et le bilan.
{
const $ = i => document.getElementById(i);
const echapper = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;
const nombre = t => { t = t.replace(/[\s\u00a0\u202f]/g, '').replace(',', '.'); return /^\d+(\.\d*)?$/.test(t) ? +t : null; };
const CLES = Object.keys(LIENS);
const icone = k => `<svg class="ic" style="--c:${LIENS[k].couleur}" viewBox="0 0 24 24" aria-hidden="true">${LIENS[k].icone}</svg>`;

// ---------- État, gardé dans l'onglet ----------
const CLE = 'techno-octets', N = TITRES.length;
const debut = () => ({v: 2, vue: 'unites', i: 0, d: tirer().map(q => ({q, essais: 0, fini: false, solution: false, faux: [], saisie: '', ouvert: false}))});
let S = debut();
try { const x = JSON.parse(sessionStorage.getItem(CLE)); if (x && x.v === 2 && x.d.length === N) S = x; } catch {}
const garder = () => { try { sessionStorage.setItem(CLE, JSON.stringify(S)); } catch {} };

// ---------- Les unités ----------
let support = 0;
$('unite').innerHTML = UNITES.map(([s, n], i) => `<option value="${i}">${s} (${n})</option>`).join('');
$('unite').value = 2;
function convertir() {
  const v = nombre($('valeur').value), u = +$('unite').value;
  $('escalier').innerHTML = UNITES.map(([s, nom, ex], i) => {
    // Passe par une écriture décimale pour éviter les erreurs d'arrondi de l'ordinateur.
    const x = v === null ? null : +(v + 'e' + (3 * (u - i)));
    return `<li class="${i === u ? 'ici' : ''}" style="--h:${i}"><b>${x === null ? '?' : nb(x, 18)} ${s}</b><span>1 ${s} = 1 ${nom}</span><small>${ex}</small></li>`;
  }).join('');
  $('regle').textContent = v === null ? 'Écris un nombre, par exemple 4,5.' : 'Pour monter d’une marche, on divise par 1 000. Pour descendre d’une marche, on multiplie par 1 000.';
}
function fichiers() {
  $('supports').innerHTML = SUPPORTS.map(([n], i) => `<button class="puce" data-support="${i}" aria-pressed="${i === support}">${n}</button>`).join('');
  $('fichiers').innerHTML = FICHIERS.map(([n, t, mot, type]) => { const c = Math.floor(SUPPORTS[support][1] / t); return `<li>${icFichier(type)}<strong>${n}</strong><span class="taille">${tailleTexte(t)}</span><span class="combien">${c ? `environ <b>${nb(+c.toPrecision(2))}</b> ${c > 1 ? mot : mot.replace(/[sx]$/, '')}` : 'ne tient pas dessus'}</span></li>`; }).join('');
}

$('fichier-dossier').innerHTML = `<div><span class="paire">${icFichier('texte')}${icFichier('image')}${icFichier('musique')}${icFichier('video')}</span><p>Un <strong>fichier</strong> contient des données : un texte, une image, une musique, une vidéo. La fin de son nom, l’<strong>extension</strong>, indique son type : .odt, .jpg, .mp3, .mp4.</p></div><div><span class="paire">${icDossier}</span><p>Un <strong>dossier</strong> sert à ranger des fichiers, et d’autres dossiers. Il n’a pas de contenu à lui : sa taille est la somme des tailles des fichiers qu’il contient.</p></div>`;

// ---------- La vitesse ----------
let colis = 2, lien = 'wifi', course = null;
const temps = k => COLIS[colis][1] * 8 / 1e6 / LIENS[k].debit;
function vitesse() {
  cancelAnimationFrame(course); course = null;
  $('partir').textContent = 'Lancer la course'; $('arrivee').textContent = '';
  $('colis').innerHTML = COLIS.map(([n, t], i) => `<button class="puce" data-colis="${i}" aria-pressed="${i === colis}">${n}, ${tailleTexte(t)}</button>`).join('');
  $('course').innerHTML = CLES.map(k => `<div class="piste" id="p-${k}" style="--c:${LIENS[k].couleur}"><span class="qui">${icone(k)}<strong>${LIENS[k].nom}</strong><small>${debitTexte(LIENS[k].debit)}</small></span><div class="rail"><i></i></div><b class="temps">prêt</b></div>`).join('');
  // La course dure 6 s à l'écran pour le Wi-Fi, quelle que soit la taille du fichier.
  const f = temps('wifi') / 6;
  $('tempo').textContent = f > 1.05 ? `Temps accéléré : 1 seconde ici représente ${duree(f)} en vrai.` : f < .95 ? `Temps ralenti ${nb(1 / f, 0)} fois pour mieux voir.` : 'Temps réel.';
  calcul();
}
function avancer(t) {
  for (const k of CLES) {
    const p = Math.min(1, t / temps(k)), e = $('p-' + k);
    e.querySelector('i').style.width = p * 100 + '%';
    e.querySelector('.temps').textContent = p === 1 ? duree(temps(k)) : t === 0 ? 'prêt' : `${nb(p * 100, p < .1 ? 1 : 0)} %`;
    e.classList.toggle('arrive', p === 1);
  }
}
function partir() {
  cancelAnimationFrame(course);
  const fin = temps('wifi'), t0 = performance.now(), doux = matchMedia('(prefers-reduced-motion:reduce)').matches;
  $('partir').textContent = 'Recommencer'; $('arrivee').textContent = '';
  const pas = () => {
    const t = doux ? fin : Math.max(0, Math.min(fin, (performance.now() - t0) / 6000 * fin));
    avancer(t);
    if (t < fin) course = requestAnimationFrame(pas);
    else { course = null; $('p-bluetooth').querySelector('.temps').textContent = duree(temps('bluetooth')); $('arrivee').textContent = `Le Bluetooth n’a transmis que 0,5 % du fichier. Il lui faudrait ${duree(temps('bluetooth'))} en tout.`; }
  };
  pas();
}
function calcul() {
  const L = LIENS[lien], o = COLIS[colis][1], mo = o / 1e6;
  $('choix-lien').innerHTML = CLES.map(k => `<button class="puce" data-lien="${k}" aria-pressed="${k === lien}">${LIENS[k].nom}</button>`).join('');
  $('calcul').innerHTML = [
    ['La taille en Mo', `${nb(mo)} Mo`, o >= 1e9 ? `${tailleTexte(o)} × 1 000` : 'Elle est déjà en Mo.'],
    ['La taille en mégabits', `${nb(mo * 8)} Mbit`, `${nb(mo)} × 8, car 1 octet = 8 bits`],
    ['La durée', duree(temps(lien)), `${nb(mo * 8)} ÷ ${nb(L.debit)}, le débit en Mbit/s`]
  ].map(([t, b, p]) => `<li><h3>${t}</h3><b>${b}</b><p>${p}</p></li>`).join('');
}

// ---------- La portée ----------
// Échelle de 1 m (0 %) à 100 km (100 %) : 10 fois plus loin tous les 20 %.
let mur = false;
const place = m => Math.log10(m) * 20, porteeDe = k => mur && !LIENS[k].fil ? LIENS[k].portee / 2 : LIENS[k].portee;
$('graduations').innerHTML = [1, 10, 100, 1000, 10000, 100000].map(m => `<span style="left:${place(m)}%">${metres(m)}</span>`).join('');
$('lieux').innerHTML = LIEUX.map(([n, m]) => `<button class="bouton contour" data-lieu="${m}">${n}</button>`).join('');
function portee() {
  const x = +$('distance').value, brut = 10 ** (x / 20), m = brut < 10 ? Math.round(brut) : +brut.toPrecision(2);
  const ok = CLES.filter(k => m <= porteeDe(k));
  $('barres').innerHTML = CLES.map(k => `<div class="barre ${ok.includes(k) ? '' : 'loin'}" style="--c:${LIENS[k].couleur}"><span>${icone(k)}<strong>${LIENS[k].nom}</strong><em>${ok.includes(k) ? 'connecté' : 'trop loin'}</em></span><i style="width:${place(porteeDe(k))}%"></i><small style="left:${Math.min(place(porteeDe(k)), 62)}%">${metres(porteeDe(k))}</small></div>`).join('');
  $('curseur').style.left = x + '%';
  $('t-distance').textContent = `Distance : ${metres(m)}`;
  $('distance').setAttribute('aria-valuetext', metres(m));
  $('mur').setAttribute('aria-pressed', mur); $('mur').textContent = mur ? 'Enlever le mur en béton' : 'Ajouter un mur en béton';
  const liste = ok.map(k => LIENS[k].la), et = liste.length > 1 ? liste.slice(0, -1).join(', ') + ' et ' + liste.at(-1) : liste[0];
  $('verdict').textContent = `À ${metres(m)}${mur ? ', derrière un mur en béton' : ''} : ${ok.length === 4 ? 'les quatre liaisons fonctionnent.' : ok.length ? `${et} fonctionne${ok.length > 1 ? 'nt' : ''}.` : 'aucune de ces liaisons ne suffit seule. Il faut des relais sur le trajet.'}${mur ? ' Le mur réduit de moitié la portée des ondes dans cette simulation.' : ''}`;
}
const fiches = () => CLES.map(k => { const L = LIENS[k]; return `<article><h3>${icone(k)}${L.nom}</h3><dl><dt>Débit</dt><dd class="gros">${debitTexte(L.debit)}</dd><dt>Portée</dt><dd class="gros">${metres(L.portee)}</dd><dt>Par où passe le signal ?</dt><dd>${L.voie}</dd><dt>Idéal pour</dt><dd>${L.pour}</dd><dt>Limite</dt><dd>${L.limite}</dd></dl></article>`; }).join('');
$('comparatif').innerHTML = fiches();

// ---------- Les défis ----------
let message = '';
const memo = {
  unites: () => `<ul class="memo">${UNITES.slice(1).map(([s], i) => `<li><b>1 ${s}</b>1 000 ${UNITES[i][0]}</li>`).join('')}<li><b>1 octet</b>8 bits</li><li><b>1 Mo</b>8 Mbit</li></ul>`,
  liens: () => `<ul class="memo">${CLES.map(k => `<li><b>${LIENS[k].nom}</b>${debitTexte(LIENS[k].debit)}, ${metres(LIENS[k].portee)}<br>${LIENS[k].fil ? 'avec câble' : 'sans fil'}</li>`).join('')}</ul>`
};
function defi() {
  const r = S.d[S.i], q = r.q, reste = S.d.findIndex(x => !x.fini);
  const choix = q.t === 'qcm' ? `<div class="choix ${q.fichiers ? 'avec-fichiers' : ''}">${q.choix.map(c => `<button data-choix="${c}" class="${r.fini && c === q.bon ? 'juste' : r.faux.includes(c) ? 'faux' : ''}" ${r.fini || r.faux.includes(c) ? 'disabled' : ''}>${q.fichiers ? `${icFichier(q.fichiers[c][1])}<span>${q.fichiers[c][0]}</span><small>${TYPES_FICHIER[q.fichiers[c][1]][0]}</small>` : ''}${c}</button>`).join('')}</div>` : '';
  $('defi').innerHTML = `<div class="enonce"><h2>Défi ${S.i + 1} : ${TITRES[S.i][0].toLowerCase() + TITRES[S.i].slice(1)}</h2><p>${q.q}</p></div>${choix}` + (r.fini
    ? `<div class="reussi" tabindex="-1"><h3>${r.solution ? 'Voici la réponse' : r.essais === 1 ? 'Juste du premier coup !' : `Juste en ${r.essais} essais`}</h3><p>${q.bravo}</p><button class="bouton" ${reste < 0 ? 'data-vue="bilan"' : `data-defi="${reste}"`}>${reste < 0 ? 'Voir le bilan' : 'Défi suivant'}</button></div>`
    : `<p id="message" role="status">${message}</p><form id="repondre">${q.t === 'nombre' ? `<label for="rep">Ta réponse<span><input id="rep" type="text" inputmode="decimal" maxlength="12" autocomplete="off"> ${q.u}</span></label><button class="bouton">Vérifier</button>` : ''}<button type="button" class="bouton contour" data-aide aria-expanded="${r.ouvert}">${r.ouvert ? 'Fermer l’aide' : 'Aide'}</button>${r.essais >= 3 ? '<button type="button" class="bouton contour" data-reponse>Voir la réponse</button>' : ''}</form>${r.ouvert ? `<div class="aide"><p>${q.conseil}</p>${memo[q.aide]()}</div>` : ''}${q.calc ? '<div id="calculatrice" role="group" aria-label="Calculatrice"></div>' : ''}`);
  calculatrice();
  if ($('rep')) $('rep').value = r.saisie;
}
// ---------- La calculatrice des défis ----------
// ope : l'opération en cours, une suite de nombres et de signes. res : le résultat affiché, ou null.
let ope = [], res = null;
const SIGNES = ['÷', '×', '−', '+'];
function calculer(l) {
  l = l.map(x => SIGNES.includes(x) ? x : +x.replace(',', '.'));
  if (SIGNES.includes(l.at(-1))) l.pop();
  for (const [a, b] of [['×', '÷'], ['+', '−']]) for (let i = 1; i < l.length;) {
    if (l[i] !== a && l[i] !== b) { i += 2; continue; }
    const [x, s, y] = l.slice(i - 1, i + 2);
    l.splice(i - 1, 3, s === '×' ? x * y : s === '÷' ? x / y : s === '+' ? x + y : x - y);
  }
  return +l[0].toPrecision(12);
}
const lisible = x => SIGNES.includes(x) ? ` ${x} ` : x.endsWith(',') || x.includes(',') ? nb(+x.split(',')[0]) + ',' + x.split(',')[1] : nb(+x);
function calculatrice() {
  const z = $('calculatrice');
  if (!z) return;
  if (!z.children.length) z.innerHTML = `<h3>Calculatrice</h3><p id="ecran" role="status"><span></span><b></b></p><div id="pave">${['7', '8', '9', '÷', '4', '5', '6', '×', '1', '2', '3', '−', '0', ',', '=', '+'].map(t => `<button type="button" data-calc="${t}" class="${SIGNES.includes(t) ? 'signe' : t === '=' ? 'egal' : ''}" ${{'÷': 'aria-label="divisé par"', '×': 'aria-label="multiplié par"', '−': 'aria-label="moins"', '+': 'aria-label="plus"', '=': 'aria-label="égal"', ',': 'aria-label="virgule"'}[t] || ''}>${t}</button>`).join('')}<button type="button" data-calc="retour">Corriger</button><button type="button" data-calc="C">Effacer</button></div><button type="button" class="lien" data-calc="copier">Mettre ce résultat dans ma réponse</button>`;
  $('ecran').children[0].textContent = ope.map(lisible).join('') + (res === null ? '' : ' =');
  $('ecran').children[1].textContent = res === null ? (ope.length ? '' : '0') : Number.isFinite(res) ? nb(res, 6) : 'Division par 0 impossible';
  z.querySelector('[data-calc=copier]').disabled = !Number.isFinite(res) || res === null || S.d[S.i].fini;
}
function taper(t) {
  const fin = ope.at(-1), signe = SIGNES.includes(fin);
  if (t === 'copier') { S.d[S.i].saisie = nb(res, 6); garder(); $('rep').value = S.d[S.i].saisie; $('rep').focus(); return; }
  if (t === 'C') { ope = []; res = null; }
  else if (t === 'retour') { if (res !== null) res = null; else if (fin?.length > 1) ope[ope.length - 1] = fin.slice(0, -1); else ope.pop(); }
  else if (t === '=') { if (ope.length) res = calculer(ope); }
  else if (SIGNES.includes(t)) {
    // Après un résultat, on continue le calcul à partir de ce résultat.
    if (res !== null) { if (!Number.isFinite(res) || res < 0) return; ope = [String(res).replace('.', ',')]; res = null; }
    if (signe && ope.length) ope[ope.length - 1] = t; else if (ope.length) ope.push(t);
  } else {
    if (res !== null) { ope = []; res = null; }
    if (!ope.length || SIGNES.includes(ope.at(-1))) ope.push(t === ',' ? '0,' : t);
    else if (ope.at(-1).length < 12 && !(t === ',' && ope.at(-1).includes(','))) ope[ope.length - 1] = ope.at(-1) === '0' && t !== ',' ? t : ope.at(-1) + t;
  }
  calculatrice();
}
const pareil = (a, b) => Math.abs(a - b) < 1e-9 * Math.max(1, Math.abs(b));
// '' : juste. null : réponse illisible, qui ne compte pas. Sinon, l'explication.
function corriger(q, r) {
  if (q.t === 'qcm') return r.saisie === q.bon ? '' : q.non;
  const n = nombre(r.saisie);
  if (n === null) return null;
  if (pareil(n, q.n)) return '';
  const p = q.pieges.find(([v]) => pareil(n, v));
  return p ? p[1] : `${nb(n)} est trop ${n > q.n ? 'grand' : 'petit'}. ${q.conseil}`;
}
function verifier() {
  const r = S.d[S.i], m = corriger(r.q, r);
  if (m === null) message = 'Écris un nombre, en chiffres.';
  else { r.essais++; r.fini = !m; message = m; if (m && r.q.t === 'qcm') r.faux.push(r.saisie); }
  garder(); missions(); defi();
  if (r.fini) finir(); else if ($('rep')) $('rep').select();
}
function finir() { const c = document.querySelector('#defi .reussi'); c.focus({preventScroll: true}); c.scrollIntoView({block: 'nearest'}); }

// ---------- Bilan ----------
let confirmer = false;
function bilan() {
  const ok = S.d.filter(r => r.fini && !r.solution), premier = ok.filter(r => r.essais === 1).length, reste = S.d.findIndex(r => !r.fini);
  $('bilan').innerHTML = `<h2>Bilan</h2><p class="score">${pluriel(ok.length, 'défi')} réussi${ok.length > 1 ? 's' : ''} sur ${N}</p>${ok.length ? `<p>Dont ${premier} du premier coup.</p>` : ''}
    <ul>${S.d.map((r, i) => `<li><strong>${i + 1}. ${TITRES[i]}</strong><span>${!r.fini ? r.essais ? 'Pas encore réussi' : 'Pas encore fait' : r.solution ? 'Terminé avec la réponse' : r.essais === 1 ? 'Juste du premier coup' : `Juste en ${r.essais} essais`}</span></li>`).join('')}</ul>
    <p>${reste < 0 ? 'Montre cet écran à ton professeur, ou fais-en une capture pour la déposer sur Moodle.' : 'Tu peux revenir sur les défis à terminer.'}</p>
    <div class="rang">${reste < 0 ? '' : `<button class="bouton" data-defi="${reste}">Continuer les défis</button>`}<button class="bouton contour" data-zero>${confirmer ? 'Confirmer : tout effacer' : 'Recommencer avec d’autres nombres'}</button></div>`;
}

// ---------- Navigation. Adresses : #unites, #vitesse, #portee, #defi-1 à #defi-10, #bilan ----------
const VUES = {unites: 'Les unités', vitesse: 'La vitesse', portee: 'La portée', defi: '', bilan: 'Bilan'};
function missions() {
  const b = (d, t, ici, plus = '') => `<button ${d} ${ici ? 'aria-current="step"' : ''} ${plus}>${t}</button>`;
  $('missions').innerHTML = Object.entries(VUES).map(([v, t]) => t ? b(`data-vue="${v}"`, t, S.vue === v)
    : S.d.map((r, i) => b(`data-defi="${i}"`, `Défi ${i + 1}${r.fini ? ' ✓' : ''}`, S.vue === 'defi' && S.i === i, `aria-label="Défi ${i + 1} : ${TITRES[i]}${r.fini ? ', terminé' : ''}"`)).join('')).join('');
}
function aller(vue, i = S.i, haut = true) {
  S.vue = vue; S.i = i; message = ''; ope = []; res = null; confirmer = false;
  garder(); missions();
  for (const v in VUES) $(v).hidden = v !== vue;
  ({unites: () => { convertir(); fichiers(); }, vitesse, portee, defi, bilan})[vue]();
  try { history.replaceState(null, '', '#' + (vue === 'defi' ? 'defi-' + (i + 1) : vue)); } catch {}
  const c = $('missions').querySelector('[aria-current]'); $('missions').scrollLeft = c.offsetLeft - $('missions').clientWidth / 2;
  if (haut) scrollTo(0, document.querySelector('.sim-titre').offsetTop - 12);
}
function lireAdresse() {
  const h = location.hash.slice(1), d = +(h.match(/^defi-(\d+)$/) || [])[1];
  if (h !== 'defi' && Object.hasOwn(VUES, h)) { aller(h, S.i, false); return true; }
  if (d >= 1 && d <= N) { aller('defi', d - 1, false); return true; }
  return false;
}
addEventListener('hashchange', lireAdresse);

$('vue-octets').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b || b.disabled) return;
  const d = b.dataset, r = S.d[S.i], garde = (zone, cle) => $(zone).querySelector(`[data-${cle}="${d[cle]}"]`).focus({preventScroll: true});
  if (d.support) { support = +d.support; fichiers(); garde('supports', 'support'); }
  else if (d.colis) { colis = +d.colis; vitesse(); garde('colis', 'colis'); }
  else if (d.lien) { lien = d.lien; calcul(); garde('choix-lien', 'lien'); }
  else if (d.lieu) { $('distance').value = place(+d.lieu); portee(); }
  else if (b.id === 'mur') { mur = !mur; portee(); }
  else if (b.id === 'partir') partir();
  else if (d.calc) taper(d.calc);
  else if ('aide' in d) { r.ouvert = !r.ouvert; garder(); defi(); $('defi').querySelector('[data-aide]').focus({preventScroll: true}); }
  else if (d.choix) { r.saisie = d.choix; verifier(); }
  else if ('reponse' in d) { r.fini = r.solution = true; garder(); missions(); defi(); finir(); }
  else if ('zero' in d) { if (confirmer) { S = debut(); aller('unites'); } else { confirmer = true; bilan(); $('bilan').querySelector('[data-zero]').focus({preventScroll: true}); } }
  else if (d.defi || d.vue) {
    const menu = b.closest('#missions');
    if (d.defi) aller('defi', +d.defi, !menu); else if (d.vue === 'defi') { const i = S.d.findIndex(x => !x.fini); aller('defi', i < 0 ? 0 : i); } else aller(d.vue, S.i, !menu);
    $('missions').querySelector('[aria-current]').focus({preventScroll: true});
  }
});
// Au clavier, la calculatrice ne réagit que si l'élève est dedans.
$('defi').addEventListener('keydown', e => {
  if (!e.target.closest('#calculatrice') || e.ctrlKey || e.metaKey || e.altKey) return;
  const t = {'*': '×', '/': '÷', '-': '−', '.': ',', Backspace: 'retour'}[e.key] || (/^[0-9+,=]$/.test(e.key) ? e.key : null);
  if (t) { e.preventDefault(); taper(t); }
});
$('convertir').addEventListener('input', convertir);
$('convertir').addEventListener('submit', e => e.preventDefault());
$('distance').addEventListener('input', portee);
$('defi').addEventListener('submit', e => { e.preventDefault(); verifier(); });
$('defi').addEventListener('input', e => { if (e.target.id === 'rep') { S.d[S.i].saisie = e.target.value; garder(); } });
$('saut').addEventListener('click', e => { e.preventDefault(); $('contenu').focus(); });
$('plein').addEventListener('click', () => { if (document.fullscreenElement) document.exitFullscreen(); else $('vue-octets').requestFullscreen?.().catch(() => {}); });
document.addEventListener('fullscreenchange', () => { $('plein').textContent = document.fullscreenElement ? 'Quitter le plein écran' : 'Plein écran'; });
if (!lireAdresse()) aller(S.vue, S.i, false);
}
