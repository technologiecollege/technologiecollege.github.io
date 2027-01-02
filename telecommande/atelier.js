// L'atelier : l'enquête étape par étape, le multimètre virtuel, le diagnostic, la réparation et le bilan.
{
const $ = i => document.getElementById(i);
const virgule = (x, d) => x.toFixed(d).replace('.', ',');
const euros = x => x ? x.toLocaleString('fr-FR', {minimumFractionDigits: x % 1 ? 2 : 0}) + ' €' : 'gratuit';
const min = t => t[0].toLowerCase() + t.slice(1); // « La LED » devient « la LED »
const hasard = (a, b) => a + Math.random() * (b - a);

// ---------- État ----------
const CLE = 'techno-telecommande';
let P = {}; // Les bilans obtenus, gardés dans l'onglet.
try { P = JSON.parse(sessionStorage.getItem(CLE)) || {}; } catch {}
const garder = () => { try { sessionStorage.setItem(CLE, JSON.stringify(P)); } catch {} };
let S;
function nouvelle(i, mystere = false) {
  const bonnes = [hasard(1.52, 1.6), hasard(1.52, 1.6)];
  if (i === 0) bonnes[Math.random() < .5 ? 0 : 1] = hasard(.78, 1.04);
  S = {i, p: mystere ? {...PANNES[i], ...MYSTERE} : PANNES[i], mystere, v: bonnes, vue: 'face', trappe: false, boitier: false, piles: true, vis: [true, true, true], essaye: false, allumee: false, outil: 'oeil',
    hyp: null, cal: 0, noire: null, rouge: null, prochaine: 'noire', mes: [null, null], avis: [null, null], vu: new Set(), preuve: false,
    diag: false, repare: false, teste: false, err: {calibre: 0, avis: 0, securite: 0, diag: 0, piece: 0}, deja: new Set(), cout: 0, notes: []};
  noter('info', 'Nouvelle réparation : une télécommande de télévision.');
  tout();
}


// ---------- Carnet ----------
function noter(genre, texte) {
  if (S.notes[0]?.[1] === texte) return;
  S.notes.unshift([genre, texte]);
  $('carnet').innerHTML = S.notes.map(([g, t]) => `<p class="${g}">${t}</p>`).join('');
}
const securite = t => { S.err.securite++; noter('non', '<b>Sécurité.</b> ' + t); };

// ---------- Étapes ----------
const ETAPES = [
  ['Écouter le client', () => S.essaye], ['Faire une hypothèse', () => S.hyp], ['Ouvrir la trappe', () => S.trappe || S.diag], ['Mesurer les piles', () => S.avis[0] && S.avis[1]],
  ['Observer les pièces', () => S.vu.size || S.diag], ['Diagnostiquer', () => S.diag], ['Réparer', () => S.repare], ['Tester', () => S.teste]
];
function guide() {
  const n = ETAPES.findIndex(e => !e[1]());
  $('etapes').innerHTML = ETAPES.map((e, i) => `<li class="${e[1]() ? 'fait' : i === n ? 'ici' : ''}" ${i === n ? 'aria-current="step"' : ''}><i>${e[1]() ? '✓' : i + 1}</i>${e[0]}</li>`).join('');
  const b = (a, t, plein = true) => `<button class="bouton ${plein ? '' : 'contour'}" data-faire="${a}">${t}</button>`;
  const attente = S.mes.findIndex((m, i) => m !== null && !S.avis[i]);
  const bonnes = S.avis[0] === 'bonne' && S.avis[1] === 'bonne';
  let t = '', boutons = '';
  if (attente >= 0) {
    t = `<b>Pile ${attente + 1} : ${virgule(S.mes[attente], 2)} V.</b> Une pile alcaline en bon état donne 1,5 V ou un peu plus. En dessous de 1,2 V, elle est usée. Qu’en penses-tu ?`;
    boutons = b('bonne', 'Elle est bonne', false) + b('usee', 'Elle est usée', false);
  } else if (S.teste) { t = '<b>Réparation terminée !</b> La télévision s’allume.'; boutons = b('bilan', 'Voir mon bilan'); }
  else if (S.repare) { t = '<b>Tester.</b> Referme la télécommande, puis essaie-la de nouveau.'; boutons = S.vue === 'dos' ? b('refermer', 'Refermer la télécommande') : b('essayer', 'Essayer la télécommande'); }
  else if (S.diag) { t = '<b>Réparer.</b> Choisis ce qu’il faut faire dans le catalogue.'; boutons = b('catalogue', 'Ouvrir le catalogue'); }
  else {
    const aide = [
      'Lis ce que dit le client, puis essaie la télécommande.',
      'D’après le symptôme, quelle pièce peut être en panne ? Tu pourras changer d’avis après l’enquête.',
      'Retourne la télécommande, puis clique sur la trappe des piles.',
      `Prends le <b>multimètre</b>. Choisis d’abord un calibre de <b>tension continue (V⎓)</b>, juste au-dessus de la valeur attendue : environ 1,5 V. Pose ensuite la sonde noire sur la borne − et la rouge sur la borne + de ${S.avis[0] ? 'la pile 2' : S.avis[1] ? 'la pile 1' : 'chaque pile'}.`,
      bonnes ? 'Les deux piles sont bonnes : la panne est ailleurs. <b>Enlève les piles</b>, dévisse le boîtier avec le <b>tournevis</b>, puis observe chaque pièce à la <b>loupe</b>.' : 'Une pile usée peut suffire à tout expliquer. Observe les piles et la lame de contact, puis pose ton diagnostic.',
      bonnes ? 'Compare chaque pièce avec une pièce neuve à la <b>loupe</b>. Tu peux vérifier un contact avec le <b>bip</b> du multimètre, piles enlevées. Quand tu as une preuve, pose ton diagnostic.' : 'Tu as les mesures : pose ton diagnostic.'
    ][n === 5 && bonnes && !S.boitier ? 4 : n];
    t = `<b>${ETAPES[n][0]}.</b> ${S.mystere && n > 1 ? 'Panne mystère : à toi de choisir les bons tests.' : aide}`;
    if (n === 0) boutons = b('essayer', 'Essayer la télécommande');
    if (n === 1) boutons = b('hypothese', 'Formuler mon hypothèse');
    if (n > 1 && S.vue === 'face') boutons = b('retourner', 'Retourner la télécommande');
    if (S.avis[0] && S.avis[1]) boutons += b('diagnostic', 'Poser mon diagnostic', n > 4);
  }
  $('guide').innerHTML = `<p>${t}</p>${boutons ? `<div class="rang">${boutons}</div>` : ''}`;
}

// ---------- Scène ----------
const visible = id => { const q = POINTS[id]; return S.vue === 'dos' && S.trappe && (q.pile || (q.sorties ? !S.piles && !S.repare : S.boitier)); };
function scene() {
  const petit = matchMedia('(max-width:900px)').matches, svg = $('plan-atelier');
  svg.setAttribute('viewBox', petit ? '0 0 690 580' : '0 0 900 580');
  let s = Dessins.DEFS + Dessins.fond(S.allumee) + (S.vue === 'face' ? Dessins.face(S.allumee) : Dessins.dos({...S, defaut: S.repare ? null : S.p.piece}));
  if (S.outil === 'multimetre') {
    for (const [cote, c, y] of [['noire', '#14161f', 330], ['rouge', '#d8372a', 372]]) if (S[cote] && visible(S[cote])) {
      const [x, y0] = Dessins.place(S[cote], S.piles);
      s += `<path d="M${petit ? 700 : 672} ${y - 130}Q${Math.max(x + 40, 560)} ${y0 - 130} ${x + 26} ${y0 - 34}" fill="none" stroke="${c}" stroke-width="6" stroke-linecap="round" pointer-events="none"/><path d="M${x + 30} ${y0 - 39}L${x + 9} ${y0 - 12}" stroke="${c}" stroke-width="12" stroke-linecap="round" pointer-events="none"/><path d="M${x + 9} ${y0 - 12}L${x} ${y0}" stroke="#e8ebf2" stroke-width="4" pointer-events="none"/>`;
    }
    s += Object.keys(POINTS).filter(visible).map(id => { const [x, y] = Dessins.place(id, S.piles), k = S.noire === id ? 'noire' : S.rouge === id ? 'rouge' : ''; return `<g class="point ${k}" data-point="${id}" tabindex="0" role="button" aria-label="Poser la sonde sur : ${POINTS[id].nom}"><circle cx="${x}" cy="${y}" r="25" fill="transparent"/><circle class="rond" cx="${x}" cy="${y}" r="10"/></g>`; }).join('');
  }
  svg.innerHTML = s;
  svg.dataset.outil = S.outil;
  svg.querySelectorAll('.piece').forEach(g => {
    if (S.outil === 'multimetre' || S.outil === 'tournevis') return;
    g.setAttribute('tabindex', 0); g.setAttribute('role', 'button'); g.setAttribute('aria-label', PIECES[g.dataset.piece].nom);
  });
  $('outils-atelier').innerHTML = [['tournevis', 'Tournevis'], ['oeil', 'Observer'], ['loupe', 'Loupe'], ['multimetre', 'Multimètre']].map(([k, n]) => `<button data-outil="${k}" aria-pressed="${S.outil === k}">${Dessins.outil(k)}<span>${n}</span></button>`).join('');
  const h = [];
  if (S.vue === 'face') h.push(`<button data-faire="essayer">Essayer</button>`);
  if (!S.trappe && S.essaye) h.push(`<button data-faire="retourner">Retourner</button>`);
  if (S.trappe && S.vue === 'dos' && !S.repare) h.push(`<button data-faire="piles">${S.piles ? 'Enlever les piles' : 'Remettre les piles'}</button>`);
  h.push(`<span>${S.vue === 'face' ? 'Vue de face' : S.boitier ? 'Boîtier ouvert' : S.trappe ? 'Trappe ouverte' : 'Vue de dos'}${S.trappe ? S.piles ? ', piles en place' : ', piles enlevées' : ''}</span>`);
  $('hud').innerHTML = h.join('');
}

// ---------- Multimètre ----------
// Le potentiel de chaque point, en volts. null : le point n'est relié à rien.
function potentiels() {
  const [a, b] = S.v, passe = S.repare || S.p.piece !== 'lame';
  return S.piles ? {p1m: 0, p1p: a, p2m: a, p2p: a + b, bm: 0, bp: passe ? a + b : null} : {};
}
function tension(n, r) {
  if (!S.piles) { const [a, b] = [POINTS[n].pile, POINTS[r].pile]; return a && a === b && n !== r ? S.v[a - 1] * (r.endsWith('p') ? 1 : -1) : 0; }
  const u = potentiels(); return u[n] == null || u[r] == null ? 0 : u[r] - u[n];
}
// Ce que montre l'écran, et le commentaire à écrire dans le carnet.
function lire() {
  const c = CALIBRES[S.cal], {noire: n, rouge: r} = S;
  if (c.id === 'off') return {ecran: ''};
  const repos = c.genre === 'ohm' || c.genre === 'bip' ? 'OL' : (0).toFixed(c.dec);
  if (!n || !r || !visible(n) || !visible(r)) return {ecran: repos};
  const q = POINTS[n], w = POINTS[r], pile = q.pile && q.pile === w.pile && n !== r ? q.pile : 0;
  if (c.genre === 'ohm' || c.genre === 'bip') {
    if (q.pile || w.pile || S.piles) return {ecran: 'Err', danger: q.pile || w.pile ? 'On ne teste jamais une pile avec les calibres Ω ou bip : le multimètre pourrait être abîmé. Une pile se teste en tension continue (V⎓).' : 'Enlève les piles avant de mesurer en Ω ou en bip : on ne fait ces tests que hors tension.'};
    const paire = [n, r].sort().join(), lame = paire === 'bp,lame', led = paire === 'patte,piste';
    if (!lame && !led) return {ecran: 'OL', genre: 'info', texte: 'Pas de liaison directe entre ces deux points. Teste plutôt la lame avec l’entrée + de la carte, ou la patte de la LED avec sa piste.'};
    const coupe = S.p.piece === (lame ? 'lame' : 'led') && !S.repare, quoi = lame ? 'entre la lame de contact et la carte' : 'entre la patte de la LED et la carte';
    return coupe ? {ecran: 'OL', genre: 'non', preuve: true, texte: `Pas de courant ${quoi} : l’écran affiche OL et il n’y a pas de bip. Le contact est coupé.`} : {ecran: c.genre === 'bip' ? 'bip' : (c.id === 'ohm200' ? .2 : 0).toFixed(c.dec), genre: 'ok', texte: `Le courant passe bien ${quoi}.`};
  }
  if (c.genre === 'va') return {ecran: repos, erreur: true, genre: 'non', texte: 'Tu es en tension alternative (V~), celle des prises de courant. Une pile donne une tension continue : choisis un calibre V⎓.'};
  const u = tension(n, r), deborde = Math.abs(u) >= c.max;
  const ecran = deborde ? 'OL' : (c.id === 'vc02' ? u * 1000 : u).toFixed(c.dec);
  if (!pile) {
    if (n === r) return {ecran, genre: 'info', texte: 'Les deux sondes touchent le même point : il n’y a pas de tension à mesurer.'};
    const entree = [n, r].sort().join() === 'bm,bp', serie = [n, r].sort().join() === 'p1m,p2p';
    if ((entree || serie) && S.piles) {
      if (deborde) return {ecran, erreur: true, genre: 'non', texte: 'L’écran affiche OL : la valeur dépasse le calibre. Deux piles l’une après l’autre donnent environ 3 V : prends le calibre 20 V.'};
      const nul = Math.abs(u) < .1;
      return {ecran, genre: entree && nul ? 'non' : 'ok', preuve: entree && nul, texte: entree ? nul ? 'La carte reçoit 0 V, alors que les piles sont en place : le courant n’arrive pas jusqu’à elle.' : `La carte reçoit ${virgule(Math.abs(u), 2)} V.` : `Les deux piles ensemble donnent ${virgule(Math.abs(u), 2)} V.`};
    }
    if (entree) return {ecran, genre: 'info', texte: 'Les piles sont enlevées : la carte n’est pas alimentée, la tension est nulle.'};
    return {ecran, genre: 'info', texte: 'Pour tester une pile, pose une sonde sur chacune des deux bornes de la même pile.'};
  }
  if (deborde) return {ecran, erreur: true, genre: 'non', texte: 'L’écran affiche OL : la valeur dépasse le calibre 200 mV, soit 0,2 V. Choisis un calibre plus grand que 1,5 V.'};
  if (u < 0) return {ecran, genre: 'info', texte: 'Le signe − indique que les sondes sont inversées : la rouge va sur la borne + et la noire sur la borne −.'};
  if (c.id === 'vc200') return {ecran, erreur: true, genre: 'non', texte: 'Le calibre 200 V est trop grand : la mesure manque de précision. Prends le calibre juste au-dessus de 1,5 V.'};
  return {ecran, pile, u, genre: 'ok', texte: `Pile ${pile} : ${virgule(u, c.dec)} V au calibre ${c.nom} V. ${c.id === 'vc2' ? 'C’est le calibre le plus précis pour une pile.' : 'La mesure est correcte. Le calibre 2 V donnerait un chiffre de plus.'}`};
}
const ANGLE = i => -150 + i * 30;
function multimetre() {
  const l = lire(), c = CALIBRES[S.cal], cx = 110, cy = 236;
  const pos = (i, r) => { const a = (ANGLE(i) - 90) * Math.PI / 180; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; };
  $('mm').innerHTML = `<svg viewBox="0 0 220 372" role="group" aria-label="Multimètre"><rect x="3" y="3" width="214" height="366" rx="24" fill="#ffc72e" stroke="#14183d" stroke-width="3"/><rect x="14" y="14" width="192" height="344" rx="16" fill="#2b3050"/>
    <rect x="26" y="26" width="168" height="66" rx="8" fill="${S.cal ? '#d3ead0' : '#a9b8a8'}" stroke="#14183d" stroke-width="2"/><text x="34" y="42" class="mini-ecran">${{vc: 'V⎓', va: 'V~', ohm: 'Ω', bip: 'bip'}[c.genre] || ''} ${c.genre && c.genre !== 'bip' ? c.nom : ''}</text><text x="186" y="82" class="ecran" id="ecran-mm">${l.ecran.replace('.', ',')}</text>
    <circle cx="${cx}" cy="${cy}" r="46" fill="#14183d" stroke="#0a0d24" stroke-width="2"/><g transform="rotate(${ANGLE(S.cal)} ${cx} ${cy})"><rect x="${cx - 9}" y="${cy - 42}" width="18" height="84" rx="9" fill="#4a5070"/><path d="M${cx} ${cy - 38}v16" stroke="#ffd137" stroke-width="5" stroke-linecap="round"/></g>
    ${CALIBRES.map((k, i) => { const [x, y] = pos(i, 70), [a, b] = pos(i, 52); return `<g class="cal ${i === S.cal ? 'choisi' : ''} ${k.genre || ''}" data-cal="${i}" role="button" tabindex="${i === S.cal ? 0 : -1}" aria-label="Calibre : ${k.dit}" aria-pressed="${i === S.cal}"><circle cx="${x}" cy="${y}" r="18" fill="transparent"/><circle cx="${a}" cy="${b}" r="2.500"/><text x="${x}" y="${y + 5}">${k.nom}</text></g>`; }).join('')}
    <text x="38" y="168" class="groupe vc">V⎓</text><text x="130" y="142" class="groupe va">V~</text><text x="188" y="172" class="groupe ohm">Ω</text>
    <circle cx="66" cy="343" r="10" fill="#14161f" stroke="#8a90c0" stroke-width="2"/><circle cx="154" cy="343" r="10" fill="#d8372a" stroke="#8a90c0" stroke-width="2"/><text x="66" y="329" class="borne">COM</text><text x="154" y="329" class="borne">VΩ</text></svg>`.replaceAll('.500"', '.5"');
  const ids = Object.keys(POINTS).filter(visible), utile = S.outil === 'multimetre';
  $('mm').classList.toggle('repos', !utile);
  $('sondes').hidden = !utile;
  $('sondes').innerHTML = !ids.length ? '<p>Ouvre la trappe des piles pour pouvoir poser les sondes.</p>' : `<p>Clique sur un rond pour poser la sonde <b>${S.prochaine}</b>, ou choisis ici :</p>${['noire', 'rouge'].map(k => `<label for="s-${k}"><i class="${k}"></i>Sonde ${k}<select id="s-${k}" data-sonde="${k}"><option value="">Non posée</option>${ids.map(id => `<option value="${id}" ${S[k] === id ? 'selected' : ''}>${POINTS[id].nom}</option>`).join('')}</select></label>`).join('')}`;
}
// La mesure est prise en compte quand l'élève s'arrête sur un réglage, pas pendant qu'il tourne le sélecteur.
let minuterie = null;
function mesurer() {
  multimetre(); scene();
  clearTimeout(minuterie);
  minuterie = setTimeout(prendre, 450);
}
function prendre() {
  minuterie = null;
  const l = lire(), etat = [S.cal, S.noire, S.rouge, S.piles].join();
  if (l.danger) { if (!S.deja.has(etat)) { S.deja.add(etat); securite(l.danger); } }
  else if (l.texte) {
    noter(l.genre, l.texte);
    if (l.erreur && !S.deja.has('c' + S.cal)) { S.deja.add('c' + S.cal); S.err.calibre++; }
    if (l.preuve) S.preuve = true;
    if (l.pile && !S.avis[l.pile - 1]) S.mes[l.pile - 1] = l.u;
  }
  guide();
}
function poser(k, id) {
  if (id && S[k === 'noire' ? 'rouge' : 'noire'] === id) S[k === 'noire' ? 'rouge' : 'noire'] = null;
  S[k] = id || null; S.prochaine = k === 'noire' ? 'rouge' : 'noire';
  mesurer();
}
function tourner(i) {
  S.cal = (i + CALIBRES.length) % CALIBRES.length; S.outil = 'multimetre';
  mesurer(); $('mm').querySelector('.choisi').focus({preventScroll: true});
}

// ---------- Actions ----------
function tout() { guide(); scene(); multimetre(); client(); pannes(); }
const client = () => $('client').innerHTML = `${Dessins.visage(S.p.couleur)}<div><b>${S.p.client}</b><p>« ${S.p.dit} »</p></div>`;
function pannes() {
  const e = r => r ? `<span class="etoiles" aria-label="${r.etoiles} étoile${r.etoiles > 1 ? 's' : ''} sur 3">${'★'.repeat(r.etoiles)}${'☆'.repeat(3 - r.etoiles)}</span>` : '<small>À réparer</small>';
  $('pannes').innerHTML = PANNES.map((p, i) => `<button data-panne="${i}" aria-pressed="${!S.mystere && S.i === i}">${Dessins.fiche('neuve')}<span><b>Panne ${i + 1}</b>${e(P[i])}</span></button>`).join('') + `<button class="special" data-panne="m" aria-pressed="${S.mystere}"><svg viewBox="0 0 40 40" aria-hidden="true"><rect x="5" y="5" width="30" height="30" rx="7"/><circle cx="14" cy="14" r="2.5"/><circle cx="26" cy="14" r="2.5"/><circle cx="20" cy="20" r="2.5"/><circle cx="14" cy="26" r="2.5"/><circle cx="26" cy="26" r="2.5"/></svg><span><b>Panne mystère</b><small>tirée au sort, sans aide</small></span></button><button class="special" data-faire="rendre"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M9 4h15l8 8v24H9z"/><path d="M14 18h13M14 24h13M14 30h8"/></svg><span><b>Mon bilan à rendre</b><small>à imprimer</small></span></button>`;
}
const FAIRE = {
  essayer() {
    if (S.vue !== 'face') { S.vue = 'face'; }
    if (S.repare) { S.allumee = true; if (!S.teste) { S.teste = true; noter('ok', 'Tu appuies sur la touche rouge : la télévision s’allume. La réparation est réussie !'); } }
    else { S.essaye = true; noter('non', 'Tu appuies sur la touche rouge : la télévision ne réagit pas, aucun signal ne part.'); }
    tout();
  },
  retourner() {
    if (!S.essaye) return noter('info', 'Essaie d’abord la télécommande pour constater la panne.');
    if (!S.hyp) return hypothese();
    S.vue = S.vue === 'face' ? 'dos' : 'face'; tout();
  },
  piles() { S.piles = !S.piles; noter('info', S.piles ? 'Tu remets les piles dans leur logement.' : 'Tu enlèves les piles et tu les poses sur le tapis.'); if (S.piles && (S.noire === 'lame' || S.rouge === 'lame')) S.noire = S.rouge = null; tout(); mesurer(); },
  refermer() { Object.assign(S, {vue: 'face', trappe: false, boitier: false, piles: true, vis: [true, true, true], outil: 'oeil', noire: null, rouge: null, cal: 0}); noter('info', 'Tu remets les piles, le boîtier et la trappe.'); tout(); },
  hypothese: () => hypothese(), diagnostic: () => diagnostic(), catalogue: () => catalogue(), bilan: () => bilan(), rendre: () => rendre(),
  bonne: () => juger('bonne'), usee: () => juger('usee')
};
function juger(avis) {
  const i = S.mes.findIndex((m, k) => m !== null && !S.avis[k]), vrai = S.v[i] >= 1.2 ? 'bonne' : 'usee';
  if (avis !== vrai) { S.err.avis++; noter('non', `Relis la mesure : ${virgule(S.v[i], 2)} V, à comparer avec 1,2 V et 1,5 V.`); return; }
  S.avis[i] = avis; if (avis === 'usee') S.preuve = true;
  noter('ok', `Pile ${i + 1} : ${avis === 'bonne' ? 'elle est bonne' : 'elle est usée'}.`); S.noire = S.rouge = null; S.prochaine = 'noire';
  tout();
}
function ouvrirTrappe() { S.trappe = true; noter('info', 'Tu fais glisser la trappe : les deux piles AAA sont visibles.'); tout(); }
function devisser(i) {
  if (S.outil !== 'tournevis') return noter('info', 'Prends le tournevis pour enlever les vis.');
  if (!S.trappe) return noter('info', 'Commence par la trappe des piles : elle s’ouvre sans outil.');
  if (S.piles) return securite('Enlève les piles avant d’ouvrir le boîtier : un tournevis peut créer un court-circuit.');
  S.vis[i] = false;
  if (!S.vis.some(Boolean)) { S.boitier = true; S.outil = 'oeil'; noter('info', 'Le boîtier est ouvert : tu vois la carte, la LED et la membrane.'); }
  tout();
}

// ---------- Fenêtres ----------
const ouvrir = (h, classe = '') => { $('fenetre-contenu').innerHTML = h; $('fenetre').className = classe; if (!$('fenetre').open) $('fenetre').showModal(); $('fenetre').scrollTop = 0; };
const fermer = () => $('fenetre').close();
function observer(k) {
  const q = PIECES[k], loupe = S.outil === 'loupe', atteinte = S.p.piece === k && !S.repare, mal = atteinte && loupe && S.p.visible === 'loupe';
  S.vu.add(k); if (mal) S.preuve = true;
  const suite = mal ? S.p.defaut : k === 'piles' ? 'Aucun défaut visible. Mais une pile usée ressemble à une pile neuve : seul le multimètre peut répondre.' : loupe ? 'Même à la loupe, cette pièce est en bon état.' : 'Rien d’anormal à l’œil nu. Un petit défaut peut se cacher : essaie la loupe.';
  noter(mal ? 'non' : 'info', `${loupe ? 'Loupe' : 'Observation'}, ${min(q.nom)} : ${mal ? 'défaut visible' : 'rien d’anormal à voir'}.`);
  ouvrir(`<h2>${q.nom}</h2><p>${q.role}</p><p class="fonction">Fonction : ${q.fonction.toLowerCase()}</p><div class="comparer ${loupe ? 'loupe' : ''}"><figure><div>${Dessins.fiche(k)}</div><figcaption>Pièce neuve</figcaption></figure><figure><div>${Dessins.fiche(k, mal)}</div><figcaption>Pièce de la télécommande${loupe ? ', à la loupe' : ''}</figcaption></figure></div><p class="avis ${mal ? 'non' : ''}">${suite}</p>`);
  tout();
}
const cartes = (l, nom) => `<div class="cartes" role="group" aria-label="${nom}">${l}</div>`;
const cartePiece = k => `<button data-choix="${k}" aria-pressed="false">${Dessins.fiche(k)}<b>${PIECES[k].nom}</b></button>`;
const cocher = b => { b.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b)); };
const choisi = z => $('fenetre-contenu').querySelector(`${z} [aria-pressed=true]`)?.dataset;
function hypothese() {
  ouvrir(`<h2>Mon hypothèse</h2><p>« ${S.p.dit} »</p><p><b>Quelle pièce peut être en panne ?</b></p><div id="h-piece">${cartes(Object.keys(PIECES).map(cartePiece).join(''), 'Pièces')}</div><p><b>Parce que…</b></p><div id="h-raison" class="raisons">${RAISONS.map((r, i) => `<button data-raison="${i}" aria-pressed="false">${r}</button>`).join('')}</div><p class="avis non" id="f-message" role="status"></p><button class="bouton" data-valider="hypothese">Valider mon hypothèse</button>`);
}
function diagnostic() {
  ouvrir(`<h2>Mon diagnostic</h2><p>Quelle pièce est responsable de la panne ? Pile 1 : ${virgule(S.v[0], 2)} V. Pile 2 : ${virgule(S.v[1], 2)} V.</p><div id="h-piece">${cartes(Object.keys(PIECES).map(cartePiece).join(''), 'Pièces')}</div><p class="avis non" id="f-message" role="status"></p><button class="bouton" data-valider="diagnostic">Valider mon diagnostic</button>`);
}
function catalogue() {
  ouvrir(`<h2>Catalogue de l’atelier</h2><p>Que faut-il pour réparer la télécommande ?</p><div id="h-piece">${cartes(S.p.catalogue.map((c, i) => `<button data-choix="${i}" aria-pressed="false">${Dessins.fiche(c.dessin)}<b>${c.nom}</b><small>${c.detail}</small><span>${euros(c.prix)}</span></button>`).join(''), 'Solutions')}</div><p class="avis non" id="f-message" role="status"></p><button class="bouton" data-valider="catalogue">Réparer</button>`);
}
const VALIDER = {
  hypothese() {
    const k = choisi('#h-piece')?.choix, r = choisi('#h-raison')?.raison;
    if (!k || !r) return 'Choisis une pièce et une raison.';
    S.hyp = k; noter('info', `Hypothèse : ${min(PIECES[k].nom)}. ${RAISONS[r]}.`);
  },
  diagnostic() {
    const k = choisi('#h-piece')?.choix;
    if (!k) return 'Choisis une pièce.';
    if (k !== S.p.piece) {
      S.err.diag++;
      const t = k === 'piles' ? 'Tes mesures montrent que les deux piles sont bonnes.' : S.p.piece === 'piles' ? 'Regarde tes mesures : une valeur est bien trop basse.' : S.vu.has(k) ? 'Tu as observé cette pièce : elle est en bon état. Cherche une preuve à la loupe ou avec le bip.' : 'Tu n’as pas de preuve pour cette pièce. Observe-la à la loupe avant de l’accuser.';
      noter('non', 'Diagnostic refusé. ' + t); return t;
    }
    S.diag = true; noter('ok', `Diagnostic juste : ${min(PIECES[k].nom)}.`);
  },
  catalogue() {
    const i = choisi('#h-piece')?.choix, c = S.p.catalogue[i];
    if (!c) return 'Choisis une solution.';
    if (!c.ok) { S.err.piece++; noter('non', `Solution refusée : ${min(c.nom)}.`); return c.non; }
    S.repare = true; S.cout = c.prix; S.piles = true; if (S.p.piece === 'piles') S.v = [1.58, 1.58];
    S.noire = S.rouge = null; noter('ok', `Réparation faite : ${min(c.nom)} (${euros(c.prix)}).`);
  }
};

