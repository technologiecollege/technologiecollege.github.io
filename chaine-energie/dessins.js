// Dessins simplifiés. La trottinette du cours tient dans 640 x 420, chaque exercice dans 520 x 300.
// Les classes tourne, tourne-vite, glisse, lueur et flux s'animent quand le dessin porte la classe « marche ».
const Dessins = (() => {
  const N = '#14183d', B = '#fff', G = '#dfe3ff', M = '#aeb6ea', J = '#ffd137', C = '#ff6b4a', F = '#3c4694';
  // Une barre « | » dans le texte passe à la ligne.
  const etiquette = (x, y, t, tx, ty) => { const m = t.split('|'), l = Math.max(...m.map(k => k.length)) * 9.3 + 20, h = 8 + m.length * 20; return `<path d="M${x} ${y}L${tx} ${ty}" stroke="#fff" stroke-width="2"/><circle cx="${tx}" cy="${ty}" r="4" fill="#fff" stroke="${N}" stroke-width="2"/><rect x="${x - l / 2}" y="${y - h / 2}" width="${l}" height="${h}" rx="7" fill="${N}"/>${m.map((k, i) => `<text x="${x}" y="${y + 5.5 + (i - (m.length - 1) / 2) * 20}">${k}</text>`).join('')}`; };
  const fil = d => `<path d="${d}" fill="none" stroke="${N}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/><path class="flux" d="${d}" fill="none" stroke="${J}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>`;
  const roue = (x, y, r, n, c, k = 'tourne') => `<g transform="translate(${x} ${y})"><g class="${k}"><circle r="${r}" fill="${c}"/>${Array.from({length:n}, (_, i) => `<rect x="-4" y="${-r - 6}" width="8" height="10" rx="1.5" fill="${c}" transform="rotate(${i * 360 / n})"/>`).join('')}<circle r="${r * .62}" fill="${N}" opacity=".18"/><path d="M0 ${-r * .6}V${r * .6}M${-r * .6} 0H${r * .6}" stroke="${N}" stroke-width="3"/><circle r="${r * .22}" fill="${N}"/></g></g>`;
  const prise = (x, y) => `<rect x="${x - 22}" y="${y - 22}" width="44" height="44" rx="8" fill="${B}"/><circle cx="${x}" cy="${y}" r="15" fill="${G}"/><circle cx="${x - 6}" cy="${y}" r="3" fill="${N}"/><circle cx="${x + 6}" cy="${y}" r="3" fill="${N}"/>`;
  const relais = (x, y) => `<rect x="${x - 26}" y="${y - 20}" width="52" height="40" rx="6" fill="${G}"/><circle cx="${x - 13}" cy="${y + 5}" r="4" fill="${N}"/><circle cx="${x + 13}" cy="${y + 5}" r="4" fill="${N}"/><path class="contact" d="M${x - 13} ${y + 5}L${x + 10} ${y - 9}" stroke="${N}" stroke-width="4" stroke-linecap="round"/><path class="contact-ferme" d="M${x - 13} ${y + 5}H${x + 13}" stroke="${N}" stroke-width="4"/>`;
  const sol = y => `<path d="M-400 ${y}h1320v${300 - y}h-1320z" fill="${N}" opacity=".45"/>`;

  const perceuse = `
    <path d="M150 92a22 22 0 0 1 22-22h250l34 26v96l-34 26H312l-18 116H186l24-116h-38a22 22 0 0 1-22-22z" fill="${F}" stroke="${B}" stroke-width="6" stroke-linejoin="round"/>
    <path d="M160 100h20M160 116h20M160 132h20M160 148h20M160 164h20" stroke="${N}" stroke-width="5" stroke-linecap="round"/>
    ${fil('M240 332L254 250H290')}${fil('M296 240V206H246V190')}
    <path d="M190 98h112v92H190z" fill="${M}"/><path d="M190 98h112v16H190z" fill="${G}"/><path d="M206 122h80v44h-80z" fill="#c9803a"/><path d="M218 122v44M232 122v44M246 122v44M260 122v44M274 122v44" stroke="#8a4f1c" stroke-width="4"/>
    <path d="M302 138h30v12h-30z" fill="${B}"/>${roue(340, 144, 17, 9, B, 'tourne-vite')}${roue(384, 144, 27, 14, J)}<path d="M384 138h76v12h-76z" fill="${B}" opacity=".9"/>
    <path d="M456 104h30l24 22v36l-24 22h-30z" fill="${N}" stroke="${B}" stroke-width="5" stroke-linejoin="round"/><path d="M468 112v64M480 112v64" stroke="${M}" stroke-width="4"/>
    <path d="M510 136h84l16 8-16 8h-84z" fill="${G}"/><g clip-path="inset(0)"><path class="vis" d="M520 152l14-16M536 152l14-16M552 152l14-16M568 152l14-16M584 152l10-14" stroke="${N}" stroke-width="4"/></g>
    <g class="gachette"><path d="M290 222h30q-10 24-4 48h-34z" fill="${C}" stroke="${B}" stroke-width="4" stroke-linejoin="round"/></g>
    <g><path d="M166 334h152a12 12 0 0 1 12 12v38a12 12 0 0 1-12 12H166a12 12 0 0 1-12-12v-38a12 12 0 0 1 12-12z" fill="${J}" stroke="${B}" stroke-width="5"/><path d="M246 344l-20 24h14l-6 20 24-26h-15l8-18z" fill="${N}"/></g>
    <g class="secousse" stroke="${J}" stroke-width="5" stroke-linecap="round"><path d="M616 116l10-12M624 144h13M616 172l10 12"/></g>`;

  const trottinette = ({pleine}) => { const r = (x, k) => `<g transform="translate(${x} 336)"><circle r="50" fill="none" stroke="${N}" stroke-width="15"/><circle r="40" fill="none" stroke="${B}" stroke-width="6"/><g class="tourne-roue"><path d="M0-38V38M-38 0H38M-27-27L27 27M27-27L-27 27" stroke="${M}" stroke-width="5"/>${k ? `<circle r="24" fill="${C}" stroke="${B}" stroke-width="4"/><path d="M0-15V15M-13-8L13 8M13-8L-13 8" stroke="${N}" stroke-width="4"/>` : ''}</g><circle r="7" fill="${k ? N : B}"/></g>`;
    const repere = (x, y, X, Y) => `<path d="M${x} ${y}L${X} ${Y}" stroke="#fff" stroke-width="2.5"/><circle cx="${X}" cy="${Y}" r="5" fill="#fff" stroke="${N}" stroke-width="2"/>`;
    return `<path d="M-400 392h1440v28h-1440z" fill="${N}" opacity=".45"/><path class="route" d="M-400 406h1520" stroke="${B}" stroke-width="5" stroke-dasharray="44 36"/>
    <g class="secousse" stroke="${B}" stroke-width="5" stroke-linecap="round" opacity=".8"><path d="M24 250h56M8 286h52M30 214h36"/></g>
    <path d="M120 336L166 306" stroke="${G}" stroke-width="13" stroke-linecap="round"/><path d="M66 300a62 62 0 0 1 84-20" fill="none" stroke="${G}" stroke-width="8" stroke-linecap="round"/>${r(120, true)}
    <path d="M446 316L404 82" stroke="${G}" stroke-width="17" stroke-linecap="round"/><path d="M400 66l-46 8M404 66l28-6" stroke="${N}" stroke-width="13" stroke-linecap="round"/>
    <path d="M150 288h270l30 14v36l-16 14H166l-16-14z" fill="${F}" stroke="${B}" stroke-width="6" stroke-linejoin="round"/><path d="M160 282h252" stroke="${N}" stroke-width="7" stroke-linecap="round"/>
    ${r(500, false)}<path d="M446 296q46-4 54 34" fill="none" stroke="${G}" stroke-width="13" stroke-linecap="round"/>
    ${pleine ? fil('M276 322H236') + fil('M186 322H160Q142 322 126 332') : `<path d="M276 322H236M186 322H160Q142 322 126 332" fill="none" stroke="${N}" stroke-width="9" stroke-linecap="round"/><path d="M276 322H236M186 322H160Q142 322 126 332" fill="none" stroke="${M}" stroke-width="4" stroke-linecap="round"/>`}
    <path d="M282 304h112a6 6 0 0 1 6 6v24a6 6 0 0 1-6 6H282a6 6 0 0 1-6-6v-24a6 6 0 0 1 6-6z" fill="${N}" stroke="${B}" stroke-width="3"/>${[0, 1, 2, 3].map(i => `<rect x="${282 + i * 28}" y="310" width="24" height="24" rx="3" fill="${pleine ? J : i ? F : C}"/>`).join('')}
    <rect x="186" y="304" width="50" height="36" rx="6" fill="${G}"/><path d="M194 314h34M194 322h34M194 330h22" stroke="${N}" stroke-width="4"/>
    <path d="M211 304V295H410Q442 290 424 190L406 84" fill="none" stroke="${N}" stroke-width="7"/><path class="ordre" d="M406 84L424 190Q442 290 410 295H211V304" fill="none" stroke="${B}" stroke-width="3" stroke-dasharray="7 7"/>
    <g class="gachette"><path d="M368 78l24-4-4 22q-14 2-20-18z" fill="${C}" stroke="${B}" stroke-width="3" stroke-linejoin="round"/></g>
    <rect x="462" y="104" width="136" height="50" rx="8" fill="${N}"/><path d="M462 129L418 142" stroke="#fff" stroke-width="2.5"/><text x="530" y="125">L’ordre de la</text><text x="530" y="145">gâchette</text>
    ${repere(338, 236, 338, 308)}${repere(211, 236, 211, 308)}${repere(120, 226, 120, 322)}${repere(34, 330, 77, 336)}`; };

  const scenes = {
    lampe: () => `<path class="lueur" d="M392 84L520 20v230L392 186z" fill="${J}"/>
      <path d="M70 104h236l58-34h32v130h-32l-58-34H70a14 14 0 0 1-14-14v-34a14 14 0 0 1 14-14z" fill="${F}" stroke="${B}" stroke-width="6" stroke-linejoin="round"/>
      ${fil('M250 135H330')}${[78, 162].map(x => `<path d="M${x} 116h70v38h-70z" fill="${J}"/><path d="M${x} 116h20v38h-20z" fill="${N}"/><path d="M${x + 70} 127h9v16h-9z" fill="${G}"/><path d="M${x + 50} 135h12M${x + 56} 129v12" stroke="${N}" stroke-width="3"/>`).join('')}
      <path d="M254 88h40v18h-40z" fill="${N}"/><path class="contact" d="M260 74h14v18h-14z" fill="${C}"/><path class="contact-ferme" d="M274 74h14v18h-14z" fill="${C}"/>
      <path d="M330 118h16a17 17 0 0 1 0 34h-16z" fill="${B}"/><path d="M322 114h10v42h-10z" fill="${M}"/>
      ${etiquette(140, 236, 'Piles', 150, 150)}${etiquette(200, 42, 'Interrupteur', 266, 82)}${etiquette(330, 252, 'Lampe à LED', 346, 146)}`,
    radiateur: () => `${sol(262)}${prise(48, 214)}${fil('M70 214H112V180')}
      <rect x="86" y="56" width="280" height="190" rx="14" fill="${B}"/><path d="M106 246h16v16h-16zM330 246h16v16h-16z" fill="${M}"/>
      <path d="M176 78h170v146H176z" fill="${N}"/><path class="lueur" d="M176 78h170v146H176z" fill="${C}" opacity=".6"/>
      ${fil('M138 160H190')}${relais(124, 160)}<path class="chaud" d="M190 160V98h20v106h22V98h22v106h22V98h22v106h22V98h12" fill="none" stroke="${M}" stroke-width="8" stroke-linejoin="round"/>
      <g class="lueur" fill="none" stroke="${C}" stroke-width="7" stroke-linecap="round"><path d="M384 92c16-14 20 14 36 0s20 14 36 0M384 142c16-14 20 14 36 0s20 14 36 0M384 192c16-14 20 14 36 0s20 14 36 0"/></g>
      <path d="M474 214a10 10 0 0 1 20 0v24a10 10 0 0 1-20 0z" fill="${B}"/><circle cx="484" cy="238" r="5" fill="${C}"/>
      ${etiquette(98, 284, 'Réseau électrique', 48, 230)}${etiquette(66, 30, 'Relais', 122, 142)}${etiquette(290, 30, 'Résistance chauffante', 264, 100)}${etiquette(406, 284, 'Capteur de température', 484, 246)}`,
    // Le doigt, le courant, les plaques et la chaleur suivent le même cycle : voir « Le fer à lisser » dans chaine.css.
    lisseur: () => { const resistance = y => ['chaud', 'braise'].map(c => `<path class="${c}" d="M296 ${y}h8l7-11 14 22 14-22 14 22 14-22 14 22 14-22 7 11h8" fill="none" stroke="${M}" stroke-width="6" stroke-linejoin="round"/>`).join('');
      const courant = (d, n) => `<path d="${d}" fill="none" stroke="${N}" stroke-width="10" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="${M}" stroke-width="4" stroke-linejoin="round"/><path class="courant courant-${n}" pathLength="100" d="${d}" fill="none" stroke="${J}" stroke-width="6" stroke-linejoin="round"/><path class="grains" d="${d}" fill="none" stroke="${N}" stroke-width="6" stroke-linejoin="round"/>`;
      const plaque = `<path d="M0 0h134v8H0z" fill="${G}"/><path class="rouge" d="M-1-1h136v10H-1z" fill="#ff2a10"/>`;
      const onde = (x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})"><path class="onde" d="M0 0c-9-8 9-13 0-21s9-13 0-21"/></g>`;
      return `<g transform="translate(112 170)"><g class="pince"><path d="M6-54h316a18 18 0 0 1 18 18v12a18 18 0 0 1-18 18H6z" fill="${F}" stroke="${B}" stroke-width="5" stroke-linejoin="round"/><g transform="translate(-112 -170)">${courant('M116 170L140 140H296', 3)}${resistance(140)}</g><g transform="translate(178 -6)">${plaque}</g></g></g>
      <path d="M118 184h316a18 18 0 0 1 18 18v12a18 18 0 0 1-18 18H118z" fill="${F}" stroke="${B}" stroke-width="5" stroke-linejoin="round"/>
      ${courant('M208 210V193H124L114 176', 2)}${courant('M62 210H156', 1)}${courant('M180 210H296', 2)}${resistance(210)}<g transform="translate(290 176)">${plaque}</g>${prise(40, 210)}
      <rect x="142" y="190" width="52" height="38" rx="6" fill="${G}"/><circle cx="155" cy="210" r="4" fill="${N}"/><circle cx="181" cy="210" r="4" fill="${N}"/><path class="ouvert" d="M155 210L178 197" stroke="${N}" stroke-width="4" stroke-linecap="round"/><path class="ferme" d="M155 210H181" stroke="${N}" stroke-width="4"/>
      <g class="doigt"><path d="M154 312v-54a14 14 0 0 1 28 0v54z" fill="#f0bd95" stroke="${N}" stroke-width="3"/><path d="M161 262v-5a7 7 0 0 1 14 0v5q-7 4-14 0z" fill="#fbe3d0"/><path d="M160 284q8 4 16 0" fill="none" stroke="#c98e63" stroke-width="2.5"/></g><rect class="bouton-fer" x="153" y="231" width="30" height="13" rx="4" fill="${C}" stroke="${B}" stroke-width="2.5"/>
      <circle cx="112" cy="174" r="15" fill="${G}" stroke="${N}" stroke-width="5"/><circle cx="438" cy="210" r="7" fill="${C}"/>
      <g fill="none" stroke="#ff5a3c" stroke-width="5" stroke-linecap="round"><g class="ondes-pince">${onde(304, 170, .7)}${onde(328, 170, .8)}${onde(352, 170, .9)}${onde(376, 170, 1)}${onde(399, 170, 1.1)}${onde(420, 170, 1.2)}</g>${onde(468, 196, 1.2)}${onde(487, 196, 1.5)}${onde(506, 196, 1.2)}</g>
      ${etiquette(94, 26, 'Réseau électrique', 40, 193)}${etiquette(78, 274, 'Interrupteur', 152, 222)}${etiquette(262, 268, 'Résistances|chauffantes', 318, 212)}${etiquette(240, 40, 'Plaques', 296, 180)}${etiquette(450, 268, 'Capteur de|température', 438, 212)}`; },
    portail: () => `${sol(240)}<path d="M190 60h22v180h-22zM462 60h22v180h-22z" fill="${G}"/><path d="M184 48h34v14h-34zM456 48h34v14h-34z" fill="${B}"/>
      <g class="glisse"><path d="M216 92h240v116H216z" fill="none" stroke="${B}" stroke-width="8"/><path d="M246 92v116M276 92v116M306 92v116M336 92v116M366 92v116M396 92v116M426 92v116" stroke="${B}" stroke-width="5"/><path d="M212 208h248v10H212z" fill="${J}"/><path d="M212 220h248" stroke="${J}" stroke-width="7" stroke-dasharray="6 5"/></g>
      ${roue(236, 238, 12, 8, C, 'tourne-vite')}
      <path d="M20 40h14v200H20z" fill="${M}"/>${fil('M34 100H62V160H78')}${fil('M108 160H132V230H146')}${relais(98, 160)}
      <rect x="136" y="204" width="62" height="46" rx="8" fill="${J}"/><path d="M148 216h30M148 226h30M148 236h30" stroke="${N}" stroke-width="4"/><path d="M198 234h30v8h-30z" fill="${G}"/>
      <rect x="494" y="152" width="20" height="38" rx="5" fill="${N}" stroke="${B}" stroke-width="3"/><circle cx="504" cy="164" r="4" fill="${C}"/>
      ${etiquette(92, 24, 'Réseau électrique', 28, 58)}${etiquette(82, 122, 'Relais', 96, 146)}${etiquette(92, 280, 'Moteur électrique', 156, 240)}${etiquette(330, 280, 'Pignon et crémaillère', 242, 236)}${etiquette(440, 24, 'Télécommande', 504, 152)}`,
    velo: () => { const r = (x, k) => `<g transform="translate(${x} 188)"><circle r="62" fill="none" stroke="${N}" stroke-width="11"/><circle r="55" fill="none" stroke="${B}" stroke-width="4"/><g class="${k}"><path d="M0-54V54M-54 0H54M-38-38L38 38M38-38L-38 38" stroke="${M}" stroke-width="2.5"/></g><circle r="7" fill="${B}"/></g>`;
      return `${sol(254)}${r(136, 'tourne')}${r(396, 'tourne')}
      <path d="M136 188L210 96L252 200zM210 96L346 92M252 200L350 98" fill="none" stroke="${B}" stroke-width="11" stroke-linejoin="round" stroke-linecap="round"/><path d="M340 62L396 188" stroke="${B}" stroke-width="10" stroke-linecap="round"/><path d="M340 62h34l8 12" fill="none" stroke="${N}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M210 96l-8-24" stroke="${B}" stroke-width="9"/><path d="M176 64h56a8 8 0 0 1 0 14h-40z" fill="${N}"/>
      <g transform="translate(306 146) rotate(-46)"><rect x="-32" y="-15" width="66" height="26" rx="7" fill="${J}"/><path d="M4-11l-9 11h7l-3 9 11-12H3z" fill="${N}"/></g>
      ${fil('M284 172L264 192')}<path d="M136 176H252M136 200H252" class="maille" stroke="${J}" stroke-width="5"/><circle cx="136" cy="188" r="13" fill="${J}"/>
      <circle cx="252" cy="196" r="25" fill="${C}" stroke="${B}" stroke-width="5"/>${roue(252, 196, 11, 8, B)}<rect x="266" y="164" width="26" height="22" rx="4" fill="${G}" stroke="${N}" stroke-width="3"/>
      ${etiquette(452, 112, 'Batterie', 322, 130)}${etiquette(454, 278, 'Variateur', 282, 178)}${etiquette(270, 278, 'Moteur électrique', 252, 214)}${etiquette(78, 278, 'Chaîne et roue', 166, 200)}`; },
    perceuse: () => `<g transform="translate(-2 6) scale(.7)">${perceuse}<circle cx="300" cy="366" r="9" fill="#2fb573" stroke="${N}" stroke-width="4"/></g>
      ${etiquette(420, 262, 'Voyant de charge', 208, 262)}${etiquette(340, 208, 'Gâchette', 212, 182)}${etiquette(56, 222, 'Batterie', 124, 258)}${etiquette(152, 24, 'Moteur électrique', 168, 100)}${etiquette(360, 24, 'Engrenages', 266, 96)}`,
    solaire: () => `${sol(256)}<circle cx="66" cy="66" r="30" fill="${J}"/>${[0,45,90,135,180,225,270,315].map(a => `<path d="M66 24V10" stroke="${J}" stroke-width="7" stroke-linecap="round" transform="rotate(${a} 66 66)"/>`).join('')}
      <g class="lueur"><path d="M206 170L120 256H400L314 170z" fill="${J}" opacity=".55"/></g>
      <path d="M252 206h16v64h-16z" fill="${G}"/><path d="M196 84h128l12 86H184z" fill="${F}" stroke="${B}" stroke-width="6" stroke-linejoin="round"/>
      <path d="M182 78l18-26h120l18 26z" fill="${N}" stroke="${B}" stroke-width="5" stroke-linejoin="round"/><path d="M226 52l-8 26M260 52v26M294 52l8 26M192 65h136" stroke="${M}" stroke-width="2.5"/>
      ${fil('M214 78V104')}${fil('M240 128H274')}${fil('M296 138V152H260V170')}
      <rect x="196" y="108" width="44" height="40" rx="5" fill="${J}"/><path d="M221 112l-10 16h8l-3 14 13-18h-8l4-12z" fill="${N}"/><rect x="274" y="112" width="42" height="28" rx="4" fill="${G}"/><path d="M284 126h8l10-7M302 126h6" stroke="${N}" stroke-width="3.5" fill="none"/>
      <path d="M238 170h44v10a22 22 0 0 1-44 0z" fill="${B}"/><path d="M184 170h152" stroke="${B}" stroke-width="6"/>
      ${etiquette(410, 44, 'Panneau solaire', 312, 62)}${etiquette(92, 146, 'Batterie', 204, 130)}${etiquette(414, 124, 'Interrupteur|électronique', 308, 126)}${etiquette(422, 206, 'Lampe à LED', 274, 188)}`,
    eolienne: () => `${sol(270)}<path d="M236 168h48l14 132h-76z" fill="${G}"/><g fill="none" stroke="${M}" stroke-width="5" stroke-linecap="round"><path d="M8 60h40M4 120h48M8 200h36"/></g>
      <g transform="translate(118 124)"><g class="tourne"><path d="M-8 0Q-26-56-6-116Q12-60 8 0z" fill="${B}"/><path d="M-8 0Q-26-56-6-116Q12-60 8 0z" fill="${B}" transform="rotate(120)"/><path d="M-8 0Q-26-56-6-116Q12-60 8 0z" fill="${B}" transform="rotate(240)"/></g><circle r="15" fill="${N}" stroke="${B}" stroke-width="4"/></g>
      <path d="M152 78h260a18 18 0 0 1 18 18v56a18 18 0 0 1-18 18H152z" fill="${F}" stroke="${B}" stroke-width="6" stroke-linejoin="round"/><path d="M133 119h70v10h-70z" fill="${G}"/><path d="M252 101h60v8h-60z" fill="${G}"/>
      ${roue(206, 124, 30, 15, J)}${roue(250, 106, 12, 8, B, 'tourne-vite')}
      ${fil('M354 146V158H262V226')}${fil('M262 262V286H400')}<rect x="306" y="92" width="92" height="56" rx="8" fill="${C}"/><path d="M322 104h60M322 118h60M322 132h60" stroke="${N}" stroke-width="4"/>
      ${relais(262, 244)}<path d="M404 256h44v32h-44zM456 256h44v32h-44z" fill="${B}"/><path d="M398 258l28-22 28 22zM450 258l28-22 28 22z" fill="${N}" stroke="${B}" stroke-width="3"/><path d="M418 266h14v14h-14zM470 266h14v14h-14z" fill="${M}"/><path class="lueur" d="M418 266h14v14h-14zM470 266h14v14h-14z" fill="${J}"/>
      <path d="M404 78V58M390 58h34l-8-7M424 58l-8 7" stroke="${B}" stroke-width="4" fill="none"/>
      ${etiquette(60, 284, 'Pales', 68, 156)}${etiquette(232, 48, 'Multiplicateur', 214, 100)}${etiquette(446, 204, 'Génératrice', 380, 138)}${etiquette(150, 252, 'Disjoncteur', 240, 246)}${etiquette(446, 26, 'Girouette', 406, 58)}`
  };
  return {trottinette, scenes};
})();
