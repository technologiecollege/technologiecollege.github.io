// Affichage des programmes (blocs et Python) et construction à la souris, au doigt ou au clavier.
const LISTES = {
  moteur: [['ouvrir', 'ouvrir'], ['fermer', 'fermer'], ['arreter', 'arrêter']],
  feu: [['clignoter', 'faire clignoter'], ['eteindre', 'éteindre']],
  lampe: [['allumer', 'allumer'], ['eteindre', 'éteindre']],
  alarme: [['allumer', 'faire sonner'], ['eteindre', 'arrêter']]
};
const NOMS = {moteur: 'moteur :', feu: 'feu :', lampe: 'lampe :', alarme: 'alarme :'};
const GENRE = {moteur: 'action', feu: 'action', lampe: 'action', alarme: 'action', attendre: 'controle', jusqua: 'controle', si: 'controle', repeter: 'controle', repjusqua: 'controle', toujours: 'controle', chrono0: 'capteur', mettre: 'variable', changer: 'variable', appel: 'sousprog'};
const MODELES = {
  moteur: () => mot('ouvrir'), feu: () => feu('clignoter'), lampe: () => lampe('allumer'), alarme: () => alarme('allumer'),
  attendre: () => att(5), jusqua: () => jus(C('')), si: () => ({t: 'si', c: C(''), b: []}), sisinon: () => ({t: 'si', c: C(''), b: [], e: []}),
  repeter: () => ({t: 'repeter', n: 3, b: []}), repjusqua: () => ({t: 'repjusqua', c: C(''), b: []}), chrono0: () => ({t: 'chrono0'}),
  mettre: () => ({t: 'mettre', v: 0}), changer: () => ({t: 'changer', v: 1}), Ouvrir: () => app('Ouvrir'), Fermer: () => app('Fermer')
};
const ETIQUETTES = {moteur: 'moteur', feu: 'feu', lampe: 'lampe', alarme: 'alarme', attendre: 'attendre … secondes', jusqua: 'attendre jusqu’à …', si: 'si … alors', sisinon: 'si … alors … sinon', repeter: 'répéter … fois', repjusqua: 'répéter jusqu’à …', chrono0: 'chronomètre à zéro', mettre: 'mettre erreurs à …', changer: 'ajouter … à erreurs', Ouvrir: 'Ouvrir', Fermer: 'Fermer'};
const GENRE_PALETTE = k => GENRE[k === 'sisinon' ? 'si' : k] || 'sousprog';

// ---------- Réglages ----------
// data-r : bloc, puis chemin de la valeur dans le bloc (exemple : b12 c.l.0.s).
const choix = (b, chemin, v, options, nom) => `<select id="r-${b.id}-${chemin.replace(/\./g, '-')}" data-r="${b.id} ${chemin}" aria-label="${nom}" class="${v === '' ? 'vide' : ''}">${v === '' ? '<option value="" selected>?</option>' : ''}${options.map(([k, t]) => `<option value="${k}" ${String(k) === String(v) ? 'selected' : ''}>${t}</option>`).join('')}</select>`;
const nombre = (b, chemin, v, nom) => `<input id="r-${b.id}-${chemin.replace(/\./g, '-')}" data-r="${b.id} ${chemin}" type="number" min="0" max="9999" step="any" value="${v}" aria-label="${nom}" class="${v === '' ? 'vide' : ''}" style="width:${Math.max(3, String(v).length) + 2.6}ch">`;
const texteFixe = t => `<b class="val">${t}</b>`;

function condition(b, libre, capteurs) {
  const c = b.c;
  const ops = [['et', 'et'], ['ou', 'ou']];
  return `<span class="cond">${c.l.map((x, i) => {
    const mod = libre || c.m, chiffres = mod || x.m, k = `c.l.${i}`;
    const lien = i ? (mod ? choix(b, 'c.op', c.op, ops, 'Opérateur') : `<b class="op">${c.op}</b>`) : '';
    const non = mod && !c.fixe ? choix(b, k + '.n', x.n ? 1 : 0, [[0, '–'], [1, 'NON']], 'Inverser la condition') : x.n ? '<b class="op">NON</b>' : '';
    const s = mod ? choix(b, k + '.s', x.s, capteurs.map(q => [q, CAPTEURS[q].nom]), 'Information à tester') : `<span class="info">${CAPTEURS[x.s].nom}</span>`;
    const cmp = 'o' in x ? (mod ? choix(b, k + '.o', x.o, [['<', '<'], ['>', '>'], ['=', '=']], 'Comparaison') : `<b class="op">${{'<': '&lt;', '>': '&gt;', '=': '='}[x.o]}</b>`) + (chiffres ? nombre(b, k + '.v', x.v, 'Nombre') : texteFixe(x.v)) + (CAPTEURS[x.s].unite || '') : '';
    return lien + `<span class="terme">${non}${s}${cmp}</span>`;
  }).join('')}${libre ? `${c.l.length < 3 ? `<button class="mini" data-plus="${b.id}" aria-label="Ajouter une condition" title="Ajouter une condition">+</button>` : ''}${c.l.length > 1 ? `<button class="mini" data-moins="${b.id}" aria-label="Enlever la dernière condition" title="Enlever la dernière condition">−</button>` : ''}` : ''}</span>`;
}

