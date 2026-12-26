// Le feu tricolore simulé et ses blocs. Aucun affichage ici : les essais automatiques s'en servent aussi.
// Unités : mètres le long de la rue (0 = à gauche), secondes, mètres par seconde. Les voitures roulent vers la droite, à environ 30 km/h.
const RUE = {ligne: 46, passage: [48, 51.5], boucle: [32, 47], radar: 8, fin: 72}, AUTO = 4.5;
const NORMALE = 8, RAPIDE = 12, FREIN = 3.4, REACTION = 1, TRAVERSEE = 5;

class Monde {
  // depart : passage (piétons, oui par défaut), trafic : {p: secondes entre deux voitures, d: première voiture}, promeneurs : secondes entre deux piétons,
  // libre : les piétons traversent à tout moment du rouge, et pas seulement au début ; lum : luminosité en %.
  constructor(depart = {}) {
    Object.assign(this, {t: 0, rouge: false, orange: false, vert: false, temoin: false, bouton: -1, radar: -1, vitesse: 0, lum: 80, compteur: 0, passage: true, libre: false, trafic: null, promeneurs: 0,
      autos: [], pietons: [], traversees: 0, grilles: 0, vu: 'prudent', tRouge: 0, panne: '', bloc: null, hist: []}, depart);
    this.autos = this.autos.map(a => ({...a})); this.prochaine = this.trafic?.d || 0; this.marcheur = this.promeneurs / 2;
  }
  // ----- Ce qui arrive dans la rue -----
  appuyer() { this.bouton = this.t + .5; }
  arriver(duree = TRAVERSEE) { this.pietons.push({p: 0, duree, attend: true}); }
  venir(v = NORMALE) { if (this.autos.some(a => a.x < 7)) return false; this.autos.push({x: 0, v, v0: v, engagee: false}); return true; }
  // ----- Les capteurs -----
  get traverse() { return this.pietons.some(p => !p.attend && p.p < 1); }
  capteur(s) {
    return {bouton: this.t < this.bouton, voiture: this.autos.some(a => a.x > RUE.boucle[0] && a.x - AUTO < RUE.boucle[1]), passage: this.traverse, lumiere: this.lum, radar: this.t < this.radar, vitesse: this.vitesse, compteur: this.compteur}[s] ?? false;
  }
  get immobile() { return !this.pietons.length && this.autos.every(a => !a.v); }
  // Ce que comprend un conducteur. Un orange après le vert demande l'arrêt ; un orange qui clignote demande seulement de ralentir.
  regarder() {
    const a = this.vu, n = this.rouge ? 'rouge' : this.vert ? 'vert' : this.orange && a !== 'prudent' ? 'orange' : 'prudent', arret = v => v === 'rouge' || v === 'orange';
    if (this.rouge && a !== 'rouge') this.tRouge = this.t;
    // Une voiture trop proche ne peut plus s'arrêter : temps de réaction, puis freinage.
    if (arret(n) && !arret(a)) for (const x of this.autos) x.engagee = x.x < RUE.ligne && RUE.ligne - x.x < x.v * REACTION + x.v * x.v / (2 * FREIN);
    this.vu = n; return arret(n);
  }
  avancer() {
    if (this.panne) return;
    const dt = PAS, arret = this.regarder(); let grille = false;
    if (this.trafic && this.t >= this.prochaine - 1e-6) { this.venir(); this.prochaine += this.trafic.p; }
    if (this.promeneurs && this.t >= this.marcheur) { this.arriver(); this.marcheur += this.promeneurs; }
    let devant = null;
    for (const a of this.autos) {
      let d = Infinity;
      if (arret && !a.engagee && a.x < RUE.ligne) d = RUE.ligne - .5 - a.x;
      if (devant) d = Math.min(d, devant.x - AUTO - 1.5 - a.x);
      const max = this.vu === 'prudent' ? Math.max(Math.min(a.v0, 5), a.v - 4 * dt) : a.v0;
      a.v = Math.min(a.v + 2.5 * dt, max, Math.sqrt(2 * FREIN * Math.max(0, d)));
      if (d < .15) a.v = 0;
      const avant = a.x; a.x += a.v * dt;
      if (avant < RUE.ligne && a.x >= RUE.ligne && this.rouge) { grille = true; this.grilles++; }
      if (avant < RUE.radar && a.x >= RUE.radar) { this.radar = this.t + .5; this.vitesse = Math.round(a.v * 3.6); }
      devant = a;
    }
    this.autos = this.autos.filter(a => a.x < RUE.fin);
    for (const p of this.pietons) {
      const r = this.t - this.tRouge;
      if (p.attend) { if (this.passage && this.rouge && !this.vert && r >= .5 && (this.libre || r < 2)) p.attend = false; }
      else { const avant = p.p; p.p += dt / p.duree; if (avant < 1 && p.p >= 1) this.traversees++; }
    }
    this.pietons = this.pietons.filter(p => p.p < 1.25);
    const passe = this.autos.some(a => a.x > RUE.passage[0] - .8 && a.x - AUTO < RUE.passage[1] + .3);
    if (this.traverse && this.autos.some(a => a.v > .3 && a.x > RUE.passage[0] - .8 && a.x - AUTO < RUE.passage[1])) this.panne = 'Danger : une voiture passe alors qu’un piéton traverse.';
    this.hist.push({t: this.t, rouge: this.rouge, orange: this.orange, vert: this.vert, temoin: this.temoin, bouton: this.t < this.bouton, voiture: this.capteur('voiture'), radar: this.t < this.radar, pieton: this.traverse, passe, grille, nuit: this.lum < 20, lente: Math.min(99, ...this.autos.filter(a => a.x < RUE.ligne).map(a => a.v))});
    this.t += dt;
  }
}

const VARIABLE = 'compteur';
const ETAT = [['allumer', 'allumer'], ['eteindre', 'éteindre']];
const BLOCS = {
  led: {genre: 'action', nom: 'LED', texte: '{v} la LED {coul}', py: 'led({coul}, {v})', champs: {v: {nom: 'Ordre', liste: ETAT}, coul: {nom: 'Couleur', liste: [['rouge', 'rouge'], ['orange', 'orange'], ['verte', 'verte']]}}, modele: () => ({t: 'led', v: 'allumer', coul: 'rouge'}), faire(b, m) { m[b.coul === 'verte' ? 'vert' : b.coul] = b.v === 'allumer'; }},
  temoin: {genre: 'capteur', nom: 'témoin d’appel', texte: '{v} le témoin d’appel', py: 'temoin({v})', champs: {v: {nom: 'Ordre', liste: ETAT}}, modele: () => ({t: 'temoin', v: 'allumer'}), faire(b, m) { m.temoin = b.v === 'allumer'; }}
};
