// Le dessin du portail, vu depuis la cour. Il est construit une fois, puis mis à jour à chaque image.
const Scene = (() => {
  const mur = (x, l) => `<path d="M${x} 262h${l}v138h-${l}z" fill="#e9dcc6"/><path d="M${x} 262h${l}v14h-${l}z" fill="#c9b48f"/><path d="M${x} 386h${l}v14h-${l}z" fill="#d3c2a3"/><path d="M${x} 252h${l}v12h-${l}z" fill="#b5532f"/>`;
  const pilier = x => `<path d="M${x} 206h36v198h-36z" fill="#f5ecdc"/><path d="M${x + 24} 206h12v198h-12z" fill="#d3c2a3"/><path d="M${x - 6} 194h48v14h-48z" fill="#b5532f"/>`;
  const maison = (x, y, l, h, c, t) => `<path d="M${x} ${y}h${l}v${h}h-${l}z" fill="${c}"/><path d="M${x - 10} ${y}l${l / 2 + 10}-46 ${l / 2 + 10} 46z" fill="${t}"/>${[.16, .62].map(k => `<rect fill="#5a7399" x="${x + l * k}" y="${y + 16}" width="${l * .22}" height="24"/>`).join('')}`;
  const arbre = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path d="M-6 0h12v-40h-12z" fill="#7a5a3a"/><circle cy="-66" r="36" fill="#3f8f55"/><circle cx="-14" cy="-76" r="20" fill="#56a96b"/></g>`;
  const roue = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#14183d" stroke-width="6"/><circle cx="${x}" cy="${y}" r="4" fill="#14183d"/>`;
  const PEAU = '#d9a27a';
  const OBJETS = {
    voiture: `<ellipse cy="2" rx="100" ry="9" fill="#0003"/><path d="M-82-24h30V4h-30zM52-24h30V4H52z" fill="#14183d"/><path d="M-62-72l14-44q3-9 13-9h70q10 0 13 9l14 44z" fill="#c93a26"/><path d="M-50-74l10-34q2-6 8-6h64q6 0 8 6l10 34z" fill="#bfe0f2"/><rect x="-92" y="-76" width="184" height="60" rx="16" fill="#e04a33"/><path d="M-92-40h184v12h-184z" fill="#b8311e"/><rect x="-84" y="-66" width="34" height="18" rx="5" fill="#ffd9d2"/><rect x="50" y="-66" width="34" height="18" rx="5" fill="#ffd9d2"/><rect x="-28" y="-60" width="56" height="16" rx="3" fill="#fff"/>`,
    poussette: `<ellipse cy="2" rx="46" ry="6" fill="#0003"/><path d="M-20-60h14v58h-14zM-2-60h14v58H-2z" fill="#26325e"/><path d="M-28-112q0-14 14-14h20q14 0 14 14v56h-48z" fill="#2b8f86"/><circle cx="-4" cy="-144" r="17" fill="${PEAU}"/><path d="M-22-146a18 18 0 0 1 36 0q-4 4-18 4t-18-4z" fill="#4a2f1f"/><path d="M14-96l30 14" stroke="${PEAU}" stroke-width="9" stroke-linecap="round"/><path d="M22-70q0-30 26-30v30z" fill="#ffd137"/><path d="M20-70h40l-8 34h-24z" fill="#f0b400"/>${roue(28, -11, 9)}${roue(52, -11, 9)}`,
    pieton: `<ellipse cy="2" rx="24" ry="5" fill="#0003"/><path d="M-16-62h14v62h-14zM2-62h14V0H2z" fill="#3a3f63"/><path d="M-24-112q0-14 14-14h20q14 0 14 14v54h-48z" fill="#7a4fc0"/><rect x="-14" y="-118" width="28" height="42" rx="8" fill="#ffd137"/><circle cy="-144" r="17" fill="${PEAU}"/><path d="M-18-146a18 18 0 0 1 36 0q-4 6-18 6t-18-6z" fill="#231a14"/>`,
    velo: `<ellipse cy="2" rx="66" ry="6" fill="#0003"/>${roue(-38, -26, 24)}${roue(38, -26, 24)}<path d="M-38-26l18-36h42l16 36M-20-62l18 36 24-36M-38-26h36M-24-72l4 10M22-62l-4-16h16" fill="none" stroke="#1f9d61" stroke-width="6" stroke-linejoin="round" stroke-linecap="round"/><path d="M-34-74h20" stroke="#14183d" stroke-width="8" stroke-linecap="round"/>`
  };
  const NOMS = [['feu', 104, 132, 'Feu clignotant', 224, 178], ['lampe', 806, 132, 'Lampe', 668, 176], ['cellule', 430, 214, 'Faisceau : détecte un passage', 430, 344], ['ferme', 150, 462, 'Capteur « portail fermé »', 270, 392], ['ouvert', 500, 474, 'Capteur « portail ouvert »', 620, 402], ['moteur', 772, 462, 'Moteur', 700, 402]];
  // De la profondeur à l'écran : plus loin, plus haut et plus petit.
  const place = d => d < 1 ? {y: 505 - 97 * d, k: 1.4 - .4 * d} : {y: 408 - 72 * (d - 1), k: 1 - .5 * (d - 1)};
  let $ = {};
  const dessin = () => `<defs><linearGradient id="ciel" x2="0" y2="1"><stop stop-color="#5db3ea"/><stop offset="1" stop-color="#d9f0fb"/></linearGradient><linearGradient id="nuit" x2="0" y2="1"><stop stop-color="#070b2c"/><stop offset="1" stop-color="#1a2560"/></linearGradient><radialGradient id="halo"><stop stop-color="#ffe9a0" stop-opacity=".95"/><stop offset="1" stop-color="#ffe9a0" stop-opacity="0"/></radialGradient><radialGradient id="halo-feu"><stop stop-color="#ff9d1f" stop-opacity=".9"/><stop offset="1" stop-color="#ff9d1f" stop-opacity="0"/></radialGradient></defs>
    <rect width="900" height="500" fill="url(#ciel)"/><circle id="soleil" cx="742" cy="70" r="30" fill="#ffd94d"/>
    <path d="M0 250q120-70 250-30t260-20 390 20v110H0z" fill="#8fc7a0"/>
    ${maison(286, 232, 120, 88, '#f3d9b8', '#a3472c')}${maison(446, 246, 104, 74, '#dfe3ee', '#4d5a7c')}${maison(60, 214, 110, 90, '#f0c9b4', '#7c3f2b')}${arbre(425, 322, .8)}${arbre(588, 322, .9)}${arbre(206, 300, 1)}${arbre(850, 300, 1.2)}
    <path d="M0 316h900v40H0z" fill="#5b6078"/><path d="M0 335h900" stroke="#fff" stroke-width="3" stroke-dasharray="34 24"/><path d="M0 354h900v14H0z" fill="#c4c7d2"/><path d="M0 366h900v36H0z" fill="#b3b6c4"/>
    <g id="loin"></g>
    ${mur(0, 226)}${mur(640, 260)}${pilier(216)}${pilier(612)}
    <path d="M0 400h900v100H0z" fill="#6bb27c"/><path d="M226 400h412l126 100H96z" fill="#c9ccd8"/><path d="M226 400h674v10H214z" fill="#9296ab"/>
    <g id="portail"><path d="M0 236h384v154H0z" fill="none" stroke="#26325e" stroke-width="12" stroke-linejoin="round"/><path d="M6 310h372" stroke="#26325e" stroke-width="8"/><path d="${Array.from({length: 11}, (_, i) => `M${32 + i * 32} 240v148`).join('')}" stroke="#26325e" stroke-width="9"/><path d="M-6 390h396v10H-6z" fill="#8a90a8"/><path d="M-6 392h396" stroke="#14183d" stroke-width="5" stroke-dasharray="6 5"/><path d="M4 398h14v10H4z" fill="#ff6b4a"/></g>
    <path id="faisceau" d="M252 350h360" stroke="#ff3b2f" stroke-width="4" stroke-dasharray="10 7"/><rect x="244" y="338" width="14" height="24" rx="4" fill="#14183d"/><rect x="606" y="338" width="14" height="24" rx="4" fill="#14183d"/>
    <rect id="c-ferme" x="250" y="402" width="26" height="14" rx="3"/><rect id="c-ouvert" x="610" y="402" width="26" height="14" rx="3"/>
    <path d="M652 356q0-12 12-12h70q12 0 12 12v64h-94z" fill="#eef0f7"/><path d="M652 400h94v20h-94z" fill="#b9bed2"/><g id="pignon"><circle r="17" fill="#ffd137"/>${Array.from({length: 8}, (_, i) => `<rect x="-4" y="-22" width="8" height="9" fill="#ffd137" transform="rotate(${i * 45})"/>`).join('')}<circle r="5" fill="#14183d"/></g>
    <g id="pres"></g>
    <g id="alarme"><path d="M556 100h150v44h-150z" fill="#b32408"/><text x="631" y="129" fill="#fff" font-size="20" font-weight="700" text-anchor="middle">ALARME</text></g>
    <rect id="ombre" width="900" height="500" fill="url(#nuit)" style="mix-blend-mode:multiply"/>
    <circle id="h-lampe" cx="664" cy="184" r="190" fill="url(#halo)"/><path d="M652 170h24l-4 28h-16z" fill="#fff" id="ampoule"/><path d="M648 162h32v9h-32z" fill="#14183d"/><path d="M640 194h16" stroke="#14183d" stroke-width="6"/>
    <circle id="h-feu" cx="234" cy="176" r="70" fill="url(#halo-feu)"/><path d="M220 194v-14a14 14 0 0 1 28 0v14z" id="gyro"/><path d="M216 190h36v6h-36z" fill="#14183d"/>
    <g id="noms">${NOMS.map(([, x, y, t, a, b]) => `<path d="M${x} ${y}L${a} ${b}" stroke="#14183d" stroke-width="3"/><circle cx="${a}" cy="${b}" r="5" fill="#14183d"/><rect x="${x - t.length * 5.1 - 12}" y="${y - 18}" width="${t.length * 10.2 + 24}" height="34" rx="8" fill="#14183d"/><text x="${x}" y="${y + 6}" fill="#fff" font-size="18" font-weight="600" text-anchor="middle">${t}</text>`).join('')}</g>
    <g id="choc"><path d="M250 26h400v52H250z" fill="#b32408"/><text x="450" y="60" fill="#fff" font-size="24" font-weight="700" text-anchor="middle"></text></g>`;
  return {
    monter(svg) { svg.innerHTML = dessin(); $ = Object.fromEntries([...svg.querySelectorAll('[id]')].map(e => [e.id, e])); },
    noms(v) { $.noms.style.display = v ? '' : 'none'; },
    peindre(m) {
      const x = bordPortail(m.pos), nuit = Math.max(0, 1 - m.lum / 60), clair = m.feu === 'clignoter' && m.t % .8 < .45;
      $.portail.setAttribute('transform', `translate(${x + 4} 0)`);
      $.pignon.setAttribute('transform', `translate(700 388) rotate(${m.pos * 12})`);
      $['c-ferme'].setAttribute('fill', m.pos <= 0 ? '#ffd137' : '#14183d'); $['c-ouvert'].setAttribute('fill', m.pos >= 100 ? '#ffd137' : '#14183d');
      const o = m.objets.find(q => Math.abs(q.d - 1) <= q.demi);
      $.faisceau.setAttribute('d', o ? `M252 350H${o.x - o.large * .7}` : 'M252 350h360');
      $.gyro.setAttribute('fill', clair ? '#ffb02e' : '#b86a12'); $['h-feu'].style.opacity = clair ? 1 : 0;
      const l = m.lampe === 'allumer'; $['h-lampe'].style.opacity = l ? .45 + nuit * .5 : 0; $.ampoule.setAttribute('fill', l ? '#ffe27a' : '#dfe3ee');
      $.soleil.style.opacity = 1 - nuit; $.ombre.style.opacity = nuit * .85; $.alarme.style.display = m.alarme === 'allumer' && m.t % .6 < .42 ? '' : 'none';
      $.choc.style.display = m.panne ? '' : 'none'; if (m.panne) $.choc.lastChild.textContent = m.panne.startsWith('Choc') ? 'CHOC !' : m.panne.startsWith('Le moteur') ? 'LE MOTEUR FORCE !' : 'ERREUR';
      const objet = q => { const p = place(q.d), px = 430 + (q.x - 430) * p.k; return `<g transform="translate(${px} ${p.y}) scale(${p.k})" opacity="${Math.min(1, (2 - q.d) * 5, q.vitesse ? .2 + q.d * 8 : 1)}">${OBJETS[q.type]}</g>`; };
      const derriere = q => q.type !== 'velo' && q.d > 1 || q.type === 'velo';
      $.loin.innerHTML = m.objets.filter(derriere).map(objet).join(''); $.pres.innerHTML = m.objets.filter(q => !derriere(q)).map(objet).join('');
    }
  };
})();

