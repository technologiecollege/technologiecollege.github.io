// Le robot mBot simulé et ses blocs. Aucun affichage ici : les essais automatiques s'en servent aussi.
// Unités : cm, secondes, degrés (0 = vers la droite, sens des aiguilles d'une montre). Le terrain fait 180 cm sur 100 cm.
// Vitesses simplifiées pour que les calculs tombent juste : à 50 %, le robot avance de 10 cm par seconde et tourne de 90° par seconde.
const LARGEUR = 180, HAUTEUR = 100, VITESSE = .2, ROTATION = 1.8;
// Le robot, autour du milieu de ses roues.
const CORPS = {arriere: -6, avant: 11, demi: 6.5};
const SUIVEUR = {x: 10, y: 1.2}, LIGNE = 4;
const rad = a => a * Math.PI / 180;

// piste : rectangle arrondi à suivre. arrivee : ligne noire, sur la case du milieu seulement. zone : but à atteindre. reperes : croix au sol.
const TERRAINS = {
  salle: {},
  piste: {piste: {x: 25, y: 18, l: 130, h: 64, r: 20}},
  table: {zone: {x: 74, y: 36, l: 16, h: 28, nom: 'Table'}, regle: {x: 22.5, y: 78, l: 60}},
  virage: {zone: {x: 91, y: 57, l: 18, h: 21, nom: 'Table'}},
  carre: {reperes: [[70, 28], [110, 28], [110, 68], [70, 68]]},
  arrivee: {arrivee: {x: 150, y: 40, h: 20}}
};

class Monde {
  constructor(depart = {}) {
    Object.assign(this, {t: 0, terrain: 'salle', x: 20, y: 50, a: 0, g: 0, d: 0, led: 'eteinte', bipFin: -1, bouton: -1, touche: '', toucheFin: -1, compteur: 0, panne: '', bloc: null, hist: []}, depart);
    this.cartons = (depart.cartons || []).map(c => ({...c}));
    this.mesurer();
  }
  // ----- Ce que fait l'utilisateur -----
  appuyer() { this.bouton = this.t + .5; }
  tenir(touche, duree = Infinity) { this.touche = touche; this.toucheFin = this.t + duree; }
  lacher() { this.toucheFin = this.t; }
  // Pose un carton à 40 cm devant le robot. Refusé s'il n'y a pas la place.
  poser() {
    const d = CORPS.avant + 48, x = this.x + d * Math.cos(rad(this.a)), y = this.y + d * Math.sin(rad(this.a));
    if (x < 10 || x > LARGEUR - 10 || y < 10 || y > HAUTEUR - 10) return false;
    this.cartons.push({x: x - 8, y: y - 8, l: 16, h: 16}); this.mesurer(); return true;
  }
  // ----- Les capteurs -----
  point(px, py) { const c = Math.cos(rad(this.a)), s = Math.sin(rad(this.a)); return [this.x + px * c - py * s, this.y + px * s + py * c]; }
  noir([x, y]) {
    const T = TERRAINS[this.terrain];
    if (T.arrivee && Math.abs(x - T.arrivee.x) < LIGNE / 2 && y > T.arrivee.y && y < T.arrivee.y + T.arrivee.h) return true;
    if (!T.piste) return false;
    const p = T.piste, qx = Math.abs(x - p.x - p.l / 2) - p.l / 2 + p.r, qy = Math.abs(y - p.y - p.h / 2) - p.h / 2 + p.r;
    return Math.abs(Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - p.r) < LIGNE / 2;
  }
  // Le capteur à ultrasons voit dans un cône d'environ 25°. Comme le vrai, il ne mesure rien à moins de 3 cm.
  mesurer() {
    const [x, y] = this.point(CORPS.avant, 0); let d = 400;
    for (const e of [-12, -6, 0, 6, 12]) {
      const c = Math.cos(rad(this.a + e)), s = Math.sin(rad(this.a + e));
      d = Math.min(d, c > 0 ? (LARGEUR - x) / c : c < 0 ? -x / c : 400, s > 0 ? (HAUTEUR - y) / s : s < 0 ? -y / s : 400);
      for (const k of this.cartons) {
        const tx = [(k.x - x) / c, (k.x + k.l - x) / c], ty = [(k.y - y) / s, (k.y + k.h - y) / s];
        const entre = Math.max(Math.min(...tx), Math.min(...ty)), sort = Math.min(Math.max(...tx), Math.max(...ty));
        if (sort >= Math.max(entre, 0)) d = Math.min(d, Math.max(entre, 0));
      }
    }
    this.distance = d < 3 ? 400 : d;
    this.lg = this.noir(this.point(SUIVEUR.x, -SUIVEUR.y)); this.ld = this.noir(this.point(SUIVEUR.x, SUIVEUR.y));
  }
  capteur(s) {
    const touche = this.t < this.toucheFin ? this.touche : '';
    return {distance: this.distance, lg: this.lg, ld: this.ld, bouton: this.t < this.bouton, compteur: this.compteur, haut: touche === 'haut', bas: touche === 'bas', gauche: touche === 'gauche', droite: touche === 'droite'}[s] ?? false;
  }
  get mouvement() { return !this.g && !this.d ? '' : this.g === this.d ? this.g > 0 ? 'avance' : 'recule' : this.g > this.d ? 'droite' : 'gauche'; }
  get immobile() { return !this.g && !this.d; }
  avancer() {
    if (this.panne) return;
    const avant = [this.x, this.y, this.a], v = (this.g + this.d) / 2 * VITESSE * PAS, r = (this.g - this.d) / 2 * ROTATION * PAS;
    this.a += r / 2; this.x += v * Math.cos(rad(this.a)); this.y += v * Math.sin(rad(this.a)); this.a += r / 2;
    const heurte = this.choc();
    if (heurte) { [this.x, this.y, this.a] = avant; this.panne = `Choc : le robot a heurté ${heurte}.`; }
    this.mesurer();
    this.hist.push({t: this.t, x: this.x, y: this.y, a: this.a, mouvement: this.panne ? '' : this.mouvement, led: this.led, distance: this.distance, lg: this.lg, ld: this.ld, bip: this.t < this.bipFin, bouton: this.t < this.bouton, touche: this.t < this.toucheFin ? this.touche : ''});
    this.t += PAS;
  }
  choc() {
    const {arriere, avant, demi} = CORPS, bord = [];
    for (let i = 0; i <= 4; i++) { const px = arriere + (avant - arriere) * i / 4, py = demi * (i / 2 - 1); bord.push(this.point(px, -demi), this.point(px, demi), this.point(arriere, py), this.point(avant, py)); }
    if (bord.some(([x, y]) => x < 0 || y < 0 || x > LARGEUR || y > HAUTEUR)) return 'un mur';
    return this.cartons.some(k => bord.some(([x, y]) => x > k.x && x < k.x + k.l && y > k.y && y < k.y + k.h)) ? 'un carton' : '';
  }
}

