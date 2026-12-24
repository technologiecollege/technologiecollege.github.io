// Étape 2 : pour chaque machine, la mission, les réglages, le jugement et le dessin de la fabrication.
// juger(r) rend {ok, stop, defauts, note}. stop : moment (de 0 à 1) où la machine s'arrête à cause d'un problème.
// dessin(r, t, j) dessine la fabrication à l'instant t, de 0 à 1.
const FABRIQUER = (() => {
  const N = '#14183d', B = '#fff', J = '#ffd137', C = '#ff6b4a', BOIS = '#e0ae74', BRULE = '#5b3413';
  // Hasard fixe : la même fabrication donne toujours le même dessin.
  const alea = i => { const x = Math.sin(i * 127.1) * 43758.5; return x - Math.floor(x); };
  const texte = (x, y, t, s = 17) => `<text x="${x}" y="${y}" font-size="${s}">${t}</text>`;

  // Contours calculés une seule fois
  const roue = (() => {
    let d = '';
    for (let i = 0; i < 16; i++) for (const [a, r] of [[-7, 92], [-4, 118], [4, 118], [7, 92]]) {
      const t = (i * 22.5 + a) * Math.PI / 180;
      d += `${d ? 'L' : 'M'}${(230 + r * Math.sin(t)).toFixed(1)} ${(220 - r * Math.cos(t)).toFixed(1)}`;
    }
    return d + 'Z';
  })();
  const poisson = 'M96 220C140 140 260 130 320 205L384 150Q366 220 384 290L320 235C260 310 140 300 96 220Z';
  const trajet = d => { const e = document.createElementNS('http://www.w3.org/2000/svg', 'path'); e.setAttribute('d', d); const l = e.getTotalLength(); return t => { const q = e.getPointAtLength(l * Math.min(1, Math.max(0, t))); return [q.x, q.y]; }; };
  const surRoue = trajet(roue), surPoisson = trajet(poisson);
  const trace = (d, t, style) => t <= 0 ? '' : `<path d="${d}" pathLength="1" fill="none" stroke-dasharray="${Math.min(1, t)} 2" ${style}/>`;

  return {
    imprimante: {
      mission: 'Imprime ce petit trophée en PLA : solide, avec des couches discrètes, en moins d’une heure.',
      duree: 9000,
      apres: 'Attends que le plateau refroidisse, puis retire la pièce avec une spatule et enlève les supports.',
      reglages: {
        temp: ['Température de la buse', {170: '170 °C', 220: '220 °C', 270: '270 °C'}],
        couche: ['Hauteur d’une couche', {1: '0,1 mm', 2: '0,2 mm', 3: '0,3 mm'}],
        rempli: ['Remplissage', {0: '0 %', 15: '15 %', 100: '100 %'}],
        support: ['Supports sous les parties en l’air', {non: 'Non', oui: 'Oui'}]
      },
      minutes: r => ({1: 80, 2: 45, 3: 32})[r.couche] + ({0: -12, 15: 0, 100: 40})[r.rempli] + (r.support === 'oui' ? 8 : 0),
      juger(r) {
        const d = [], min = this.minutes(r);
        if (r.temp === '170') return {ok: false, stop: .3, defauts: ['À 170 °C, le PLA ne fond pas assez : le fil sort mal et les couches ne se collent pas. L’impression est arrêtée.']};
        if (r.temp === '270') d.push('À 270 °C, le PLA est trop liquide : il coule et laisse des fils partout.');
        if (r.support === 'non') d.push('La coupe du trophée dépasse dans le vide : sans supports, les premières couches tombent.');
        if (r.couche === '3') d.push('Avec des couches de 0,3 mm, les marches se voient beaucoup sur la surface.');
        if (r.rempli === '0') d.push('À 0 %, la pièce est vide : elle s’écrase facilement et le dessus s’affaisse.');
        if (min >= 60) d.push(`Durée : environ ${min} minutes. C’est plus d’une heure${r.rempli === '100' ? ', et remplir à 100 % consomme beaucoup de plastique' : ''}${r.couche === '1' ? '. Des couches deux fois plus fines, c’est deux fois plus de couches' : ''}.`);
        return {ok: !d.length, stop: null, defauts: d, note: `Durée : environ ${min} minutes. À 220 °C, le PLA fond bien. Un remplissage de 15 % suffit pour être solide sans gaspiller, et les supports portent la coupe pendant l’impression.`};
      },
      dessin(r, t, j) {
        const lh = {1: 5, 2: 10, 3: 20}[r.couche], total = 300 / lh, k = t * total, n = Math.min(total, Math.floor(k)), haut = 104;
        const X = 320, lit = haut + n * lh + 6, froid = r.temp === '170', chaud = r.temp === '270';
        const demi = h => h < 40 ? 110 : h < 170 ? 32 : 100;
        let s = '';
        if (!t) return `<path d="M40 60h560" stroke="#aeb6ea" stroke-width="12"/><path d="M170 404h300l14 14H156z" fill="${B}"/><path d="M156 418h328v9H156z" fill="#aeb6ea"/>
          <path d="M210 402v-40h78V234h-68V104h200v130h-68v128h78v40z" fill="${J}" fill-opacity=".22" stroke="${J}" stroke-width="4" stroke-dasharray="10 8"/><g transform="translate(560 0)"><rect x="-27" y="24" width="54" height="56" rx="7" fill="${B}"/><path d="M-13 80h26l-7 18H-6z" fill="${C}"/></g>` + texte(320, 176, 'Pièce à imprimer');
        for (let i = 0; i < n; i++) {
          const h = i * lh, w = demi(h), y = lit - (i + 1) * lh, dx = froid ? (alea(i) - .5) * 34 : chaud ? (alea(i) - .5) * 9 : 0;
          const plein = h < lh || Math.abs(h - 170) < lh || h + lh > 299 || (h < 40 && h + lh >= 40);
          if (r.support === 'oui' && h >= 40 && h < 170) s += [-1, 1].map(c => `<path d="M${X + c * 38} ${y + lh / 2}H${X + c * 98}" stroke="#aeb6ea" stroke-width="${lh * .7}" stroke-dasharray="6 9"/>`).join('');
          if (froid && alea(i + 50) < .35) { s += `<rect x="${X - w * .7 + dx}" y="${y}" width="${w * .8}" height="${lh * .7}" rx="${lh / 3}" fill="${J}"/>`; continue; }
          s += `<rect x="${X - w + dx}" y="${y}" width="${2 * w}" height="${lh}" rx="${lh / 2}" fill="${J}" stroke="#c99a00" stroke-width="${lh / 9}"/>`;
          if (!plein && r.rempli !== '100') s += `<rect x="${X - w + 9 + dx}" y="${y}" width="${2 * w - 18}" height="${lh + .5}" fill="${r.rempli === '0' ? N : 'url(#grille)'}"/>`;
          if (r.support === 'non' && h >= 170 && h < 200) s += [-1, 1].map(c => [44, 58, 72, 86].map((q, a) => { const l = 26 + alea(a * 7 + i + c) * 70; return `<path d="M${X + c * q} ${y + lh}q${c * 5} ${l * .6} ${c * -3} ${l}" stroke="${J}" stroke-width="5" fill="none" stroke-linecap="round"/>`; }).join('')).join('');
          if (chaud && h > 45 && h < 165 && i % Math.max(1, Math.round(20 / lh)) === 0) s += `<path d="M${X + 30} ${y}q${40 + alea(i) * 40} ${20 + alea(i + 3) * 26} ${64 + alea(i + 1) * 26} ${-6}M${X - 30} ${y}q-40 ${30 + alea(i) * 20} -${60 + alea(i + 2) * 30} 6" stroke="${J}" stroke-width="2" fill="none"/>`;
        }
        if (r.rempli === '0' && n === total) s += `<path d="M${X - 84} ${lit - 300}q84 46 168 0z" fill="${N}"/>`;
        const w = n < total ? demi(n * lh) : 0, a = k % 1, bx = n >= total ? 560 : X - w + 2 * w * (n % 2 ? 1 - a : a);
        return `<path d="M40 60h560" stroke="#aeb6ea" stroke-width="12"/><path d="M170 ${lit}h300l14 14H156z" fill="${B}"/><path d="M156 ${lit + 14}h328v9H156z" fill="#aeb6ea"/>${s}
          <g transform="translate(${bx} 0)"><rect x="-27" y="24" width="54" height="56" rx="7" fill="${B}"/><path d="M-13 80h26l-7 18H-6z" fill="${C}"/><path d="M0 24V0" stroke="${J}" stroke-width="6"/></g>`;
      }
    },

    fraiseuse: {
      mission: 'Usine ce porte-clés en forme de poisson dans du contreplaqué de 6 mm, avec une fraise fine de 2 mm. Les bords doivent être nets.',
      duree: 9000,
      apres: 'Attends l’arrêt complet de la broche, ouvre le capot, retire la pièce et aspire les copeaux.',
      reglages: {
        fix: ['Fixation de la plaque', {pose: 'Simplement posée', colle: 'Adhésif double face'}],
        fond: ['Profondeur totale', {f4: '4 mm', f62: '6,2 mm', f10: '10 mm'}],
        passe: ['Matière enlevée à chaque passage', {2: '2 mm environ', tout: 'Tout d’un coup'}],
        avance: ['Vitesse d’avance', {1: '1 mm/s', 6: '6 mm/s', 20: '20 mm/s'}]
      },
      juger(r) {
        if (r.fix === 'pose') return {ok: false, stop: .2, defauts: ['La plaque n’est pas fixée : la fraise l’entraîne et elle tourne. Arrêt d’urgence !']};
        if (r.passe === 'tout') return {ok: false, stop: .25, defauts: ['Enlever toute l’épaisseur d’un coup force beaucoup trop sur une fraise de 2 mm : elle casse.']};
        if (r.avance === '20') return {ok: false, stop: .4, defauts: ['À 20 mm/s, la fraise avance plus vite qu’elle ne coupe : elle arrache le bois, puis casse.']};
        const d = [];
        if (r.avance === '1') d.push('À 1 mm/s, la fraise frotte au même endroit : elle chauffe et noircit le bois.');
        if (r.fond === 'f4') d.push('La plaque fait 6 mm : à 4 mm de profondeur, le poisson reste attaché au fond.');
        if (r.fond === 'f10') d.push('À 10 mm, la pièce est coupée, mais la fraise creuse 4 mm dans le plateau martyr pour rien.');
        return {ok: !d.length, stop: null, defauts: d, note: 'La plaque est bien fixée. En plusieurs passages, la fraise ne force pas. À 6,2 mm, elle traverse juste la plaque et marque à peine le martyr.'};
      },
      dessin(r, t, j) {
        const fond = ({f4: 4, f62: 6.2, f10: 10})[r.fond], np = r.passe === 'tout' ? 1 : Math.ceil(fond / 2.1), casse = j.stop && t >= j.stop && r.fix !== 'pose', vole = j.stop && t >= j.stop && r.fix === 'pose';
        const k = Math.min(np - .0001, t * np), pas = Math.floor(k), a = k - pas, prof = fond * (pas + 1) / np, [x, y] = surPoisson(a), fini = t >= 1;
        const bord = r.avance === '20' ? 'stroke-width="17" stroke-linejoin="bevel"' : 'stroke-width="11" stroke-linejoin="round"', noir = r.avance === '1';
        const teinte = q => q >= 6 ? '#8d6641' : ['#c4925a', '#a87848', '#8f6238'][Math.min(2, Math.floor(q / 2.1))];
        const detache = fini && fond > 6;
        let plaque = `<path d="M62 100h356v240H62z" fill="${BOIS}"/><path d="M62 132q180 14 356-6M62 318q160-16 356 4M62 226q20 6 34-2" stroke="#c4925a" stroke-width="3" fill="none"/>`;
        const sillon = (d, c) => (noir ? trace(poisson, d, `stroke="${BRULE}" stroke-width="19"`) : '') + trace(poisson, d, `stroke="${c}" ${bord}`);
        if (pas) plaque += sillon(1, teinte(fond * pas / np));
        plaque += sillon(a, teinte(prof));
        plaque += t ? `<circle cx="150" cy="212" r="9" fill="#8d6641"/>` : `<path d="${poisson}M141 212a9 9 0 1 0 18 0a9 9 0 1 0-18 0" fill="none" stroke="${BRULE}" stroke-width="3" stroke-dasharray="9 7"/>`;
        if (r.avance === '20') for (let i = 0; i < 26; i++) { if (i / 26 > (pas ? 1 : a)) break; const [ex, ey] = surPoisson(i / 26); plaque += `<path d="M${ex} ${ey}l${(alea(i) - .5) * 36} ${(alea(i + 9) - .5) * 36}" stroke="#f3d3a8" stroke-width="4"/>`; }
        let vue = `<path d="M40 76h400v288H40z" fill="#b98a5e"/><g ${vole ? 'transform="rotate(9 330 260) translate(16 -4)"' : ''}>${plaque}</g>`;
        if (detache) vue += `<g transform="translate(0 ${j.ok ? -14 : 0})"><path d="${poisson}" fill="${noir ? '#c08a52' : '#f0c48c'}" stroke="${noir ? BRULE : '#8d6641'}" stroke-width="${noir ? 9 : 3}"/><circle cx="150" cy="212" r="9" fill="#8d6641"/></g>`;
        const outil = fini ? '' : `<circle cx="${x}" cy="${y}" r="22" fill="none" stroke="${B}" stroke-width="4"/><circle cx="${x}" cy="${y}" r="6" fill="${casse ? C : B}"/>${casse ? `<path d="M${x - 34} ${y - 34}l68 68M${x + 34} ${y - 34}l-68 68" stroke="${C}" stroke-width="9"/>` : ''}`;
        const e = 12, h = 200, creux = t > 0 ? prof * e : 0, yo = fini ? h - 14 : h + creux;
        const cote = `<path d="M470 ${h}h140v72H470z" fill="${BOIS}"/><path d="M470 ${h + 24}h140M470 ${h + 48}h140" stroke="#c4925a" stroke-width="3"/><path d="M470 ${h + 72}h140v72H470z" fill="#b98a5e"/>${creux ? `<rect x="528" y="${h - 1}" width="24" height="${creux + 1}" fill="#2b3fe0" ${noir ? `stroke="${BRULE}" stroke-width="7"` : ''}/>` : ''}
          <rect x="531" y="${casse ? yo - 26 : yo - 110}" width="18" height="${casse ? 26 : 110}" fill="${B}" ${casse ? `transform="rotate(24 540 ${yo})"` : ''}/>${casse ? `<rect x="531" y="76" width="18" height="44" fill="${B}"/>` : ''}<rect x="522" y="${casse ? 76 : Math.max(68, yo - 134)}" width="36" height="30" rx="4" fill="${J}"/>`;
        return vue + outil + cote + texte(240, 56, 'Vue de dessus') + texte(540, 56, 'Vue de côté') + texte(540, 368, 'Plateau martyr', 15) + (fini || !t ? '' : texte(240, 396, `Passage ${pas + 1} sur ${np}`));
      }
    },

    laser: {
      mission: 'Fabrique cette roue dentée avec son numéro gravé, dans une plaque de 3 mm. Les bords doivent être nets et la gravure bien centrée.',
      duree: 8000,
      apres: 'Laisse les fumées s’évacuer une minute, ouvre le capot et retire la pièce et les chutes.',
      reglages: {
        mat: ['Matériau de la plaque', {bois: 'Contreplaqué', clair: 'Acrylique transparent', pvc: 'PVC'}],
        puis: ['Puissance de découpe', {40: '40 %', 70: '70 %', 100: '100 %'}],
        vit: ['Vitesse de découpe', {3: '3 mm/s', 8: '8 mm/s', 15: '15 mm/s'}],
        ordre: ['Ordre du travail', {coupe: 'Découper puis graver', grave: 'Graver puis découper'}]
      },
      energie: r => r.puis / r.vit,
      juger(r) {
        if (r.mat === 'pvc') return {ok: false, stop: 0, defauts: ['Lancement refusé ! Chauffé par le laser, le PVC dégage un gaz toxique et corrosif. Il est interdit dans cette machine.']};
        if (r.mat === 'clair') return {ok: false, stop: null, defauts: ['La lumière bleue du laser traverse l’acrylique transparent sans le chauffer : la plaque n’est ni gravée ni coupée.']};
        const e = this.energie(r), d = [];
        if (e < 10) d.push('Le rayon n’apporte pas assez d’énergie : il ne traverse pas la plaque. Il faut plus de puissance ou moins de vitesse.');
        if (e > 20) d.push('Le rayon apporte trop d’énergie : les bords sont brûlés et une flamme peut apparaître. Il faut moins de puissance ou plus de vitesse.');
        if (r.ordre === 'coupe') d.push(e < 10 ? 'Autre problème : si tu découpes en premier, la pièce libérée peut bouger avant la gravure.' : 'Une fois découpée, la roue a bougé : la gravure est décalée.');
        return {ok: !d.length, stop: null, defauts: d, note: `Le rayon traverse juste la plaque, sans la brûler. ${r.puis === '100' ? 'À pleine puissance, la machine peut aller plus vite.' : 'Tu pouvais aussi régler 100 % et 8 mm/s : même résultat, mais plus vite.'} La gravure faite en premier reste bien centrée.`};
      },
      dessin(r, t, j) {
        const e = this.energie(r), clair = r.mat === 'clair', pvc = r.mat === 'pvc', grave1 = r.ordre === 'grave';
        if (pvc) t = 0;
        const tg = Math.min(1, Math.max(0, grave1 ? t / .3 : (t - .7) / .3)), tc = Math.min(1, Math.max(0, grave1 ? (t - .3) / .7 : t / .7));
        const grav = grave1 ? t < .3 : t > .7, bouge = !grave1 && t > .7 && e >= 10 && !clair, brule = e > 20, faible = e < 10;
        const modele = t ? '' : `<path d="${roue}" fill="none" stroke="${BRULE}" stroke-width="3" stroke-dasharray="9 7"/>`;
        const fond = clair ? '#9fdcff' : pvc ? '#eef0f5' : BOIS;
        const num = `<clipPath id="trame"><path d="M150 140h160v${70 * tg}h-160z"/></clipPath>${clair ? '' : `<text x="230" y="194" font-size="52" font-weight="700" clip-path="url(#trame)" class="grave" style="fill:${BRULE}">16</text>`}`;
        let s = `<path d="M40 76h400v288H40z" fill="${N}"/><path d="M62 92h336v256H62z" fill="${fond}" ${clair ? 'opacity=".55"' : ''}/>${r.mat === 'bois' ? '<path d="M62 122q160 14 336-6M62 334q160-14 336 2" stroke="#c4925a" stroke-width="3" fill="none"/>' : ''}`;
        const coupe = !clair && (brule ? trace(roue, tc, `stroke="#7a4a20" stroke-width="20" stroke-opacity=".7"`) + trace(roue, tc, `stroke="${N}" stroke-width="8"`) : trace(roue, tc, faible ? `stroke="#a06a35" stroke-width="3"` : `stroke="${N}" stroke-width="4"`)) || '';
        const trou = tc >= 1 && !faible && !clair;
        s += modele + coupe;
        if (trou) s += `<path d="${roue}" fill="${N}"/><g transform="${bouge || (t >= 1 && j.ok) ? bouge ? 'rotate(16 230 220) translate(12 9)' : 'translate(0 -6)' : ''}"><path d="${roue}" fill="${BOIS}" stroke="${brule ? '#4a2a0e' : '#b67b3f'}" stroke-width="${brule ? 11 : 3}"/><circle cx="230" cy="238" r="13" fill="${N}"/>${grave1 ? num : ''}</g>${grave1 ? '' : num}`;
        else s += `<circle cx="230" cy="238" r="13" fill="none" stroke="${tc > 0 && !clair ? BRULE : 'none'}" stroke-width="3"/>` + num;
        const [x, y] = grav ? [230 + 60 * Math.sin(t * 160), 146 + 60 * tg] : surRoue(tc);
        if (t > 0 && t < 1) s += `<circle cx="${x}" cy="${y}" r="26" fill="none" stroke="${J}" stroke-width="5"/><circle cx="${x}" cy="${y}" r="6" fill="#7fd0ff" stroke="${B}" stroke-width="2"/>${brule && !clair && !grav ? `<path d="M${x} ${y}q-15-16 0-40q15 24 0 40z" fill="${C}"/>` : ''}`;
        // Vue de côté : la plaque de 3 mm et la profondeur atteinte par le rayon
        const h = 230, ep = 66, q = tc <= 0 || clair ? 0 : faible ? ep * e / 13 : ep, l = brule ? 26 : 9, actif = t > 0 && t < 1;
        s += `<rect x="470" y="${h}" width="140" height="${ep}" fill="${fond}" ${clair ? 'opacity=".55"' : ''}/>${q ? `<path d="M${540 - l} ${h}h${2 * l}L${540 + l * .5} ${h + q}h${-l}z" fill="#2b3fe0" ${brule ? `stroke="${BRULE}" stroke-width="9"` : ''}/>` : ''}
          <path d="M504 120h72v44l-22 18h-28l-22-18z" fill="${J}"/>${actif ? `<path d="M526 182h28L543 ${h + (clair ? ep + 50 : grav ? 6 : q)}h-6z" fill="#7fd0ff" opacity=".85"/>` : ''}<path d="M462 ${h + ep + 50}h156" stroke="#aeb6ea" stroke-width="10"/>`;
        return s + texte(240, 56, 'Vue de dessus') + texte(540, 56, 'Vue de côté') + texte(540, 100, 'Module laser', 15) + (actif ? texte(240, 396, grav ? 'Gravure' : 'Découpe') : '') + (pvc && j.stop === 0 ? `<path d="M170 160l120 120M290 160l-120 120" stroke="${C}" stroke-width="20" stroke-linecap="round"/>` : '');
      }
    }
  };
})();