function ligne(b, libre, capteurs) {
  const m = libre || b.m, L = LISTES[b.t];
  if (L) return `${NOMS[b.t]} ${m ? choix(b, 'v', b.v, L, 'Ordre') : texteFixe(L.find(x => x[0] === b.v)[1])}`;
  switch (b.t) {
    case 'attendre': return `attendre ${m ? nombre(b, 's', b.s, 'Durée en secondes') : texteFixe(b.s)} secondes`;
    case 'jusqua': return 'attendre jusqu’à ' + condition(b, libre, capteurs);
    case 'si': return `si ${condition(b, libre, capteurs)} alors`;
    case 'repeter': return `répéter ${m ? nombre(b, 'n', b.n, 'Nombre de fois') : texteFixe(b.n)} fois`;
    case 'repjusqua': return 'répéter jusqu’à ' + condition(b, libre, capteurs);
    case 'toujours': return 'répéter indéfiniment';
    case 'chrono0': return 'remettre le chronomètre à zéro';
    case 'mettre': return `mettre ${texteFixe('erreurs')} à ${m ? nombre(b, 'v', b.v, 'Valeur') : texteFixe(b.v)}`;
    case 'changer': return `ajouter ${m ? nombre(b, 'v', b.v, 'Valeur') : texteFixe(b.v)} à ${texteFixe('erreurs')}`;
    case 'appel': return b.nom;
  }
}

// o : {capteurs, curseur, fige}. fige : programme seulement affiché, sans zone à remplir.
function htmlListe(l, cle, libre, o) {
  const ins = i => libre && !o.fige ? `<button class="ins ${o.curseur === cle + ' ' + i ? 'ici' : ''} ${l.length ? '' : 'seul'}" data-ins="${cle} ${i}" aria-label="Insérer ici">${l.length ? '' : 'Ajoute un bloc ici'}</button>` : '';
  return ins(0) + l.map((b, i) => htmlBloc(b, libre, o) + ins(i + 1)).join('');
}
function htmlBloc(b, libre, o) {
  if (b.t === 'trou') return `<div class="zone">${htmlListe(b.b, b.id + ' b', true, o)}</div>`;
  const outils = libre && !o.fige ? `<button class="mini sup" data-sup="${b.id}" aria-label="Supprimer ce bloc" title="Supprimer ce bloc">×</button>` : '';
  const poignee = libre && !o.fige ? '<span class="poignee" aria-hidden="true"></span>' : '';
  const tete = `<div class="ligne">${poignee}<span class="mots">${ligne(b, libre && !o.fige, o.capteurs)}</span>${outils}</div>`;
  const cl = `bloc g-${GENRE[b.t]} ${libre && !o.fige ? 'libre' : ''}`;
  if (!b.b) return `<div class="${cl}" data-bloc="${b.id}">${tete}</div>`;
  return `<div class="${cl} c" data-bloc="${b.id}">${tete}<div class="dedans">${htmlListe(b.b, b.id + ' b', libre, o)}</div>${b.e ? `<div class="ligne">sinon</div><div class="dedans">${htmlListe(b.e, b.id + ' e', libre, o)}</div>` : ''}<div class="pied"></div></div>`;
}
function htmlProgramme(prog, o) {
  const p = `<div class="pile"><div class="chapeau">quand la carte démarre</div>${htmlListe(prog.main, 'main', false, o)}</div>`;
  const d = Object.entries(prog.defs || {}).map(([n, l]) => `<div class="pile"><div class="chapeau def">définir ${n}</div>${htmlListe(l, 'def', false, o)}</div>`);
  return `<div class="programme-blocs">${p}${d.length ? `<div class="defs">${d.join('')}</div>` : ''}</div>`;
}

