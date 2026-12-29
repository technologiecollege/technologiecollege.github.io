// Le code binaire : l'octet à allumer, le code des touches du clavier, les défis et le bilan.
{
const $ = i => document.getElementById(i);
const echapper = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const POIDS = [128, 64, 32, 16, 8, 4, 2, 1];
const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;

// ---------- État, gardé dans l'onglet ----------
const CLE = 'techno-binaire', N = TITRES.length;
const essai = q => ({q, essais: 0, fini: false, aide: false, v: q.depart || 0, faux: [], saisie: ''});
const debut = () => ({v: 1, vue: 'octet', i: 0, octet: 42, d: tirer().map(essai)});
let S = debut();
try { const x = JSON.parse(sessionStorage.getItem(CLE)); if (x && x.v === 1 && x.d.length === N) S = x; } catch {}
const garder = () => { try { sessionStorage.setItem(CLE, JSON.stringify(S)); } catch {} };

// ---------- Dessin des bits ----------
const ampoule = '<svg viewBox="0 0 70 78" aria-hidden="true"><path class="rayons" d="M35 9V3M13 18l-5-5M57 18l5-5M6 39H1M64 39h5"/><path class="verre" d="M35 15a21 21 0 0 0-12 38v7h24v-7a21 21 0 0 0-12-38z"/><path class="culot" d="M25 63h20v6H25zM29 72h12"/></svg>';
const grandsBits = (n, {boutons = false, poids = true} = {}) => POIDS.map((w, i) => {
  const b = n & w ? 1 : 0;
  return `<div class="bit ${b ? 'un' : ''}">${ampoule}${boutons ? `<button data-bit="${i}" aria-pressed="${!!b}" aria-label="Bit de poids ${w}">${b}</button>` : `<span class="val">${b}</span>`}${poids ? `<span class="poids">${w}</span>` : ''}</div>`;
}).join('');
const miniBits = (n, cle) => `<span class="mini">${[...enBits(n)].map((b, i) => `<i class="${b === '1' ? 'un' : ''} ${POIDS[i] === cle ? 'cle' : ''}">${b}</i>`).join('')}</span>`;

// ---------- L'octet ----------
let compteur = null;
const arreter = () => { clearInterval(compteur); compteur = null; $('compter').textContent = 'Compter tout seul'; };
$('bits').innerHTML = grandsBits(0, {boutons: true});
function octet() {
  const n = S.octet;
  // On modifie les boutons sans les recréer, pour garder le clavier au même endroit.
  [...$('bits').children].forEach((d, i) => { const b = n & POIDS[i] ? 1 : 0, bt = d.querySelector('button'); d.classList.toggle('un', !!b); bt.textContent = b; bt.setAttribute('aria-pressed', !!b); });
  const p = POIDS.filter(w => n & w);
  $('somme').textContent = `${enBits(n, 8)} : ${p.length > 1 ? p.join(' + ') + ' = ' + n : p.length ? `un seul bit allumé, le nombre ${n}` : 'tout est éteint, le nombre 0'}`;
  $('somme').setAttribute('aria-live', compteur ? 'off' : 'polite');
  $('l-nombre').textContent = n;
  const cmd = n < 33 || n === 127, vide = n > 127 && n < 160 && n !== 128;
  $('l-car').textContent = n === 160 || n === 173 ? 'aucun dessin' : cmd ? COMMANDES[n] || 'commande' : vide ? 'autre symbole' : n === 128 ? '€' : String.fromCharCode(n);
  $('l-car').className = cmd || vide || n === 160 || n === 173 ? 'petit' : '';
  $('l-car-note').textContent = n > 127 ? 'ASCII étendu : le bit de poids 128 est allumé.' : n === 32 ? 'Même l’espace a un numéro.' : cmd ? 'Une commande : rien ne se dessine.' : 'Code ASCII.';
  $('l-gris').style.background = `rgb(${n},${n},${n})`;
  $('l-gris-note').textContent = n === 0 ? 'Point éteint : noir.' : n === 255 ? 'Point au maximum : blanc.' : `Point allumé à ${Math.round(n / 2.55)} %.`;
}
function regler(q) {
  if (q === 'compter') {
    if (compteur) { arreter(); garder(); return octet(); }
    $('compter').textContent = 'Arrêter de compter';
    compteur = setInterval(() => { S.octet = (S.octet + 1) % 256; octet(); }, 400);
    return;
  }
  arreter();
  S.octet = {moins: (S.octet + 255) % 256, plus: (S.octet + 1) % 256, zero: 0, un: 255}[q];
  octet(); garder();
}
function combien() {
  const n = +$('n-bits').value, t = 2 ** n;
  $('t-bits').textContent = `Nombre de bits : ${n}`;
  $('combien').textContent = `Avec ${pluriel(n, 'bit')} : ${t} valeurs, de 0 à ${t - 1}.`;
  $('combinaisons').classList.toggle('points', n > 5);
  $('combinaisons').innerHTML = Array.from({length: t}, (_, i) => `<i>${n > 5 ? '' : enBits(i, n)}</i>`).join('');
}
function methode() {
  const t = $('nombre').value.trim(), n = +t, bon = /^\d+$/.test(t) && n < 256;
  $('methode').hidden = !bon;
  $('methode-fin').textContent = bon ? `${n} s’écrit ${enBits(n)} en binaire.` : 'Écris un nombre entier de 0 à 255. Au-delà, il faut plus d’un octet.';
  if (!bon) return;
  let r = n;
  $('methode').innerHTML = POIDS.map(w => { const a = r, un = a >= w; if (un) r -= w; return `<li class="${un ? 'un' : ''}"><span>${w} dans ${a} ?</span><b>${un ? 1 : 0}</b><span>${un ? `oui, reste ${r}` : 'non'}</span></li>`; }).join('');
}

// ---------- Le clavier ----------
// K : la touche et le caractère suivis. c : caractère ou commande (texte), touche : nom informatique ou null.
let K = {c: 'A', touche: 'KeyQ'}, maj = true, altgr = false, mort = null, note = '';
const TOUCHES = CLAVIER.flat().filter(t => t[0]);
const caractere = v => typeof v === 'number' ? String.fromCharCode(v) : v;
const MORTS = {'^': '\u0302', '¨': '\u0308'};
const lettre = c => /^[a-zA-Z]$/.test(c);
$('touches').innerHTML = CLAVIER.map(r => `<div class="rangee">${r.map(([code, , a, b, g, w = 1, nom]) => {
  const m = v => v.replace('mort', ''), x = echapper;
  const dedans = nom !== undefined ? nom : lettre(a) ? b + (g ? ` <span class="alt">${g}</span>` : '') : `<span>${x(m(b))}</span><span></span><span>${x(m(a))}</span><span class="alt">${x(g)}</span>`;
  return `<button class="touche ${nom !== undefined ? 'nom' : lettre(a) ? g ? 'triple' : '' : 'double triple'} ${code ? '' : 'muette'}" style="--w:${w}" ${code ? `data-touche="${code}"` : 'tabindex="-1" aria-hidden="true"'} ${nom ? '' : `aria-label="Touche ${x(m(lettre(a) ? b : a))}"`}>${dedans}</button>`;
}).join('')}</div>`).join('');

// Retrouve la touche et les touches à maintenir pour obtenir un caractère.
function trouver(c) {
  for (const t of TOUCHES) for (const k of [2, 3, 4]) if (t[k] !== '' && caractere(t[k]) === c) return {touche: t[0], maj: k === 3 && t[2] !== t[3], altgr: k === 4};
  return null;
}
function choisir(c, touche) {
  const t = touche ? null : trouver(c);
  if (t) { maj = t.maj; altgr = t.altgr; }
  K = {c, touche: touche || t?.touche || null}; note = '';
  clavier();
}
function appuyer(code) {
  const t = TOUCHES.find(x => x[0] === code);
  if (code.startsWith('Shift')) { maj = !maj; altgr = false; note = maj ? 'Maj est maintenue : choisis maintenant une touche.' : 'Maj est relâchée.'; return clavier(); }
  if (code === 'AltRight') { altgr = !altgr; maj = false; note = altgr ? 'AltGr est maintenue : elle donne les caractères rouges.' : 'AltGr est relâchée.'; return clavier(); }
  let v = t[altgr ? 4 : maj ? 3 : 2];
  if (v === '') {
    note = altgr ? 'Avec AltGr, cette touche ne donne aucun caractère ici.' : /^(Caps|Alt|Control)/.test(code) ? 'Cette touche n’écrit aucun caractère : elle n’a pas de code ASCII. Le clavier envoie quand même son numéro.' : 'Avec Maj, cette touche ne donne aucun caractère ici.';
    return clavier();
  }
  if (String(v).startsWith('mort')) { mort = v[4]; note = `Le ${mort === '^' ? 'chapeau' : 'tréma'} attend la lettre suivante. Essaie e ou i.`; return clavier(); }
  v = caractere(v);
  choisir(composer(v), code);
}
function composer(v) {
  if (!mort) return v;
  const x = (v + MORTS[mort]).normalize('NFC'); mort = null;
  return lettre(v) && [...x].length === 1 && etendu(x) !== null ? x : v;
}
function clavier() {
  const {c, touche} = K, n = etendu(c), cmd = n < 32 || n === 127, usb = TOUCHES.find(t => t[0] === touche)?.[1];
  document.querySelectorAll('.touche[data-touche]').forEach(b => {
    const t = b.dataset.touche;
    b.classList.toggle('enfoncee', t === touche);
    if (t.startsWith('Shift')) b.setAttribute('aria-pressed', maj && (t === 'ShiftLeft'));
    if (t === 'AltRight') b.setAttribute('aria-pressed', altgr);
  });
  $('note').textContent = note || (maj && lettre(c) ? 'Maj est maintenue : la touche donne une majuscule. Clique sur Maj pour la relâcher.' : lettre(c) ? 'Sans Maj, la touche donne une minuscule. Clique sur Maj pour voir la différence.' : 'Sur le dessin, Maj donne le caractère du haut et AltGr le caractère rouge.');
  const nom = COMMANDES[n], montre = nom || cmd ? nom || 'Commande' : c, P = nom || cmd ? 'petit' : '';
  const poids = POIDS.filter(w => n & w);
  $('chemin').innerHTML = [
    ['Le clavier envoie le numéro de la touche', usb ? `<b>${usb}</b>` : '<b class="petit">Un numéro</b>', usb ? 'C’est la place de la touche, pas encore la lettre.' : 'Il faut plusieurs touches, ou un autre clavier.'],
    ['L’ordinateur trouve le caractère', `<b class="${P}">${echapper(montre)}</b>`, `Il sait que le clavier est AZERTY et ${maj ? 'que Maj est maintenue.' : altgr ? 'qu’AltGr est maintenue.' : 'que Maj n’est pas maintenue.'}`],
    ['Il cherche son numéro', `<b>${n}</b>`, n > 127 ? 'Dans l’ASCII étendu, au-delà de 127.' : 'Dans la table du code ASCII.'],
    ['Il l’écrit en binaire', miniBits(n), `${poids.length > 1 ? poids.join(' + ') + ' = ' + n : 'Un seul bit allumé'}. Un octet suffit${n > 127 ? ' en ASCII étendu ; UTF-8 en utilise ' + octets(c).length : ''}.`],
    ['L’écran affiche le résultat', `<b class="petit">${cmd || n === 32 ? n === 32 ? '␣' : 'rien' : `<span style="font-size:44px">${echapper(c)}</span>`}</b>`, n === 32 ? 'Un espace vide entre deux mots.' : cmd ? 'Pas de dessin : l’ordinateur exécute la commande.' : 'Un logiciel dessine la forme du caractère.']
  ].map(([t, b, p]) => `<li><h3>${t}</h3>${b}<p>${p}</p></li>`).join('');
  $('ascii').querySelectorAll('button').forEach((b, i) => { b.setAttribute('aria-pressed', i === n); b.tabIndex = i === (n < 128 ? n : 65) ? 0 : -1; });
  const L = lettre(c) ? c.toUpperCase() : 'A', l = L.toLowerCase();
  $('casse').innerHTML = [L, l].map(x => `<b>${x}</b><span>${x.charCodeAt(0)}</span>${miniBits(x.charCodeAt(0), 32)}`).join('');
}
$('ascii').innerHTML = Array.from({length: 128}, (_, i) => {
  const cmd = i < 32 || i === 127, c = cmd || i === 32 ? COURTS[i] || '·' : echapper(String.fromCharCode(i));
  const g = cmd ? 'cmd' : i > 47 && i < 58 ? 'chi' : i > 64 && i < 91 ? 'maj' : i > 96 && i < 123 ? 'min' : '';
  return `<button data-ascii="${i}" class="${g}" aria-label="${i} : ${COMMANDES[i] || (cmd ? 'commande' : c)}"><span class="${cmd || i === 32 ? 'cmd' : ''}">${c}</span><small>${i}</small></button>`;
}).join('');
$('ascii').addEventListener('keydown', e => {
  const col = getComputedStyle($('ascii')).gridTemplateColumns.split(' ').length, d = {ArrowLeft: -1, ArrowRight: 1, ArrowUp: -col, ArrowDown: col}[e.key];
  if (!d) return;
  e.preventDefault();
  const n = +document.activeElement.dataset.ascii + d;
  if (n >= 0 && n < 128) { choisir(String.fromCharCode(n)); $('ascii').children[n].focus(); }
});

let accent = 'é';
function accents() {
  $('accents').innerHTML = ACCENTS.map(a => `<button data-accent="${a}" aria-pressed="${a === accent}">${a}</button>`).join('');
  const u = octets(accent);
  $('accent-detail').innerHTML = `<dt>ASCII étendu : ${etendu(accent)}, sur 1 octet</dt><dd class="octets">${miniBits(etendu(accent))}</dd><dt>UTF-8 : ${u.length} octets lus ensemble</dt><dd class="octets">${u.map(o => miniBits(o)).join('')}</dd>`;
}
function mot() {
  const l = [...$('mot').value], total = octets($('mot').value).length;
  $('mot-code').innerHTML = l.map(c => `<li><b class="${c === ' ' ? 'petit' : ''}">${c === ' ' ? 'Espace' : echapper(c)}</b><div class="octets">${octets(c).map(o => `<span>${miniBits(o)}${o}</span>`).join('')}</div></li>`).join('');
  $('mot-total').textContent = l.length ? `${pluriel(l.length, 'caractère')}, ${pluriel(total, 'octet')}, soit ${total * 8} bits.` : 'Écris au moins un caractère.';
}

// Le vrai clavier de l'élève, seulement sur cette page et hors des champs de saisie.
addEventListener('keydown', e => {
  if (S.vue !== 'clavier' || e.repeat || e.target.closest?.('input')) return;
  const gr = e.getModifierState('AltGraph');
  if ((e.ctrlKey || e.metaKey || e.altKey) && !gr) return;
  if (['Enter', ' '].includes(e.key) && e.target.closest?.('button,a')) return;
  const commande = {Enter: 13, Backspace: 8, Escape: 27, Delete: 127}[e.key];
  if (e.key === 'Dead') { if (e.code === 'BracketLeft') { mort = e.shiftKey ? '¨' : '^'; note = 'L’accent attend la lettre suivante.'; clavier(); } return; }
  let c = commande !== undefined ? String.fromCharCode(commande) : [...e.key].length === 1 ? e.key : null;
  if (c === null) {
    if (/^(F\d+|Arrow|Home|End|Page|Insert|CapsLock)/.test(e.key)) { note = 'Cette touche n’écrit aucun caractère : elle n’a pas de code ASCII. Le clavier envoie quand même son numéro.'; clavier(); }
    return;
  }
  if (commande !== 27) e.preventDefault();
  c = composer(c);
  if (etendu(c) === null) { note = 'Ce caractère n’est pas dans l’ASCII étendu. Écris-le plus bas pour voir ses octets.'; return clavier(); }
  maj = e.shiftKey; altgr = gr;
  // Clavier d'une autre disposition, ou pavé numérique : on ne montre une touche que si elle donne bien ce caractère.
  const t = TOUCHES.find(x => x[0] === e.code);
  if (t && ([2, 3, 4].some(k => t[k] !== '' && caractere(t[k]) === c) || etendu(c) > 127)) choisir(c, e.code);
  else { K = {c, touche: null}; note = ''; clavier(); }
});

// ---------- Les images ----------
S.img = S.img || [...MODELES.coeur]; S.rvb = S.rvb || [255, 140, 0];
let profondeur = 1;
$('grille').innerHTML = Array.from({length: 64}, (_, i) => `<button data-pixel="${i}" tabindex="${i ? -1 : 0}"></button>`).join('');
function image() {
  [...$('grille').children].forEach((b, i) => { const v = !!(S.img[i >> 3] & POIDS[i & 7]); b.setAttribute('aria-pressed', v); b.setAttribute('aria-label', `Ligne ${(i >> 3) + 1}, colonne ${(i & 7) + 1}, ${v ? 'allumé' : 'éteint'}`); });
  $('lignes').innerHTML = S.img.map(o => `<div>${miniBits(o)}<span>${o}</span></div>`).join('');
}
const peindre = (i, v) => { const w = POIDS[i & 7], l = i >> 3; S.img[l] = v ? S.img[l] | w : S.img[l] & ~w; image(); garder(); };
let pinceau = null;
$('grille').addEventListener('pointerdown', e => { const i = e.target.dataset.pixel; if (i === undefined || e.button) return; pinceau = !(S.img[i >> 3] & POIDS[i & 7]); peindre(+i, pinceau); });
addEventListener('pointermove', e => { if (pinceau === null) return; const i = document.elementFromPoint(e.clientX, e.clientY)?.dataset.pixel; if (i !== undefined) peindre(+i, pinceau); });
for (const t of ['pointerup', 'pointercancel']) addEventListener(t, () => { pinceau = null; });
$('grille').addEventListener('keydown', e => {
  const i = +e.target.dataset.pixel, [dx, dy] = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]}[e.key] || [];
  if (dx === undefined) return;
  e.preventDefault();
  const x = (i & 7) + dx, y = (i >> 3) + dy;
  if (x < 0 || y < 0 || x > 7 || y > 7) return;
  e.target.tabIndex = -1; const b = $('grille').children[y * 8 + x]; b.tabIndex = 0; b.focus();
});
$('curseurs').innerHTML = LUMIERES.map((n, i) => `<div><label for="rvb-${i}">${n} <b id="v-${i}"></b></label><input type="range" min="0" max="255" id="rvb-${i}" data-rvb="${i}"><span id="o-${i}"></span></div>`).join('');
$('teintes').innerHTML = Object.entries(TEINTES).map(([n, c]) => `<button class="bouton contour" data-teinte="${n}"><i style="background:rgb(${c})"></i>${n}</button>`).join('');
function couleur() {
  S.rvb.forEach((v, i) => {
    $('rvb-' + i).value = v; $('v-' + i).textContent = v; $('o-' + i).innerHTML = miniBits(v);
    $('lumieres').children[i].style.background = `rgb(${[0, 1, 2].map(k => k === i ? v : 0)})`;
  });
  $('melange').style.background = `rgb(${S.rvb})`;
  $('melange-note').textContent = 'Les trois lumières, puis la couleur que ton œil voit.';
}
// La photo est dessinée une fois en grand, puis réduite et simplifiée selon les réglages.
const original = document.createElement('canvas');
function dessinerPhoto() {
  const [W, H] = DEFINITIONS.at(-1), g = original.getContext('2d'), degrade = (d, ...c) => { c.forEach((x, i) => d.addColorStop(i / (c.length - 1), x)); return d; };
  original.width = W; original.height = H;
  g.fillStyle = degrade(g.createLinearGradient(0, 0, 0, 170), '#3a4bb0', '#d873a8', '#ffd98a'); g.fillRect(0, 0, W, 170);
  g.fillStyle = degrade(g.createRadialGradient(250, 112, 4, 250, 112, 30), '#ffffff', '#fff2a8', '#ffd76a'); g.beginPath(); g.arc(250, 112, 26, 0, 7); g.fill();
  g.fillStyle = '#2b2a5e'; [[0, 118, 40], [40, 96, 34], [74, 128, 50], [205, 134, 30], [235, 146, 85]].forEach(([x, y, l]) => g.fillRect(x, y, l, 170 - y));
  g.fillStyle = degrade(g.createLinearGradient(0, 165, 0, H), '#2f8f83', '#17544f'); g.fillRect(0, 165, W, H);
  g.strokeStyle = '#ffffff'; g.lineWidth = 4; g.beginPath(); g.moveTo(0, 196); g.lineTo(W, 180); g.stroke();
  g.fillStyle = '#0b2f2c'; g.beginPath(); g.ellipse(136, 222, 76, 11, 0, 0, 7); g.fill();
  g.save(); g.beginPath(); g.arc(140, 148, 74, 0, 7); g.fillStyle = degrade(g.createRadialGradient(168, 118, 6, 140, 148, 78), '#ffe2b8', '#ffa552', '#a8430f'); g.fill(); g.clip();
  g.strokeStyle = '#2a1206'; g.lineWidth = 4.5; g.translate(140, 148); g.rotate(-.35);
  g.beginPath(); g.moveTo(-80, 0); g.lineTo(80, 0); g.moveTo(0, -80); g.lineTo(0, 80); g.stroke();
  for (const s of [-1, 1]) { g.beginPath(); g.arc(s * 92, 0, 62, 0, 7); g.stroke(); }
  g.restore();
}
function photo() {
  const [w, h] = DEFINITIONS[$('definition').value], t = $('toile'), g = t.getContext('2d', {willReadFrequently: true});
  t.width = w; t.height = h; g.imageSmoothingQuality = 'high'; g.drawImage(original, 0, 0, w, h);
  if (profondeur < 24) {
    const d = g.getImageData(0, 0, w, h), max = 2 ** profondeur - 1;
    for (let i = 0; i < d.data.length; i += 4) { const l = (.3 * d.data[i] + .59 * d.data[i + 1] + .11 * d.data[i + 2]) / 255; d.data.fill(Math.round(Math.round(l * max) / max * 255), i, i + 3); }
    g.putImageData(d, 0, 0);
  }
  const n = x => x.toLocaleString('fr-FR'), o = w * h * profondeur / 8;
  $('t-definition').textContent = `Définition : ${w} × ${h}, soit ${n(w * h)} pixels`;
  $('profondeur').querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', +b.dataset.bits === profondeur));
  $('poids-image').innerHTML = `<b>${n(o)} octets</b>${o >= 1000 ? `soit environ ${n(Math.round(o / 100) / 10)} ko` : 'moins d’un kilooctet'}<small>${n(w * h)} pixels × ${pluriel(profondeur, 'bit')} ÷ 8</small>`;
}
$('profondeur').insertAdjacentHTML('beforeend', Object.entries(PROFONDEURS).map(([b, t]) => `<button type="button" data-bits="${b}"><b>${b}</b>${t}</button>`).join(''));
function images() { image(); couleur(); photo(); }

