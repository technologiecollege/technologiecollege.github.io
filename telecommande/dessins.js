// Les dessins de l'atelier. La scène fait 900 x 580 ; à droite de x = 670, la place est gardée pour le multimètre.
const Dessins = (() => {
  const N = '#14183d', suite = (n, f) => Array.from({length: n}, (_, i) => f(i)).join('');
  const DEFS = '<defs><linearGradient id="bois" x2="0" y2="1"><stop stop-color="#c98f58"/><stop offset="1" stop-color="#a06a38"/></linearGradient><linearGradient id="metal" x2="0" y2="1"><stop stop-color="#f1f3f8"/><stop offset=".5" stop-color="#b9bfcc"/><stop offset="1" stop-color="#8b92a3"/></linearGradient><linearGradient id="coque" x2="0" y2="1"><stop stop-color="#4a5070"/><stop offset="1" stop-color="#2b3050"/></linearGradient><linearGradient id="corps-pile" x2="0" y2="1"><stop stop-color="#4c7df0"/><stop offset=".4" stop-color="#2b55c8"/><stop offset="1" stop-color="#16307c"/></linearGradient></defs>';

  // Une pile de 200 x 44, borne + à droite. sens = -1 : borne + à gauche.
  const pile = (x, y, sens = 1, n = '', taille = 'AAA') => `<g transform="translate(${x} ${y})"><g ${sens < 0 ? 'transform="translate(200 0) scale(-1 1)"' : ''}><rect x="190" y="14" width="12" height="16" rx="3" fill="url(#metal)" stroke="${N}" stroke-width="1.5"/><rect width="192" height="44" rx="6" fill="url(#corps-pile)" stroke="${N}" stroke-width="2"/><path d="M150 1h41v42h-41z" fill="#ffd137"/><path d="M3 5h9v34H3z" fill="url(#metal)"/></g><text x="${sens > 0 ? 170 : 30}" y="31" class="signe">+</text><text x="${sens > 0 ? 26 : 174}" y="30" class="signe" fill="#fff">−</text><text x="${sens > 0 ? 92 : 108}" y="20" fill="#fff" font-size="16" font-weight="700">${n ? 'Pile ' + n + ' · ' : ''}${taille}</text><text x="${sens > 0 ? 92 : 108}" y="37" fill="#fff" font-size="14" font-weight="600">1,5 V</text></g>`;

  function tele(allumee) {
    return `<g transform="translate(225 8)"><rect width="230" height="136" rx="9" fill="#14161f" stroke="#0a0b12" stroke-width="2"/><rect x="9" y="9" width="212" height="112" rx="3" fill="${allumee ? '#5fb0f0' : '#262a38'}"/>${allumee ? '<g><path d="M9 84q50-34 100-6t112-14v57H9z" fill="#1f9d61"/><circle cx="176" cy="36" r="15" fill="#ffd137"/><circle cx="92" cy="92" r="13" fill="#fff"/><path d="M92 84l7 5-3 8h-8l-3-8z" fill="#14183d"/></g>' : '<path d="M20 18h70L30 112H20z" fill="#fff" opacity=".05"/>'}<circle cx="115" cy="128" r="3" fill="${allumee ? '#3ddc84' : '#ff6b4a'}"/><path d="M95 136h40l8 16H87z" fill="#14161f"/></g>`;
  }
  const fond = allumee => `<rect width="900" height="580" fill="#d5d9e2"/>${suite(37, i => suite(6, j => `<circle cx="${14 + i * 24}" cy="${16 + j * 24}" r="2" fill="#a9b0c0"/>`))}
    <g stroke="#7d8798" stroke-width="6" stroke-linecap="round"><path d="M60 24v52M100 24v44M560 24v40M600 24v40"/></g><rect x="51" y="74" width="18" height="46" rx="6" fill="#d8372a"/><rect x="92" y="66" width="16" height="42" rx="6" fill="#ffd137"/><path d="M560 60q-18 40-6 62M600 60q18 40 6 62" fill="none" stroke="#d8372a" stroke-width="9" stroke-linecap="round"/>
    ${tele(allumee)}<rect y="160" width="900" height="420" fill="url(#bois)"/>${suite(8, i => `<path d="M0 ${190 + i * 52}q225-16 450 0t450-4" fill="none" stroke="#7f5128" stroke-width="1.5" opacity=".35"/>`)}
    <rect x="22" y="180" width="648" height="384" rx="14" fill="#2c6b50"/><path d="${suite(15, i => `M${62 + i * 40} 182v380`)}${suite(9, i => `M24 ${220 + i * 40}h644`)}" stroke="#43896b" stroke-width="1"/>`;

  // Vue de face, avec les touches.
  const touche = (x, y, t, c = '#dfe3ff', f = N) => `<circle cx="${x}" cy="${y}" r="17" fill="${c}" stroke="#0f1230" stroke-width="2"/><text x="${x}" y="${y + 6}" fill="${f}" font-size="16" font-weight="700">${t}</text>`;
  function face(signal) {
    return `<g><path d="M52 372a14 14 0 0 1 0 28z" fill="#6c4ae0"/><rect x="50" y="296" width="600" height="180" rx="34" fill="url(#coque)" stroke="${N}" stroke-width="3"/>
      ${touche(100, 386, '', '#d8372a')}<path d="M94 379a9 9 0 1 0 12 0M100 374v11" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
      ${suite(9, i => touche(172 + (i % 3) * 48, 338 + Math.floor(i / 3) * 48, i + 1))}${touche(316, 386, 0)}
      <circle cx="414" cy="386" r="58" fill="#1b2040" stroke="#0f1230" stroke-width="2"/><circle cx="414" cy="386" r="20" fill="#dfe3ff"/><text x="414" y="392" font-size="15" font-weight="700" fill="${N}">OK</text><path d="M414 336l9 12h-18zM414 436l9-12h-18zM364 386l12-9v18zM464 386l-12-9v18z" fill="#dfe3ff"/>
      ${touche(516, 356, '+')}${touche(516, 416, '−')}${touche(576, 356, 'P+')}${touche(576, 416, 'P−')}</g>
      ${signal ? '<g fill="none" stroke="#6c4ae0" stroke-width="5" stroke-linecap="round" class="signal"><path d="M40 368Q10 250 150 190"/><path d="M165 176L215 120"/></g><rect x="30" y="196" width="180" height="26" rx="13" fill="#6c4ae0"/><text x="120" y="214" fill="#fff" font-size="14" font-weight="600">signal infrarouge</text>' : ''}`;
  }

  // Vue de dos. e : {trappe, boitier, piles (présentes), vis, defaut, soudure, propre}
  function dos(e) {
    let s = `<path d="M52 352a14 14 0 0 1 0 28z" fill="#6c4ae0"/><rect x="50" y="296" width="600" height="180" rx="34" fill="${e.boitier || e.trappe ? '#23284a' : 'url(#coque)'}" stroke="${N}" stroke-width="3"/>`;
    // Le logement des piles
    if (e.trappe) {
      s += `<rect x="378" y="310" width="258" height="152" rx="12" fill="#151936" stroke="#0a0d24" stroke-width="2"/>
        <path d="M394 345h-8M394 335l-10 4 10 5-10 5 10 5-10 5" fill="none" stroke="#dfe3ff" stroke-width="4"/>
        <g class="piece" data-piece="lame"><path d="M384 404h10v38h-10z" fill="url(#metal)" stroke="${N}" stroke-width="1.5"/>${e.defaut === 'lame' ? '<path d="M385 412q8-4 8 4t-7 7z" fill="#d8efe0"/>' : ''}<rect x="376" y="396" width="26" height="54" fill="transparent"/></g>
        <path d="M612 332h12v114h-12" fill="none" stroke="url(#metal)" stroke-width="7"/>`;
      s += e.piles ? `<g class="piece" data-piece="piles"><rect x="402" y="326" width="204" height="118" fill="transparent"/>${pile(402, 326, 1, 1)}${pile(402, 400, -1, 2)}</g>` : '';
      if (!e.piles) s += '<text x="506" y="352" fill="#aeb6ea" font-size="15">−  Pile 1  +</text><text x="506" y="428" fill="#aeb6ea" font-size="15">+  Pile 2  −</text>';
    } else s += `<rect x="378" y="310" width="258" height="152" rx="12" fill="#3a4066" stroke="#1a1f42" stroke-width="2"/><path d="M470 386h56M512 370l18 16-18 16" fill="none" stroke="#aeb6ea" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/><text x="506" y="436" fill="#dfe3ff" font-size="15">Trappe des piles</text><rect class="ouvrir" data-trappe x="378" y="310" width="258" height="152" rx="12" fill="transparent" tabindex="0" role="button" aria-label="Ouvrir la trappe des piles"/>`;
    if (e.boitier) {
      s += `<g class="piece" data-piece="membrane"><rect x="92" y="430" width="272" height="34" rx="9" fill="#8a90c0" stroke="${N}" stroke-width="1.5"/>${suite(8, i => `<circle cx="${112 + i * 33}" cy="447" r="9" fill="#b7bce0" stroke="#5d648f" stroke-width="1.5"/>`)}</g>
        <g class="piece" data-piece="carte"><rect x="92" y="310" width="272" height="112" rx="6" fill="#1f7a4d" stroke="${N}" stroke-width="2"/><path d="M120 340h70M190 340v26h30M330 332h-26v22h-16M330 404h-34v-22h-12M150 400h60" fill="none" stroke="#7bd8a4" stroke-width="3"/><rect x="220" y="342" width="64" height="48" rx="4" fill="#14161f"/><path d="${suite(6, i => `M${228 + i * 10} 336v6M${228 + i * 10} 390v6`)}" stroke="#dfe3ff" stroke-width="3"/><rect x="142" y="382" width="34" height="14" rx="4" fill="#e2a200"/></g>
        <path d="M384 348h-46M384 420l-46-16" stroke="${N}" stroke-width="7"/><path d="M384 348h-46" stroke="#4a8df0" stroke-width="4"/><path d="M384 420l-46-16" stroke="#d8372a" stroke-width="4"/>
        <g class="piece" data-piece="led"><path d="M84 340h34M84 374h34" stroke="url(#metal)" stroke-width="4"/><path d="M86 330h-20q-18 0-18 27t18 27h20z" fill="#6c4ae0" stroke="${N}" stroke-width="2"/><path d="M62 344q-5 6-4 18" fill="none" stroke="#c9bcff" stroke-width="4" stroke-linecap="round"/><circle cx="118" cy="340" r="8" fill="url(#metal)" stroke="${N}"/><circle cx="118" cy="374" r="8" fill="url(#metal)" stroke="${N}"/><rect x="44" y="322" width="84" height="68" fill="transparent"/></g>`;
    } else {
      s += `<path d="M84 296h284v180H84q-34 0-34-34V330q0-34 34-34z" fill="url(#coque)" stroke="${N}" stroke-width="3"/><path d="M110 360h170M110 380h120" stroke="#6a719a" stroke-width="6"/>`;
      s += [[92, 324], [340, 324], [215, 448]].map(([x, y], i) => e.vis[i] ? `<g class="vis" data-vis="${i}" tabindex="0" role="button" aria-label="Vis ${i + 1}"><circle cx="${x}" cy="${y}" r="24" fill="transparent"/><circle cx="${x}" cy="${y}" r="12" fill="url(#metal)" stroke="${N}" stroke-width="2"/><path d="M${x - 7} ${y}h14M${x} ${y - 7}v14" stroke="${N}" stroke-width="3"/></g>` : `<circle cx="${x}" cy="${y}" r="9" fill="#0f1230"/>`).join('');
    }
    if (!e.piles) s += `<g class="piece" data-piece="piles">${pile(120, 212, 1, 1)}${pile(400, 212, -1, 2)}</g>`;
    return s;
  }
  // Position des points de mesure, selon que les piles sont dans le logement ou posées sur le tapis.
  const place = (id, dedans) => ({
    p1m: dedans ? [410, 348] : [128, 234], p1p: dedans ? [600, 348] : [316, 234], p2p: dedans ? [406, 422] : [404, 234], p2m: dedans ? [594, 422] : [592, 234],
    lame: [389, 422], bm: [338, 340], bp: [338, 404], piste: [168, 340], patte: [106, 340]
  })[id];

  // Les fiches : dessins de 120 x 120. mal : avec le défaut.
  const g = (s, plus = '') => `<g ${plus}>${s}</g>`;
  const FICHES = {
    piles: () => g(pile(0, 0) + pile(0, 62, -1), 'transform="translate(8 34) scale(.52)"'),
    pile: () => g(pile(0, 0), 'transform="translate(8 48) scale(.52)"'),
    aa: () => g(pile(0, 0, 1, '', 'AA') + pile(0, 50, -1, '', 'AA'), 'transform="translate(3 22) scale(.57 .76)"'),
    neuf: () => `<rect x="32" y="30" width="56" height="74" rx="5" fill="#d8372a" stroke="${N}" stroke-width="2.5"/><path d="M42 30v-9h12v9M66 30v-9h12v9" fill="url(#metal)" stroke="${N}" stroke-width="2"/><text x="60" y="76" font-size="24" font-weight="800" fill="#fff">9 V</text>`,
    lame: mal => `<path d="M38 104V44q0-22 22-22t22 22v60z" fill="url(#metal)" stroke="${N}" stroke-width="2.5"/><path d="M48 60h24" stroke="#7d8798" stroke-width="3"/><circle cx="60" cy="44" r="8" fill="#e8ebf2" stroke="#7d8798" stroke-width="2"/>${mal ? '<path d="M40 40q10-16 24-12t14 18-10 26-24 4z" fill="#dff3e4"/><path d="M46 46q8-10 16-4t4 16-14 8z" fill="#63b98a"/><circle cx="70" cy="66" r="5" fill="#9fd9b6"/><circle cx="48" cy="80" r="4" fill="#dff3e4"/>' : ''}`,
    carte: () => `<rect x="12" y="26" width="96" height="68" rx="5" fill="#1f7a4d" stroke="${N}" stroke-width="2.5"/><path d="M22 40h20v14M98 42H80M98 80H78M24 80h16" fill="none" stroke="#7bd8a4" stroke-width="3"/><rect x="42" y="46" width="38" height="28" rx="3" fill="#14161f"/><path d="M48 42v4M58 42v4M68 42v4M48 74v4M58 74v4M68 74v4" stroke="#dfe3ff" stroke-width="3"/>`,
    led: mal => `<rect x="10" y="66" width="100" height="16" fill="#1f7a4d" stroke="${N}" stroke-width="2"/><path d="M50 50v44M72 50v44" stroke="url(#metal)" stroke-width="5"/><path d="M42 50V34a19 19 0 0 1 38 0v16z" fill="#6c4ae0" stroke="${N}" stroke-width="2.5"/><path d="M52 40v-6q0-6 5-8" fill="none" stroke="#c9bcff" stroke-width="4" stroke-linecap="round"/>${[50, 72].map(x => `<path d="M${x - 10} 82h20l-6 14h-8z" fill="url(#metal)" stroke="${N}" stroke-width="1.5"/>`).join('')}${mal ? '<path d="M39 87l5 3 4-4 5 4 4-3 4 2" fill="none" stroke="#d8372a" stroke-width="3"/><path d="M45 82l3 8M56 82l-2 9" stroke="#14183d" stroke-width="2.5"/>' : ''}`,
    ledrouge: () => `<path d="M50 60v44M70 60v36" stroke="url(#metal)" stroke-width="5"/><path d="M40 60V36a20 20 0 0 1 40 0v24z" fill="#ff5a3c" stroke="${N}" stroke-width="2.5"/><path d="M36 60h48v7H36z" fill="#d8372a" stroke="${N}" stroke-width="2"/>`,
    membrane: () => `<rect x="12" y="30" width="96" height="60" rx="10" fill="#8a90c0" stroke="${N}" stroke-width="2.5"/>${suite(8, i => `<circle cx="${28 + (i % 4) * 21}" cy="${48 + Math.floor(i / 4) * 24}" r="8" fill="#b7bce0" stroke="#5d648f" stroke-width="2"/>`)}`,
    neuve: () => `<rect x="38" y="10" width="44" height="100" rx="12" fill="url(#coque)" stroke="${N}" stroke-width="2.5"/><circle cx="60" cy="26" r="6" fill="#d8372a"/>${suite(9, i => `<circle cx="${48 + (i % 3) * 12}" cy="${44 + Math.floor(i / 3) * 12}" r="4" fill="#dfe3ff"/>`)}<circle cx="60" cy="90" r="11" fill="#dfe3ff"/>`,
    nettoyer: () => `<rect x="14" y="40" width="38" height="62" rx="6" fill="#dff0fb" stroke="${N}" stroke-width="2.5"/><path d="M24 40V24h18v16" fill="#5fb0f0" stroke="${N}" stroke-width="2.5"/><text x="33" y="76" font-size="11" font-weight="700" fill="${N}">vin.</text><path d="M66 98l32-66" stroke="#dfe3ff" stroke-width="6" stroke-linecap="round"/><path d="M66 98l32-66" stroke="${N}" stroke-width="1"/><circle cx="99" cy="29" r="9" fill="#fff" stroke="${N}" stroke-width="2"/><circle cx="65" cy="100" r="9" fill="#fff" stroke="${N}" stroke-width="2"/>`,
    huile: () => `<path d="M60 14q30 42 30 60a30 30 0 0 1-60 0q0-18 30-60z" fill="#ffd137" stroke="${N}" stroke-width="2.5"/><path d="M44 76a16 16 0 0 0 14 16" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
    souder: () => `<path d="M104 14L74 48" stroke="#2b55c8" stroke-width="16" stroke-linecap="round"/><path d="M72 50L52 72" stroke="url(#metal)" stroke-width="8"/><path d="M53 71L42 84" stroke="${N}" stroke-width="4"/><path d="M24 98h40l-10-16H36z" fill="url(#metal)" stroke="${N}" stroke-width="2"/><path d="M12 98h72" stroke="#1f7a4d" stroke-width="8"/><path d="M36 74q-10-12 0-22t0-24" fill="none" stroke="#8a90c0" stroke-width="4" stroke-linecap="round"/>`
  };
  const fiche = (n, mal = false) => `<svg viewBox="0 0 120 120" aria-hidden="true">${FICHES[n](mal)}</svg>`;
  const OUTILS = {
    tournevis: '<path d="M21 3l8 8-6 6-8-8z" fill="#ffd137" stroke="#14183d" stroke-width="1.5"/><path d="M17 15L5 27l-2 2" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"/>',
    oeil: '<path d="M2 16q14-18 28 0-14 18-28 0z" fill="none" stroke="currentColor" stroke-width="2.5"/><circle cx="16" cy="16" r="5" fill="currentColor"/>',
    loupe: '<circle cx="13" cy="13" r="9" fill="#5fb0f055" stroke="currentColor" stroke-width="2.8"/><path d="M20 20l9 9" stroke="#ffd137" stroke-width="4.5" stroke-linecap="round"/>',
    multimetre: '<rect x="7" y="2" width="18" height="28" rx="4" fill="#ffd137" stroke="#14183d" stroke-width="1.5"/><path d="M10 6h12v7H10z" fill="#d3ead0"/><circle cx="16" cy="21" r="5" fill="#14183d"/><path d="M16 21l2-4" stroke="#fff" stroke-width="1.8"/>'
  };
  const outil = n => `<svg viewBox="0 0 32 32" aria-hidden="true" fill="none">${OUTILS[n]}</svg>`;
  const visage = c => `<svg viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="26" fill="${c}"/><path d="M8 48q4-16 18-16t18 16a26 26 0 0 1-36 0z" fill="#fff"/><circle cx="26" cy="21" r="11" fill="#fbe0cc"/><path d="M15 20q0-13 11-13t11 13q-4-7-11-7t-11 7z" fill="#5b3a29"/><circle cx="22" cy="21" r="1.7" fill="#14183d"/><circle cx="30" cy="21" r="1.7" fill="#14183d"/><path d="M22 26q4 3 8 0" fill="none" stroke="#14183d" stroke-width="1.6"/></svg>`;
  return {DEFS, fond, face, dos, place, fiche, outil, visage};
})();
