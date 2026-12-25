// À gauche, le module à trois LED relié à la carte Arduino. À droite, la rue vue de dessus : 1 m = 10 unités du dessin.
const Scene = (() => {
  const G = 250, E = 10, X = x => G + x * E, HAUT = 215, BAS = 295, MILIEU = 255;
  const LED = [['rouge', '#ff2a1f', '#7a2622', 74], ['orange', '#ffc21a', '#7d6322', 156], ['vert', '#19e06a', '#1f6a40', 238]];
  const BROCHES = [['G', 'vert', '#1fae55', 95], ['Y', 'orange', '#e0a100', 116], ['R', 'rouge', '#e3120b', 137], ['GND', '', '#14161c', 160]];
  const TEINTES = ['#2f6fd6', '#d6453d', '#f4f6fc', '#3b4252', '#e08a1e', '#2f9e6b'];
  // Le module, dessiné d'après la photo du professeur : trois LED, un pied, quatre broches G, Y, R et GND.
  const module = (fils = true) => `<g>
    ${fils ? BROCHES.map(([, k, c, x], i) => { const y = 470; return `<path d="M${x} 398V${y}" stroke="${c}" stroke-width="5" ${k ? `class="fil-${k}"` : ''}/>`; }).join('') : ''}
    <path d="M92 26q0-10 10-10h50q10 0 10 10v252q0 10-8 13-8 4-8 14v43h34q24 0 24 21t-24 21h-106q-24 0-24-21t24-21h34v-43q0-10-8-14-8-3-8-13z" fill="#17181d" stroke="#05060a" stroke-width="2"/>
    <circle cx="70" cy="369" r="9" fill="#f4f6fc" stroke="#c9a227" stroke-width="3"/><circle cx="184" cy="369" r="9" fill="#f4f6fc" stroke="#c9a227" stroke-width="3"/>
    ${LED.map(([k, , sombre, y]) => `<circle class="halo halo-${k}" cx="127" cy="${y}" r="46"/><circle cx="127" cy="${y}" r="31" fill="#d9d9dc"/><circle class="led-${k}" cx="127" cy="${y}" r="28" fill="${sombre}"/><ellipse cx="118" cy="${y - 11}" rx="10" ry="6" fill="#fff" opacity=".45"/><path d="M117 ${y + 39}h20" stroke="#9aa0ae" stroke-width="7"/><path d="M122 ${y + 39}h10" stroke="#3a3d47" stroke-width="7"/>`).join('')}
    ${BROCHES.map(([t, , , x]) => `<text x="${x}" y="368" class="broche" ${t === 'GND' ? 'style="font-size:11px"' : ''}>${t}</text><path d="M${x} 376v26" stroke="#c9ced8" stroke-width="4"/>`).join('')}</g>`;
  const arbre = (x, y) => `<circle cx="${x + 4}" cy="${y + 5}" r="25" fill="#0002"/><circle cx="${x}" cy="${y}" r="25" fill="#4f9d5d"/><circle cx="${x - 7}" cy="${y - 7}" r="13" fill="#6cb879"/>`;
  const fond = (m, q) => `<rect x="${G}" width="650" height="500" fill="#cfe3c4"/><path d="M${G} ${HAUT - 34}h650v34h-650zM${G} ${BAS}h650v34h-650z" fill="#d9dce6"/><path d="M${G} ${HAUT}h650v${BAS - HAUT}h-650z" fill="#5b6078"/><path d="M${G} ${HAUT}h650M${G} ${BAS}h650" stroke="#f4f6fc" stroke-width="4"/>
    ${m.passage ? `<rect x="560" y="18" width="250" height="120" rx="6" fill="#f0c9a0" stroke="#b98240" stroke-width="4"/><path d="M560 78h250" stroke="#b98240" stroke-width="4"/><text x="685" y="62" class="lieu">Collège</text><path d="M734 138h46v43h-46z" fill="#d9dce6"/>` : `<rect x="600" y="30" width="120" height="96" rx="6" fill="#e3a48c" stroke="#a65f45" stroke-width="4"/><path d="M600 78h120" stroke="#a65f45" stroke-width="4"/><circle cx="410" cy="146" r="27" fill="#fff" stroke="#e3120b" stroke-width="8"/><text x="410" y="155" class="lieu">30</text>`}
    ${arbre(310, 70)}${arbre(400, 60)}${arbre(500, 96)}${arbre(860, 90)}${arbre(300, 420)}${arbre(420, 400)}${arbre(540, 430)}${arbre(850, 425)}
    ${m.passage ? Array.from({length: 5}, (_, i) => `<rect x="${X(RUE.passage[0])}" y="${HAUT + 6 + i * 15}" width="35" height="8" fill="#fff"/>`).join('') : ''}
    <path d="M${X(RUE.ligne)} ${HAUT + 3}V${BAS - 3}" stroke="#fff" stroke-width="7"/>
    ${q.includes('voiture') ? `<rect x="${X(RUE.boucle[0])}" y="${HAUT + 12}" width="${(RUE.ligne - RUE.boucle[0]) * E - 8}" height="${BAS - HAUT - 24}" rx="8" fill="none" stroke="#ffd137" stroke-width="3" stroke-dasharray="9 7"/>` : ''}
    ${q.includes('radar') ? `<path d="M${X(RUE.radar)} ${BAS}L${X(RUE.radar - 4)} ${HAUT}h80z" fill="#ffd13755"/><rect x="${X(RUE.radar) - 13}" y="${BAS + 6}" width="26" height="20" rx="4" fill="#3b4252" stroke="#14161c" stroke-width="2"/><circle cx="${X(RUE.radar)}" cy="${BAS + 16}" r="6" fill="#ffd137"/>` : ''}
    ${q.includes('lumiere') ? '<path d="M530 178v24" stroke="#3b4252" stroke-width="6"/><circle cx="530" cy="172" r="12" fill="#f4f6fc" stroke="#14161c" stroke-width="2"/><circle cx="530" cy="172" r="5" fill="#e08a1e"/>' : ''}
    ${q.includes('bouton') ? `<path d="M${X(53.6)} ${BAS + 10}v36" stroke="#3b4252" stroke-width="6"/><rect x="${X(53.6) - 13}" y="${BAS + 6}" width="26" height="30" rx="5" fill="#ffd137" stroke="#14161c" stroke-width="2"/>` : ''}`;
  const auto = (a, i) => { const x = X(a.x), c = TEINTES[a.n % TEINTES.length]; return `<g transform="translate(${x.toFixed(1)} ${MILIEU})"><rect x="-47" y="-19" width="50" height="42" rx="10" fill="#0003"/><rect x="-49" y="-21" width="50" height="42" rx="10" fill="${c}" stroke="#14161c" stroke-width="2"/><path d="M-14-16q6 16 0 32l-8-3v-26zM-41-13l7 3v20l-7 3z" fill="#1c2333"/><path d="M-1-16v8M-1 8v8" stroke="#fff3b0" stroke-width="4"/>${a.v < 7 && a.frein ? '<path d="M-49-17v9M-49 8v9" stroke="#ff2a1f" stroke-width="5"/>' : ''}</g>`; };
  const pieton = (p, t) => {
    const y = p.attend ? BAS + 22 : BAS + 22 - p.p * (BAS - HAUT + 44), b = p.attend ? 0 : Math.sin(t * 9) * 5;
    return `<g transform="translate(${X(49.8)} ${y.toFixed(1)})"><ellipse cx="2" cy="3" rx="15" ry="10" fill="#0003"/><path d="M-6 ${-3 - b}v-6M6 ${-3 + b}v-6" stroke="#14161c" stroke-width="6" stroke-linecap="round"/><ellipse rx="14" ry="8" fill="${p.duree > 8 ? '#7a4fb5' : '#e3632f'}" stroke="#14161c" stroke-width="1.5"/><circle r="7" fill="${p.duree > 8 ? '#e6e6ea' : '#5a3a22'}"/></g>`;
  };
  // Les noms : texte, point visé, place de l'étiquette, capteur nécessaire.
  const NOMS = [['Feu tricolore', 700, 332, 640, 372, ''], ['Bouton piéton', X(53.6), 318, 812, 372, 'bouton'], ['Capteur de voitures', X(38), 283, 460, 392, 'voiture'], ['Radar', X(RUE.radar), 311, 330, 372, 'radar'], ['Capteur de lumière', 530, 170, 400, 150, 'lumiere']];
  let $ = {}, vu = '', avec = false, capteurs = [], avant = new Map(), serie = 0;
  const etiquette = ([t, a, b, x, y]) => { const L = t.length * 9.6 + 22; return `<path d="M${x} ${y}L${a} ${b}" stroke="#14183d" stroke-width="3"/><circle cx="${a}" cy="${b}" r="4" fill="#14183d"/><rect x="${x - L / 2}" y="${y - 17}" width="${L}" height="32" rx="8" fill="#14183d"/><text x="${x}" y="${y + 6}" class="nom">${t}</text>`; };
  return {
    module,
    // Les capteurs présents dans la rue dépendent de la mission.
    equiper(l) { capteurs = l; vu = ''; },
    monter(svg) {
      svg.innerHTML = `<defs><clipPath id="rue"><rect x="${G}" width="650" height="500"/></clipPath></defs><rect width="${G}" height="500" fill="#eef0f7"/><g>${module()}<rect x="20" y="452" width="214" height="60" rx="10" fill="#00818a"/><text x="127" y="484" class="carte">Carte Arduino</text></g>
        <g clip-path="url(#rue)"><g id="fond"></g><g id="mobiles"></g><rect id="ombre" x="${G}" width="650" height="500" fill="#0a1030" opacity="0"/>
        <g id="petit"><path d="M700 ${BAS + 6}v26" stroke="#3b4252" stroke-width="5"/><rect x="660" y="${BAS + 5}" width="66" height="25" rx="7" fill="#17181d" stroke="#f4f6fc" stroke-width="2"/>${LED.map(([k, , s], i) => `<circle class="led-${k}" cx="${673 + i * 20}" cy="${BAS + 17.5}" r="8" fill="${s}"/>`).join('')}</g>
        <circle id="appel" cx="${X(53.6)}" cy="${BAS + 21}" r="7"/><g id="ciel" transform="translate(860 36)"></g></g><path d="M${G} 0v500" stroke="#14183d" stroke-width="4"/>
        <g id="noms"></g><g id="choc"><path d="M350 28h450v52H350z" fill="#b32408"/><text x="575" y="63" class="alerte">DANGER !</text></g>`;
      $ = Object.fromEntries([...svg.querySelectorAll('[id]')].map(e => [e.id, e])); $.svg = svg; vu = '';
    },
    noms(v, m) { avec = v; if (m) this.peindre(m); },
    peindre(m) {
      const cle = m.passage + capteurs.join(); if (cle !== vu) { vu = cle; $.fond.innerHTML = fond(m, capteurs); $.noms.dataset.v = ''; }
      for (const [k, clair, sombre] of LED) { $.svg.querySelectorAll('.led-' + k).forEach(e => e.setAttribute('fill', m[k] ? clair : sombre)); const h = $.svg.querySelector('.halo-' + k); h.setAttribute('fill', clair); h.style.opacity = m[k] ? .4 : 0; $.svg.querySelector('.fil-' + k).style.opacity = m[k] ? 1 : .35; }
      const nuit = m.lum < 20; $.ombre.setAttribute('opacity', nuit ? .55 : 0);
      $.ciel.innerHTML = nuit ? '<path d="M6-18a19 19 0 1 0 12 26A15 15 0 0 1 6-18z" fill="#fff3b0"/>' : '<circle r="15" fill="#ffd137" stroke="#e0a100" stroke-width="3"/>'; $.ciel.style.display = capteurs.includes('lumiere') ? '' : 'none';
      for (const a of m.autos) { a.n ??= serie++; const v = avant.get(a); a.frein = v === undefined ? a.v < .1 : a.v < v - .001 || a.v < .1 || a.frein && a.v === v; avant.set(a, a.v); }
      if (avant.size > 60) avant = new Map(m.autos.map(a => [a, a.v]));
      $.mobiles.innerHTML = m.autos.map(auto).join('') + m.pietons.map(p => pieton(p, m.t)).join('');
      $.appel.style.display = capteurs.includes('bouton') ? '' : 'none'; $.appel.setAttribute('fill', m.temoin ? '#ff2a1f' : m.t < m.bouton ? '#fff' : '#14161c');
      $.choc.style.display = m.panne ? '' : 'none';
      $.noms.innerHTML = avec ? NOMS.filter(n => !n[5] || capteurs.includes(n[5])).map(etiquette).join('') : '';
    }
  };
})();