// ---------- Les défis ----------
let message = '';
// Le bouton d'aide : un conseil et les caractères de la table ASCII (32 à 126).
const aide = r => `<div class="aide"><button class="bouton contour" data-aide aria-expanded="${!!r.table}">${r.table ? 'Fermer l’aide' : 'Aide : la table ASCII'}</button>${r.table ? `<p>${r.q.table}</p><ul class="alphabet">${Array.from({length: 95}, (_, i) => i + 32).map(i => `<li><b>${i === 32 ? 'esp.' : echapper(String.fromCharCode(i))}</b>${i}</li>`).join('')}</ul>` : ''}</div>`;
function defi() {
  const r = S.d[S.i], q = r.q, reste = S.d.findIndex(x => !x.fini);
  const poids = q.poids || q.t === 'ecrire' || r.essais > 0 || r.fini;
  const plan = q.t === 'lire' ? `<div class="plan"><div class="bits">${grandsBits(q.n, {poids})}</div></div>`
    : q.t === 'ecrire' ? `<div class="plan"><div class="bits" role="group" aria-label="Les huit bits">${grandsBits(r.v, {boutons: !r.fini})}</div></div>`
    : q.t === 'mot' ? `<div class="plan lettres-recues ${q.mot.length === 1 ? 'seul' : 'serre'}">${[...q.mot].map((c, i) => `<div class="bits">${grandsBits(c.charCodeAt(0), {poids: q.mot.length === 1 || i === q.mot.length - 1})}</div>`).join('')}</div>`
    : `<div class="choix">${q.choix.map(c => `<button data-choix="${c}" class="${r.fini && c === q.bon ? 'juste' : r.faux.includes(c) ? 'faux' : ''}" ${r.fini || r.faux.includes(c) ? 'disabled' : ''}>${c}</button>`).join('')}</div>`;
  const champ = q.t === 'lire' ? '<label for="rep">Ta réponse<input id="rep" type="text" inputmode="numeric" maxlength="4" autocomplete="off"></label>' : q.t === 'mot' ? `<label for="rep">${q.mot.length === 1 ? 'La lettre' : 'Le message'}<input id="rep" type="text" maxlength="${q.mot.length}" autocomplete="off" autocapitalize="characters" spellcheck="false"></label>` : '';
  $('defi').innerHTML = `<div><h2>Défi ${S.i + 1} : ${TITRES[S.i].toLowerCase()}</h2><p class="consigne">${q.q}</p></div>${plan}` + (r.fini
    ? `<div class="reussi" tabindex="-1"><h3>${r.aide ? 'Voici la réponse' : r.essais === 1 ? 'Juste du premier coup !' : `Juste en ${r.essais} essais`}</h3><p>${r.aide ? q.bravo.replace(/^Oui : ./, m => m[6].toUpperCase()) : q.bravo}</p><button class="bouton" ${reste < 0 ? 'data-vue="bilan"' : `data-defi="${reste}"`}>${reste < 0 ? 'Voir le bilan' : 'Défi suivant'}</button></div>`
    : `<p id="message" role="status">${message}</p><form id="repondre">${champ}${q.t === 'qcm' ? '' : '<button class="bouton">Vérifier</button>'}${r.essais >= 3 ? '<button type="button" class="bouton contour" data-reponse>Voir la réponse</button>' : ''}</form>${q.table ? aide(r) : ''}`);
  if ($('rep')) $('rep').value = r.saisie;
}
// Renvoie '' si la réponse est juste, sinon l'aide à afficher. null : réponse incomplète, qui ne compte pas.
function corriger(q, r) {
  if (q.t === 'qcm') return r.saisie === q.bon ? '' : q.aide;
  if (q.t === 'lire') {
    if (!/^\d+$/.test(r.saisie)) return null;
    const n = +r.saisie;
    if (n === q.n) return '';
    if (r.saisie === enBits(q.n).replace(/^0+/, '')) return 'Tu as recopié les bits. Additionne plutôt les poids des bits allumés.';
    return `${n} est trop ${n > q.n ? 'grand' : 'petit'}. Additionne seulement les poids des bits à 1. Le bit de droite vaut 1.`;
  }
  if (q.t === 'mot') {
    const m = r.saisie.toUpperCase();
    if (m.length !== q.mot.length || !/^[A-Z]+$/.test(m)) return null;
    if (m === q.mot) return '';
    if (m.length === 1) return `${m} porte le numéro ${m.charCodeAt(0)}. Additionne les poids des bits allumés, puis cherche ce nombre dans la table.`;
    const bonnes = [...m].filter((c, i) => c === q.mot[i]).length;
    return `${bonnes ? pluriel(bonnes, 'lettre') + ' bien placée' + (bonnes > 1 ? 's' : '') + ' sur 4' : 'Aucune lettre n’est à sa place'}. Calcule chaque octet, ligne par ligne, puis cherche le nombre dans la table.`;
  }
  if (r.v === q.n) return '';
  if (q.un) { const e = r.v ^ q.depart, nb = POIDS.filter(w => e & w).length; return nb === 0 ? null : nb > 1 ? `Tu as changé ${nb} bits. Un seul suffit : reviens à ${enBits(q.depart)} et cherche.` : `Tu obtiens le numéro ${r.v}. La minuscule est 32 plus loin que la majuscule, au numéro ${q.n}.`; }
  return `Tes bits donnent ${r.v}. ${q.lettre ? 'Compte à partir de A = 65 pour trouver le numéro de la lettre. ' : ''}${r.v > q.n ? 'C’est trop grand : éteins un bit.' : 'C’est trop petit : allume un bit de plus.'} Commence par le plus grand poids qui rentre dans le nombre.`;
}
function verifier() {
  const r = S.d[S.i], m = corriger(r.q, r);
  if (m === null) message = r.q.un ? 'Change d’abord un bit.' : r.q.t === 'lire' ? 'Écris un nombre entier, en chiffres.' : r.q.mot.length === 1 ? 'Écris une lettre.' : 'Écris les quatre lettres.';
  else {
    r.essais++; r.fini = !m; message = m;
    if (m && r.q.t === 'qcm') r.faux.push(r.saisie);
  }
  garder(); missions(); defi();
  if (r.fini) finir(); else if ($('rep')) $('rep').select();
}
function finir() { const c = document.querySelector('#defi .reussi'); c.focus({preventScroll: true}); c.scrollIntoView({block: 'nearest'}); }

