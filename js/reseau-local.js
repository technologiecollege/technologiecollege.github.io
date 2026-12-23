// Simulation « Le réseau local » : missions, plan interactif, réglages et bilan.
{
const $ = i => document.getElementById(i);
const ech = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const app = (id, type, nom, ip, x, y) => ({id, type, nom, ip, x, y});
const SW = app('sw', 'commutateur', 'Commutateur', '', .5, .5);
const P = (n, ip, x = [.18, .5, .82][n - 1], y = .17) => app('p' + n, 'poste', 'Poste ' + n, ip, x, y);

// Un objectif est soit un message à faire passer {de, vers}, soit une condition {si}.
const MISSIONS = [
  {titre: 'Relier', texte: 'Deux ordinateurs ont déjà leur adresse IP, mais aucun câble n’est posé. Relie-les en passant par le commutateur.',
   aide: 'Choisis « Câbler », puis touche un appareil et un autre.',
   depart: {app: [P(1, '192.168.1.11'), P(2, '192.168.1.12', .82), {...SW, y: .66}], fils: []},
   buts: [{texte: 'Poste 1 est relié au commutateur', si: r => Moteur.filsDe(r, 'p1').some(f => f.includes('sw'))},
          {texte: 'Poste 2 est relié au commutateur', si: r => Moteur.filsDe(r, 'p2').some(f => f.includes('sw'))},
          {de: 'p1', vers: 'p2'}],
   retenir: 'Le commutateur relie les appareils d’un réseau local et transmet chaque message au bon destinataire.'},
  {titre: 'Donner une adresse', texte: 'Poste 3 vient d’arriver. Il est branché, mais personne ne lui a donné d’adresse IP. Observe celles des deux autres et règle la sienne.',
   aide: 'Choisis « Régler », puis touche Poste 3.',
   depart: {app: [P(1, '192.168.1.11'), P(2, '192.168.1.12'), P(3, ''), {...SW, y: .66}], fils: [['p1', 'sw'], ['p2', 'sw'], ['p3', 'sw']]},
   buts: [{texte: 'Poste 3 a une adresse IP', si: r => !!Moteur.trouve(r, 'p3').ip}, {de: 'p1', vers: 'p3'}, {de: 'p3', vers: 'p2'}],
   retenir: 'Dans un même réseau local, les adresses IP commencent par les mêmes nombres (ici 192.168.1). Le dernier nombre est propre à chaque appareil.'},
  {titre: 'Ajouter un objet', texte: 'Le collège a reçu une imprimante réseau. Branche-la et donne-lui une adresse IP fixe pour que les trois postes puissent imprimer.',
   aide: 'L’adresse doit appartenir au réseau de la salle et ne pas être déjà prise.',
   depart: {app: [P(1, '192.168.1.11'), P(2, '192.168.1.12'), P(3, '192.168.1.13'), SW, app('imp', 'imprimante', 'Imprimante', '', .5, .82)], fils: [['p1', 'sw'], ['p2', 'sw'], ['p3', 'sw']]},
   buts: [{texte: 'L’imprimante est branchée', si: r => Moteur.filsDe(r, 'imp').length > 0}, {texte: 'L’imprimante a une adresse IP', si: r => !!Moteur.trouve(r, 'imp').ip},
          {de: 'p1', vers: 'imp'}, {de: 'p2', vers: 'imp'}, {de: 'p3', vers: 'imp'}],
   retenir: 'Pour ajouter un objet connecté : une liaison, puis une adresse IP fixe, dans le bon réseau et encore libre.'},
  {titre: 'Dépanner', texte: 'Plus rien ne marche dans la salle. Plusieurs pannes se cachent dans ce réseau. Envoie des messages pour les trouver, puis répare.',
   aide: 'Teste un appareil à la fois et compare les adresses IP.',
   depart: {app: [P(1, '192.168.1.11'), P(2, '192.168.1.11'), P(3, '192.168.2.13'), SW, app('imp', 'imprimante', 'Imprimante', '192.168.1.20', .25, .82), app('cam', 'camera', 'Caméra', '192.168.1.30', .75, .82)],
     fils: [['p1', 'sw'], ['p2', 'sw'], ['p3', 'sw'], ['imp', 'sw']]},
   buts: [{de: 'p1', vers: 'p2'}, {de: 'p1', vers: 'p3'}, {de: 'p1', vers: 'imp'}, {de: 'p1', vers: 'cam'}],
   retenir: 'Pour dépanner, vérifie dans l’ordre : le câble, l’adresse IP, le bon réseau, puis l’absence de doublon.'}
];
const LIBRE = {titre: 'Réseau libre', texte: 'Construis ton propre réseau. Ajoute des appareils, déplace-les, branche-les et vérifie qu’ils communiquent.',
  aide: 'Neuf appareils au maximum.', libre: true, buts: [],
  depart: {app: [P(1, '192.168.1.11', .18), P(2, '192.168.1.12', .82), {...SW}], fils: [['p1', 'sw'], ['p2', 'sw']]}};
const TOUTES = [...MISSIONS, LIBRE], BILAN = TOUTES.length;
const TYPES = {poste: 'Poste', imprimante: 'Imprimante', camera: 'Caméra', commutateur: 'Commutateur'};
const OUTILS = {regler: 'Régler', cable: 'Câbler', message: 'Envoyer un message'};

const copie = x => JSON.parse(JSON.stringify(x));
const neuf = i => ({r: copie(TOUTES[i].depart), avant: [], passes: [], essais: 0, indices: 0, fini: false});
const depart = () => ({v: 1, m: 0, e: TOUTES.map((_, i) => neuf(i))});
const CLE = 'techno-reseau-local';
let S = depart();
try { const x = JSON.parse(sessionStorage.getItem(CLE)); if (x && x.v === 1 && x.e.length === TOUTES.length) S = x; } catch {}
const garder = () => { try { sessionStorage.setItem(CLE, JSON.stringify(S)); } catch {} };

let outil = 'regler', choisi = null, source = null, retour = null, erreurIP = '', saisie = null, anim = 0;
const E = () => S.e[S.m], M = () => TOUTES[S.m], nom = id => Moteur.trouve(E().r, id).nom;
const memoriser = () => { const e = E(); e.avant.push(copie(e.r)); if (e.avant.length > 40) e.avant.shift(); };
const atteint = b => b.si ? b.si(E().r) : E().passes.includes(b.de + '>' + b.vers) && Moteur.envoyer(E().r, b.de, b.vers).ok;
const dire = (texte, genre = '', cause = '') => { retour = {texte, genre, cause, vu: false}; };

function verifier() {
  const e = E();
  if (!M().libre && !e.fini && M().buts.every(atteint)) e.fini = true;
}
function maj() { verifier(); garder(); dessiner(); }

// ---------- Plan ----------
const taille = () => { const b = $('scene').getBoundingClientRect(); return [b.width || 600, b.height || 460]; };
const echelle = () => Math.min(1.35, Math.max(.95, taille()[0] / 480));
const pos = a => { const [l, h] = taille(), k = echelle(); return [Math.min(l - 50 * k, Math.max(50 * k, a.x * l)), Math.min(h - 78 * k, Math.max(42 * k, a.y * h))]; };
const courbe = (a, b) => { const [x1, y1] = pos(a), [x2, y2] = pos(b), c = 18 + Math.abs(x2 - x1) * .08; return {d: `M${x1} ${y1}Q${(x1 + x2) / 2} ${(y1 + y2) / 2 + c} ${x2} ${y2}`, mx: (x1 + x2) / 2, my: (y1 + y2) / 2 + c / 2}; };

function scene() {
  const r = E().r, k = echelle(), foyer = document.activeElement?.closest?.('.app')?.dataset.id;
  $('scene').classList.toggle('mode-cable', outil === 'cable');
  $('scene').innerHTML = r.fils.map(([a, b], i) => {
    const c = courbe(Moteur.trouve(r, a), Moteur.trouve(r, b));
    return `<g class="cable-g"><path class="cable-ombre" d="${c.d}" transform="translate(0 5)"/><path class="cable" d="${c.d}"/><path class="cable-prise" data-fil="${i}" d="${c.d}"/></g>`;
  }).join('') + r.app.map(a => {
    const [x, y] = pos(a), actif = a.id === (outil === 'regler' ? choisi : source), sw = a.type === 'commutateur';
    const sous = sw ? `${Moteur.filsDe(r, a.id).length} sur 8 prises` : a.ip || 'pas d’adresse';
    return `<g class="app ${actif ? 'choisi' : ''}" data-id="${a.id}" tabindex="0" role="button" aria-pressed="${actif}" aria-label="${ech(a.nom)}, ${sous}" transform="translate(${x} ${y}) scale(${k})">
      <rect class="halo" x="-50" y="-40" width="100" height="114" rx="14"/>${DESSINS[a.type]}
      <rect x="-49" y="35" width="98" height="37" rx="8" fill="#14183d"/>
      <text y="50" font-size="13" font-weight="600">${ech(a.nom)}</text><text y="66" font-size="13" ${a.ip || sw ? '' : 'style="fill:#ffd137"'}>${sous}</text></g>`;
  }).join('') + (outil === 'cable' ? r.fils.map(([a, b]) => { const c = courbe(Moteur.trouve(r, a), Moteur.trouve(r, b)); return `<g class="croix" transform="translate(${c.mx} ${c.my})"><circle r="11" fill="#ff6b4a"/><path d="M-4-4l8 8M4-4l-8 8" stroke="#14183d" stroke-width="3" stroke-linecap="round"/></g>`; }).join('') : '');
  if (foyer) $('scene').querySelector(`[data-id="${foyer}"]`)?.focus({preventScroll: true});
}

// ---------- Panneaux ----------
function dessiner() {
  $('missions').innerHTML = [...TOUTES.map((m, i) => (i < MISSIONS.length ? `${i + 1}. ` : '') + m.titre + (S.e[i].fini ? ' ✓' : '')), 'Bilan']
    .map((t, i) => `<button data-m="${i}" ${i === S.m ? 'aria-current="step"' : ''}>${t}</button>`).join('');
  const nav = $('missions'), on = nav.querySelector('[aria-current]');
  nav.scrollLeft = on.offsetLeft - nav.offsetLeft - (nav.clientWidth - on.offsetWidth) / 2;
  $('jeu').hidden = S.m === BILAN; $('bilan').hidden = S.m !== BILAN;
  if (S.m === BILAN) return bilan();
  const m = M(), e = E();
  $('consigne').innerHTML = `<h2>${m.titre}</h2><p>${m.texte}</p>` +
    (m.buts.length ? `<ul>${m.buts.map(b => { const ok = atteint(b); return `<li class="${ok ? 'ok' : ''}">${b.texte || `${nom(b.de)} vers ${nom(b.vers)} : message reçu`}${ok ? '<span hidden> (fait)</span>' : ''}</li>`; }).join('')}</ul>` : '') +
    (e.fini && m.buts.every(atteint) ? `<div class="reussi"><h3>Mission réussie</h3><p>${m.retenir}</p><button class="bouton" data-m="${S.m + 1 < MISSIONS.length ? S.m + 1 : BILAN}">${S.m + 1 < MISSIONS.length ? 'Mission suivante' : 'Voir le bilan'}</button></div>` : `<p class="aide">${m.aide}</p>`);
  $('outils').innerHTML = Object.entries(OUTILS).map(([k, t]) => `<button data-outil="${k}" aria-pressed="${k === outil}">${t}</button>`).join('');
  $('actions').innerHTML = `<button class="lien" data-act="annuler" ${e.avant.length ? '' : 'disabled'}>Annuler la dernière action</button><button class="lien" data-act="recommencer">Recommencer la mission</button>`;
  $('retour').innerHTML = retour ? `<div><b class="${retour.genre}">${ech(retour.texte)}</b></div>${retour.cause ? retour.vu ? `<p>${ech(retour.cause)}</p>` : '<div><button class="lien" data-act="cause">Comprendre la panne (compte comme un indice)</button></div>' : ''}`
    : {regler: 'Touche un appareil pour voir ses réglages.', cable: source ? `Touche l’appareil à relier à ${ech(nom(source))}.` : 'Touche deux appareils pour les relier. Touche un câble pour l’enlever.', message: source ? `Touche le destinataire du message de ${ech(nom(source))}.` : 'Touche l’expéditeur, puis le destinataire.'}[outil];
  scene(); reglages();
}

function reglages() {
  const r = E().r, a = choisi && Moteur.trouve(r, choisi), z = $('reglages');
  let h = '';
  if (!a) h = '<h3>Réglages</h3><p class="aide">Avec l’outil « Régler », touche un appareil du plan. Ses réglages s’affichent ici.</p>';
  else {
    h = `<h3>${ech(a.nom)}</h3>`;
    h += a.type === 'commutateur' ? '<p>Le commutateur relie les appareils entre eux. Dans cette simulation, il n’a pas besoin d’adresse IP.</p>'
      : `<form id="form-ip"><label for="champ-ip">Adresse IP<input id="champ-ip" type="text" inputmode="text" autocomplete="off" spellcheck="false" placeholder="192.168.…" aria-describedby="err-ip" ${erreurIP ? 'aria-invalid="true"' : ''}></label><p class="erreur" id="err-ip" role="alert">${erreurIP}</p><button class="bouton">Valider l’adresse</button></form>
        <dl><dt>Masque de sous-réseau</dt><dd>255.255.255.0</dd></dl><p class="aide">Avec ce masque, les trois premiers nombres désignent le réseau et le dernier désigne l’appareil.</p>`;
    const f = r.fils.map((x, i) => [x, i]).filter(([x]) => x.includes(a.id));
    h += f.length ? `<ul class="fils">${f.map(([x, i]) => `<li>Câble vers ${ech(nom(x[0] === a.id ? x[1] : x[0]))}<button class="lien" data-debrancher="${i}">Débrancher</button></li>`).join('')}</ul>` : '<p>Aucun câble branché.</p>';
    if (M().libre) h += `<button class="lien" data-act="retirer">Retirer ${ech(a.nom)}</button>`;
  }
  if (M().libre) h += `<h3>Ajouter</h3><div class="ajout">${Object.entries(TYPES).map(([k, t]) => `<button class="bouton contour" data-ajout="${k}" ${r.app.length >= 9 ? 'disabled' : ''}>${t}</button>`).join('')}</div>`;
  z.innerHTML = h;
  if ($('champ-ip')) $('champ-ip').value = saisie ?? a.ip;
}

function bilan() {
  const n = MISSIONS.filter((_, i) => S.e[i].fini).length;
  const pl = (x, t) => `${x} ${t}${x > 1 ? 's' : ''}`;
  $('bilan').innerHTML = `<h2>Bilan</h2><p class="score">${n} mission${n > 1 ? 's' : ''} sur ${MISSIONS.length}</p>
    <ul>${MISSIONS.map((m, i) => { const e = S.e[i]; return `<li><strong>${i + 1}. ${m.titre}</strong><span>${e.fini ? 'Réussie' : 'À terminer'}, ${pl(e.essais, 'message')} de test, ${pl(e.indices, 'indice')}</span>${e.fini ? `<span style="grid-column:1/-1">${m.retenir}</span>` : ''}</li>`; }).join('')}</ul>
    <p>${n === MISSIONS.length ? 'Montre cet écran à ton professeur, ou fais-en une capture pour la déposer sur Moodle.' : 'Tu peux revenir sur une mission à terminer avec les boutons du haut.'}</p>
    <div class="rang"><button class="bouton" data-m="${n === MISSIONS.length ? MISSIONS.length : S.e.findIndex(e => !e.fini)}">${n === MISSIONS.length ? 'Essayer le réseau libre' : 'Continuer les missions'}</button><button class="bouton contour" data-act="zero">Tout effacer pour un autre élève</button></div>`;
}

// ---------- Actions ----------
function poserCable(a, b) {
  source = null;
  const essai = copie(E().r), err = Moteur.brancher(essai, a, b);
  if (err) dire(err, 'non'); else { memoriser(); E().r = essai; dire(`Câble posé entre ${nom(a)} et ${nom(b)}.`); }
  maj();
}
function enlever(i) {
  memoriser(); const [f] = E().r.fils.splice(i, 1); dire(`Câble enlevé entre ${nom(f[0])} et ${nom(f[1])}.`); maj();
}
function message(a, b) {
  source = null;
  const e = E(), x = Moteur.envoyer(e.r, a, b);
  e.essais++;
  dire(`Message de ${nom(a)} à ${nom(b)}…`); maj();
  animer(x, () => {
    if (x.ok && !e.passes.includes(a + '>' + b)) e.passes.push(a + '>' + b);
    dire(x.constat, x.ok ? 'ok' : 'non', x.cause); maj();
  });
}
function animer(x, fin) {
  const jeton = ++anim, r = E().r, k = echelle();
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return fin();
  const pts = x.chemin.map(id => Moteur.trouve(r, id)), aller = [];
  for (let i = 1; i < pts.length; i++) {
    const inv = !r.fils.some(f => f[0] === pts[i - 1].id && f[1] === pts[i].id);
    const p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', inv ? courbe(pts[i], pts[i - 1]).d : courbe(pts[i - 1], pts[i]).d);
    aller.push({p, inv, l: p.getTotalLength()});
  }
  const trajet = x.ok ? [...aller, ...[...aller].reverse().map(s => ({...s, inv: !s.inv}))] : aller;
  const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  g.innerHTML = DESSINS.enveloppe; g.style.pointerEvents = 'none'; $('scene').append(g);
  const duree = Math.max(500, trajet.length * 480), t0 = performance.now(), [sx, sy] = pos(pts[0]);
  const pas = t => {
    if (jeton !== anim) return;
    const u = Math.min(1, Math.max(0, (t - t0) / duree));
    if (!g.isConnected) $('scene').append(g);
    let px = sx, py = sy;
    if (trajet.length) { const i = Math.min(trajet.length - 1, Math.floor(u * trajet.length)), s = trajet[i], v = u * trajet.length - i, q = s.p.getPointAtLength(s.l * (s.inv ? 1 - v : v)); px = q.x; py = q.y; }
    else px += Math.sin(u * 25) * 7 * (1 - u);
    g.setAttribute('transform', `translate(${px} ${py}) scale(${k})`);
    if (u < 1) requestAnimationFrame(pas); else { g.remove(); fin(); }
  };
  requestAnimationFrame(pas);
}
function toucher(id) {
  anim++;
  if (outil === 'regler') { choisi = id; saisie = null; erreurIP = ''; retour = null; dessiner(); if (matchMedia('(max-width:1080px)').matches) $('reglages').scrollIntoView({block: 'nearest'}); return; }
  if (outil === 'message' && Moteur.trouve(E().r, id).type === 'commutateur') { dire('Le commutateur transmet les messages. Choisis un poste, une imprimante ou une caméra.'); return dessiner(); }
  if (!source) { source = id; retour = null; return dessiner(); }
  if (source === id) { source = null; retour = null; return dessiner(); }
  (outil === 'cable' ? poserCable : message)(source, id);
}
function allerA(i) { anim++; S.m = i; outil = i === 0 ? 'cable' : i === 1 ? 'regler' : i === 3 ? 'message' : 'regler'; choisi = source = retour = saisie = null; erreurIP = ''; garder(); dessiner(); }

const ACTES = {
  annuler() { E().r = E().avant.pop(); if (choisi && !Moteur.trouve(E().r, choisi)) choisi = null; source = retour = saisie = null; erreurIP = ''; maj(); },
  recommencer() { const {essais, indices, fini} = E(); S.e[S.m] = {...neuf(S.m), essais, indices, fini}; allerA(S.m); },
  cause() { retour.vu = true; if (!M().libre) E().indices++; garder(); dessiner(); },
  retirer() { memoriser(); const r = E().r; r.app = r.app.filter(a => a.id !== choisi); r.fils = r.fils.filter(f => !f.includes(choisi)); choisi = source = retour = null; maj(); },
  zero() { S = depart(); allerA(0); }
};
function ajouter(type) {
  memoriser(); const r = E().r;
  let n = 1; while (r.app.some(a => a.nom === `${TYPES[type]} ${n}`)) n++;
  // Première place libre sur une grille de 3 x 3.
  const places = [.17, .5, .82].flatMap(y => [.18, .5, .82].map(x => [x, y]));
  const ecart = ([x, y]) => Math.min(...r.app.map(a => Math.hypot(a.x - x, (a.y - y) * 1.3)));
  const [x, y] = places.sort((a, b) => ecart(b) - ecart(a))[0];
  const id = type + Date.now().toString(36);
  r.app.push(app(id, type, `${TYPES[type]} ${n}`, '', x, y)); choisi = id; outil = 'regler'; source = retour = saisie = null; erreurIP = ''; maj();
}

$('vue-reseau').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset;
  if (d.act || d.debrancher || d.ajout || d.outil) anim++;
  if (d.m) { allerA(+d.m); if (scrollY > 200) $('missions').scrollIntoView(); }
  else if (d.outil) { outil = d.outil; source = retour = null; dessiner(); $('outils').querySelector(`[data-outil="${outil}"]`).focus({preventScroll: true}); }
  else if (d.act) ACTES[d.act]();
  else if (d.debrancher) enlever(+d.debrancher);
  else if (d.ajout) ajouter(d.ajout);
});
$('reglages').addEventListener('input', e => { if (e.target.id === 'champ-ip') saisie = e.target.value; });
$('reglages').addEventListener('submit', e => {
  e.preventDefault(); anim++;
  const {ip, erreur} = Moteur.lireIP($('champ-ip').value);
  if (erreur) { erreurIP = erreur; dessiner(); $('champ-ip').focus(); return; }
  erreurIP = ''; saisie = null; memoriser(); const a = Moteur.trouve(E().r, choisi); a.ip = ip;
  dire(ip ? `${a.nom} a maintenant l’adresse ${ip}.` : `${a.nom} n’a plus d’adresse IP.`); maj();
});