// ---------- Python ----------
function python(prog, capteurs, modifiable) {
  const s = t => `<i class="t">"${t}"</i>`, k = t => `<b class="k">${t}</b>`;
  const out = [], sortir = (n, t, id) => out.push(`<div class="py" ${id ? `data-bloc="${id}"` : ''} style="padding-left:${n * 2.4 + .6}em">${t}</div>`);
  const cond = b => b.c.l.map((x, i) => {
    const mod = modifiable && b.c.m, q = `c.l.${i}`;
    const lu = mod ? choix(b, q + '.s', x.s, capteurs.map(z => [z, CAPTEURS[z].py]), 'Information à tester') : x.s ? CAPTEURS[x.s].py : '?';
    const cmp = 'o' in x ? ' ' + (modifiable && x.m ? choix(b, q + '.o', x.o, [['<', '<'], ['>', '>'], ['=', '==']], 'Comparaison') + ' ' + nombre(b, q + '.v', x.v, 'Nombre') : `${{'<': '&lt;', '>': '&gt;', '=': '=='}[x.o] || '?'} ${x.v}`) : '';
    return (i ? ` ${k(b.c.op === 'et' ? 'and' : 'or')} ` : '') + (x.n ? k('not') + ' ' : '') + lu + cmp;
  }).join('');
  // « jusqu'à » devient « tant que non ».
  const contraire = b => k('not') + ' ' + (b.c.l.length > 1 || 'o' in b.c.l[0] || b.c.l[0].n ? `(${cond(b)})` : cond(b));
  const liste = (l, n) => { const avant = out.length; for (const b of l) bloc(b, n); if (out.length === avant) sortir(n, k('pass')); };
  const bloc = (b, n) => {
    const val = () => modifiable && b.m ? choix(b, 'v', b.v, LISTES[b.t].map(([x]) => [x, `"${x}"`]), 'Ordre') : s(b.v);
    switch (b.t) {
      case 'trou': b.b.forEach(x => bloc(x, n)); break;
      case 'moteur': case 'feu': case 'lampe': case 'alarme': sortir(n, `${b.t}(${val()})`, b.id); break;
      case 'attendre': sortir(n, `attendre(${b.s})`, b.id); break;
      case 'jusqua': sortir(n, `${k('while')} ${contraire(b)}:`, b.id); sortir(n + 1, k('pass')); break;
      case 'toujours': sortir(n, `${k('while')} ${k('True')}:`, b.id); liste(b.b, n + 1); break;
      case 'repeter': sortir(n, `${k('for')} i ${k('in')} range(${b.n}):`, b.id); liste(b.b, n + 1); break;
      case 'repjusqua': sortir(n, `${k('while')} ${contraire(b)}:`, b.id); liste(b.b, n + 1); break;
      case 'si': sortir(n, `${k('if')} ${cond(b)}:`, b.id); liste(b.b, n + 1); if (b.e) { sortir(n, k('else') + ':'); liste(b.e, n + 1); } break;
      case 'chrono0': sortir(n, 'chronometre_a_zero()', b.id); break;
      case 'mettre': sortir(n, `erreurs = ${b.v}`, b.id); break;
      case 'changer': sortir(n, `erreurs = erreurs + ${b.v}`, b.id); break;
      case 'appel': sortir(n, b.nom.toLowerCase() + '()', b.id); break;
    }
  };
  let compte = false; const modifient = {};
  parcourir(prog, b => { if (b.t === 'mettre' || b.t === 'changer' || b.c?.l.some(x => x.s === 'erreurs')) compte = true; });
  for (const [n, l] of Object.entries(prog.defs || {})) parcourir({main: l}, b => { if (b.t === 'mettre' || b.t === 'changer') modifient[n] = 1; });
  if (compte) { sortir(0, 'erreurs = 0'); sortir(0, '&nbsp;'); }
  for (const [n, l] of Object.entries(prog.defs || {})) { sortir(0, `${k('def')} ${n.toLowerCase()}():`); if (modifient[n]) sortir(1, k('global') + ' erreurs'); liste(l, 1); sortir(0, '&nbsp;'); }
  liste(prog.main, 0);
  return `<div class="python scroll" translate="no">${out.join('')}</div>`;
}

// ---------- Modifier un programme ----------
const trouver = (prog, id) => { let r = null; parcourir(prog, (b, l) => { if (b.id === id) r = {b, l, i: l.indexOf(b)}; }); return r; };
const listeDe = (prog, cle) => { const [id, k] = cle.split(' '); return trouver(prog, id)?.b[k]; };
function regler(prog, r, v) {
  const [id, chemin] = r.split(' '), b = trouver(prog, id).b, k = chemin.split('.'), fin = k.pop();
  let o = b; for (const x of k) o = o[x];
  if (fin === 'n' && k.length) { if (+v) o.n = true; else delete o.n; }
  else if (fin === 's' && k.length) {
    const avant = CAPTEURS[o.s]?.nombre, d = CAPTEURS[v]?.nombre;
    o.s = v;
    // Un nombre se compare, un signal est vrai ou faux.
    if (d === undefined) { delete o.o; delete o.v; } else if (avant !== d) { o.o = v === 'lumiere' ? '<' : v === 'chrono' ? '>' : '='; o.v = d; }
  }
  else if (['v', 's', 'n'].includes(fin) && !LISTES[b.t]) o[fin] = v === '' ? '' : Math.max(0, +v || 0);
  else o[fin] = v;
}
function premierVide(prog) {
  let r = null;
  parcourir(prog, b => { if (b.t === 'trou' && !b.b.length && !r) r = b.id + ' b 0'; });
  if (!r) parcourir(prog, b => { if (b.t === 'trou' && !r) r = `${b.id} b ${b.b.length}`; });
  return r;
}