// ---------- Bilan ----------
let confirmer = false;
function bilan() {
  const ok = S.d.filter(r => r.fini && !r.aide), premier = ok.filter(r => r.essais === 1).length, reste = S.d.findIndex(r => !r.fini);
  $('bilan').innerHTML = `<h2>Bilan</h2><p class="score">${pluriel(ok.length, 'défi')} réussi${ok.length > 1 ? 's' : ''} sur ${N}</p>${ok.length ? `<p>Dont ${premier} du premier coup.</p>` : ''}
    <ul>${S.d.map((r, i) => `<li><strong>${i + 1}. ${TITRES[i]}</strong><span>${!r.fini ? r.essais ? 'Pas encore réussi' : 'Pas encore fait' : r.aide ? 'Terminé avec la réponse' : r.essais === 1 ? 'Juste du premier coup' : `Juste en ${r.essais} essais`}</span></li>`).join('')}</ul>
    <p>${reste < 0 ? 'Montre cet écran à ton professeur, ou fais-en une capture pour la déposer sur Moodle.' : 'Tu peux revenir sur les défis à terminer.'}</p>
    <div class="rang">${reste < 0 ? '' : `<button class="bouton" data-defi="${reste}">Continuer les défis</button>`}<button class="bouton contour" data-zero>${confirmer ? 'Confirmer : tout effacer' : 'Recommencer avec d’autres nombres'}</button></div>`;
}