// Souris, doigt et stylet : toucher, tirer un câble, ou déplacer un appareil.
let geste = null;
const point = e => { const b = $('scene').getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
$('scene').addEventListener('pointerdown', e => {
  if (e.button) return;
  const f = e.target.closest('[data-fil]'), a = e.target.closest('.app');
  if (a) { geste = {id: a.dataset.id, d: point(e), bouge: false}; $('scene').setPointerCapture(e.pointerId); }
  else if (f && outil === 'cable') geste = {fil: +f.dataset.fil};
});
$('scene').addEventListener('pointermove', e => {
  if (!geste?.id) return;
  const [x, y] = point(e), [l, h] = taille();
  if (!geste.bouge && Math.hypot(x - geste.d[0], y - geste.d[1]) < 8) return;
  const a = Moteur.trouve(E().r, geste.id);
  if (!geste.bouge) { geste.bouge = true; anim++; if (outil !== 'cable') memoriser(); }
  if (outil === 'cable') {
    let t = $('scene').querySelector('.provisoire');
    if (!t) { t = document.createElementNS('http://www.w3.org/2000/svg', 'line'); t.setAttribute('class', 'provisoire'); $('scene').append(t); }
    const [x1, y1] = pos(a); for (const [k, v] of Object.entries({x1, y1, x2: x, y2: y})) t.setAttribute(k, v);
  } else { a.x = Math.min(1, Math.max(0, x / l)); a.y = Math.min(1, Math.max(0, y / h)); scene(); }
});
$('scene').addEventListener('pointerup', e => {
  const g = geste; geste = null; if (!g) return;
  if (g.fil !== undefined) return enlever(g.fil);
  if (!g.bouge) return toucher(g.id);
  if (outil !== 'cable') return maj();
  const but = document.elementFromPoint(e.clientX, e.clientY)?.closest?.('.app')?.dataset.id;
  if (but && but !== g.id) poserCable(g.id, but); else dessiner();
});
$('scene').addEventListener('pointercancel', () => { geste = null; dessiner(); });
$('scene').addEventListener('keydown', e => { const a = e.target.closest('.app'); if (a && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); toucher(a.dataset.id); } });
$('plein').addEventListener('click', async () => { try { if (document.fullscreenElement) await document.exitFullscreen(); else await $('vue-reseau').requestFullscreen(); } catch { $('plein').textContent = 'Plein écran indisponible ici'; $('plein').disabled = true; } });
document.addEventListener('fullscreenchange', () => $('plein').textContent = document.fullscreenElement ? 'Quitter le plein écran' : 'Plein écran');
const mesure = new ResizeObserver(() => { if (S.m !== BILAN && !$('vue-reseau').hidden && !geste) scene(); });
mesure.observe($('plan'));

let ouvert = false;
window.reseauVisible = () => { if (!ouvert) { ouvert = true; allerA(S.m); } else dessiner(); };
}