// ---------- Le graphique des données ----------
function chronogramme(m, lignes, duree) {
  const h = m.hist, fin = duree || Math.max(20, m.t), debut = Math.max(0, m.t - 40, duree ? 0 : fin - 40), L = 640, G = 160, H = 26, W = L - G - 18;
  const X = t => G + (t - debut) / (fin - debut) * W;
  const TITRES = {telecommande: 'Télécommande', pieton: 'Bouton piéton', occupe: 'Passage occupé', ouvert: 'Portail ouvert', ferme: 'Portail fermé', moteur: 'Moteur', feu: 'Feu', lampe: 'Lampe', alarme: 'Alarme', code: 'Code tapé'};
  const etat = (k, x) => k === 'moteur' ? {ouvrir: 'ouvre', fermer: 'ferme'}[x[k]] || '' : ['feu', 'lampe', 'alarme'].includes(k) ? x[k] !== 'eteindre' ? 'marche' : '' : x[k] ? 'oui' : '';
  let s = '';
  lignes.forEach((k, i) => {
    const y = 6 + i * H; let a = null, v = '';
    const clore = t => { if (v) { const x1 = X(Math.max(a, debut)), l = Math.max(2, X(t) - x1); s += `<rect x="${x1.toFixed(1)}" y="${y + 3}" width="${l.toFixed(1)}" height="${H - 8}" class="${v}"/>${l > 46 && v !== 'oui' && v !== 'marche' ? `<text x="${(x1 + l / 2).toFixed(1)}" y="${y + 17}" text-anchor="middle" class="sur">${v}</text>` : ''}`; } };
    s += `<text x="0" y="${y + 17}">${TITRES[k]}</text><path d="M${G} ${y + H - 4}H${L - 18}" class="base"/>`;
    for (const x of h) { if (x.t < debut) continue; const e = etat(k, x); if (e !== v) { clore(x.t); v = e; a = x.t; } }
    clore(m.t);
  });
  const bas = 6 + lignes.length * H, pas = 5;
  for (let t = Math.ceil(debut / pas) * pas; t <= fin; t += pas) s += `<path d="M${X(t).toFixed(1)} 4V${bas}" class="grille"/><text x="${X(t).toFixed(1)}" y="${bas + 14}" text-anchor="middle" class="temps">${t} s</text>`;
  if (m.panne) s += `<path d="M${X(m.t).toFixed(1)} 2V${bas}" class="panne"/><text x="${X(m.t) + 6}" y="16" class="panne-t">${m.panne.split(' :')[0]}</text>`;
  return `<svg viewBox="0 0 ${L} ${bas + 20}" role="img" aria-label="Graphique des données du portail au cours du temps">${s}</svg>`;
}
