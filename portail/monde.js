// Le portail simulé et ses blocs. Aucun affichage ici : les essais automatiques s'en servent aussi.
// Temps en secondes, position du portail de 0 (fermé) à 100 (ouvert).
const COURSE = 6;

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

const VARIABLE = 'erreurs';
const ordre = (t, nom, liste) => ({genre: 'action', nom, texte: `${nom} : {v}`, py: `${t}({v})`, champs: {v: {nom: 'Ordre', liste}}, modele: () => ({t, v: liste[0][0]}), faire(b, m) { m[t] = b.v; }});
const BLOCS = {
  moteur: ordre('moteur', 'moteur', [['ouvrir', 'ouvrir'], ['fermer', 'fermer'], ['arreter', 'arrêter']]),
  feu: ordre('feu', 'feu', [['clignoter', 'faire clignoter'], ['eteindre', 'éteindre']]),
  lampe: ordre('lampe', 'lampe', [['allumer', 'allumer'], ['eteindre', 'éteindre']]),
  alarme: ordre('alarme', 'alarme', [['allumer', 'faire sonner'], ['eteindre', 'arrêter']]),
  chrono0: {genre: 'capteur', nom: 'chronomètre à zéro', texte: 'remettre le chronomètre à zéro', py: 'chronometre_a_zero()', modele: () => ({t: 'chrono0'}), faire(b, m) { m.chrono0 = m.t; }}
};
