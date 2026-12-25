// Le portail simulé et l'exécution des programmes en blocs. Aucun affichage ici : les essais automatiques s'en servent aussi.
// Temps en secondes, position du portail de 0 (fermé) à 100 (ouvert).
const PAS = .05, COURSE = 6;

// Ce qui peut passer. d : profondeur (0 = cour, 1 = portail, 2 = rue). besoin : ouverture nécessaire. demi : place occupée autour du portail.
const PASSANTS = {
  voiture: {nom: 'la voiture', x: 430, large: 95, vitesse: .3, besoin: 95, demi: .22},
  poussette: {nom: 'la personne avec la poussette', x: 430, large: 45, vitesse: .075, besoin: 95, demi: .12},
  pieton: {nom: 'le piéton', x: 318, large: 26, vitesse: .16, besoin: 30, demi: .08},
  velo: {nom: 'le vélo', x: 400, large: 60, vitesse: 0, besoin: 70, demi: .1}
};
const bordPortail = pos => 250 + 3.6 * pos;

class Monde {
  constructor(depart = {}) {
    Object.assign(this, {t: 0, pos: 0, moteur: 'arreter', feu: 'eteindre', lampe: 'eteindre', alarme: 'eteindre', lum: 90, tele: -1, bpieton: -1, code: -1, codeval: 0, chrono0: 0, erreurs: 0, objets: [], sortis: [], pousse: 0, panne: '', bloc: null, hist: []}, depart);
  }
  // ----- Ce que fait l'utilisateur -----
  appuyer() { this.tele = this.t + .5; }
  appuyerPieton() { this.bpieton = this.t + .5; }
  taper(code) { this.codeval = code; this.code = this.t + .5; this.lu = null; }
  arriver(type) { if (!this.objets.some(o => o.type === type)) this.objets.push({type, d: 0, ...PASSANTS[type]}); }
  // Le vélo reste arrêté dans le passage. Refusé s'il n'y a plus la place.
  poser(duree = Infinity) {
    if (this.pos < PASSANTS.velo.besoin || this.objets.some(o => o.type === 'velo')) return false;
    this.objets.push({type: 'velo', d: 1, ...PASSANTS.velo, fin: this.t + duree}); return true;
  }
  retirer() { this.objets = this.objets.filter(o => o.type !== 'velo'); }
  // ----- Les capteurs -----
  get occupe() { return this.objets.some(o => Math.abs(o.d - 1) <= o.demi); }
  capteur(s) {
    // Un code n'est annoncé qu'une fois : sinon une seule saisie compterait plusieurs erreurs.
    if (s === 'code') { const v = this.t < this.code && (this.lu === null || this.lu === this.t); if (v) this.lu = this.t; return v; }
    return {telecommande: this.t < this.tele, pieton: this.t < this.bpieton, ouvert: this.pos >= 100, ferme: this.pos <= 0, occupe: this.occupe,
      codeval: this.codeval, lumiere: this.lum, chrono: this.t - this.chrono0, erreurs: this.erreurs}[s] ?? false;
  }
  avancer() {
    if (this.panne) return;
    const dt = PAS;
    for (const o of this.objets) {
      if (!o.vitesse) continue;
      const attend = o.d >= .45 && o.d < .8 && (this.pos < o.besoin || this.moteur === 'fermer');
      if (!attend) o.d += o.vitesse * dt;
    }
    this.sortis.push(...this.objets.filter(o => o.vitesse && o.d > 1 + o.demi && !this.sortis.includes(o.type)).map(o => o.type));
    this.objets = this.objets.filter(o => o.d < 2 && !(o.fin <= this.t));
    if (this.moteur !== 'arreter') {
      const avant = this.pos;
      this.pos = Math.min(100, Math.max(0, this.pos + (this.moteur === 'ouvrir' ? 1 : -1) * 100 * dt / COURSE));
      if (this.moteur === 'fermer') for (const o of this.objets) if (Math.abs(o.d - 1) <= o.demi && bordPortail(this.pos) <= o.x + o.large) { this.pos = avant; this.panne = `Choc : le portail a heurté ${o.nom}.`; }
      this.pousse = this.pos === avant ? this.pousse + dt : 0;
      if (this.pousse > .8 && !this.panne) this.panne = `Le moteur force : il continue à ${this.moteur} alors que le portail est en bout de course.`;
    } else this.pousse = 0;
    this.hist.push({t: this.t, pos: this.pos, moteur: this.panne ? 'arreter' : this.moteur, feu: this.feu, lampe: this.lampe, alarme: this.alarme, telecommande: this.t < this.tele, pieton: this.t < this.bpieton, code: this.t < this.code, occupe: this.occupe, ouvert: this.pos >= 100, ferme: this.pos <= 0});
    this.t += dt;
  }
}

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
      case 'moteur': case 'feu': case 'lampe': case 'alarme': if (b.v) m[b.t] = b.v; break;
      case 'attendre': { const fin = m.t + +b.s; while (m.t < fin - 1e-6) yield; break; }
      case 'jusqua': while (!vrai(b.c, m)) yield; break;
      case 'toujours': for (;;) { yield* executer(b.b, m, prog, prof); ici(); yield; }
      case 'repeter': for (let i = 0; i < +b.n; i++) { yield* executer(b.b, m, prog, prof); ici(); yield; } break;
      case 'repjusqua': while (!vrai(b.c, m)) { yield* executer(b.b, m, prog, prof); ici(); yield; } break;
      case 'si': yield* executer(vrai(b.c, m) ? b.b : b.e || [], m, prog, prof); break;
      case 'chrono0': m.chrono0 = m.t; break;
      case 'mettre': m.erreurs = +b.v; break;
      case 'changer': m.erreurs += +b.v; break;
      case 'appel': yield* executer(prog.defs[b.nom], m, prog, prof + 1); break;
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
    if (['moteur','feu','lampe','alarme','mettre','changer'].includes(b.t) && non(b.v) || b.t === 'attendre' && non(b.s) || b.t === 'repeter' && non(b.n)) vide = true;
    if (b.c) for (const x of b.c.l) if (non(x.s) || 'o' in x && (non(x.o) || non(x.v))) vide = true;
  });
  return vide;
}
