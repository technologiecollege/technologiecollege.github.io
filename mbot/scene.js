// Le terrain et le robot, vus de dessus. 1 cm = 5 unités du dessin. Le sol est refait seulement quand le terrain ou les cartons changent.
const Scene = (() => {
  // Les voyants du capteur de ligne : bleus quand il voit du blanc, éteints (gris clair) quand il voit du noir.
  const BLEU = '#0a2bff', ETEINT = '#c9ced8';
  // Petits traits de lumière autour d'un voyant : angles en degrés, début et fin des traits depuis le centre du voyant.
  const rayons = (x, y, angles, de, a, l) => { const d = angles.map(t => { const c = Math.cos(rad(t)), n = Math.sin(rad(t)); return `M${(x + de * c).toFixed(1)} ${(y + de * n).toFixed(1)}L${(x + a * c).toFixed(1)} ${(y + a * n).toFixed(1)}`; }).join(''); return `<path d="${d}" fill="none" stroke="#fff" stroke-width="${l * 1.9}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${BLEU}" stroke-width="${l}" stroke-linecap="round"/>`; };
  const E = 5, COULEURS = {rouge: '#ff3b2f', verte: '#2fd06b', bleue: '#3f8bff', eteinte: '#dfe3ee'};
  // Le robot sur le terrain, avant vers la droite, aux proportions du vrai mBot. Le bouton est à l'avant, côté gauche du robot (vers le haut ici).
  const vis = (x, y) => `<circle cx="${x}" cy="${y}" r="2.4" fill="#8d95a3" stroke="#e6eaf0" stroke-width="1"/><path d="M${x - 1.2} ${y}h2.4M${x} ${y - 1.2}v2.4" stroke="#e6eaf0" stroke-width=".8"/>`;
  const robot = () => `<ellipse cx="12" cy="6" rx="50" ry="36" fill="#0002"/><g stroke="#0c0e1a" stroke-width="1.5" stroke-linejoin="round">
    ${[-34, 22].map(y => `<rect x="-19" y="${y}" width="38" height="12" rx="4" fill="#34363c"/><path d="M-18 ${y + 4}h36M-18 ${y + 8}h36" stroke-width="1"/>`).join('')}
    <path d="M-30-23h82q3 0 3 3t-3 3H42v34h10q3 0 3 3t-3 3h-82z" fill="#0a94f5"/>
    <rect x="42" y="-12" width="13" height="24" rx="1.5" fill="#26282d"/><rect x="27" y="-15" width="12" height="30" rx="2" fill="#3f4148"/>
    <rect x="29" y="-13.5" width="15" height="10.5" rx="2" fill="#d9d9dc"/><rect x="29" y="3" width="15" height="10.5" rx="2" fill="#d9d9dc"/>
    <rect x="-28" y="-19" width="54" height="38" rx="4" fill="#b3bdca"/></g><rect x="-26" y="-17" width="50" height="34" rx="3" fill="none" stroke="#e6eaf0" stroke-width="1.5"/>
    ${vis(-21, -13)}${vis(-21, 13)}${vis(11, -11)}${vis(21, -14)}${vis(11, 11)}${vis(21, 14)}
    <circle class="halo-led" fill="none" cx="14" cy="-5" r="11"/><circle class="halo-led" fill="none" cx="14" cy="5" r="11"/><rect class="led" fill="#2fd06b" x="11" y="-8" width="6" height="6" rx="1" stroke="#0c0e1a"/><rect class="led" fill="#2fd06b" x="11" y="2" width="6" height="6" rx="1" stroke="#0c0e1a"/>
    <circle class="bouton-robot" cx="16.5" cy="-13" r="2.8" fill="#14161c" stroke="#e6eaf0" stroke-width=".8"/>
    ${[-1, 1].map(k => `<g class="lueur">${rayons(SUIVEUR.x * E, k * SUIVEUR.y * E, [k * 5, k * 38, k * 71], 11, 22, 3.2)}</g>`).join('')}${[-1, 1].map(k => `<circle class="voyant" cx="${SUIVEUR.x * E}" cy="${k * SUIVEUR.y * E}" r="5.2" stroke="#fff" stroke-width="1.3"/>`).join('')}`;
  // Le schéma légendé : d'après l'image fournie par le professeur, avant vers le bas. Le côté gauche du robot est donc à droite du dessin.
  const croisee = (x, y) => `<circle cx="${x}" cy="${y}" r="24" fill="#8d95a3" stroke="#dfe4ea" stroke-width="7"/><path d="M${x - 11} ${y}h22M${x} ${y - 11}v22" stroke="#dfe4ea" stroke-width="5"/>`;
  const legende = (x, y, l, lignes, ...cibles) => `${cibles.map(([a, b, c, d]) => `<path d="M${a} ${b}L${c} ${d}" stroke="#fff" stroke-width="16"/><path d="M${a} ${b}L${c} ${d}" stroke="#e3120b" stroke-width="8" marker-end="url(#fleche)"/>`).join('')}<rect x="${x - l / 2}" y="${y - (lignes[1] ? 62 : 40)}" width="${l}" height="${lignes[1] ? 124 : 80}" rx="20" fill="#dcf0fd" stroke="#0b63b8" stroke-width="6"/><text x="${x}" y="${y + (lignes[1] ? -6 : 16)}" class="fort">${lignes[0]}</text>${lignes[1] ? `<text x="${x}" y="${y + 40}">${lignes[1]}</text>` : ''}`;
  const portrait = () => `<defs><marker id="fleche" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0l10 5-10 5z" fill="#e3120b"/></marker></defs>
    <g stroke="#0c0e1a" stroke-width="7" stroke-linejoin="round"><path d="M398 380h26v148h-26zM1112 380h26v148h-26z" fill="#e6eaf0"/>
    ${[262, 1124].map(x => `<rect x="${x}" y="246" width="150" height="430" rx="42" fill="#34363c"/><path d="M${x + 42} 252v418M${x + 94} 252v418" stroke-width="4"/>`).join('')}
    <path d="M415 160q0-14 14-14h680q14 0 14 14l-4 664q0 14-15 14t-17-14l-6-42H457l-6 42q-2 14-17 14t-15-14z" fill="#0a94f5"/>
    <rect x="610" y="776" width="316" height="62" rx="9" fill="#26282d"/><path d="M724 778v58M812 778v58" stroke-width="4"/><rect x="548" y="656" width="440" height="92" rx="12" fill="#3f4148"/>
    ${[580, 832].map(x => `<rect x="${x}" y="690" width="128" height="88" rx="12" fill="#d9d9dc"/><path d="M${x + 4} 758h120" stroke-width="5"/>`).join('')}
    <rect x="446" y="150" width="646" height="490" rx="24" fill="#b3bdca"/></g><rect x="462" y="166" width="614" height="458" rx="16" fill="none" stroke="#dfe4ea" stroke-width="9"/>
    <path d="M496 146h64v44h-64zM978 146h64v44h-64zM506 622v-36h128v36M902 622v-36h128v36" fill="none" stroke="#dfe4ea" stroke-width="9"/>
    ${[[507, 222], [1029, 222], [568, 500], [968, 500], [486, 588], [1050, 588]].map(v => croisee(...v)).join('')}<text x="769" y="330" class="marque">mBot</text>
    <rect x="668" y="470" width="58" height="58" rx="9" fill="#1b9bff" stroke="#0c0e1a" stroke-width="7"/><rect x="812" y="470" width="58" height="58" rx="9" fill="#2fdc62" stroke="#0c0e1a" stroke-width="7"/>
    <circle cx="1009" cy="544" r="19" fill="#14161c" stroke="#dfe4ea" stroke-width="6"/>${[666, 870].map(x => `${rayons(x, 808, x < 769 ? [94, 124, 154] : [86, 56, 26], 38, 66, 9)}<circle cx="${x}" cy="808" r="22" fill="${BLEU}" stroke="#fff" stroke-width="6"/>`).join('')}
    ${legende(769, 72, 380, ['2 LED', '(rouge, vert, bleu)'], [612, 134, 686, 462], [926, 134, 852, 462])}
    ${legende(1336, 130, 372, ['Bouton', 'lance le programme'], [1206, 192, 1022, 524])}
    ${legende(200, 130, 380, ['2 moteurs', 'un par roue'], [246, 192, 324, 262])}
    ${legende(220, 800, 428, ['Capteur à ultrasons', 'mesure la distance'], [434, 780, 572, 736])}
    ${legende(769, 950, 740, ['Capteur de ligne', 'voyant bleu sur blanc, éteint sur noir'], [722, 888, 690, 838], [816, 888, 846, 838])}
    <text x="1320" y="800" class="cote">Avant du robot</text><path d="M1320 826v66" stroke="#4d5278" stroke-width="8"/><path d="M1298 884l22 30 22-30z" fill="#4d5278"/>`;
  const croix = ([x, y], i) => `<path d="M${x * E - 12} ${y * E}h24M${x * E} ${y * E - 12}v24" stroke="#d9621f" stroke-width="5"/><text x="${x * E}" y="${y * E - 20}" class="sol">${i + 1}</text>`;
  const caisse = c => `<g transform="translate(${c.x * E} ${c.y * E})"><rect x="5" y="6" width="${c.l * E}" height="${c.h * E}" rx="4" fill="#0002"/><rect width="${c.l * E}" height="${c.h * E}" rx="4" fill="#d9a45f"/><path d="M0 ${c.h * E / 2 - 7}h${c.l * E}v14H0z" fill="#b98240"/><rect width="${c.l * E}" height="${c.h * E}" rx="4" fill="none" stroke="#8f6229" stroke-width="3"/></g>`;
  const sol = m => {
    const T = TERRAINS[m.terrain], p = T.piste, z = T.zone, r = T.regle;
    return `${Array.from({length: 8}, (_, i) => `<path d="M${(i + 1) * 100} 0v500" class="carreau"/>`).join('')}${Array.from({length: 4}, (_, i) => `<path d="M0 ${(i + 1) * 100}h900" class="carreau"/>`).join('')}
      ${p ? `<rect x="${p.x * E}" y="${p.y * E}" width="${p.l * E}" height="${p.h * E}" rx="${p.r * E}" fill="none" stroke="#14183d" stroke-width="${LIGNE * E}"/>` : ''}
      ${T.arrivee ? `<path d="M${T.arrivee.x * E} ${T.arrivee.y * E}v${T.arrivee.h * E}" stroke="#14183d" stroke-width="${LIGNE * E}"/><text x="${T.arrivee.x * E}" y="${T.arrivee.y * E - 14}" class="sol">Arrivée</text>` : ''}
      ${z ? `<rect x="${z.x * E}" y="${z.y * E}" width="${z.l * E}" height="${z.h * E}" rx="12" fill="#ffd13766" stroke="#c99700" stroke-width="4" stroke-dasharray="12 8"/><text x="${(z.x + z.l / 2) * E}" y="${z.y * E - 12}" class="sol">${z.nom}</text>` : ''}
      ${r ? `<path d="M${r.x * E} ${r.y * E}h${r.l * E}${Array.from({length: r.l / 10 + 1}, (_, i) => `M${(r.x + i * 10) * E} ${r.y * E - 9}v18`).join('')}" stroke="#4d5278" stroke-width="3"/>${Array.from({length: r.l / 10 + 1}, (_, i) => `<text x="${(r.x + i * 10) * E}" y="${r.y * E + 30}" class="sol petit">${i * 10}${i * 10 === r.l ? ' cm' : ''}</text>`).join('')}` : ''}
      ${(T.reperes || []).map(croix).join('')}${m.cartons.map(caisse).join('')}`;
  };
  // Les noms suivent le robot. Point visé sur le robot, puis décalage de l'étiquette.
  const NOMS = [['Capteur à ultrasons', 10, 0, 110, -62], ['LED', 2.8, 1, -30, 96], ['Bouton', 3.3, -2.6, -60, -96], ['Capteur de ligne (dessous)', 9.8, 1, 130, 74], ['Roue et moteur', 0, 5.5, -150, 62]];
  let $ = {}, vu = '', avec = false;
  // Les ultrasons, très ralentis : un signal part du capteur (bleu), touche l'obstacle, puis revient (orange). Le suivant part ensuite.
  // Dessinés dans le repère du robot, si le terrain de départ le demande (ondes: true).
  const SON = 70, onde = {t: 0, s: 0};
  const ondes = m => {
    if (m.t < onde.t || !m.t) onde.s = 0; else onde.s += (m.t - onde.t) * SON;
    onde.t = m.t; const d = m.distance; if (!m.t || d > 300) return '';
    if (onde.s > 2 * d) onde.s = 0;
    const va = onde.s < d, r = va ? onde.s : 2 * d - onde.s; let c = '';
    for (const e of [0, 3, 6]) {
      const q = va ? r - e : r + e; if (q < 1 || q > d) continue;
      const x = CORPS.avant + q * Math.cos(rad(12)), h = 1.5 + q * Math.sin(rad(12)), creux = (va ? 1 : -1) * (1 + h * .35);
      c += `M${(x * E).toFixed(1)} ${(-h * E).toFixed(1)}Q${((x + creux) * E).toFixed(1)} 0 ${(x * E).toFixed(1)} ${(h * E).toFixed(1)}`;
    }
    return `<path d="${c}" class="onde ${va ? 'envoyee' : 'recue'}"/>`;
  };
  const LEGENDE = '<path d="M30 452q12 14 0 28M42 452q12 14 0 28" class="onde envoyee"/><text x="66" y="473">Signal envoyé</text><path d="M262 452q-12 14 0 28M274 452q-12 14 0 28" class="onde recue"/><text x="290" y="473">Signal reçu</text>';
  const etiquette = ([t, px, py, dx, dy], m) => {
    const [a, b] = m.point(px, py).map(v => v * E), L = t.length * 9.4 + 24, x = Math.min(895 - L / 2, Math.max(5 + L / 2, m.x * E + dx)), y = Math.min(476, Math.max(24, m.y * E + dy));
    return `<path d="M${x} ${y}L${a} ${b}" stroke="#14183d" stroke-width="3"/><circle cx="${a}" cy="${b}" r="4" fill="#14183d"/><rect x="${x - L / 2}" y="${y - 17}" width="${L}" height="32" rx="8" fill="#14183d"/><text x="${x}" y="${y + 6}" fill="#fff" font-size="17" font-weight="600" text-anchor="middle">${t}</text>`;
  };
  return {
    portrait,
    monter(svg) {
      svg.innerHTML = `<rect width="900" height="500" fill="#eef0f7"/><g id="sol"></g><path id="trace" fill="none" stroke="#d9621f" stroke-width="4" stroke-dasharray="3 9" stroke-linecap="round"/><path id="cone" fill="#3f8bff"/><g id="ondes"></g><g id="robot">${robot()}</g><g id="legende" class="legende">${LEGENDE}</g><g id="bip"><path d="M0-16v32M10-24v48M20-32v64" stroke="#d9621f" stroke-width="5" stroke-linecap="round" fill="none"/></g><rect x="4" y="4" width="892" height="492" rx="8" fill="none" stroke="#7c5a3a" stroke-width="8"/><g id="noms"></g><g id="choc"><path d="M250 26h400v52H250z" fill="#b32408"/><text x="450" y="61" fill="#fff" font-size="24" font-weight="700" text-anchor="middle">CHOC !</text></g>`;
      $ = Object.fromEntries([...svg.querySelectorAll('[id]')].map(e => [e.id, e])); $.leds = [...svg.querySelectorAll('.led')]; $.halos = [...svg.querySelectorAll('.halo-led')]; $.voyants = [...svg.querySelectorAll('.voyant')]; $.lueurs = [...svg.querySelectorAll('.lueur')]; $.poussoir = svg.querySelector('.bouton-robot'); vu = '';
    },
    noms(v, m) { avec = v; if (m) this.peindre(m); },
    peindre(m) {
      const cle = m.terrain + JSON.stringify(m.cartons); if (cle !== vu) { vu = cle; $.sol.innerHTML = sol(m); }
      $.robot.setAttribute('transform', `translate(${m.x * E} ${m.y * E}) rotate(${m.a})`);
      const c = COULEURS[m.led], allume = m.led !== 'eteinte';
      $.leds.forEach(l => l.setAttribute('fill', c)); $.halos.forEach(h => { h.setAttribute('fill', c); h.style.opacity = allume ? .45 : 0; });
      $.poussoir.setAttribute('fill', m.t < m.bouton ? '#ffd137' : '#14161c');
      const [x, y] = m.point(CORPS.avant, 0), d = Math.min(m.distance, 60), bord = e => `${(x + d * Math.cos(rad(m.a + e))) * E} ${(y + d * Math.sin(rad(m.a + e))) * E}`;
      $.cone.setAttribute('d', `M${x * E} ${y * E}L${bord(-12)}A${d * E} ${d * E} 0 0 1 ${bord(12)}z`); $.cone.style.opacity = m.distance < 60 ? .3 : .12;
      [m.lg, m.ld].forEach((noir, i) => { $.voyants[i].setAttribute('fill', noir ? ETEINT : BLEU); $.lueurs[i].style.display = noir ? 'none' : ''; });
      $.legende.style.display = m.ondes ? '' : 'none'; $.ondes.innerHTML = m.ondes ? ondes(m) : ''; if (m.ondes) $.ondes.setAttribute('transform', $.robot.getAttribute('transform'));
      const h = m.hist; let t = h.length ? `M${h[0].x * E} ${h[0].y * E}` : ''; for (let i = 8; i < h.length; i += 8) t += `L${(h[i].x * E).toFixed(0)} ${(h[i].y * E).toFixed(0)}`; $.trace.setAttribute('d', t);
      $.bip.style.display = m.t < m.bipFin ? '' : 'none'; $.bip.setAttribute('transform', `translate(${m.x * E + 40} ${Math.max(40, m.y * E - 60)})`);
      $.choc.style.display = m.panne ? '' : 'none'; $.noms.innerHTML = avec ? NOMS.map(n => etiquette(n, m)).join('') : '';
    }
  };
})();
