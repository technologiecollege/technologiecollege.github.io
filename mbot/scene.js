// Le terrain et le robot, vus de dessus. 1 cm = 5 unités du dessin. Le sol est refait seulement quand le terrain ou les cartons changent.
const Scene = (() => {
  const E = 5, COULEURS = {rouge: '#ff3b2f', verte: '#2fd06b', bleue: '#3f8bff', eteinte: '#dfe3ee'};
  // Dessin inspiré du mBot : châssis bleu, carte électronique, deux yeux (ultrasons) à l'avant. Avant vers la droite.
  const robot = () => `<ellipse cx="12" cy="6" rx="50" ry="36" fill="#0002"/>
    <rect x="-16" y="-33" width="32" height="11" rx="4" fill="#14183d"/><rect x="-16" y="22" width="32" height="11" rx="4" fill="#14183d"/><path d="M-9-33v11M0-33v11M9-33v11M-9 22v11M0 22v11M9 22v11" stroke="#5b6078" stroke-width="2"/>
    <path d="M-30-14q0-8 8-8h46q10 0 14 8l4 8v12l-4 8q-4 8-14 8h-46q-8 0-8-8z" fill="#2f86d6"/><path d="M-30 6v8q0 8 8 8h46q10 0 14-8l4-8z" fill="#2470b8"/>
    <rect x="-22" y="-16" width="40" height="32" rx="4" fill="#f4f6fc"/><rect x="-18" y="-6" width="14" height="12" rx="2" fill="#14183d"/><circle class="bouton-robot" cx="4" cy="0" r="4" fill="#8a90a8"/>
    <circle class="halo-led" fill="none" cx="12" cy="-10" r="13"/><circle class="halo-led" fill="none" cx="12" cy="10" r="13"/><circle class="led" fill="#2fd06b" cx="12" cy="-10" r="4.5"/><circle class="led" fill="#2fd06b" cx="12" cy="10" r="4.5"/>
    <rect x="42" y="-17" width="12" height="34" rx="5" fill="#2470b8"/><circle cx="50" cy="-9" r="6.5" fill="#fff"/><circle cx="50" cy="9" r="6.5" fill="#fff"/><circle cx="52" cy="-9" r="3.5" fill="#14183d"/><circle cx="52" cy="9" r="3.5" fill="#14183d"/>`;
  const croix = ([x, y], i) => `<path d="M${x * E - 12} ${y * E}h24M${x * E} ${y * E - 12}v24" stroke="#d9621f" stroke-width="5"/><text x="${x * E}" y="${y * E - 20}" class="sol">${i + 1}</text>`;
  const caisse = c => `<g transform="translate(${c.x * E} ${c.y * E})"><rect x="5" y="6" width="${c.l * E}" height="${c.h * E}" rx="4" fill="#0002"/><rect width="${c.l * E}" height="${c.h * E}" rx="4" fill="#d9a45f"/><path d="M0 ${c.h * E / 2 - 7}h${c.l * E}v14H0z" fill="#b98240"/><rect width="${c.l * E}" height="${c.h * E}" rx="4" fill="none" stroke="#8f6229" stroke-width="3"/></g>`;
  const sol = m => {
    const T = TERRAINS[m.terrain], p = T.piste, z = T.zone, r = T.regle;
    return `${Array.from({length: 8}, (_, i) => `<path d="M${(i + 1) * 100} 0v500" class="carreau"/>`).join('')}${Array.from({length: 4}, (_, i) => `<path d="M0 ${(i + 1) * 100}h900" class="carreau"/>`).join('')}
      ${p ? `<rect x="${p.x * E}" y="${p.y * E}" width="${p.l * E}" height="${p.h * E}" rx="${p.r * E}" fill="none" stroke="#14183d" stroke-width="${LIGNE * E}"/>` : ''}
      ${T.arrivee ? `<path d="M${T.arrivee * E} 0v500" stroke="#14183d" stroke-width="${LIGNE * E}"/><text x="${T.arrivee * E + 72}" y="40" class="sol">Arrivée</text>` : ''}
      ${z ? `<rect x="${z.x * E}" y="${z.y * E}" width="${z.l * E}" height="${z.h * E}" rx="12" fill="#ffd13766" stroke="#c99700" stroke-width="4" stroke-dasharray="12 8"/><text x="${(z.x + z.l / 2) * E}" y="${z.y * E - 12}" class="sol">${z.nom}</text>` : ''}
      ${r ? `<path d="M${r.x * E} ${r.y * E}h${r.l * E}${Array.from({length: r.l / 10 + 1}, (_, i) => `M${(r.x + i * 10) * E} ${r.y * E - 9}v18`).join('')}" stroke="#4d5278" stroke-width="3"/>${Array.from({length: r.l / 10 + 1}, (_, i) => `<text x="${(r.x + i * 10) * E}" y="${r.y * E + 30}" class="sol petit">${i * 10}${i * 10 === r.l ? ' cm' : ''}</text>`).join('')}` : ''}
      ${(T.reperes || []).map(croix).join('')}${m.cartons.map(caisse).join('')}`;
  };
  // Les noms suivent le robot. Point visé sur le robot, puis décalage de l'étiquette.
  const NOMS = [['Capteur à ultrasons', 10, 0, 110, -62], ['LED', 2.4, -2, -30, -96], ['Bouton', .8, 0, -140, -62], ['Suiveur de ligne (dessous)', 9, 1.2, 120, 74], ['Roue et moteur', 0, 5.5, -90, 90]];
  let $ = {}, vu = '', avec = false;
  const etiquette = ([t, px, py, dx, dy], m) => {
    const [a, b] = m.point(px, py).map(v => v * E), L = t.length * 9.4 + 24, x = Math.min(895 - L / 2, Math.max(5 + L / 2, m.x * E + dx)), y = Math.min(476, Math.max(24, m.y * E + dy));
    return `<path d="M${x} ${y}L${a} ${b}" stroke="#14183d" stroke-width="3"/><circle cx="${a}" cy="${b}" r="4" fill="#14183d"/><rect x="${x - L / 2}" y="${y - 17}" width="${L}" height="32" rx="8" fill="#14183d"/><text x="${x}" y="${y + 6}" fill="#fff" font-size="17" font-weight="600" text-anchor="middle">${t}</text>`;
  };
  return {
    robot,
    monter(svg) {
      svg.innerHTML = `<rect width="900" height="500" fill="#eef0f7"/><g id="sol"></g><path id="trace" fill="none" stroke="#d9621f" stroke-width="4" stroke-dasharray="3 9" stroke-linecap="round"/><path id="cone" fill="#3f8bff"/><g id="robot">${robot()}</g><g id="sol-capteurs"></g><g id="bip"><path d="M0-16v32M10-24v48M20-32v64" stroke="#d9621f" stroke-width="5" stroke-linecap="round" fill="none"/></g><rect x="4" y="4" width="892" height="492" rx="8" fill="none" stroke="#7c5a3a" stroke-width="8"/><g id="noms"></g><g id="choc"><path d="M250 26h400v52H250z" fill="#b32408"/><text x="450" y="61" fill="#fff" font-size="24" font-weight="700" text-anchor="middle">CHOC !</text></g>`;
      $ = Object.fromEntries([...svg.querySelectorAll('[id]')].map(e => [e.id, e])); $.leds = [...svg.querySelectorAll('.led')]; $.halos = [...svg.querySelectorAll('.halo-led')]; $.poussoir = svg.querySelector('.bouton-robot'); vu = '';
    },
    noms(v, m) { avec = v; if (m) this.peindre(m); },
    peindre(m) {
      const cle = m.terrain + JSON.stringify(m.cartons); if (cle !== vu) { vu = cle; $.sol.innerHTML = sol(m); }
      $.robot.setAttribute('transform', `translate(${m.x * E} ${m.y * E}) rotate(${m.a})`);
      const c = COULEURS[m.led], allume = m.led !== 'eteinte';
      $.leds.forEach(l => l.setAttribute('fill', c)); $.halos.forEach(h => { h.setAttribute('fill', c); h.style.opacity = allume ? .45 : 0; });
      $.poussoir.setAttribute('fill', m.t < m.bouton ? '#ffd137' : '#8a90a8');
      const [x, y] = m.point(CORPS.avant, 0), d = Math.min(m.distance, 60), bord = e => `${(x + d * Math.cos(rad(m.a + e))) * E} ${(y + d * Math.sin(rad(m.a + e))) * E}`;
      $.cone.setAttribute('d', `M${x * E} ${y * E}L${bord(-12)}A${d * E} ${d * E} 0 0 1 ${bord(12)}z`); $.cone.style.opacity = m.distance < 60 ? .3 : .12;
      $['sol-capteurs'].innerHTML = [[-1, m.lg], [1, m.ld]].map(([k, noir]) => { const [a, b] = m.point(SUIVEUR.x + 3.4, k * 2.6); return `<circle cx="${a * E}" cy="${b * E}" r="6" fill="${noir ? '#14183d' : '#fff'}" stroke="#ffd137" stroke-width="3"/>`; }).join('');
      const h = m.hist; let t = h.length ? `M${h[0].x * E} ${h[0].y * E}` : ''; for (let i = 8; i < h.length; i += 8) t += `L${(h[i].x * E).toFixed(0)} ${(h[i].y * E).toFixed(0)}`; $.trace.setAttribute('d', t);
      $.bip.style.display = m.t < m.bipFin ? '' : 'none'; $.bip.setAttribute('transform', `translate(${m.x * E + 40} ${Math.max(40, m.y * E - 60)})`);
      $.choc.style.display = m.panne ? '' : 'none'; $.noms.innerHTML = avec ? NOMS.map(n => etiquette(n, m)).join('') : '';
    }
  };
})();
