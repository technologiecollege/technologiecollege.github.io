// Pièces à mesurer, contacts du pied à coulisse et correction. Toutes les longueurs sont en millimètres.
// Le plan de travail fait 220 x 140 mm ; x va vers la droite, y vers le bas, un angle positif tourne vers la droite.
const Mesures = (() => {
  const rad = a => a * Math.PI / 180;
  const vers = ([x, y], angle, l) => [x + l * Math.cos(rad(angle)), y + l * Math.sin(rad(angle))];
  const tourner = (p, c, a) => { const s = Math.sin(rad(a)), k = Math.cos(rad(a)), x = p[0] - c[0], y = p[1] - c[1]; return [c[0] + x * k - y * s, c[1] + x * s + y * k]; };
  const angleDe = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
  const distance = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  // Écart entre deux angles, ramené entre -tour/2 et tour/2.
  const ecart = (a, b, tour = 360) => { const e = (((a - b) % tour) + tour) % tour; return e > tour / 2 ? e - tour : e; };
  const entier = (min, max) => min + Math.floor(Math.random() * (max - min + 1));
  const signe = () => Math.random() < .5 ? -1 : 1;
  // Un nombre avec un dixième jamais nul, pour que le vernier serve toujours.
  const dixieme = (min, max) => (entier(min, max) * 10 + entier(1, 9)) / 10;
  // Un angle qui ne tombe pas sur une dizaine.
  const anglePrecis = (min, max) => { const a = entier(min, max); return a % 10 ? a : a + entier(1, 9); };
  const melanger = l => l.map(x => [Math.random(), x]).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  const fr = n => String(n).replace('.', ',');

  // ---------- Dimensions du pied à coulisse ----------
  const PAC = {zero: 10, bout: 120, max: 80, bec: [14, 50], becInt: [-18, -3], tige: 6, largeurBec: 14};

  // ---------- Les pièces ----------
  // Une question : {outil, texte, val, unite, piece, a, b, sommet, dirs, accroches, contact, depart}
  function plaque(l, h, angle) {
    const a = [110 - l / 2, 70 + h / 2], c = [110, 70], p = [a, [a[0], a[1] - h], [a[0] + l, a[1] - h], [a[0] + l, a[1]]].map(x => tourner(x, c, angle));
    return p;
  }
  const lettre = (t, p, c, d = 7) => { const l = distance(c, p) || 1; return {t, x: p[0] + (p[0] - c[0]) / l * d, y: p[1] + (p[1] - c[1]) / l * d}; };

  function regle() {
    const q = (texte, points, a, b, val, plus = {}) => ({outil: 'regle', texte, val, unite: 'mm', a, b, dirs: [angleDe(a, b)], accroches: [a, b],
      piece: {points, ...plus}, depart: {x: 25, y: 118, r: 0}});
    const l1 = entier(63, 118), p1 = plaque(l1, 32, 0);
    const l2 = entier(57, 98), p2 = plaque(l2, 26, -entier(14, 32));
    const l3 = entier(41, 84), t = entier(5, 12) * signe(), p3 = plaque(l3 + 34, 36, t);
    const c1 = tourner([110 - l3 / 2, 70], [110, 70], t), c2 = tourner([110 + l3 / 2, 70], [110, 70], t);
    // Les lettres sont dans la pièce, pour que la règle posée dessous ne les cache pas.
    const dedans = (t, p, u, v) => { const [x, y] = vers(vers(p, angleDe(p, u), 8), angleDe(p, v), 8); return {t, x, y}; };
    const coins = p => ({lettres: [dedans('A', p[0], p[3], p[1]), dedans('B', p[3], p[0], p[2])]});
    return [
      q('Mesure la longueur de la pièce, du coin A au coin B.', p1, p1[0], p1[3], l1, coins(p1)),
      q('Cette pièce est inclinée. Mesure sa longueur, du coin A au coin B.', p2, p2[0], p2[3], l2, coins(p2)),
      q('Mesure l’entraxe : la distance entre les centres A et B des deux trous.', p3, c1, c2, l3,
        {trous: [{c: c1, r: 6}, {c: c2, r: 6}], lettres: [{t: 'A', x: c1[0], y: c1[1] - 11}, {t: 'B', x: c2[0], y: c2[1] - 11}]})
    ];
  }

  function coin(points, i, nom) {
    const n = points.length, s = points[i], u1 = angleDe(s, points[(i + 1) % n]), u2 = angleDe(s, points[(i + n - 1) % n]);
    return {nom, sommet: s, cotes: [u1, u2], val: Math.round(Math.abs(ecart(u1, u2)))};
  }
  const reponseCoin = v => v === 90 ? 'droit' : v < 90 ? 'ferme' : 'ouvert';

  function equerre() {
    // Un trapèze rectangle : deux coins droits, un trop fermé, un trop ouvert.
    const e = entier(4, 6), k = 62 * Math.tan(rad(e)), t = entier(4, 10) * signe(), c = [110, 68];
    let p = [[66, 37], [152, 37], [152 + k, 99], [66, 99]];
    if (Math.random() < .5) p = p.map(([x, y]) => [220 - x, y]).reverse();
    p = p.map(x => tourner(x, c, t));
    const coins = p.map((_, i) => coin(p, i, 'ABCD'[i]));
    const droits = melanger(coins.filter(x => x.val === 90));
    const piece = {points: p, lettres: coins.map(x => lettre(x.nom, x.sommet, c, -13))};
    return melanger([droits[0], ...coins.filter(x => x.val !== 90)]).map(x => ({outil: 'equerre', texte: `Contrôle le coin ${x.nom} de la pièce. Est-il droit ?`,
      val: reponseCoin(x.val), angle: x.val, sommet: x.sommet, cotes: x.cotes, dirs: x.cotes, accroches: [x.sommet], piece, depart: {x: 30, y: 118, r: 0}}));
  }

  function rapporteur() {
    const q = (texte, s, base, val) => {
      const p = vers(s, base, 72), r = vers(s, base - val, 72), m = vers(s, base - val / 2, val > 90 ? 40 : 62);
      return {outil: 'rapporteur', texte, val, unite: '°', sommet: s, dirs: [base, base - val], accroches: [s], cotes: [base, base - val],
        piece: {points: [s, p, m, r], arc: {s, base, val}, lettres: [{t: 'A', x: s[0] - 13 * Math.cos(rad(base - val / 2)), y: s[1] - 13 * Math.sin(rad(base - val / 2))}]},
        depart: {x: 62, y: 66, r: 0}};
    };
    return [
      q('Mesure l’angle A de la pièce.', [82, 104], 0, anglePrecis(28, 72)),
      q('Mesure l’angle A de cette pièce. Est-il plus petit ou plus grand qu’un angle droit ?', [118, 104], 0, anglePrecis(106, 152)),
      q('La pièce est inclinée. Tourne le rapporteur pour mesurer l’angle A.', [84, 104], -entier(12, 28), anglePrecis(42, 78))
    ];
  }

  function piedACoulisse() {
    const d = dixieme(17, 38), i = dixieme(20, 41), f = dixieme(12, 28);
    const g = 125 - i / 2, dr = 125 + i / 2;
    return [
      {outil: 'pac', texte: 'Mesure le diamètre extérieur de cet axe avec les grands becs.', val: d, unite: 'mm',
        piece: {disque: {c: [128, 92], r: d / 2}}, contact: {genre: 'ext', x: 128, y: 92, r: d / 2}, depart: {x: 24, y: 22, d: 62}},
      {outil: 'pac', texte: 'Ce tube est dessiné en coupe. Mesure son diamètre intérieur avec les petits becs.', val: i, unite: 'mm',
        piece: {coupe: true, points: [[g - 11, 12], [dr + 11, 12], [dr + 11, 54], [dr, 54], [dr, 26], [g, 26], [g, 54], [g - 11, 54]]},
        contact: {genre: 'int', g, d: dr, h: 26, b: 54}, depart: {x: 30, y: 84, d: 8}},
      {outil: 'pac', texte: 'Cette pièce est dessinée en coupe. Mesure la profondeur du trou avec la tige.', val: f, unite: 'mm',
        piece: {coupe: true, points: [[160, 52], [206, 52], [206, 100], [160, 100], [160, 81], [160 + f, 81], [160 + f, 71], [160, 71]]},
        contact: {genre: 'prof', face: 160, fond: 160 + f, h: 71, b: 81, haut: 52, bas: 100}, depart: {x: 16, y: 24, d: 0}}
    ];
  }

  function controle() {
    const l = entier(66, 88), b = anglePrecis(107, 123), e = [0, -5, 5][entier(0, 2)], w = dixieme(16, 27);
    const A = [54, 34], B = [54 + l, 34], C = [B[0] + 50 * Math.tan(rad(b - 90)), 84], D = [54 - 50 * Math.tan(rad(e)), 84], g = 80;
    const points = [A, B, C, [g + w, 84], [g + w, 62], [g, 62], [g, 84], D];
    const piece = {points, lettres: [lettre('A', A, [110, 90]), lettre('B', B, [80, 90]), {t: 'R', x: g + w / 2, y: 55}]};
    const a = coin(points, 0, 'A'), cb = coin(points, 1, 'B'), dirs = [0, angleDe(A, D), angleDe(B, C)], accroches = [A, B];
    const base = {libre: true, piece, dirs, accroches, contact: {genre: 'int', g, d: g + w, h: 62, b: 84}};
    return [
      {...base, outil: 'regle', texte: 'Mesure la longueur du bord, de A à B, au millimètre près.', val: l, unite: 'mm', a: A, b: B},
      {...base, outil: 'equerre', texte: 'Contrôle le coin A. Est-il droit ?', val: reponseCoin(a.val), angle: a.val, sommet: A, cotes: a.cotes},
      {...base, outil: 'rapporteur', texte: 'Mesure l’angle B, au degré près.', val: b, unite: '°', sommet: B, cotes: cb.cotes},
      {...base, outil: 'pac', texte: 'Mesure la largeur de la rainure R, au dixième de millimètre près.', val: w, unite: 'mm'}
    ];
  }
  const DEPARTS = {regle: {x: 25, y: 116, r: 0}, equerre: {x: 26, y: 118, r: 0}, rapporteur: {x: 62, y: 118, r: 0}, pac: {x: 30, y: 98, d: 6}};

  // ---------- Contacts du pied à coulisse ----------
  const plafond = x => Math.ceil(x * 10 - 1e-4) / 10, plancher = x => Math.floor(x * 10 + 1e-4) / 10;
  // Position de la pièce vue depuis l'instrument, ou null si les becs ou la tige ne sont pas en face.
  function enFace(c, p) {
    if (!c) return null;
    if (c.genre === 'ext') {
      const [h, b] = PAC.bec.map(v => p.y + v), dy = Math.max(h - c.y, c.y - b, 0);
      if (dy >= c.r) return null;
      const m = Math.sqrt(c.r ** 2 - dy ** 2);
      return {g: c.x - m - p.x, d: c.x + m - p.x, entier: dy === 0};
    }
    if (c.genre === 'int') {
      const [h, b] = PAC.becInt.map(v => p.y + v);
      return h >= c.h && h < c.b - 2 ? {g: c.g - p.x, d: c.d - p.x, entier: true} : null;
    }
    const t = p.y + PAC.tige, x = p.x + PAC.bout;
    if (t > c.h + 1.9 && t < c.b - 1.9) return {g: c.face - x, d: c.fond - x, entier: true};
    return t > c.haut && t < c.bas ? {g: c.face - x, d: c.face - x, entier: false} : null;
  }
  // Ouverture possible quand on fait coulisser : [minimum, maximum].
  function bornes(c, p) {
    const f = enFace(c, p), tout = [0, PAC.max];
    if (!f) return tout;
    if (c.genre === 'ext') {
      if (f.d <= 0) return tout;
      if (p.d >= (f.g + f.d) / 2) return f.g > -PAC.largeurBec ? [Math.min(PAC.max, plafond(Math.max(0, f.d))), PAC.max] : tout;
      return [0, Math.max(0, Math.min(PAC.max, plancher(f.g - PAC.largeurBec)))];
    }
    if (c.genre === 'int') return f.g <= .05 && f.d > 0 ? [0, Math.min(PAC.max, plancher(f.d))] : tout;
    return f.g >= -.05 ? [0, Math.max(0, Math.min(PAC.max, plancher(f.d)))] : [0, 0];
  }
  // Quand le bec fixe (ou le bout de la règle) arrive près de la pièce, il vient s'appuyer dessus.
  function appuyer(c, p) {
    const n = {...p};
    if (c?.genre === 'prof' && Math.abs(n.y + PAC.tige - (c.h + c.b) / 2) <= 4) n.y = (c.h + c.b) / 2 - PAC.tige;
    const f = enFace(c, n);
    if (f && Math.abs(f.g) <= 3.5) n.x += f.g;
    // Autour d'une pièce ronde, les becs s'écartent pour la laisser entrer. On ne les referme jamais en déplaçant l'instrument.
    if (c?.genre === 'ext') {
      const g = enFace(c, n);
      if (g && Math.abs(g.g) < .01) n.d = Math.min(PAC.max, Math.max(n.d, plafond(g.d)));
      return n;
    }
    const [min, max] = bornes(c, n);
    n.d = Math.min(max, Math.max(min, n.d));
    return n;
  }
  function touche(c, p) {
    const f = enFace(c, p);
    return !!f && f.entier && Math.abs(f.g) < .06 && Math.abs(p.d - f.d) < .06;
  }

  // ---------- Correction ----------
  const NOMS = {regle: 'La règle', equerre: 'L’équerre', rapporteur: 'Le rapporteur', pac: 'Le pied à coulisse'};
  const CONVIENT = {
    regle: 'Pour une longueur au millimètre près, une règle suffit.',
    equerre: 'Pour savoir si un coin est droit, il faut l’instrument qui sert de modèle d’angle droit.',
    rapporteur: 'Pour lire un angle en degrés, il faut un instrument gradué en degrés.',
    pac: 'Pour une mesure au dixième de millimètre, il faut un instrument plus précis que la règle.'
  };
  const lire = t => { const s = String(t).trim().replace(/\s*(mm|°|degrés?)$/i, '').replace(',', '.'); return /^\d+(\.\d+)?$/.test(s) ? Number(s) : NaN; };

  // L'équerre est bien posée si son coin est sur celui de la pièce et si un bras suit un bord.
  function equerrePosee(q, p) {
    if (distance([p.x, p.y], q.sommet) > 1) return false;
    const [u, v] = q.cotes, essai = (a, b) => { const x = Math.abs(ecart(p.r, a)), y = Math.abs(ecart(p.r - 90, b)); return Math.min(x, y) <= 1 && Math.max(x, y) <= 12; };
    return essai(u, v) || essai(v, u);
  }

  function corriger(q, reponse, outil, p) {
    const non = message => ({ok: false, message}), oui = message => ({ok: true, message});
    if (outil !== q.outil) return {...non(`${NOMS[outil]} ne convient pas ici. ${CONVIENT[q.outil]}`), choix: true};
    if (q.outil === 'equerre') {
      if (!equerrePosee(q, p)) return {...non('Pose d’abord le coin intérieur de l’équerre sur ce coin, avec un bras le long d’un bord.'), pose: true};
      return reponse === q.val ? oui('') : non('Un bras de l’équerre suit un bord. Regarde l’autre bord : suit-il l’autre bras sur toute sa longueur ?');
    }
    const n = typeof reponse === 'number' ? reponse : lire(reponse);
    if (Number.isNaN(n)) return {...non('Écris un nombre, par exemple 42' + (q.outil === 'pac' ? ',6.' : '.')), pose: true};
    const e = Math.abs(n - q.val), pres = (x, t = .6) => Math.abs(n - x) <= t;
    if (q.outil === 'regle') {
      if (e <= .5) return oui('');
      if (e <= 1) return oui(`À 1 mm près. La valeur exacte est ${q.val} mm.`);
      if (Math.abs(n * 10 - q.val) <= 1) return non('Ta lecture est en centimètres. Donne la réponse en millimètres.');
      const bienPosee = [q.a, q.b].some(x => distance([p.x, p.y], x) <= 1);
      if (!bienPosee) return non('Le 0 de la règle n’est pas sur A. Attention, le 0 n’est pas au bout de la règle.');
      return non('Le 0 est bien placé. Vérifie que la règle suit la ligne de A à B, puis compte les millimètres après le dernier centimètre.');
    }
    if (q.outil === 'rapporteur') {
      if (e <= .5) return oui('');
      if (e <= 1) return oui(`À 1° près. La valeur exacte est ${q.val}°.`);
      if (pres(180 - q.val, 1.1)) return non(`Tu as lu l’autre graduation. Cet angle est ${q.val < 90 ? 'plus petit' : 'plus grand'} qu’un angle droit.`);
      if (distance([p.x, p.y], q.sommet) > 1) return non('Le centre du rapporteur n’est pas sur la pointe de l’angle.');
      if (!q.cotes.some(a => Math.abs(ecart(p.r, a, 180)) <= 1)) return non('Le centre est bien placé. Aligne maintenant la ligne 0 à 180 avec un bord.');
      return non('Le rapporteur est bien placé. Pars du 0 posé sur un bord et suis cette graduation jusqu’à l’autre bord.');
    }
    if (e < .05) return oui('');
    if (e < .15) return oui(`À 0,1 mm près. La valeur exacte est ${fr(q.val)} mm.`);
    if (!touche(q.contact, p)) return non(pres(p.d, .15) ? 'Ta lecture est juste, mais l’instrument ne touche pas encore la pièce des deux côtés.' : 'L’instrument ne touche pas encore la pièce des deux côtés. Fais coulisser jusqu’au contact.');
    if (Math.floor(n) === Math.floor(q.val)) return non(Number.isInteger(n) ? 'Les millimètres sont justes. Il manque les dixièmes : cherche le trait du vernier aligné avec un trait de la règle.' : 'Les millimètres sont justes. Pour les dixièmes, cherche le trait du vernier exactement aligné avec un trait de la règle.');
    return non('Lis d’abord les millimètres : c’est le dernier trait de la règle avant le 0 du vernier.');
  }

  function expliquer(q) {
    if (q.outil === 'regle') return `${Math.floor(q.val / 10)} cm et ${q.val % 10} mm, soit ${q.val} mm.`;
    if (q.outil === 'equerre') return {droit: 'Le coin est droit : les deux bords suivent les deux bras de l’équerre.',
      ferme: `Le coin est trop fermé (${q.angle}°) : un vide apparaît entre la pièce et l’équerre.`, ouvert: `Le coin est trop ouvert (${q.angle}°) : la pièce passe sous l’équerre.`}[q.val];
    if (q.outil === 'rapporteur') return `L’angle mesure ${q.val}°. Il est ${q.val < 90 ? 'aigu, plus petit' : 'obtus, plus grand'} qu’un angle droit.`;
    const m = Math.floor(q.val), d = Math.round((q.val - m) * 10);
    return `${m} mm avant le 0 du vernier, et le trait ${d} du vernier est aligné : ${m} + 0,${d} = ${fr(q.val)} mm.`;
  }

  return {PAC, DEPARTS, NOMS, series: {regle, equerre, rapporteur, pac: piedACoulisse, controle}, bornes, appuyer, touche, equerrePosee, corriger, expliquer, ecart, distance, vers, fr};
})();
