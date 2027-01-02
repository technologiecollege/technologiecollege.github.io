// Les dessins de l'atelier du robot. La scène fait 900 x 580 ; à droite de x = 670, la place est gardée pour le tableau et la télécommande.
// Le bois, le métal, les visages et deux outils viennent de ../telecommande/dessins.js.
const Atelier = (() => {
  const N = '#14183d', BLEU = '#0a2bff', ETEINT = '#c9ced8', suite = (n, f) => Array.from({length: n}, (_, i) => f(i)).join('');
  // Les deux pistes d'essai : coin haut gauche, et position de départ du robot dans la piste selon la touche.
  const PISTES = [[32, 190], [352, 190]], ECH = 1.5, DEPART = {avant: [70, 122], B: [70, 122], C: [70, 148]};
  const courbe = x => 148 - 30 * (1 - Math.cos(Math.PI * Math.min(1, Math.max(0, (x - 110) / 110)))); // La ligne noire.

  // Le robot vu de dessus, avant vers la droite. r : {marche, ligne, son (les capteurs fonctionnent), led, blanc (ce que voit le suiveur)}
  const robot = r => {
    const v = r.marche && r.ligne && r.blanc ? BLEU : ETEINT, led = r.marche ? r.led || '#dfe3ee' : '#8d95a3';
    return `<ellipse cx="6" cy="5" rx="48" ry="36" fill="#0002"/><g stroke="#0c0e1a" stroke-width="1.5" stroke-linejoin="round">
      <g class="piece" data-piece="moteurs">${[-34, 22].map(y => `<rect x="-19" y="${y}" width="38" height="12" rx="4" fill="#34363c"/><path d="M-18 ${y + 4}h36M-18 ${y + 8}h36" stroke-width="1"/>`).join('')}</g>
      <path d="M-30-23h82q3 0 3 3t-3 3H42v34h10q3 0 3 3t-3 3h-82z" fill="#0a94f5"/>
      <g class="piece" data-piece="programme"><rect x="-28" y="-19" width="52" height="38" rx="4" fill="#b3bdca"/><rect x="-16" y="-8" width="18" height="16" rx="2" fill="#26282d"/><rect x="11" y="-8" width="6" height="6" rx="1" fill="${led}"/><rect x="11" y="2" width="6" height="6" rx="1" fill="${led}"/><circle cx="16.5" cy="-13" r="2.8" fill="#14161c" stroke="#e6eaf0" stroke-width=".8"/><circle cx="-22" cy="13" r="2.4" fill="${r.marche ? '#ff3b2f' : '#6b7180'}" stroke="none"/></g>
      <g class="piece" data-piece="son"><rect x="26" y="-16" width="14" height="32" rx="2" fill="#3f4148"/><rect x="31" y="-13.500" width="12" height="10.500" rx="2" fill="#d9d9dc"/><rect x="31" y="3" width="12" height="10.500" rx="2" fill="#d9d9dc"/><circle cx="28.500" cy="0" r="1.800" fill="${r.marche && r.son ? '#ff3b2f' : '#6b7180'}" stroke="none"/></g>
      <g class="piece" data-piece="ligne"><rect x="44" y="-14" width="14" height="28" rx="2" fill="#26282d"/><circle cx="51" cy="-7" r="4" fill="${v}" stroke="#fff"/><circle cx="51" cy="7" r="4" fill="${v}" stroke="#fff"/></g></g>`.replace(/(\d\.\d)00"/g, '$1"');
  };
  const pose = (r, touche, t, resultat) => { // Position du robot dans sa piste, à l'instant t (0 à 1) de l'essai.
    let [x, y] = DEPART[touche], a = 0;
    if (resultat !== 'rien') {
      if (touche === 'B') {
        if (resultat === 'rate') x += 110 * Math.min(1, t * 1.5);
        else if (t < .45) x += 72 * t / .45; else if (t < .7) x += 72 - 40 * (t - .45) / .25; else { x += 32; a = -50 * (t - .7) / .3; }
      } else {
        x += 130 * t;
        if (touche === 'C' && resultat === 'ok') { y = courbe(x); a = Math.atan2(courbe(x + 30) - y, 30) * 180 / Math.PI; }
      }
    }
    return `translate(${(PISTES[r][0] + x).toFixed(1)} ${(PISTES[r][1] + y).toFixed(1)}) rotate(${a.toFixed(1)}) scale(${ECH})`;
  };
  function piste(r, e) {
    const [x, y] = PISTES[r], ok = e.robots[r].resultat;
    return `<g class="choix" ${e.outil === 'main' ? `data-robot="${r}" role="button" tabindex="0" aria-pressed="${e.robot === r}" aria-label="Choisir le robot ${r + 1}"` : ''}><rect class="cadre" x="${x}" y="${y}" width="308" height="210" rx="10" fill="#fff" stroke="${e.robot === r ? '#ffd137' : '#14183d'}" stroke-width="${e.robot === r ? 6 : 2}"/>
      ${e.touche === 'C' ? `<path d="M${x + 12} ${y + 148}${suite(58, i => `L${x + 12 + i * 5} ${y + courbe(12 + i * 5)}`)}" fill="none" stroke="#14161f" stroke-width="34"/>` : ''}
      ${e.touche === 'B' ? `<rect x="${x + 262}" y="${y + 82}" width="38" height="80" rx="4" fill="#d9a45f" stroke="#8f6229" stroke-width="3"/><path d="M${x + 263} ${y + 115}h36v14h-36z" fill="#b98240"/>` : ''}
      <rect x="${x + 8}" y="${y + 8}" width="${r ? 190 : 182}" height="27" rx="13" fill="${r ? '#0b6b3a' : '#b32408'}"/><text x="${x + (r ? 103 : 99)}" y="${y + 27}" fill="#fff" font-size="16" font-weight="600">Robot ${r + 1} : ${r ? 'il fonctionne' : e.repare ? 'réparé' : 'à réparer'}</text>
      </g><g id="robot-${r}" transform="${pose(r, e.touche, ok ? 1 : 0, ok || 'rien')}" ${e.outil === 'main' ? 'pointer-events="none"' : ''}>${robot({...e.robots[r], blanc: e.touche !== 'C'})}</g>
      ${ok ? `<g pointer-events="none"><circle cx="${x + 284}" cy="${y + 26}" r="18" fill="${ok === 'ok' ? '#0b6b3a' : '#b32408'}"/><path d="${ok === 'ok' ? `M${x + 275} ${y + 26}l6 7 12-14` : `M${x + 277} ${y + 19}l14 14m0-14l-14 14`}" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>${ok === 'ok' ? '' : `<rect x="${x + 62}" y="${y + 176}" width="184" height="27" rx="13" fill="#b32408"/><text x="${x + 154}" y="${y + 195}" fill="#fff" font-size="16" font-weight="600">${ok === 'rien' ? 'Aucune réaction' : e.touche === 'B' ? 'Choc !' : 'Ligne perdue'}</text>`}</g>` : ''}`;
  }
  // Une télécommande couchée sur le tapis. tiroir : la pile est sortie.
  const mini = (i, e) => {
    const x = 32 + i * 320, y = 418;
    return `<g class="choix ${e.outil === 'loupe' && !i ? 'piece' : ''}" ${e.outil === 'main' ? `data-tele="${i}" role="button" tabindex="0" aria-pressed="${e.tele === i}" aria-label="Choisir la télécommande ${i + 1}"` : e.outil === 'loupe' && !i ? 'data-piece="telecommande"' : ''}><rect class="cadre" x="${x}" y="${y}" width="230" height="88" rx="16" fill="#26282d" stroke="${e.tele === i ? '#ffd137' : '#0a0b12'}" stroke-width="${e.tele === i ? 6 : 2}"/>
      <path d="M${x + 3} ${y + 34}v20" stroke="#6c4ae0" stroke-width="7"/>${suite(21, k => `<circle cx="${x + 24 + Math.floor(k / 3) * 18}" cy="${y + 22 + (k % 3) * 22}" r="7" fill="${k < 3 ? '#ffd137' : '#dfe3ee'}"/>`)}<text x="${x + 186}" y="${y + 36}" fill="#fff" font-size="15" font-weight="600">Télécom.</text><text x="${x + 186}" y="${y + 54}" fill="#fff" font-size="15" font-weight="600">n° ${i + 1}</text></g>
      ${e.tiroir ? `<g class="piece" ${e.outil === 'loupe' && !i ? 'data-piece="pile"' : ''}><path d="M${x + 228} ${y + 20}h54q14 0 14 14v20q0 14-14 14h-54z" fill="#4a5070" stroke="#0a0b12" stroke-width="2"/><circle cx="${x + 262}" cy="${y + 44}" r="25" fill="url(#metal)" stroke="${N}" stroke-width="2"/><text x="${x + 262}" y="${y + 41}" font-size="12" font-weight="700" fill="${N}">CR2025</text><text x="${x + 262}" y="${y + 57}" font-size="13" font-weight="700" fill="${N}">3 V +</text></g>` : ''}`;
  };
  // Le signal infrarouge, de la télécommande i vers le robot r, à l'instant t (0 à 1). etat : 'recu', 'doute' (le robot ne réagit pas et on ne sait pas encore pourquoi) ou 'aucun' (pile vide, une fois la cause connue).
  const signal = (i, r, t, etat) => {
    const a = [36 + i * 320, 440], b = [PISTES[r][0] + 78, PISTES[r][1] + 150], c = etat === 'recu' ? '#6c4ae0' : etat === 'doute' ? '#a5630c' : '#b32408';
    const [texte, l] = {recu: ['Signal infrarouge', 168], doute: ['Signal envoyé ?', 156], aucun: ['Aucun signal', 130]}[etat];
    const angle = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI, d = Math.hypot(b[0] - a[0], b[1] - a[1]) * t;
    const arc = (x, h) => x < 6 ? '' : `M${x} ${-h}q${h * .7} ${h} 0 ${h * 2}`;
    const ondes = etat === 'aucun' ? '<path d="M-9-9l18 18m0-18l-18 18"/>' : `<path d="${arc(d - 30, 9)}${arc(d - 15, 14)}${arc(d, 19)}" ${etat === 'doute' ? 'stroke-dasharray="7 6"' : ''}/>`;
    const trait = s => `<g transform="translate(${a}) rotate(${angle})" fill="none" stroke="${s}" stroke-linecap="round" stroke-width="${s === '#fff' ? 11 : 6}">${etat === 'aucun' ? '' : `<path d="M0 0H${d}" stroke-width="${s === '#fff' ? 7 : 3}" stroke-dasharray="2 9"/>`}${ondes}</g>`;
    return `${trait('#fff')}${trait(c)}<rect x="${342 - l / 2}" y="388" width="${l}" height="30" rx="15" fill="${c}" stroke="#fff" stroke-width="2"/><text x="342" y="409" fill="#fff" font-size="16" font-weight="600">${texte}</text>`;
  };
  // Dans mBlock : l'ordinateur, le câble USB et le robot 1. t : 0 débranché, 1 branché.
  const CABLE = t => { // La fiche avance vers la prise, à l'arrière du robot.
    const x = -86 + 50 * t, y = 44 - 44 * t;
    return `<path d="M-128 40C-128 62 ${x - 46} ${y + 30} ${x - 15} ${y}" fill="none" stroke="#14183d" stroke-width="6" stroke-linecap="round"/><path d="M-128 40C-128 62 ${x - 46} ${y + 30} ${x - 15} ${y}" fill="none" stroke="#2b7de0" stroke-width="3.5" stroke-linecap="round"/><rect x="${x - 17}" y="${y - 6}" width="14" height="12" rx="2" fill="#2b7de0" stroke="#14183d" stroke-width="1.5"/><rect x="${x - 3}" y="${y - 4}" width="9" height="8" fill="#dfe3ee" stroke="#14183d" stroke-width="1.5"/>`;
  };
  const branchement = (t, r) => `<svg viewBox="-170 -56 250 124" role="img" aria-label="${t ? 'Le câble USB relie l’ordinateur au robot 1' : 'Le câble USB n’est pas branché sur le robot 1'}"><rect x="-160" y="-22" width="64" height="44" rx="4" fill="#26282d"/><path d="M-155-17h54v34h-54z" fill="#fff"/><path d="M-155-17h54v9h-54z" fill="#0a7fc2"/><path d="M-166 24h76l6 14h-88z" fill="#8b92a3" stroke="#14183d" stroke-width="1.5"/><g>${robot(r)}</g><rect x="-36" y="-7" width="10" height="14" rx="1.5" fill="#8b92a3" stroke="#14183d" stroke-width="1.5"/><g id="cable">${CABLE(t)}</g><text x="-31" y="-46" text-anchor="middle" font-size="10" font-weight="600" fill="#14183d">Prise USB</text><path d="M-31-42v31" stroke="#14183d" stroke-width="1.2" stroke-dasharray="3 3"/></svg>`;
  // L'étagère : l'ordinateur et la boîte de capteurs de rechange.
  const scene = e => `${Dessins.DEFS}<rect width="900" height="580" fill="#d5d9e2"/>${suite(37, i => suite(6, j => `<circle cx="${14 + i * 24}" cy="${16 + j * 24}" r="2" fill="#a9b0c0"/>`))}
    <g stroke="#7d8798" stroke-width="6" stroke-linecap="round"><path d="M60 24v52M100 24v44"/></g><rect x="51" y="74" width="18" height="46" rx="6" fill="#d8372a"/><rect x="92" y="66" width="16" height="42" rx="6" fill="#ffd137"/>
    <rect y="160" width="900" height="420" fill="url(#bois)"/>${suite(8, i => `<path d="M0 ${190 + i * 52}q225-16 450 0t450-4" fill="none" stroke="#7f5128" stroke-width="1.5" opacity=".35"/>`)}
    <rect x="18" y="178" width="656" height="390" rx="14" fill="#2c6b50"/><path d="${suite(15, i => `M${62 + i * 40} 180v386`)}${suite(9, i => `M20 ${220 + i * 40}h652`)}" stroke="#43896b" stroke-width="1"/>
    <g class="choix" data-outil="pc" role="button" tabindex="0" aria-label="Ordinateur avec mBlock"><rect class="cadre" x="170" y="10" width="208" height="132" rx="9" fill="#26282d" stroke="#0a0b12" stroke-width="2"/><rect x="179" y="19" width="190" height="112" fill="#fff"/><rect x="179" y="19" width="190" height="20" fill="#0a7fc2"/><text x="274" y="34" font-size="14" font-weight="700" fill="#fff">mBlock</text><rect x="187" y="47" width="76" height="76" fill="#e8ebf2"/><g transform="translate(222 85) scale(.62)">${robot({})}</g><rect x="274" y="50" width="62" height="13" rx="4" fill="#a5630c"/><rect x="274" y="66" width="82" height="13" rx="4" fill="#0a94a8"/><rect x="274" y="82" width="70" height="13" rx="4" fill="#0a94a8"/><path d="M152 142h244l14 16H138z" fill="#8b92a3" stroke="#0a0b12" stroke-width="2"/></g>
    ${e.capteurs ? `<path d="M440 66h210v90H440z" fill="#d9a45f" stroke="#8f6229" stroke-width="3"/><path d="M440 66l14-16h182l14 16z" fill="#b98240" stroke="#8f6229" stroke-width="2"/><text x="545" y="145" font-size="15" font-weight="700" fill="${N}">Capteurs de rechange</text><g transform="translate(462 64) scale(.6)">${FICHES.ligne()}</g><g transform="translate(550 64) scale(.6)">${FICHES.son()}</g>`
      : `<path d="M470 76h160v80H470z" fill="#d9a45f" stroke="#8f6229" stroke-width="3"/><path d="M470 76l12-14h136l12 14z" fill="#b98240" stroke="#8f6229" stroke-width="2"/><text x="550" y="112" font-size="16" font-weight="700" fill="${N}">Pièces</text><text x="550" y="132" font-size="16" font-weight="700" fill="${N}">de rechange</text>`}
    ${piste(0, e)}${piste(1, e)}${mini(0, e)}${mini(1, e)}<g id="signal" pointer-events="none"></g>`;

  // Le panneau de droite : le tableau du test croisé, et les touches de la télécommande choisie.
  function panneau(e) {
    const c = (x, y, v) => `<rect x="${x}" y="${y}" width="58" height="52" rx="8" fill="${v === null ? '#e8ebf2' : v ? '#cdeeda' : '#ffd9d0'}" stroke="${v === null ? '#8a90c0' : v ? '#0b6b3a' : '#b32408'}" stroke-width="2"/>${v === null ? `<text x="${x + 29}" y="${y + 34}" font-size="22" font-weight="700">?</text>` : `<path d="${v ? `M${x + 17} ${y + 27}l9 10 16-20` : `M${x + 19} ${y + 16}l20 20m0-20l-20 20`}" fill="none" stroke="${v ? '#0b6b3a' : '#b32408'}" stroke-width="6" stroke-linecap="round"/>`}`;
    const mot = v => v === null ? 'pas encore essayé' : v ? 'marche' : 'en panne';
    const inerte = (x, y, s) => `<circle cx="${x}" cy="${y}" r="17" fill="#6b7180"/><text x="${x}" y="${y + 6}" font-size="16" class="blanc">${s}</text>`;
    const actif = (x, y, k) => `<g class="touche ${e.touche === k ? 'choisie' : ''}" data-touche="${k}" role="button" tabindex="0" aria-label="Touche ${TOUCHES[k].nom} : ${TOUCHES[k].dit}"><circle cx="${x}" cy="${y}" r="21"/><text x="${x}" y="${y + 7}" font-size="19" font-weight="700">${TOUCHES[k].signe}</text></g>`;
    const mots = s => { const l = s.split(' '), m = l.length > 2 ? Math.ceil(l.length / 2) : 1; return [l.slice(0, m).join(' '), l.slice(m).join(' ')]; };
    return `<svg viewBox="0 0 220 540" role="group" aria-label="Test croisé et télécommande"><rect x="2" y="12" width="216" height="222" rx="12" fill="#fff" stroke="#14183d" stroke-width="3"/><rect x="74" y="2" width="72" height="20" rx="6" fill="#8b92a3" stroke="#14183d" stroke-width="2"/>
      <g role="img" aria-label="Tableau du test croisé. ${CROIX[e.croix].lignes.map((l, i) => [0, 1].map(r => `${l}, robot ${r + 1} : ${mot(e.tab[i][r])}`).join('. ')).join('. ')}"><text x="110" y="46" font-size="18" font-weight="700">Test croisé</text><text x="117" y="74" font-size="14" font-weight="600">Robot 1</text><text x="180" y="74" font-size="14" font-weight="600">Robot 2</text>
      ${CROIX[e.croix].lignes.map((l, i) => { const y = 84 + i * 66, [a, b] = l.startsWith('Télé') ? ['Télécom.', l.slice(-1)] : mots(l); return `<text x="48" y="${y + 24}" font-size="14" font-weight="600">${a}</text><text x="48" y="${y + 41}" font-size="14" font-weight="600">${b}</text>${c(88, y, e.tab[i][0])}${c(151, y, e.tab[i][1])}`; }).join('')}</g>
      <path d="M36 246h148q22 0 22 22v270H14V268q0-22 22-22z" fill="#26282d" stroke="#14183d" stroke-width="3"/><path d="M88 246h44" stroke="#6c4ae0" stroke-width="8"/><text x="110" y="278" font-size="17" font-weight="700" class="blanc">Télécommande ${e.tele + 1}</text>
      ${inerte(52, 318, 'A')}${actif(110, 318, 'B')}${actif(168, 318, 'C')}${inerte(52, 374, 'D')}${actif(110, 374, 'avant')}${inerte(168, 374, 'E')}${inerte(52, 426, '◀')}${inerte(110, 426, '⚙')}${inerte(168, 426, '▶')}${inerte(110, 472, '▼')}
      <text x="110" y="512" font-size="14" class="blanc">Appuie sur une</text><text x="110" y="529" font-size="14" class="blanc">touche jaune</text></svg>`;
  }

  // Les fiches : dessins de 120 x 120. mal : avec le défaut.
  const bouton = (n, v, r) => `<circle cx="60" cy="60" r="${r}" fill="url(#metal)" stroke="${N}" stroke-width="2.5"/><circle cx="60" cy="60" r="${r - 7}" fill="none" stroke="#7d8798" stroke-width="1.5"/><text x="60" y="${r > 30 ? 50 : 56}" font-size="${r > 30 ? 20 : 13}" font-weight="700" fill="${N}">+</text><text x="60" y="${r > 30 ? 69 : 70}" font-size="${r > 30 ? 15 : 12}" font-weight="700" fill="${N}">${n}</text><text x="60" y="${r > 30 ? 86 : 106}" font-size="14" font-weight="700" fill="${N}">${v}</text>`;
  const FICHES = {
    pile: () => bouton('CR2025', '3 V', 44),
    cr2032: () => bouton('CR2032', '3 V', 44),
    lr44: () => bouton('LR44', '1,5 V', 25),
    telecommande: () => `<rect x="36" y="8" width="48" height="104" rx="10" fill="#26282d" stroke="${N}" stroke-width="2.5"/><path d="M50 9h20" stroke="#6c4ae0" stroke-width="5"/>${suite(21, i => `<circle cx="${47 + (i % 3) * 13}" cy="${24 + Math.floor(i / 3) * 13}" r="4.5" fill="${i < 3 ? '#ffd137' : '#dfe3ee'}"/>`)}`,
    programme: mal => `<rect x="10" y="18" width="100" height="84" rx="8" fill="#b3bdca" stroke="${N}" stroke-width="2.5"/><rect x="34" y="52" width="52" height="38" rx="4" fill="#26282d"/><text x="60" y="76" font-size="14" font-weight="700" fill="#fff">${mal ? '?' : 'usine'}</text>${[22, 84].map(x => `<rect x="${x}" y="28" width="14" height="14" rx="2" fill="${mal ? '#8d95a3' : '#0a2bff'}" stroke="${N}" stroke-width="2"/>`).join('')}${mal ? '' : '<path d="M17 25l-5-5M29 23v-6M43 25l4-5M79 25l-4-5M91 23v-6M103 25l4-5" stroke="#0a2bff" stroke-width="3" stroke-linecap="round"/>'}<circle cx="60" cy="34" r="8" fill="#14161c" stroke="#fff" stroke-width="2"/>`,
    ligne: mal => `<rect x="8" y="44" width="104" height="40" rx="5" fill="#26282d" stroke="${N}" stroke-width="2.5"/><rect x="46" y="30" width="28" height="20" rx="3" fill="#dfe3ee" stroke="${N}" stroke-width="2"/>${[30, 90].map(x => `<circle cx="${x}" cy="64" r="11" fill="${mal ? ETEINT : BLEU}" stroke="#fff" stroke-width="3"/>${mal ? '' : `<path d="M${x - 9} 81l-6 9M${x} 82v11M${x + 9} 81l6 9" stroke="${BLEU}" stroke-width="3.5" stroke-linecap="round"/>`}`).join('')}<path d="M52 64h16" stroke="#8a90c0" stroke-width="4"/>`,
    son: mal => `<rect x="6" y="32" width="108" height="56" rx="8" fill="#0a94f5" stroke="${N}" stroke-width="2.5"/>${[33, 87].map(x => `<circle cx="${x}" cy="60" r="21" fill="#d9d9dc" stroke="${N}" stroke-width="2.5"/><circle cx="${x}" cy="60" r="12" fill="#4a5070"/>`).join('')}<circle cx="60" cy="42" r="5" fill="${mal ? '#4a5070' : '#ff3b2f'}" stroke="#fff" stroke-width="1.5"/>${mal ? '' : '<path d="M60 31v-9M51 33l-6-7M69 33l6-7" stroke="#ff3b2f" stroke-width="3" stroke-linecap="round"/>'}`,
    moteurs: () => `<rect x="14" y="42" width="58" height="36" rx="6" fill="#ffd137" stroke="${N}" stroke-width="2.5"/><path d="M26 42v36" stroke="${N}" stroke-width="2"/><rect x="72" y="56" width="16" height="8" fill="url(#metal)" stroke="${N}" stroke-width="1.5"/><rect x="84" y="20" width="22" height="80" rx="8" fill="#34363c" stroke="${N}" stroke-width="2.5"/><path d="M14 52H4M14 68H4" stroke="#d8372a" stroke-width="4"/>`,
    robot: () => `<g transform="translate(50 60)">${robot({marche: true, ligne: true, son: true, blanc: true})}</g>`,
    reset: () => `<rect x="14" y="18" width="92" height="60" rx="5" fill="#26282d"/><rect x="20" y="24" width="80" height="48" fill="#fff"/><path d="M20 24h80v10H20z" fill="#0a7fc2"/><path d="M73 53a13 13 0 1 1-5-10" fill="none" stroke="#0b6b3a" stroke-width="5"/><path d="M62 44l12 3 1-12z" fill="#0b6b3a"/><path d="M8 78h104l6 12H2z" fill="#8b92a3" stroke="${N}" stroke-width="2"/><path d="M60 90v18h34" fill="none" stroke="${N}" stroke-width="4"/>`
  };
  const fiche = (n, mal = false) => `<svg viewBox="0 0 120 120" aria-hidden="true">${FICHES[n](mal)}</svg>`;
  const OUTILS = {
    main: '<rect x="10" y="2" width="12" height="28" rx="4" fill="#14161f" stroke="currentColor" stroke-width="2"/><circle cx="16" cy="9" r="2.500" fill="#ffd137"/><path d="M13 16h6M13 20h6M13 24h6" stroke="currentColor" stroke-width="2"/><path d="M5 5q-3 4 0 8M27 5q3 4 0 8" stroke="#ffd137" stroke-width="2.500" stroke-linecap="round"/>'.replaceAll('.500', '.5'),
    pc: '<rect x="5" y="5" width="22" height="16" rx="2" fill="#5fb0f0" stroke="currentColor" stroke-width="2"/><path d="M1 26h30" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/>'
  };
  const outil = n => OUTILS[n] ? `<svg viewBox="0 0 32 32" aria-hidden="true" fill="none">${OUTILS[n]}</svg>` : Dessins.outil(n);
  return {scene, signal, branchement, cable: CABLE, pose, panneau, fiche, outil, robot};
})();
