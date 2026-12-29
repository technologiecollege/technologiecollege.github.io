// Le clavier, les noms des commandes ASCII et les dix défis.

// Une touche : [nom informatique, numéro USB, sans Maj, avec Maj, avec AltGr, largeur].
// Un nombre à la place du caractère : une commande ASCII (13 = Entrée). '' : rien.
const CLAVIER = [
  [['Escape',41,27,27,'',1,'Échap'],['Backquote',53,'²','',''],['Digit1',30,'&','1',''],['Digit2',31,'é','2','~'],['Digit3',32,'"','3','#'],['Digit4',33,"'",'4','{'],['Digit5',34,'(','5','['],['Digit6',35,'-','6','|'],['Digit7',36,'è','7','`'],['Digit8',37,'_','8','\\'],['Digit9',38,'ç','9','^'],['Digit0',39,'à','0','@'],['Minus',45,')','°',']'],['Equal',46,'=','+','}'],['Backspace',42,8,8,'',1.8,'Retour']],
  [['Tab',43,9,9,'',1.6,'Tab'],['KeyQ',20,'a','A',''],['KeyW',26,'z','Z',''],['KeyE',8,'e','E','€'],['KeyR',21,'r','R',''],['KeyT',23,'t','T',''],['KeyY',28,'y','Y',''],['KeyU',24,'u','U',''],['KeyI',12,'i','I',''],['KeyO',18,'o','O',''],['KeyP',19,'p','P',''],['BracketLeft',47,'mort^','mort¨',''],['BracketRight',48,'$','£','¤'],['Enter',40,13,13,'',2.2,'Entrée']],
  [['CapsLock',57,'','','',1.9,'Verr. maj'],['KeyA',4,'q','Q',''],['KeyS',22,'s','S',''],['KeyD',7,'d','D',''],['KeyF',9,'f','F',''],['KeyG',10,'g','G',''],['KeyH',11,'h','H',''],['KeyJ',13,'j','J',''],['KeyK',14,'k','K',''],['KeyL',15,'l','L',''],['Semicolon',51,'m','M',''],['Quote',52,'ù','%',''],['Backslash',50,'*','µ',''],['',0,'','','',1.9,'']],
  [['ShiftLeft',225,'','','',1.4,'Maj'],['IntlBackslash',100,'<','>',''],['KeyZ',29,'w','W',''],['KeyX',27,'x','X',''],['KeyC',6,'c','C',''],['KeyV',25,'v','V',''],['KeyB',5,'b','B',''],['KeyN',17,'n','N',''],['KeyM',16,',','?',''],['Comma',54,';','.',''],['Period',55,':','/',''],['Slash',56,'!','§',''],['ShiftRight',229,'','','',2.4,'Maj']],
  [['ControlLeft',224,'','','',1.6,'Ctrl'],['AltLeft',226,'','','',1.6,'Alt'],['Space',44,' ',' ','',7.2,'Espace'],['AltRight',230,'','','',1.6,'AltGr'],['ControlRight',228,'','','',1.6,'Ctrl']]
];
const COMMANDES = {0:'Nul (rien)', 7:'Sonnerie', 8:'Retour arrière', 9:'Tabulation', 10:'Nouvelle ligne', 13:'Entrée', 27:'Échap', 32:'Espace', 127:'Suppression'};
const COURTS = {0:'nul', 7:'son', 8:'ret.', 9:'tab', 10:'ligne', 13:'entr.', 27:'éch.', 32:'esp.', 127:'sup.'};
const ACCENTS = ['é', 'è', 'ç', 'à', 'É', '€'];
const octets = t => [...new TextEncoder().encode(t)];
const enBits = (n, l = 8) => n.toString(2).padStart(l, '0');
// Le numéro d'un caractère en ASCII étendu (version Windows de l'Europe de l'Ouest), ou null.
const etendu = c => c === '€' ? 128 : c.codePointAt(0) < 256 ? c.codePointAt(0) : null;

// ---------- Les images ----------
// Une image de 8 sur 8 : un octet par ligne, le bit de gauche est le pixel de gauche.
const MODELES = {
  coeur: [0b01100110, 0b11111111, 0b11111111, 0b11111111, 0b01111110, 0b00111100, 0b00011000, 0b00000000],
  sourire: [0b00111100, 0b01000010, 0b10100101, 0b10000001, 0b10100101, 0b10011001, 0b01000010, 0b00111100],
  note: [0b00001100, 0b00001110, 0b00001011, 0b00001000, 0b00111000, 0b01111000, 0b01111000, 0b00110000],
  effacer: [0, 0, 0, 0, 0, 0, 0, 0]
};
const LUMIERES = ['Rouge', 'Vert', 'Bleu'];
const TEINTES = {'Orange': [255, 140, 0], 'Jaune': [255, 255, 0], 'Violet': [150, 60, 220], 'Rose': [255, 120, 180], 'Blanc': [255, 255, 255], 'Noir': [0, 0, 0], 'Gris': [128, 128, 128]};
const DEFINITIONS = [[16, 12], [32, 24], [80, 60], [160, 120], [320, 240]];
const PROFONDEURS = {1: 'noir ou blanc', 2: '4 gris', 4: '16 gris', 8: '256 gris', 24: 'couleurs'};