// ---------- Bilan ----------
function noteFinale() {
  const e = S.err, l = [
    ['Hypothèse', S.hyp === S.p.piece ? 3 : ['piles', 'lame', 'led'].includes(S.hyp) ? 2 : 1, 3, S.hyp === S.p.piece ? 'juste dès le départ' : ['piles', 'lame', 'led'].includes(S.hyp) ? 'possible avec ce symptôme' : 'peu probable avec ce symptôme'],
    ['Multimètre', Math.max(0, 4 - e.calibre - e.avis), 4, e.calibre + e.avis ? `${e.calibre} calibre${e.calibre > 1 ? 's' : ''} mal choisi${e.calibre > 1 ? 's' : ''}, ${e.avis} erreur${e.avis > 1 ? 's' : ''} de lecture` : 'bons calibres, bonne lecture'],
    ['Sécurité', Math.max(0, 4 - 2 * e.securite), 4, e.securite ? `${e.securite} erreur${e.securite > 1 ? 's' : ''}` : 'aucune erreur'],
    ['Diagnostic', Math.max(0, (S.preuve ? 5 : 3) - 2 * e.diag), 5, (e.diag ? `${e.diag} erreur${e.diag > 1 ? 's' : ''}` : 'juste du premier coup') + (S.preuve ? '' : ', mais sans preuve')],
    ['Réparation', Math.max(0, 4 - 2 * e.piece), 4, e.piece ? `${e.piece} mauvais choix` : 'bon choix du premier coup']
  ], n = l.reduce((a, x) => a + x[1], 0);
  return {lignes: l, note: n, etoiles: n >= 17 ? 3 : n >= 12 ? 2 : 1};
}
const tableau = l => `<table><tbody>${l.map(([a, b, c, d]) => `<tr><th scope="row">${a}</th><td><b>${b}</b>/${c}</td><td>${d}</td></tr>`).join('')}</tbody></table>`;
function bilan() {
  const n = noteFinale(), cle = S.mystere ? 'm' : S.i;
  if (!P[cle] || P[cle].note <= n.note) P[cle] = {...n, hyp: S.hyp, piece: S.p.piece, cout: S.cout, client: S.p.client};
  garder(); pannes();
  ouvrir(`<h2>Bilan de la réparation</h2><p class="total"><span class="etoiles">${'★'.repeat(n.etoiles)}${'☆'.repeat(3 - n.etoiles)}</span> ${n.note}/20</p>${tableau(n.lignes)}
    <dl><dt>La panne</dt><dd>${S.p.cause}</dd><dt>Pourquoi ce symptôme ?</dt><dd>${S.p.pourquoi}</dd><dt>Le coût</dt><dd>${S.cout ? euros(S.cout) : 'Réparation gratuite'}, au lieu de 15 € pour une télécommande neuve, et un déchet évité.</dd><dt>Le conseil au client</dt><dd>${S.p.eviter}</dd></dl>
    <div class="rang">${!S.mystere && S.i < 2 ? `<button class="bouton" data-panne="${S.i + 1}">Panne suivante</button>` : '<button class="bouton" data-panne="m">Panne mystère</button>'}<button class="bouton contour" data-panne="${S.mystere ? 'm' : S.i}">Recommencer</button><button class="bouton contour" data-imprimer>Imprimer</button></div>`, 'bilan-panne');
}
function rendre() {
  const l = [0, 1, 2, 'm'].filter(k => P[k]);
  ouvrir(`<h2>Mon bilan à rendre</h2><p class="nom">Nom : <i></i> Classe : <i></i></p>${l.length ? l.map(k => `<h3>${k === 'm' ? 'Panne mystère' : `Panne ${k + 1}`}, ${P[k].client} : ${P[k].note}/20</h3><p>Hypothèse : ${min(PIECES[P[k].hyp].nom)}. Pièce en panne : ${min(PIECES[P[k].piece].nom)}. Coût : ${euros(P[k].cout)}.</p>${tableau(P[k].lignes)}`).join('') + '<button class="bouton" data-imprimer>Imprimer</button>' : '<p>Tu n’as pas encore terminé de réparation.</p>'}`, 'bilan-panne');
}

