// Dessins des pièces et des instruments, en millimètres. Le point (0,0) d'un instrument est son repère :
// le 0 de la règle, le centre du rapporteur, le coin intérieur de l'équerre, la face du bec fixe du pied à coulisse.
const Dessins = (() => {
  const nuit = '#14183d', acier = '#dfe3ff', acier2 = '#aeb6ea', corail = '#ff6b4a', jaune = '#ffd137';
  const suite = (n, f) => Array.from({length: n}, (_, i) => f(i)).join('');
  const texte = (x, y, t, taille, plus = '') => `<text x="${x}" y="${y}" font-size="${taille}" ${plus}>${t}</text>`;
  const chemin = p => 'M' + p.map(x => x.map(v => v.toFixed(3)).join(' ')).join('L') + 'Z';
  const poignee = (x, y, d) => `<g class="poignee" data-prise="tourner" transform="translate(${x} ${y})"><circle r="10" fill="transparent"/><circle r="5.4" fill="${corail}" stroke="${nuit}" stroke-width=".7"/><path d="${d || 'M-2.6 1.4A3 3 0 1 1 1.6 2.5M-4.4.2l1.7 1.8 1.7-1.9'}" fill="none" stroke="${nuit}" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"/></g>`;

  function piece(p) {
    const plein = p.coupe ? 'url(#hachures)' : jaune, trait = `stroke="${nuit}" stroke-width=".35"`;
    let s = '';
    if (p.disque) { const {c, r} = p.disque; s += `<circle cx="${c[0]}" cy="${c[1]}" r="${r}" fill="${jaune}"/><path d="M${c[0] - 3} ${c[1]}h6M${c[0]} ${c[1] - 3}v6" ${trait}/>`; }
    if (p.points) s += `<path d="${chemin(p.points)}" fill="${plein}"/>`;
    s += (p.trous || []).map(({c, r}) => `<circle cx="${c[0]}" cy="${c[1]}" r="${r}" fill="#2b3fe0"/><path d="M${c[0] - r - 2} ${c[1]}h${2 * r + 4}M${c[0]} ${c[1] - r - 2}v${2 * r + 4}" stroke="${nuit}" stroke-width=".3"/><circle cx="${c[0]}" cy="${c[1]}" r=".7" fill="#fff"/>`).join('');
    if (p.arc) {
      const {s: o, base, val} = p.arc, a = Mesures.vers(o, base, 11), b = Mesures.vers(o, base - val, 11);
      s += `<path d="M${a[0]} ${a[1]}A11 11 0 0 0 ${b[0]} ${b[1]}" fill="none" stroke="${nuit}" stroke-width=".7"/>`;
    }
    return s + (p.lettres || []).map(l => `<g transform="translate(${l.x} ${l.y})"><circle r="4.4" fill="${nuit}"/>${texte(0, 1.9, l.t, 5.4, 'fill="#fff" font-weight="700"')}</g>`).join('');
  }

  const regle = () => `<g data-prise="corps"><rect x="-5" width="160" height="24" rx="1.2" fill="#fff" fill-opacity=".86"/><path d="M-5 1.2a1.2 1.2 0 0 1 1.2-1.2h157.6a1.2 1.2 0 0 1 1.2 1.2" fill="none" stroke="${nuit}" stroke-width=".15"/>
    ${suite(151, i => `<path d="M${i} 0v${i % 10 ? i % 5 ? 3 : 4.4 : 6}" stroke="${nuit}" stroke-width="${i % 10 ? .18 : .28}"/>`)}
    ${suite(16, i => texte(i * 10, 10.6, i, 4.2, 'font-weight="600"'))}${texte(5, 18.6, 'cm', 4)}</g>${poignee(105, 17.5)}`;

  function rapporteur() {
    const R = 52, pt = (a, r) => [r * Math.cos(a * Math.PI / 180), -r * Math.sin(a * Math.PI / 180)].map(v => v.toFixed(3)).join(' ');
    return `<g data-prise="corps"><path d="M${-R} 0A${R} ${R} 0 0 1 ${R} 0V7H${-R}Z" fill="#fff" fill-opacity=".78"/>
      <path d="M-22 0A22 22 0 0 1 22 0Z" fill="#fff" fill-opacity=".25" stroke="${nuit}" stroke-width=".15"/>
      <path d="M${-R} 0H${R}M0 0V-5" stroke="${nuit}" stroke-width=".25"/><circle r="1.5" fill="none" stroke="${corail}" stroke-width=".5"/>
      ${suite(181, a => `<path d="M${pt(a, R)}L${pt(a, R - (a % 10 ? a % 5 ? 2.6 : 4 : 5.2))}" stroke="${nuit}" stroke-width="${a % 10 ? .16 : .28}"/>`)}
      ${suite(19, i => `<g transform="rotate(${90 - i * 10})">${texte(0, -(R - 8.4), 180 - i * 10, 3.3, 'font-weight="600"')}${texte(0, -(R - 13.4), i * 10, 3.3, `font-weight="600" style="fill:#b32408"`)}</g>`)}</g>${poignee(0, -R - 6)}`;
  }

  const equerre = () => `<g data-prise="corps"><path d="M0 0V-62H-11V11H70V0Z" fill="${acier}" fill-opacity=".9"/><path d="M0-62V0H70" fill="none" stroke="${nuit}" stroke-width=".3"/>
    <path d="M-11-62V11H70" fill="none" stroke="${acier2}" stroke-width=".8"/><circle cx="-5.5" cy="5.5" r="2.2" fill="#2b3fe0"/></g>${poignee(62, 5.5)}`;

  function pac() {
    const {zero, bout} = Mesures.PAC;
    return `<rect id="tige" y="4.6" x="60" width="60" height="2.8" fill="${acier2}"/>
      <g data-prise="corps"><path d="M-14-3H7V0H${bout}V14H0V50L-5 47-14 26Z" fill="${acier}"/><path d="M0-3V-18L5-10 7-3Z" fill="${acier}"/><path d="M0 14V50M0-18V-3" stroke="${nuit}" stroke-width=".2"/>
      ${suite(81, i => `<path d="M${zero + i} 10v-${i % 10 ? i % 5 ? 2.6 : 3.6 : 4.6}" stroke="${nuit}" stroke-width=".11"/>`)}
      ${suite(9, i => texte(zero + i * 10, 4.2, i * 10, 3.1, 'font-weight="600"'))}${texte(-7, 8, 'mm', 3.6)}</g>
      <g id="coulisseau" data-prise="coulisse"><path d="M0-18L-5-10-7-3V0H36V-3H0Z" fill="${acier2}"/><path d="M0 10H36V20H14V26L5 47 0 50Z" fill="${acier2}"/>
      <path d="M34-3h2v23h-2z" fill="${acier2}"/><path d="M0 14V50M0-18V-3M0 10H34" stroke="${nuit}" stroke-width=".15" fill="none"/>
      ${suite(11, i => `<path class="v" data-v="${i}" d="M${zero + i * .9} 10v${i % 5 ? 2.4 : 3.2}" stroke="${nuit}" stroke-width=".11"/>`)}
      ${[0, 5, 10].map(i => texte(zero + i * .9, 15.4, i, 2.1, 'font-weight="600"')).join('')}
      <circle cx="26" cy="20" r="5" fill="${corail}" stroke="${nuit}" stroke-width=".6"/><path d="M23.4 20h5.2M24.6 18.6L23.2 20l1.4 1.4M27.4 18.6l1.4 1.4-1.4 1.4" fill="none" stroke="${nuit}" stroke-width=".7" stroke-linecap="round" stroke-linejoin="round"/>
      <rect x="0" y="-3" width="36" height="28" fill="transparent"/></g>`;
  }
  return {piece, regle, rapporteur, equerre, pac};
})();