// ---------- Les défis ----------
// lire : lire des bits ; ecrire : allumer des bits ; qcm : choisir. Les valeurs sont tirées au hasard à chaque partie.
const hasard = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
const parmi = l => l[hasard(0, l.length - 1)];
const melange = l => { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const j = hasard(0, i); [l[i], l[j]] = [l[j], l[i]]; } return l; };
const decompo = n => { const p = [128,64,32,16,8,4,2,1].filter(w => n & w); return p.length > 1 ? `${p.join(' + ')} = ${n}` : `${n}`; };
const TITRES = ['Lire un petit nombre', 'Lire un nombre sans les poids', 'Écrire un nombre', 'Écrire un grand nombre', 'Compter les valeurs', 'Coder une lettre', 'Décoder une lettre', 'Changer un seul bit', 'Trouver l’intrus', 'Décoder un message'];
const tirer = () => {
  const petit = parmi([5, 6, 9, 10, 11, 13, 14]), moyen = parmi([19, 21, 26, 37, 42, 50, 67, 73, 84, 98]), n3 = parmi([12, 18, 22, 25, 35, 41, 44, 52]), n4 = parmi([77, 90, 101, 137, 150, 172, 200, 217]);
  const nb = hasard(3, 6), l1 = parmi([...'CEFGHJKLM']), l2 = parmi([...'BDNOPRSTV']), l3 = parmi([...'AEGLMNRT']), intrus = parmi(['é', 'ç', '€', 'è']);
  const mot = parmi(['VELO', 'JEUX', 'CLIC', 'FOOT', 'WIFI', 'FILM']);
  return [
    {t: 'lire', n: petit, poids: true, q: 'Quel nombre est écrit avec ces bits ?', bravo: `Oui : ${decompo(petit)}.`},
    {t: 'lire', n: moyen, q: 'Les poids sont cachés. Quel nombre est écrit ici ?', bravo: `Oui : ${decompo(moyen)}.`},
    {t: 'ecrire', n: n3, q: `Allume les bits qu’il faut pour écrire le nombre ${n3}.`, bravo: `Oui : ${decompo(n3)}.`},
    {t: 'ecrire', n: n4, q: `Allume les bits qu’il faut pour écrire le nombre ${n4}.`, bravo: `Oui : ${decompo(n4)}.`},
    {t: 'qcm', q: `Avec ${nb} bits seulement, combien de valeurs différentes peut-on écrire ?`, choix: [nb, nb * 2, 2 ** nb, 2 ** nb * 2].map(String).filter((x, i, l) => l.indexOf(x) === i), bon: String(2 ** nb), aide: 'Avec 1 bit, il y a 2 valeurs : 0 et 1. Chaque bit ajouté double le nombre de valeurs.', bravo: `Oui : ${Array(nb).fill(2).join(' × ')} = ${2 ** nb} valeurs, de 0 à ${2 ** nb - 1}.`},
    {t: 'ecrire', n: l1.charCodeAt(0), lettre: true, table: `Cherche la lettre dans la table : son numéro est écrit dessous. Il reste à l’écrire en binaire, en partant du plus grand poids.`, q: `La lettre A majuscule porte le numéro 65, B le 66, et ainsi de suite. Code la lettre ${l1} majuscule.`, bravo: `Oui : ${l1} porte le numéro ${l1.charCodeAt(0)}, et ${decompo(l1.charCodeAt(0))}.`},
    {t: 'mot', mot: l2, table: 'Additionne les poids des bits allumés, puis cherche ce numéro dans la table.', poids: true, q: 'Un appareil a reçu cet octet. C’est une lettre majuscule : laquelle ?', bravo: `Oui : l’octet vaut ${l2.charCodeAt(0)}, le numéro de ${l2}.`},
    {t: 'ecrire', n: l3.charCodeAt(0) + 32, depart: l3.charCodeAt(0), un: true, lettre: true, table: 'Cherche la majuscule et la minuscule dans la table. Quel est l’écart entre leurs deux numéros ? Un seul bit a ce poids.', q: `Les bits affichent la lettre ${l3} majuscule. Change un seul bit pour obtenir le ${l3.toLowerCase()} minuscule.`, bravo: `Oui : le bit de poids 32 fait passer de ${l3} (${l3.charCodeAt(0)}) à ${l3.toLowerCase()} (${l3.charCodeAt(0) + 32}).`},
    {t: 'qcm', q: 'Un seul de ces caractères n’existe pas dans la table ASCII de départ (0 à 127). Lequel ?', table: 'Cherche chaque caractère dans la table. Celui qui n’y est pas est l’intrus.', choix: melange([intrus, 'z', '7', '@']), bon: intrus, aide: 'La table ASCII a été créée pour écrire l’anglais. Quel caractère un Américain n’utilise-t-il pas ?', bravo: `Oui : ${intrus} n’est pas dans la table. En UTF-8, il prend ${octets(intrus).length} octets.`},
    {t: 'mot', mot, table: 'Pour chaque ligne, additionne les poids des bits allumés, puis cherche ce numéro dans la table.', poids: true, q: 'Un message de quatre lettres majuscules est arrivé, un octet par lettre. Que dit-il ?', bravo: `Oui : le message est ${mot}. Il occupe 4 octets, soit 32 bits.`}
  ];
};
