// L'atelier : l'enquête étape par étape, le test croisé, le diagnostic, la réparation (pièce ou mBlock) et le bilan.
{
const $ = i => document.getElementById(i);
const euros = x => x ? x.toLocaleString('fr-FR', {minimumFractionDigits: x % 1 ? 2 : 0}) + ' €' : 'gratuit';
const min = t => t[0].toLowerCase() + t.slice(1);
const pluriel = (n, mot) => `${n} ${mot}${n > 1 ? 's' : ''}`;
const CAPTEURS = {c1: 'le capteur du robot 1', c2: 'le capteur du robot 2', neuf: 'le capteur de rechange'};

// ---------- État ----------
const CLE = 'techno-reparer-mbot';
let P = {}; // Les bilans obtenus, gardés dans l'onglet.
try { P = JSON.parse(sessionStorage.getItem(CLE)) || {}; } catch {}
const garder = () => { try { sessionStorage.setItem(CLE, JSON.stringify(P)); } catch {} };
const vide = () => [[null, null], [null, null]];
let S;
function nouvelle(i, mystere = false) {
  const q = PANNES[i], p = mystere ? {...q, ...MYSTERE, dit: MYSTERE_DIT[q.croix === 'tele' ? 'tele' : 'capteur']} : q;
  S = {i, p, mystere, capteurs: p.croix !== 'tele', robot: 0, tele: 0, outil: 'main', courant: true, tiroir: false,
    touche: mystere ? 'avant' : p.touche, croix: p.croix === 'tele' ? 'tele' : mystere ? 'ligne' : p.croix, tabs: {tele: vide(), ligne: vide(), son: vide()},
    pile: [0, 1], monte: {ligne: ['c1', 'c2'], son: ['c1', 'c2']}, resultat: [null, null], anime: false,
    essaye: false, hyp: null, concl: false, vu: new Set(), preuve: false, diag: false, repare: false, teste: false,
    err: {concl: 0, manip: 0, diag: 0, piece: 0}, deja: new Set(), cout: 0, notes: [],
    pc: {usb: false, lie: false, pose: false, aide: false, menu: null, sous: null, etat: 'Aucun robot connecté.', charge: null}};
  noter('info', 'Nouvelle réparation : un robot mBot.');
  tout();
}
const bonCapteur = (type, r) => S.repare || S.monte[type][r] !== 'c1' || S.p.piece !== type;
const bonneTele = t => S.repare || S.p.piece !== 'pile' || S.pile[t] !== 0;
const bonProgramme = r => r === 1 || S.repare || S.p.piece !== 'programme';
// Ce que fait le robot : 'rien', 'rate' (ligne perdue ou choc) ou 'ok'.
function reaction(r, t, touche) {
  if (!bonneTele(t) || !bonProgramme(r)) return 'rien';
  const type = TOUCHES[touche].croix;
  return type && !bonCapteur(type, r) ? 'rate' : 'ok';
}
const complet = k => S.tabs[k].flat().every(v => v !== null);

// ---------- Carnet ----------
function noter(genre, texte) {
  if (S.notes[0]?.[1] === texte) return;
  S.notes.unshift([genre, texte]);
  $('carnet').innerHTML = S.notes.map(([g, t]) => `<p class="${g}">${t}</p>`).join('');
}
function erreur(cle, texte) { // Une erreur de manipulation ne compte qu'une fois par sujet.
  if (!S.deja.has(cle)) { S.deja.add(cle); S.err.manip++; }
  noter('non', texte);
}

// ---------- Étapes ----------
const ETAPES = [
  ['Écouter le camarade', () => S.essaye], ['Faire une hypothèse', () => S.hyp], ['Faire le test croisé', () => complet(S.p.croix) || S.concl], ['Conclure', () => S.concl],
  ['Observer les pièces', () => S.vu.size || S.preuve || S.diag], ['Diagnostiquer', () => S.diag], ['Réparer', () => S.repare], ['Tester', () => S.teste]
];
function manque() { // Les essais qui restent à faire dans le tableau.
  const l = []; CROIX[S.croix].lignes.forEach((n, i) => [0, 1].forEach(r => { if (S.tabs[S.croix][i][r] === null) l.push(`${min(n)} avec le robot ${r + 1}`); }));
  return l;
}
function guide() {
  const n = ETAPES.findIndex(e => !e[1]());
  $('etapes').innerHTML = ETAPES.map((e, i) => `<li class="${e[1]() ? 'fait' : i === n ? 'ici' : ''}" ${i === n ? 'aria-current="step"' : ''}><i>${e[1]() ? '✓' : i + 1}</i>${e[0]}</li>`).join('');
  const b = (a, t, plein = true) => `<button class="bouton ${plein ? '' : 'contour'}" data-faire="${a}">${t}</button>`;
  const signe = TOUCHES[S.p.touche].signe;
  let t = '', boutons = '';
  if (S.teste) { t = '<b>Réparation terminée !</b> Le robot 1 marche de nouveau.'; boutons = b('bilan', 'Voir mon bilan'); }
  else if (S.repare) t = `<b>Tester.</b> ${S.mystere ? 'Essaie le robot 1 avec la touche qui montrait la panne.' : `Appuie sur la touche <b>${signe}</b> pour essayer le robot 1.`}`;
  else if (S.diag && S.p.piece === 'programme' && S.deja.has('choix-reset')) { t = '<b>Réparer.</b> Réinitialise le robot 1 avec l’ordinateur.'; boutons = b('ordinateur', 'Ouvrir mBlock'); }
  else if (S.diag) { t = '<b>Réparer.</b> Choisis ce qu’il faut faire dans le catalogue.'; boutons = b('catalogue', 'Ouvrir le catalogue'); }
  else if (S.concl) {
    t = `<b>${ETAPES[n][0]}.</b> ${S.mystere ? 'Cherche une preuve, puis pose ton diagnostic.' : S.preuve ? 'Tu as une preuve : pose ton diagnostic.' : S.p.suite}`;
    if (S.p.croix === 'tele' && S.p.conclusion === 'tele' && !S.tiroir) boutons = b('tiroir', 'Ouvrir le tiroir de la pile', false);
    boutons += b('diagnostic', 'Poser mon diagnostic', S.preuve);
  } else if (complet(S.p.croix)) { t = '<b>Conclure.</b> Lis le tableau : où se trouvent les croix rouges ?'; boutons = b('conclure', 'Conclure le test croisé'); }
  else if (S.hyp) {
    const reste = manque();
    t = S.mystere ? `<b>Faire le test croisé.</b> ${reste.length ? 'À toi de choisir les essais.' : 'Tout marche avec cette touche : la panne est ailleurs. Essaie une autre touche.'}`
      : S.p.croix === 'tele' ? `<b>Faire le test croisé.</b> Clique sur un robot et sur une télécommande, puis appuie sur une touche. Il reste à essayer : ${reste.join(' ; ')}.`
      : `<b>Faire le test croisé.</b> Éteins les robots, prends le <b>tournevis</b> et change le capteur d’un robot. Rallume, puis appuie sur <b>${signe}</b>. Il reste à essayer : ${reste.join(' ; ')}.`;
  } else if (S.essaye) { t = '<b>Faire une hypothèse.</b> D’après ce que tu as vu, quelle pièce peut être en panne ? Tu pourras changer d’avis après le test croisé.'; boutons = b('hypothese', 'Formuler mon hypothèse'); }
  else { t = `<b>Écouter le camarade.</b> Lis le message, puis essaie le robot 1 avec la télécommande 1.`; boutons = b('essayer', 'Essayer le robot 1'); }
  $('guide').innerHTML = `<p>${t}</p>${boutons ? `<div class="rang">${boutons}</div>` : ''}`;
}

// ---------- Scène ----------
const vueScene = () => ({...S, robots: [0, 1].map(r => ({marche: S.courant, ligne: bonCapteur('ligne', r), son: bonCapteur('son', r), resultat: S.resultat[r],
  led: bonProgramme(r) ? {avant: S.resultat[r] === 'ok' ? '#2fdc62' : null, B: '#2fdc62', C: '#1b9bff'}[S.touche] : null}))});
function scene() {
  const petit = matchMedia('(max-width:900px)').matches, svg = $('plan-atelier');
  svg.setAttribute('viewBox', petit ? '0 0 690 580' : '0 0 900 580');
  svg.innerHTML = Atelier.scene(vueScene());
  svg.dataset.outil = S.outil;
  // À la loupe, on observe les pièces du robot 1 et de la télécommande 1. Au tournevis, on démonte un capteur.
  svg.querySelectorAll('.piece').forEach(g => {
    const k = g.dataset.piece, r = g.closest('#robot-0') ? 0 : g.closest('#robot-1') ? 1 : null;
    const actif = S.outil === 'loupe' ? k && r !== 1 : S.outil === 'tournevis' && S.capteurs && r !== null && (k === 'ligne' || k === 'son');
    if (!actif) { delete g.dataset.piece; return; }
    if (S.outil === 'tournevis') { delete g.dataset.piece; g.dataset.demonter = `${k}-${r}`; }
    g.setAttribute('tabindex', 0); g.setAttribute('role', 'button'); g.setAttribute('aria-label', S.outil === 'tournevis' ? `Démonter : ${min(PIECES[k].nom)} du robot ${r + 1}` : PIECES[k].nom);
  });
  $('outils-atelier').innerHTML = [['main', 'Essayer'], ['loupe', 'Loupe'], ['tournevis', 'Tournevis'], ['pc', 'Ordinateur']].map(([k, n]) => `<button data-outil="${k}" aria-pressed="${S.outil === k}">${Atelier.outil(k)}<span>${n}</span></button>`).join('');
  const h = [];
  if (S.capteurs && S.hyp && !S.concl) h.push(`<button data-faire="courant">${S.courant ? 'Éteindre les robots' : 'Allumer les robots'}</button>`);
  if (S.tiroir && !S.repare) h.push('<button data-faire="echanger">Échanger les piles</button>');
  h.push(`<span>${S.courant ? `Robot ${S.robot + 1} avec la télécommande ${S.tele + 1}` : 'Robots éteints'}</span>`);
  $('hud').innerHTML = h.join('');
  const pieces = ['telecommande', ...(S.tiroir ? ['pile'] : []), 'programme', 'ligne', 'son', 'moteurs'];
  $('sondes').hidden = S.outil === 'main';
  $('sondes').innerHTML = S.outil === 'loupe' ? `<p>Clique sur une pièce du dessin, ou choisis ici :</p>${pieces.map(k => `<button data-piece="${k}">${PIECES[k].nom}</button>`).join('')}`
    : S.capteurs ? `<p>Quel capteur veux-tu changer ?</p>${[0, 1].map(r => ['ligne', 'son'].map(k => `<button data-demonter="${k}-${r}">Robot ${r + 1} : ${min(PIECES[k].nom)}</button>`).join('')).join('')}`
    : '<p>Rien à dévisser pour l’instant. La pile de la télécommande est dans un tiroir qui glisse.</p>';
}
const panneau = () => $('mm').innerHTML = Atelier.panneau({...S, tab: S.tabs[S.croix]});
const client = () => $('client').innerHTML = `${Dessins.visage(S.p.couleur)}<div><b>${S.p.client}</b><p>«&nbsp;${S.p.dit}&nbsp;»</p></div>`;
function pannes() {
  const e = r => r ? `<span class="etoiles" aria-label="${pluriel(r.etoiles, 'étoile')} sur 3">${'★'.repeat(r.etoiles)}${'☆'.repeat(3 - r.etoiles)}</span>` : '<small>À réparer</small>';
  $('pannes').innerHTML = PANNES.map((p, i) => `<button data-panne="${i}" aria-pressed="${!S.mystere && S.i === i}">${Atelier.fiche('robot')}<span><b>Panne ${i + 1}</b>${e(P[i])}</span></button>`).join('') + `<button class="special" data-panne="m" aria-pressed="${S.mystere}"><svg viewBox="0 0 40 40" aria-hidden="true"><rect x="5" y="5" width="30" height="30" rx="7"/><circle cx="14" cy="14" r="2.5"/><circle cx="26" cy="14" r="2.5"/><circle cx="20" cy="20" r="2.5"/><circle cx="14" cy="26" r="2.5"/><circle cx="26" cy="26" r="2.5"/></svg><span><b>Panne mystère</b>${P.m ? e(P.m) : '<small>tirée au sort, sans aide</small>'}</span></button><button class="special" data-faire="rendre"><svg viewBox="0 0 40 40" aria-hidden="true"><path d="M9 4h15l8 8v24H9z"/><path d="M14 18h13M14 24h13M14 30h8"/></svg><span><b>Mon bilan à rendre</b><small>à imprimer</small></span></button>`;
}
function tout() { // Les dessins sont refaits : on rend le focus à l'élément qui l'avait.
  const a = document.activeElement, d = a && $('vue-atelier').contains(a) && Object.entries(a.dataset).find(([, v]) => v), zone = a?.closest?.('[id]')?.id;
  guide(); scene(); panneau(); client(); pannes();
  if (d && !a.isConnected) ($(zone)?.querySelector(`[data-${d[0]}="${d[1]}"]`) || $('vue-atelier').querySelector(`[data-${d[0]}="${d[1]}"]`))?.focus({preventScroll: true});
}

// ---------- Essais ----------
function essayer(touche) {
  const moi = S, {robot: r, tele: t} = S, premier = !r && !t;
  if (!S.courant) { noter('info', 'Les robots sont éteints. Allume-les avant de faire un essai.'); return tout(); }
  if (S.essaye && !S.hyp) return hypothese();
  S.touche = touche; if (S.capteurs && TOUCHES[touche].croix) S.croix = TOUCHES[touche].croix;
  S.outil = 'main'; S.resultat = [null, null]; S.anime = true;
  const res = reaction(r, t, touche); tout();
  const calme = matchMedia('(prefers-reduced-motion:reduce)').matches, envoi = 900, duree = calme || res === 'rien' ? 0 : 1500, debut = performance.now(), g = $('robot-' + r);
  // Avant la conclusion, un robot qui ne réagit pas laisse un doute : le signal est-il parti ? Ensuite, on montre ce qui se passe vraiment.
  const etat = res !== 'rien' ? 'recu' : !S.concl ? 'doute' : bonneTele(t) ? 'recu' : 'aucun';
  if (matchMedia('(max-width:900px)').matches) $('plan-atelier').scrollIntoView({block: 'nearest'}); // Sur un téléphone, les touches sont sous l'établi.
  const fin = () => {
    S.anime = false; S.resultat[r] = res;
    const avec = S.capteurs && TOUCHES[touche].croix ? CAPTEURS[S.monte[TOUCHES[touche].croix][r]] : `la télécommande ${t + 1}`;
    const effet = {rien: 'aucune réaction', rate: touche === 'B' ? 'il fonce dans l’obstacle' : 'il perd la ligne et continue tout droit', ok: {avant: 'il avance', B: 'il évite l’obstacle', C: 'il suit la ligne'}[touche]}[res];
    noter(res === 'ok' ? 'ok' : 'non', `Touche ${TOUCHES[touche].signe}, robot ${r + 1}, ${avec} : ${effet}.`);
    if (S.repare) { if (!r && !t && (touche === S.p.touche || S.p.croix === 'tele') && !S.teste) { S.teste = true; noter('ok', 'La réparation est réussie !'); } }
    else {
      if (premier && (S.mystere || touche === S.p.touche || S.p.croix === 'tele')) S.essaye = true;
      if (!S.concl) {
        const k = S.capteurs ? TOUCHES[touche].croix : 'tele';
        if (k) S.tabs[k][k === 'tele' ? t : S.monte[k][r] === 'c1' ? 0 : 1][r] = res === 'ok';
      } else if (S.p.piece === 'pile' && t === 0 && res === 'ok' && !S.preuve) { S.preuve = true; noter('ok', 'Avec la pile de la télécommande 2, la télécommande 1 marche : c’est bien sa pile qui est en cause.'); }
    }
    tout();
  };
  const image = h => {
    if (moi !== S) return;
    const e = Math.max(0, h - debut), k = e < envoi ? 0 : duree ? Math.min(1, (e - envoi) / duree) : 1;
    $('signal').innerHTML = e < envoi + 350 ? Atelier.signal(t, r, calme ? 1 : Math.min(1, e / (envoi * .75)), etat) : '';
    g.setAttribute('transform', Atelier.pose(r, touche, k, res));
    if (k < 1) requestAnimationFrame(image); else fin();
  };
  requestAnimationFrame(image);
}

// ---------- Actions ----------
const FAIRE = {
  essayer() { S.robot = S.tele = 0; essayer(S.touche); },
  courant() { S.courant = !S.courant; S.resultat = [null, null]; noter('info', S.courant ? 'Tu allumes les deux robots.' : 'Tu éteins les deux robots.'); tout(); },
  tiroir() { S.tiroir = true; noter('info', 'Tu fais glisser les tiroirs des deux télécommandes : chacun contient une pile bouton CR2025.'); tout(); },
  echanger() { S.pile.reverse(); S.tele = 0; S.resultat = [null, null]; noter('info', S.pile[0] ? 'Tu échanges les piles. Essaie maintenant la télécommande 1.' : 'Tu remets chaque pile à sa place.'); tout(); },
  hypothese: () => hypothese(), conclure: () => conclure(), diagnostic: () => diagnostic(), catalogue: () => catalogue(), ordinateur: () => ordinateur(), bilan: () => bilan(), rendre: () => rendre()
};
function choisir(cle, v) {
  if (!S.hyp) { if (v !== S[cle]) { if (S.essaye) return hypothese(); noter('info', 'Commence par essayer le robot 1 avec la télécommande 1.'); } return; }
  S[cle] = v; S.resultat = [null, null]; tout();
}
function prendre(k) {
  if (k === 'pc') return ordinateur();
  if (k !== 'main' && !S.hyp) { noter('info', 'Essaie d’abord le robot, puis fais une hypothèse.'); return; }
  if (k === 'loupe' && !S.concl) { noter('info', 'Termine d’abord le test croisé : il te dira quel objet observer.'); return; }
  S.outil = k; S.resultat = [null, null]; tout();
}

// ---------- Fenêtres ----------
const ouvrir = (h, classe = '') => { $('fenetre-contenu').innerHTML = h; $('fenetre').className = classe; if (!$('fenetre').open) $('fenetre').showModal(); $('fenetre').scrollTop = 0; };
const fermer = () => $('fenetre').close();
const cartes = (l, nom, classe = '') => `<div class="cartes ${classe}" role="group" aria-label="${nom}">${l}</div>`;
const pieces = () => cartes(Object.keys(PIECES).map(k => `<button data-choix="${k}" aria-pressed="false">${Atelier.fiche(k)}<b>${PIECES[k].nom}</b></button>`).join(''), 'Pièces', 'six');
const cocher = b => b.parentElement.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
const choisi = z => $('fenetre-contenu').querySelector(`${z} [aria-pressed=true]`)?.dataset;
const valider = (k, t) => `<p class="avis non" id="f-message" role="status"></p><button class="bouton" data-valider="${k}">${t}</button>`;
function demonter(k, r) {
  if (S.concl) return noter('info', 'Le test croisé est terminé. Observe maintenant les pièces à la loupe.');
  if (S.courant) { erreur('courant', 'On ne débranche jamais un capteur sur un robot allumé. Éteins d’abord les robots.'); return tout(); }
  ouvrir(`<h2>Changer le capteur du robot ${r + 1}</h2><p>${PIECES[k].nom} : ${CAPTEURS[S.monte[k][r]]} est monté sur le robot ${r + 1}. Lequel veux-tu brancher à sa place, avec le même câble ?</p><div id="h-piece">${cartes(Object.keys(CAPTEURS).map(c => `<button data-choix="${c}" aria-pressed="${S.monte[k][r] === c}">${Atelier.fiche(k)}<b>${CAPTEURS[c][0].toUpperCase() + CAPTEURS[c].slice(1)}</b></button>`).join(''), 'Capteurs', 'trois')}</div>${valider('capteur', 'Brancher ce capteur')}`);
  $('h-piece').dataset.place = `${k}-${r}`;
}
function observer(k) {
  const q = PIECES[k], mal = S.p.piece === k && !S.repare && k !== 'pile', visible = mal && S.p.defaut;
  S.vu.add(k); if (visible) S.preuve = true;
  const tele = k === 'pile' || k === 'telecommande', suite = visible ? S.p.defaut : k === 'pile' ? 'Aucun défaut visible. Mais une pile vide ressemble à une pile neuve : échange les piles des deux télécommandes pour le savoir.' : 'Aucune différence : cette pièce est en bon état.';
  noter(visible ? 'non' : 'info', `Loupe, ${min(q.nom)} : ${visible ? 'différence trouvée' : 'rien d’anormal à voir'}.`);
  tout();
  ouvrir(`<h2>${q.nom}</h2><p>${q.role}</p><p class="fonction">Fonction : ${min(q.fonction)}</p><div class="comparer loupe"><figure><div>${Atelier.fiche(k)}</div><figcaption>${tele ? 'Télécommande' : 'Robot'} 2, qui fonctionne</figcaption></figure><figure><div>${Atelier.fiche(k, mal)}</div><figcaption>${tele ? 'Télécommande' : 'Robot'} 1, à vérifier</figcaption></figure></div><p class="avis ${visible ? 'non' : ''}">${suite}</p>`);
}
function hypothese() {
  ouvrir(`<h2>Mon hypothèse</h2><p>« ${S.p.dit} »</p><p><b>Quelle pièce peut être en panne ?</b></p><div id="h-piece">${pieces()}</div><p><b>Parce que…</b></p><div id="h-raison" class="raisons">${RAISONS.map((r, i) => `<button data-raison="${i}" aria-pressed="false">${r}</button>`).join('')}</div>${valider('hypothese', 'Valider mon hypothèse')}`);
}
const resume = () => `<table><thead><tr><td></td><th scope="col">Robot 1</th><th scope="col">Robot 2</th></tr></thead><tbody>${CROIX[S.p.croix].lignes.map((l, i) => `<tr><th scope="row">${l}</th>${S.tabs[S.p.croix][i].map(v => `<td>${v ? '✓ marche' : '✗ en panne'}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
function conclure() {
  ouvrir(`<h2>Ma conclusion</h2>${resume()}<p><b>Que montre le test croisé ?</b></p><div id="h-piece" class="raisons">${CROIX[S.p.croix].conclusions.map(([k, t]) => `<button data-choix="${k}" aria-pressed="false">${t}</button>`).join('')}</div>${valider('conclure', 'Valider ma conclusion')}`);
}
function diagnostic() {
  ouvrir(`<h2>Mon diagnostic</h2><p>${CROIX[S.p.croix].conclusions.find(c => c[0] === S.p.conclusion)[1]}. Quelle pièce est responsable ?</p><div id="h-piece">${pieces()}</div>${valider('diagnostic', 'Valider mon diagnostic')}`);
}
function catalogue() {
  ouvrir(`<h2>Catalogue de l’atelier</h2><p>Que faut-il pour réparer ?</p><div id="h-piece">${cartes(S.p.catalogue.map((c, i) => `<button data-choix="${i}" aria-pressed="false">${Atelier.fiche(c.dessin)}<b>${c.nom}</b><small>${c.detail}</small><span>${euros(c.prix)}</span></button>`).join(''), 'Solutions')}</div>${valider('catalogue', 'Réparer')}`);
}
function reparer(prix, texte) {
  Object.assign(S, {repare: true, cout: prix, robot: 0, tele: 0, courant: true, tiroir: false, outil: 'main', touche: S.mystere && S.capteurs ? S.touche : S.p.touche, resultat: [null, null], pile: [0, 1], monte: {ligne: ['c1', 'c2'], son: ['c1', 'c2']}});
  noter('ok', texte);
}
const VALIDER = {
  hypothese() {
    const k = choisi('#h-piece')?.choix, r = choisi('#h-raison')?.raison;
    if (!k || !r) return 'Choisis une pièce et une raison.';
    S.hyp = k; noter('info', `Hypothèse : ${min(PIECES[k].nom)}. ${RAISONS[r]}.`);
  },
  capteur() {
    const [k, r] = $('h-piece').dataset.place.split('-'), c = choisi('#h-piece').choix, m = S.monte[k], autre = 1 - r;
    if (m[r] === c) return 'Ce capteur est déjà branché ici. Choisis-en un autre.';
    const echange = m[autre] === c; if (echange) m[autre] = m[r]; m[r] = c;
    S.outil = 'main'; S.resultat = [null, null]; S.robot = +r; S.touche = k === 'son' ? 'B' : 'C'; S.croix = k;
    noter('info', `Tu branches ${CAPTEURS[c]} sur le robot ${+r + 1}${echange ? `, et ${CAPTEURS[m[autre]]} sur le robot ${autre + 1}` : ''}. Rallume les robots pour faire un essai.`);
  },
  conclure() {
    const k = choisi('#h-piece')?.choix;
    if (!k) return 'Choisis une conclusion.';
    if (k !== S.p.conclusion) {
      S.err.concl++;
      const t = {robot2: 'Le robot 2 marche quand on lui donne du bon matériel.', tele2: 'La télécommande 2 commande au moins un robot : elle marche.'}[k]
        || (S.p.croix !== 'tele' ? k === 'tele' ? 'Le robot démarre quand tu appuies : la télécommande marche.' : 'Regarde la colonne du robot 1 : avec un autre capteur, il marche.'
          : k === 'tele' ? 'Regarde la ligne de la télécommande 1 : elle commande bien le robot 2.' : 'Regarde la colonne du robot 1 : avec la télécommande 2, il marche.');
      noter('non', 'Conclusion refusée. ' + t); return t;
    }
    S.concl = true; S.croix = S.p.croix; S.robot = S.tele = 0; S.courant = true; S.outil = 'main'; S.resultat = [null, null];
    noter('ok', `Conclusion : ${min(CROIX[S.p.croix].conclusions.find(c => c[0] === k)[1])}.`);
  },
  diagnostic() {
    const k = choisi('#h-piece')?.choix, c = S.p.conclusion;
    if (!k) return 'Choisis une pièce.';
    if (k !== S.p.piece) {
      S.err.diag++;
      const t = k === 'telecommande' && c === 'tele' ? 'Tu chauffes ! Mais quelle pièce de la télécommande ? Échange les piles pour le savoir.'
        : c === 'tele' ? 'Le test croisé montre que le robot 1 marche avec l’autre télécommande. Cherche dans la télécommande 1.'
        : k === 'telecommande' || k === 'pile' ? 'Le test croisé montre que la télécommande 1 marche. Cherche du côté du robot 1.'
        : c === 'capteur' ? 'Avec un autre capteur, le robot 1 marche : tout le reste est bon.' : 'Compare cette pièce à la loupe avec celle du robot 2 : elle est en bon état.';
      noter('non', 'Diagnostic refusé. ' + t); return t;
    }
    S.diag = true; noter('ok', `Diagnostic juste : ${min(PIECES[k].nom)}.`);
  },
  catalogue() {
    const c = S.p.catalogue[choisi('#h-piece')?.choix];
    if (!c) return 'Choisis une solution.';
    if (!c.ok) { S.err.piece++; noter('non', `Solution refusée : ${min(c.nom)}.`); return c.non; }
    if (c === RESET || c.dessin === 'reset') { S.deja.add('choix-reset'); noter('ok', 'Bon choix : il faut réinitialiser le robot avec mBlock.'); return ordinateur(); }
    reparer(c.prix, `Réparation faite : ${min(c.nom)} (${euros(c.prix)}).`);
  }
};

// ---------- L'ordinateur et mBlock ----------
function ordinateur() {
  if (!S.diag || S.repare) { noter('info', S.repare ? 'La réparation est faite : tu n’as plus besoin de l’ordinateur.' : 'L’ordinateur sert à changer le programme d’un robot. Trouve d’abord la panne.'); return; }
  if (S.p.piece !== 'programme') { noter('info', 'Le programme du robot est bon : l’ordinateur ne servira pas ici.'); return; }
  S.deja.add('choix-reset'); mblock(); $('fenetre').scrollTop = 0; return 'ouvert';
}
function mblock(focus) {
  const hauteur = $('mblock') ? $('fenetre').scrollTop : 0, o = S.pc, menu = o.menu && MENUS[o.menu], fini = o.charge === 100, occupe = o.charge !== null || o.pose;
  const faits = [o.usb && !o.pose, o.lie, o.charge !== null, false], ici = faits.indexOf(false);
  const aide = `<ol id="aide-pc">${AIDE.map(([n, t], i) => `<li class="${faits[i] ? 'fait' : i === ici ? 'ici' : ''}" ${i === ici ? 'aria-current="step"' : ''}><i>${faits[i] ? '✓' : i + 1}</i><div><b>${n}</b><p>${t}</p></div></li>`).join('')}</ol>`;
  const sous = (e, i) => o.sous !== i ? '' : e[2] === 'ports' ? o.usb ? '<button class="sous" data-pc="lier">COM4</button>' : '<p class="vide">(aucun port trouvé)</p>' : e[2].map(([n, a]) => `<button class="sous" data-pc="${a}">${n}</button>`).join('');
  ouvrir(`<h2>L’ordinateur</h2><p>${S.mystere ? 'Remets le programme d’origine dans le robot 1.' : 'Branche le robot 1, connecte-le dans mBlock, puis trouve le menu qui <b>réinitialise</b> son programme.'}</p>
    <div class="branchements">${fini ? '<button class="bouton" data-pc="fin">Débrancher le robot et fermer mBlock</button>' : `<button class="bouton contour" data-pc="usb" ${occupe ? 'disabled' : ''}>${o.usb ? 'Débrancher le câble USB' : 'Brancher le câble USB'}</button>`}<span>${o.usb && !o.pose ? 'Le robot 1 est allumé et branché à l’ordinateur.' : 'Le robot 1 est allumé, mais il n’est pas branché.'}</span>${S.mystere ? '' : `<button class="bouton contour aide" data-pc="aide" aria-expanded="${o.aide}">${o.aide ? 'Fermer l’aide' : 'Aide : réinitialiser le robot'}</button>`}</div>${o.aide ? aide : ''}
    <div id="mblock"><div class="titre"><span>mBlock</span><span>${o.lie ? 'Port série connecté (COM4)' : 'Non connecté'}</span></div>
    <div class="barre">${Object.keys(MENUS).map(m => `<button data-pc="menu" data-menu="${m}" aria-expanded="${o.menu === m}" ${occupe ? 'disabled' : ''}>${m}</button>`).join('')}</div>
    ${o.charge !== null ? `<div class="charge"><div class="jauge" role="progressbar" aria-label="Téléversement du programme" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${o.charge}"><i id="jauge" style="width:${o.charge}%"></i></div><b id="pourcent">${o.charge} %</b></div>` : ''}<div class="etat" role="status">${o.etat}</div>
    <div class="corps ${o.sous === null ? '' : 'haut-menu'}"><div class="scene">${Atelier.branchement(o.usb && !o.pose ? 1 : 0, {marche: true, ligne: true, son: true, blanc: true, led: fini ? '#1b9bff' : null})}</div><div class="blocs" aria-hidden="true"><span>mBot : générer le code</span><span>avancer à la vitesse 100</span><span>attendre 1 seconde</span><span>arrêter les moteurs</span></div>
    ${menu ? `<div class="menu">${menu.map((e, i) => S.mystere && e[1] === 'aide' ? '' : `<button data-pc="${e[2] ? 'sous' : e[1] || 'rien'}" data-rang="${i}" ${e[2] ? `aria-expanded="${o.sous === i}"` : ''}>${e[0]}${e[2] ? ' ▸' : ''}</button>${sous(e, i)}`).join('')}</div>` : ''}</div>
    </div>`, 'pc');
  $('fenetre').scrollTop = hauteur; // La fenêtre garde sa position quand elle est refaite.
  if (focus) $('fenetre-contenu').querySelector(focus)?.focus();
  if (menu) [...$('mblock').querySelectorAll('.menu > *')].pop().scrollIntoView({block: 'nearest'});
  if (o.charge !== null) $('mblock').querySelector('.etat').scrollIntoView({block: 'nearest'});
}
function surPc(a, d) {
  const o = S.pc, e = o.menu && MENUS[o.menu];
  const dire = (t, faute) => { o.etat = t; o.menu = o.sous = null; if (faute) { erreur(faute, 'mBlock : ' + t); } mblock(); };
  if (a === 'aide' && !o.pose) { o.aide = !o.aide; o.menu = o.sous = null; return mblock('button.aide'); }
  if (o.pose || (o.charge !== null && a !== 'fin')) return;
  if (a === 'menu') { o.menu = o.menu === d.menu ? null : d.menu; o.sous = null; return mblock(`[data-menu="${d.menu}"]`); }
  if (a === 'sous') { o.sous = o.sous === +d.rang ? null : +d.rang; return mblock(`[data-rang="${d.rang}"]`); }
  if (a === 'usb') {
    o.lie = false; o.menu = o.sous = null;
    if (o.usb) { o.usb = false; noter('info', 'Tu débranches le câble USB.'); dire('Aucun robot connecté.'); return mblock('[data-pc=usb]'); }
    // Le câble avance jusqu'à la prise du robot, puis mBlock voit l'appareil.
    o.usb = o.pose = true; dire('Tu branches le câble USB sur le robot 1…');
    const moi = S, debut = performance.now(), duree = matchMedia('(prefers-reduced-motion:reduce)').matches ? 0 : 1100, image = h => {
      if (moi !== S) return;
      const k = duree ? Math.min(1, Math.max(0, h - debut) / duree) : 1, ouverte = $('fenetre').open && $('cable');
      if (ouverte) $('cable').innerHTML = Atelier.cable(k * k * (3 - 2 * k));
      if (k < 1) return requestAnimationFrame(image);
      o.pose = false; o.etat = 'Un appareil est branché en USB. Il faut maintenant le connecter dans mBlock.'; noter('info', 'Tu branches le robot 1 à l’ordinateur avec le câble USB.');
      if (ouverte) mblock('[data-pc=usb]');
    };
    return requestAnimationFrame(image);
  }
  if (a === 'lier') { o.lie = true; noter('ok', 'mBlock : le robot 1 est connecté sur le port COM4.'); return dire('Robot connecté sur le port COM4.'); }
  if (a === 'bluetooth') return dire('Aucun robot trouvé en Bluetooth. Ce robot se branche avec le câble USB.');
  if (a === 'reseau') return dire('Aucun robot trouvé sans fil. Ce robot se branche avec le câble USB.');
  if (a === 'rien') return dire('Ce menu ne sert pas à réparer le robot.');
  if (['firmware', 'reset', 'mauvais'].includes(a) && !o.lie) return dire('Aucun robot n’est connecté. Branche le câble USB, puis choisis le port série dans le menu Connecter.', 'pc-lien');
  if (a === 'firmware') return dire('Attention : ce firmware sert à piloter le robot depuis mBlock. Pour retrouver le programme de la télécommande, il faut réinitialiser le programme par défaut.', 'pc-firmware');
  if (a === 'mauvais') return dire('Ce programme est prévu pour un autre robot. Le tien est un mBot.', 'pc-modele');
  if (a === 'reset') {
    o.menu = o.sous = null; o.charge = 0; o.etat = 'Téléversement du programme par défaut… Ne débranche pas le robot.'; mblock();
    const moi = S, tic = () => {
      if (moi !== S) return;
      o.charge++;
      if (o.charge < 100) { if ($('jauge')) { $('jauge').style.width = o.charge + '%'; $('jauge').parentElement.setAttribute('aria-valuenow', o.charge); $('pourcent').textContent = o.charge + ' %'; } return setTimeout(tic, 50); }
      o.etat = 'Téléversement terminé : le programme par défaut du mBot est installé.'; noter('ok', 'mBlock : le programme par défaut est installé dans le robot 1.');
      if ($('fenetre').open && $('mblock')) mblock('[data-pc=fin]');
    };
    return setTimeout(tic, 500);
  }
  if (a === 'fin') { reparer(0, 'Réparation faite : le robot 1 est réinitialisé (gratuit).'); fermer(); tout(); }
}

// ---------- Bilan ----------
function noteFinale() {
  const e = S.err, juste = S.hyp === S.p.piece, possible = S.p.plausibles.includes(S.hyp) || (S.mystere && S.capteurs && ['ligne', 'son'].includes(S.hyp)), l = [
    ['Hypothèse', juste ? 3 : possible ? 2 : 1, 3, juste ? 'juste dès le départ' : possible ? 'possible avec ce symptôme' : 'peu probable avec ce symptôme'],
    ['Test croisé', Math.max(1, 5 - 2 * e.concl), 5, e.concl ? pluriel(e.concl, 'conclusion') + (e.concl > 1 ? ' fausses' : ' fausse') : 'complet, bonne conclusion'],
    ['Manipulation', Math.max(0, 3 - e.manip), 3, e.manip ? pluriel(e.manip, 'erreur') : 'aucune erreur'],
    ['Diagnostic', Math.max(0, (S.preuve ? 5 : 3) - 2 * e.diag), 5, (e.diag ? pluriel(e.diag, 'erreur') : 'juste du premier coup') + (S.preuve ? '' : ', mais sans preuve')],
    ['Réparation', Math.max(0, 4 - 2 * e.piece), 4, e.piece ? `${e.piece} mauvais choix` : 'bon choix du premier coup']
  ], n = l.reduce((a, x) => a + x[1], 0);
  return {lignes: l, note: n, etoiles: n >= 17 ? 3 : n >= 12 ? 2 : 1};
}
const tableau = l => `<table><tbody>${l.map(([a, b, c, d]) => `<tr><th scope="row">${a}</th><td><b>${b}</b>/${c}</td><td>${d}</td></tr>`).join('')}</tbody></table>`;
function bilan() {
  const n = noteFinale(), cle = S.mystere ? 'm' : S.i, q = PANNES[S.i];
  if (!P[cle] || P[cle].note <= n.note) P[cle] = {...n, hyp: S.hyp, piece: S.p.piece, cout: S.cout, client: S.p.client};
  garder(); pannes();
  ouvrir(`<h2>Bilan de la réparation</h2><p class="total"><span class="etoiles">${'★'.repeat(n.etoiles)}${'☆'.repeat(3 - n.etoiles)}</span> ${n.note}/20</p>${tableau(n.lignes)}
    <dl><dt>La panne</dt><dd>${q.cause}</dd><dt>Pourquoi ce symptôme ?</dt><dd>${q.pourquoi}</dd><dt>Le coût</dt><dd>${S.cout ? euros(S.cout) : 'Réparation gratuite'}, au lieu de 90 € pour un robot neuf, et un déchet évité.</dd><dt>Le conseil</dt><dd>${q.eviter}</dd></dl>
    <div class="rang">${!S.mystere && S.i < PANNES.length - 1 ? `<button class="bouton" data-panne="${S.i + 1}">Panne suivante</button>` : '<button class="bouton" data-panne="m">Panne mystère</button>'}<button class="bouton contour" data-panne="${S.mystere ? 'm' : S.i}">${S.mystere ? 'Autre panne mystère' : 'Recommencer'}</button><button class="bouton contour" data-imprimer>Imprimer</button></div>`.replace(S.mystere ? '<button class="bouton" data-panne="m">Panne mystère</button>' : '\0', ''), 'bilan-panne');
}
function rendre() {
  const l = [...PANNES.keys(), 'm'].filter(k => P[k]);
  ouvrir(`<h2>Mon bilan à rendre</h2><p class="nom">Nom : <i></i> Classe : <i></i></p>${l.length ? l.map(k => `<h3>${k === 'm' ? 'Panne mystère' : `Panne ${k + 1}, ${P[k].client}`} : ${P[k].note}/20</h3><p>Hypothèse : ${min(PIECES[P[k].hyp].nom)}. Pièce en cause : ${min(PIECES[P[k].piece].nom)}. Coût : ${euros(P[k].cout)}.</p>${tableau(P[k].lignes)}`).join('') + '<button class="bouton" data-imprimer>Imprimer</button>' : '<p>Tu n’as pas encore terminé de réparation.</p>'}`, 'bilan-panne');
}

// ---------- Événements ----------
function agir(el) {
  const d = el.dataset;
  if (d.panne) { fermer(); const m = d.panne === 'm'; return nouvelle(m ? Math.floor(Math.random() * PANNES.length) : +d.panne, m); }
  if (S.anime) return;
  if (d.faire) FAIRE[d.faire]();
  else if (d.pc) surPc(d.pc, d);
  else if (d.outil) prendre(d.outil);
  else if (d.touche) essayer(d.touche);
  else if (d.robot) choisir('robot', +d.robot);
  else if (d.tele) choisir('tele', +d.tele);
  else if (d.demonter) { const [k, r] = d.demonter.split('-'); demonter(k, +r); }
  else if (d.piece) observer(d.piece);
  else if (d.choix || d.raison) cocher(el);
  else if (d.valider) { const m = VALIDER[d.valider](); if (m === 'ouvert') return tout(); if (m) $('f-message').textContent = m; else { fermer(); tout(); } }
  else if ('imprimer' in d) print();
}
const CIBLES = ['panne', 'faire', 'pc', 'outil', 'touche', 'robot', 'tele', 'demonter', 'piece', 'choix', 'raison', 'valider', 'imprimer'].map(k => `[data-${k}]`).join();
$('vue-atelier').addEventListener('click', e => { const b = e.target.closest(CIBLES); if (b) agir(b); });
$('vue-atelier').addEventListener('keydown', e => {
  const b = e.target.closest('svg [role=button]');
  if (b && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); agir(b); }
});
$('fermer').addEventListener('click', fermer);
$('fenetre').addEventListener('click', e => { if (e.target === $('fenetre')) fermer(); });
matchMedia('(max-width:900px)').addEventListener('change', () => { if (!S.anime) scene(); });
$('saut').addEventListener('click', e => { e.preventDefault(); $('contenu').focus(); });
$('plein').addEventListener('click', () => { if (document.fullscreenElement) document.exitFullscreen(); else $('vue-atelier').requestFullscreen?.().catch(() => {}); });
document.addEventListener('fullscreenchange', () => { $('plein').textContent = document.fullscreenElement ? 'Quitter le plein écran' : 'Plein écran'; });
nouvelle(0);
}