const VARIABLE = 'compteur';
const SENS = [['avancer', 'avancer'], ['reculer', 'reculer'], ['gauche', 'tourner à gauche'], ['droite', 'tourner à droite']];
const moteurs = (m, sens, p) => { [m.g, m.d] = {avancer: [p, p], reculer: [-p, -p], gauche: [-p, p], droite: [p, -p]}[sens] || [0, 0]; };
const puissance = p => Math.min(100, Math.max(0, +p));
const BLOCS = {
  rouler: {genre: 'action', nom: 'rouler', texte: '{d} à {p} %', py: 'rouler({d}, {p})', champs: {d: {nom: 'Mouvement', liste: SENS}, p: {nom: 'Puissance en %'}}, modele: () => ({t: 'rouler', d: 'avancer', p: 50}), faire(b, m) { moteurs(m, b.d, puissance(b.p)); }},
  roulerp: {genre: 'action', nom: 'rouler pendant … secondes', texte: '{d} à {p} % pendant {s} secondes', py: 'rouler({d}, {p}, {s})', champs: {d: {nom: 'Mouvement', liste: SENS}, p: {nom: 'Puissance en %'}, s: {nom: 'Durée en secondes'}}, modele: () => ({t: 'roulerp', d: 'avancer', p: 50, s: 1}),
    *faire(b, m) { moteurs(m, b.d, puissance(b.p)); const fin = m.t + +b.s; while (m.t < fin - 1e-6) yield; m.g = m.d = 0; }},
  stop: {genre: 'action', nom: 'arrêter de bouger', texte: 'arrêter de bouger', py: 'arreter()', modele: () => ({t: 'stop'}), faire(b, m) { m.g = m.d = 0; }},
  led: {genre: 'capteur', nom: 'LED', texte: 'LED : {v}', py: 'led({v})', champs: {v: {nom: 'Couleur', liste: [['rouge', 'rouge'], ['verte', 'vert'], ['bleue', 'bleu'], ['eteinte', 'éteintes']]}}, modele: () => ({t: 'led', v: 'rouge'}), faire(b, m) { m.led = b.v; }},
  bip: {genre: 'capteur', nom: 'jouer un bip', texte: 'jouer un bip', py: 'bip()', modele: () => ({t: 'bip'}), *faire(b, m) { m.bipFin = m.t + .3; while (m.t < m.bipFin - 1e-6) yield; }}
};
