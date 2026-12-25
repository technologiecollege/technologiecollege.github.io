// Exécution des programmes en blocs, commune à toutes les activités de programmation. Aucun affichage ici.
// Chaque activité fournit, avant ce qui l'utilise :
//   Monde     : la machine simulée (t, panne, bloc, hist, capteur(nom), avancer() d'un pas de temps) ;
//   BLOCS     : ses blocs d'action (même format que COMMUNS, avec faire(bloc, monde)) ;
//   CAPTEURS  : les informations que le programme peut lire ; VARIABLE : le nom de sa variable.
const PAS = .05;

// ---------- Écrire un programme ----------
const C = s => ({l: [{s}]});
const att = (s, m) => ({t: 'attendre', s, ...(m && {m})}), jus = c => ({t: 'jusqua', c: typeof c === 'string' ? C(c) : c}), app = nom => ({t: 'appel', nom});
const trou = (...b) => ({t: 'trou', b}), toujours = (...b) => ({t: 'toujours', b});

// nom : étiquette de la palette. texte et py : {x} est remplacé par le réglage x, {c} par la condition, {V} par la variable.
const COMMUNS = {
  attendre: {genre: 'controle', nom: 'attendre … secondes', texte: 'attendre {s} secondes', py: 'attendre({s})', champs: {s: {nom: 'Durée en secondes'}}, modele: () => att(5)},
  jusqua: {genre: 'controle', nom: 'attendre jusqu’à …', texte: 'attendre jusqu’à {c}', modele: () => jus(C(''))},
  si: {genre: 'controle', nom: 'si … alors', texte: 'si {c} alors', modele: () => ({t: 'si', c: C(''), b: []})},
  sisinon: {genre: 'controle', nom: 'si … alors … sinon', modele: () => ({t: 'si', c: C(''), b: [], e: []})},
  repeter: {genre: 'controle', nom: 'répéter … fois', texte: 'répéter {n} fois', champs: {n: {nom: 'Nombre de fois'}}, modele: () => ({t: 'repeter', n: 3, b: []})},
  repjusqua: {genre: 'controle', nom: 'répéter jusqu’à …', texte: 'répéter jusqu’à {c}', modele: () => ({t: 'repjusqua', c: C(''), b: []})},
  toujours: {genre: 'controle', nom: 'répéter indéfiniment', texte: 'répéter indéfiniment', modele: () => toujours()},
  mettre: {genre: 'variable', nom: 'mettre {V} à …', texte: 'mettre {V} à {v}', py: '{V} = {v}', champs: {v: {nom: 'Valeur'}}, modele: () => ({t: 'mettre', v: 0})},
  changer: {genre: 'variable', nom: 'ajouter … à {V}', texte: 'ajouter {v} à {V}', py: '{V} = {V} + {v}', champs: {v: {nom: 'Valeur'}}, modele: () => ({t: 'changer', v: 1})}
};
const definition = t => BLOCS[t] || COMMUNS[t];

// ---------- Exécution ----------
// Une condition : {l: [termes], op: 'et' ou 'ou'}. Un terme : {s: capteur, n: true pour NON} ou {s, o: '<' '>' '=', v: nombre}.
const terme = (x, m) => { const v = m.capteur(x.s); const r = x.o ? {'<': v < +x.v, '>': v > +x.v, '=': v === +x.v}[x.o] : v; return x.n ? !r : !!r; };
const vrai = (c, m) => c.l.length < 2 ? terme(c.l[0], m) : c.op === 'et' ? c.l.every(x => terme(x, m)) : c.l.some(x => terme(x, m));

function* executer(liste, m, prog, prof = 0) {
  if (prof > 60) { m.panne = 'Un sous-programme s’appelle lui-même sans fin.'; return; }
  for (const b of liste) {
    const ici = () => { m.bloc = b.id; };
    ici();
    switch (b.t) {
      case 'trou': yield* executer(b.b, m, prog, prof); break;
      case 'attendre': { const fin = m.t + +b.s; while (m.t < fin - 1e-6) yield; break; }
      case 'jusqua': while (!vrai(b.c, m)) yield; break;
      case 'toujours': for (;;) { yield* executer(b.b, m, prog, prof); ici(); yield; }
      case 'repeter': for (let i = 0; i < +b.n; i++) { yield* executer(b.b, m, prog, prof); ici(); yield; } break;
      case 'repjusqua': while (!vrai(b.c, m)) { yield* executer(b.b, m, prog, prof); ici(); yield; } break;
      case 'si': yield* executer(vrai(b.c, m) ? b.b : b.e || [], m, prog, prof); break;
      case 'mettre': m[VARIABLE] = +b.v; break;
      case 'changer': m[VARIABLE] += +b.v; break;
      case 'appel': yield* executer(prog.defs[b.nom], m, prog, prof + 1); break;
      default: { const suite = BLOCS[b.t].faire(b, m); if (suite) yield* suite; }
    }
    if (m.panne) return;
  }
}

// Une partie : le programme, le portail et, pour un essai, les actions prévues.
// Action : [moment, geste]. moment : un nombre de secondes, ou une fonction du monde (dans l'ordre, l'une après l'autre).
class Partie {
  constructor(prog, essai = {}) { this.m = new Monde(essai.depart); this.fil = executer(prog.main, this.m, prog); this.actions = [...(essai.actions || [])]; this.duree = essai.duree || Infinity; this.fini = false; }
  pas() {
    const m = this.m;
    while (this.actions.length) { const [q, f] = this.actions[0]; if (typeof q === 'number' ? m.t >= q - 1e-6 : q(m)) { f(m); this.actions.shift(); } else break; }
    if (!this.fini && this.fil.next().done) this.fini = true;
    m.avancer();
    return !m.panne && m.t < this.duree;
  }
}
const simuler = (prog, essai) => { const p = new Partie(prog, essai); while (p.pas()); return p.m; };

// ---------- Outils sur les programmes ----------
const enfants = b => [b.b, b.e].filter(Boolean);
const listes = prog => [prog.main, ...Object.values(prog.defs || {})];
function parcourir(prog, f) { const v = l => l.forEach(b => { f(b, l); enfants(b).forEach(v); }); listes(prog).forEach(v); }
let numero = 0;
function numeroter(prog) { parcourir(prog, b => { b.id = 'b' + ++numero; }); return prog; }
function incomplet(prog) {
  let vide = false;
  const non = v => v === '' || v === undefined;
  parcourir(prog, b => {
    if (Object.keys(definition(b.t)?.champs || {}).some(k => non(b[k]))) vide = true;
    if (b.c) for (const x of b.c.l) if (non(x.s) || 'o' in x && (non(x.o) || non(x.v))) vide = true;
  });
  return vide;
}