// ---------- Navigation. Adresses : #octet, #clavier, #images, #defi-1 à #defi-10, #bilan ----------
function missions() {
  const b = (d, t, ici, plus = '') => `<button ${d} ${ici ? 'aria-current="step"' : ''} ${plus}>${t}</button>`;
  $('missions').innerHTML = b('data-vue="octet"', 'L’octet', S.vue === 'octet') + b('data-vue="clavier"', 'Les touches du clavier', S.vue === 'clavier') + b('data-vue="images"', 'Les images', S.vue === 'images')
    + S.d.map((r, i) => b(`data-defi="${i}"`, `Défi ${i + 1}${r.fini ? ' ✓' : ''}`, S.vue === 'defi' && S.i === i, `aria-label="Défi ${i + 1} : ${TITRES[i]}${r.fini ? ', terminé' : ''}"`)).join('') + b('data-vue="bilan"', 'Bilan', S.vue === 'bilan');
}
const adresse = () => S.vue === 'defi' ? 'defi-' + (S.i + 1) : S.vue;
function aller(vue, i = S.i, haut = true) {
  arreter(); S.vue = vue; S.i = i; message = ''; confirmer = false; mort = null;
  garder(); missions();
  for (const v of ['octet', 'clavier', 'images', 'defi', 'bilan']) $(v).hidden = v !== vue;
  ({octet, clavier, images, defi, bilan})[vue]();
  try { history.replaceState(null, '', '#' + adresse()); } catch {}
  const c = $('missions').querySelector('[aria-current]'); $('missions').scrollLeft = c.offsetLeft - $('missions').clientWidth / 2;
  if (haut) scrollTo(0, document.querySelector('.sim-titre').offsetTop - 12);
}
function lireAdresse() {
  const h = location.hash.slice(1), d = +(h.match(/^defi-(\d+)$/) || [])[1];
  if (['octet', 'clavier', 'images', 'bilan'].includes(h)) { aller(h, S.i, false); return true; }
  if (d >= 1 && d <= N) { aller('defi', d - 1, false); return true; }
  return false;
}
addEventListener('hashchange', lireAdresse);