// ---------- Événements ----------
function agir(el) {
  const d = el.dataset;
  if (d.panne) { fermer(); const m = d.panne === 'm'; nouvelle(m ? Math.floor(Math.random() * 3) : +d.panne, m); }
  else if (d.faire) FAIRE[d.faire]();
  else if (d.outil) { S.outil = d.outil; scene(); multimetre(); $('outils-atelier').querySelector(`[data-outil=${d.outil}]`).focus({preventScroll: true}); }
  else if (d.cal) tourner(+d.cal);
  else if (d.point) { poser(S.prochaine, d.point); $('plan-atelier').querySelector(`[data-point=${d.point}]`)?.focus({preventScroll: true}); }
  else if ('trappe' in d) ouvrirTrappe();
  else if (d.vis) devisser(+d.vis);
  else if (d.piece) { if (S.outil === 'oeil' || S.outil === 'loupe') observer(d.piece); else if (S.outil === 'tournevis') noter('info', 'Pas de vis ici. Pour regarder une pièce, prends l’œil ou la loupe.'); else noter('info', 'Pose les sondes sur les ronds.'); }
  else if (d.choix || d.raison) cocher(el);
  else if (d.valider) { const m = VALIDER[d.valider](); if (m) $('f-message').textContent = m; else { fermer(); tout(); } }
  else if ('imprimer' in d) print();
}
const CIBLES = '[data-panne],[data-faire],[data-outil],[data-cal],[data-point],[data-trappe],[data-vis],[data-piece],[data-choix],[data-raison],[data-valider],[data-imprimer]';
$('vue-atelier').addEventListener('click', e => { const b = e.target.closest(CIBLES); if (b) agir(b); });
$('vue-atelier').addEventListener('keydown', e => {
  const b = e.target.closest('svg [role=button]');
  if (!b) return;
  if (b.dataset.cal && ['ArrowRight', 'ArrowUp', 'ArrowLeft', 'ArrowDown'].includes(e.key)) { e.preventDefault(); tourner(S.cal + (['ArrowRight', 'ArrowUp'].includes(e.key) ? 1 : -1)); }
  else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); agir(b); }
});
$('sondes').addEventListener('change', e => { const k = e.target.dataset.sonde; if (k) { poser(k, e.target.value); $('s-' + k).focus(); } });
$('fermer').addEventListener('click', fermer);
$('fenetre').addEventListener('click', e => { if (e.target === $('fenetre')) fermer(); });
matchMedia('(max-width:900px)').addEventListener('change', scene);
$('saut').addEventListener('click', e => { e.preventDefault(); $('contenu').focus(); });
$('plein').addEventListener('click', () => { if (document.fullscreenElement) document.exitFullscreen(); else $('vue-atelier').requestFullscreen?.().catch(() => {}); });
document.addEventListener('fullscreenchange', () => { $('plein').textContent = document.fullscreenElement ? 'Quitter le plein écran' : 'Plein écran'; });
nouvelle(0);
}