$('vue-binaire').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b || b.disabled) return;
  const d = b.dataset, r = S.d[S.i];
  if (d.regler) regler(d.regler);
  else if (d.bit) {
    const w = POIDS[d.bit];
    if (S.vue === 'octet') { arreter(); S.octet ^= w; octet(); garder(); }
    else { r.v ^= w; message = ''; garder(); defi(); $('defi').querySelector(`[data-bit="${d.bit}"]`).focus({preventScroll: true}); }
  }
  else if (d.touche) appuyer(d.touche);
  else if (d.ascii) { mort = null; choisir(String.fromCharCode(d.ascii)); }
  else if (d.accent) { accent = d.accent; accents(); $('accents').querySelector('[aria-pressed=true]').focus({preventScroll: true}); }
  else if (d.pixel) { if (!e.detail) peindre(+d.pixel, b.getAttribute('aria-pressed') !== 'true'); } // clavier seulement : la souris passe par pointerdown
  else if (d.modele) { S.img = d.modele === 'inverser' ? S.img.map(o => 255 - o) : [...MODELES[d.modele]]; image(); garder(); }
  else if (d.teinte) { S.rvb = [...TEINTES[d.teinte]]; couleur(); garder(); }
  else if (d.bits) { profondeur = +d.bits; photo(); }
  else if ('aide' in d) { r.table = !r.table; garder(); defi(); $('defi').querySelector('[data-aide]').focus({preventScroll: true}); }
  else if (d.choix) { r.saisie = d.choix; verifier(); }
  else if ('reponse' in d) { r.fini = r.aide = true; if (r.q.t === 'ecrire') r.v = r.q.n; garder(); missions(); defi(); finir(); }
  else if ('zero' in d) { if (confirmer) { S = {...debut(), img: S.img, rvb: S.rvb}; aller('octet'); } else { confirmer = true; bilan(); $('bilan').querySelector('[data-zero]').focus({preventScroll: true}); } }
  else if (d.defi || d.vue) {
    const menu = b.closest('#missions');
    if (d.defi) aller('defi', +d.defi, !menu); else if (d.vue === 'defi') { const i = S.d.findIndex(x => !x.fini); aller('defi', i < 0 ? 0 : i); } else aller(d.vue, S.i, !menu);
    // Sur la page du clavier, aucun bouton ne garde le focus : Espace et Entrée y sont des touches à essayer.
    if (d.vue === 'clavier') $('t-clavier').focus({preventScroll: true});
    else if (menu) $('missions').querySelector('[aria-current]').focus({preventScroll: true});
  }
});
// Un clic sur le dessin du clavier ne prend pas le focus : la touche Espace de l'élève reste libre.
$('touches').addEventListener('mousedown', e => e.preventDefault());
$('defi').addEventListener('submit', e => { e.preventDefault(); verifier(); });
$('defi').addEventListener('input', e => { if (e.target.id === 'rep') { S.d[S.i].saisie = e.target.value.trim(); garder(); } });
$('n-bits').addEventListener('input', combien);
$('nombre').addEventListener('input', methode);
$('mot').addEventListener('input', mot);
$('curseurs').addEventListener('input', e => { S.rvb[e.target.dataset.rvb] = +e.target.value; couleur(); garder(); });
$('definition').addEventListener('input', photo);
$('saut').addEventListener('click', e => { e.preventDefault(); $('contenu').focus(); });
$('plein').addEventListener('click', () => { if (document.fullscreenElement) document.exitFullscreen(); else $('vue-binaire').requestFullscreen?.().catch(() => {}); });
document.addEventListener('fullscreenchange', () => { $('plein').textContent = document.fullscreenElement ? 'Quitter le plein écran' : 'Plein écran'; });
combien(); methode(); accents(); mot(); dessinerPhoto();
if (!lireAdresse()) aller(S.vue, S.i, false);
}
