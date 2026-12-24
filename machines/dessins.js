// Dessins simplifiés des machines et des objets. Chaque machine tient dans 640 x 440, chaque objet dans 300 x 200.
const Dessins = (() => {
  const N = '#14183d', B = '#fff', G = '#dfe3ff', M = '#aeb6ea', J = '#ffd137', C = '#ff6b4a', F = '#3c4694';
  const p = (cle, svg) => `<g class="piece" data-piece="${cle}">${svg}</g>`;
  const machines = {
    imprimante: () => p('ams', `<path d="M440 0C520 0 520 100 452 100" fill="none" stroke="${J}" stroke-width="5"/><path d="M166-8v-40a34 34 0 0 1 34-34h230a34 34 0 0 1 34 34v40z" fill="${G}" opacity=".3"/><path d="M166-8v-40a34 34 0 0 1 34-34h230a34 34 0 0 1 34 34v40" fill="none" stroke="${B}" stroke-width="6"/>${['#e0301e', J, '#2fb573', '#7fd0ff'].map((c, i) => `<g transform="translate(${183 + i * 68} -66)"><rect x="6" y="3" width="48" height="70" fill="${c}"/><path d="M6 14h48M6 25h48M6 36h48M6 47h48" stroke="${N}" stroke-opacity=".25" stroke-width="3"/><rect width="9" height="76" rx="4" fill="${B}"/><rect x="51" width="9" height="76" rx="4" fill="${B}"/></g>`).join('')}<rect x="160" y="-14" width="310" height="46" rx="10" fill="${F}"/>${['#e0301e', J, '#2fb573', '#7fd0ff'].map((c, i) => `<circle cx="${213 + i * 68}" cy="9" r="8" fill="${c}"/>`).join('')}`) +
      `<rect x="160" y="36" width="310" height="388" rx="16" fill="${N}"/><rect x="188" y="88" width="254" height="306" rx="6" fill="${F}"/><path d="M188 88h254l-18 14H206z" fill="#59639f"/>
       <path d="M172 424h34v8h-34zM424 424h34v8h-34z" fill="${N}"/>` +
      p('axes', `<path d="M206 104v278M424 104v278" stroke="${M}" stroke-width="7"/><rect x="194" y="130" width="242" height="13" rx="4" fill="${G}"/><path d="M198 124h234" stroke="${N}" stroke-width="4" stroke-dasharray="5 3"/><rect x="192" y="118" width="24" height="34" rx="4" fill="${M}"/><rect x="414" y="118" width="24" height="34" rx="4" fill="${M}"/>`) +
      p('plateau', `<path d="M218 316h194l14 14H204z" fill="${B}"/><rect x="204" y="330" width="222" height="11" rx="3" fill="${M}"/>`) +
      `<path d="M284 316v-14h72v14zM310 302v-60h20v60zM322 242h-32v-22h42v10z" fill="${J}"/><path d="M284 309h72M310 294h20M310 284h20M310 274h20M310 264h20M310 254h20M290 232h36" stroke="#c99a00" stroke-width="2"/>` +
      `<path d="M284 316v-14h72v14z" fill="#e0301e"/><path d="M430 96C390 84 330 84 320 110" fill="none" stroke="${J}" stroke-width="5"/>` +
      p('tete', `<rect x="288" y="108" width="64" height="74" rx="8" fill="${B}"/><circle cx="320" cy="140" r="19" fill="${N}"/><path d="M320 125v30M305 140h30M310 130l20 20M330 130l-20 20" stroke="${M}" stroke-width="3"/><path d="M308 182h24l-7 22h-10z" fill="${C}"/><path d="M317 204h6v10h-6z" fill="${J}"/>`) +
      p('porte', `<rect x="180" y="80" width="270" height="322" rx="9" fill="none" stroke="${B}" stroke-width="7"/><rect x="430" y="214" width="12" height="56" rx="5" fill="${B}"/>`) + `<path d="M200 250l90-150h36L200 316z" fill="#fff" opacity=".1" pointer-events="none"/>` +
      p('ecran', `<rect x="178" y="44" width="86" height="30" rx="5" fill="${G}"/><rect x="183" y="49" width="48" height="20" rx="2" fill="#2b3fe0"/><path d="M188 55h26M188 62h36" stroke="${B}" stroke-width="3"/><circle cx="248" cy="59" r="8" fill="${N}"/>`),
    fraiseuse: () => `<path d="M160 338V84a28 28 0 0 1 28-28h264a28 28 0 0 1 28 28v254z" fill="#0b1250" opacity=".45"/><path d="M262 74h116v240H262z" fill="${M}"/>` +
      p('axes', `<path d="M276 78h11v230h-11zM353 78h11v230h-11z" fill="${B}"/><path d="M320 78v60" stroke="${N}" stroke-width="8" stroke-dasharray="4 3"/><rect x="298" y="62" width="44" height="30" rx="4" fill="${N}"/><path d="M190 326h274" stroke="${B}" stroke-width="10" stroke-dasharray="5 3"/><rect x="166" y="308" width="32" height="30" rx="4" fill="${N}"/>`) +
      p('broche', `<rect x="268" y="126" width="104" height="36" rx="6" fill="${G}"/><rect x="292" y="104" width="56" height="112" rx="9" fill="${J}"/><path d="M302 116h36M302 126h36M302 136h36" stroke="${N}" stroke-width="4"/><path d="M302 216h36l-8 18h-20z" fill="${N}"/>`) +
      p('fraise', `<rect x="306" y="230" width="28" height="42" fill="#000" opacity="0"/><path d="M314 234h12v36l-6 7-6-7z" fill="${B}"/><path d="M314 248l12-8M314 259l12-8M314 270l12-8" stroke="${N}" stroke-width="3"/>`) +
      `<path d="M226 266h84v12h20v-12h84v22H226z" fill="#d9a066"/>` +
      p('martyr', `<path d="M204 288h232v22H204z" fill="#b98a5e"/><path d="M204 288h232v6H204z" fill="#d3a97f"/><circle cx="222" cy="301" r="3.5" fill="${N}"/><circle cx="418" cy="301" r="3.5" fill="${N}"/>`) +
      `<circle cx="292" cy="256" r="3" fill="#d9a066"/><circle cx="350" cy="250" r="3" fill="#d9a066"/><circle cx="362" cy="260" r="2.5" fill="#d9a066"/>` +
      p('capot', `<path d="M160 338V84a28 28 0 0 1 28-28h264a28 28 0 0 1 28 28v254" fill="none" stroke="${B}" stroke-width="9"/><rect x="286" y="342" width="68" height="0" fill="${B}"/><path d="M184 200l66-116h28L184 250z" fill="#fff" opacity=".13"/>`) +
      `<path d="M136 338h368v72a12 12 0 0 1-12 12H148a12 12 0 0 1-12-12z" fill="${B}"/><path d="M136 338h368v14H136z" fill="${M}"/><path d="M168 380h110M168 394h70" stroke="${M}" stroke-width="6"/>` +
      p('urgence', `<circle cx="448" cy="386" r="25" fill="${J}"/><circle cx="448" cy="386" r="16" fill="#e0301e"/><path d="M439 381a10 10 0 0 1 9-6" stroke="${B}" stroke-width="3" fill="none"/>`),
    laser: () => p('fumees', `<path d="M462 178C520 178 520 110 566 110S610 60 610 20" fill="none" stroke="${G}" stroke-width="36"/><path d="M462 178C520 178 520 110 566 110S610 60 610 20" fill="none" stroke="${M}" stroke-width="36" stroke-dasharray="4 7"/>`) +
      p('capot', `<path d="M168 168h304l28-122a14 14 0 0 0-14-16H154a14 14 0 0 0-14 16z" fill="#f28a6e"/><path d="M168 168h304l28-122a14 14 0 0 0-14-16H154a14 14 0 0 0-14 16z" fill="none" stroke="${B}" stroke-width="8"/><path d="M190 140l54-90h30l-54 90z" fill="#fff" opacity=".2"/>`) +
      p('camera', `<rect x="284" y="42" width="72" height="28" rx="8" fill="${N}"/><circle cx="306" cy="56" r="9" fill="${M}"/><circle cx="306" cy="56" r="4" fill="${N}"/><circle cx="338" cy="56" r="5" fill="${J}"/>`) +
      `<path d="M150 168h340l54 142H96z" fill="${G}"/><path d="M176 180h288l40 118H136z" fill="${N}"/>` +
      p('plateau', `<path d="M190 190h260l34 98H156z" fill="${F}"/><path d="M182 212h276M174 236h292M165 262h310M240 190l-16 98M320 190v98M400 190l16 98" stroke="#59639f" stroke-width="3"/>`) +
      `<path d="M236 208h150l18 70H214z" fill="#e0ae74"/><path d="M290 262c-22-4-26-28 6-34M326 262c26-4 26-30-4-35" fill="none" stroke="#5b3413" stroke-width="3"/>` +
      p('axes', `<path d="M184 180l-42 116M456 180l42 116" stroke="${B}" stroke-width="8"/><rect x="158" y="214" width="324" height="13" rx="4" fill="${M}"/><rect x="152" y="206" width="26" height="28" rx="4" fill="${B}"/><rect x="462" y="206" width="26" height="28" rx="4" fill="${B}"/>`) +
      p('module', `<path d="M314 232h12l-3 30h-6z" fill="#7fd0ff"/><circle cx="320" cy="262" r="7" fill="${B}"/><rect x="290" y="176" width="60" height="58" rx="7" fill="${J}"/><path d="M302 190h36M302 200h36M302 210h36" stroke="${N}" stroke-width="4"/>`) +
      `<path d="M96 310h448v76a16 16 0 0 1-16 16H112a16 16 0 0 1-16-16z" fill="${B}"/><path d="M96 310h448v12H96z" fill="${M}"/><circle cx="496" cy="362" r="13" fill="${N}"/><path d="M124 402h40v12h-40zM476 402h40v12h-40z" fill="${N}"/>`
  };
  // Position des numéros, dans l'ordre des pièces de fiches.js
  const reperes = {
    imprimante: [[160, -46], [372, 176], [242, 352], [232, 168], [282, 59], [462, 300]],
    fraiseuse: [[372, 186], [350, 262], [456, 292], [240, 112], [482, 120], [410, 386]],
    laser: [[370, 192], [440, 238], [180, 276], [376, 56], [566, 142], [140, 100]]
  };
  const objets = [
    `<path d="M96 180h108l-10-22h-88zM112 158V72h76v86z" fill="${B}"/><path d="M104 72V38h20v14h16V38h20v14h16V38h20v34z" fill="${B}"/><path d="M126 158V84h48v74z" fill="${N}"/><path d="M128 156h12v-14h12v-14h12v-14h8M172 112h-12v-14h-14" fill="none" stroke="${J}" stroke-width="6"/>`,
    `<g transform="translate(150 100)" fill="#e0ae74">${Array.from({length: 24}, (_, i) => `<path d="M-6-66l3-16h6l3 16z" transform="rotate(${i * 15})"/>`).join('')}<circle r="68"/><circle r="13" fill="${N}"/></g><text x="150" y="68" font-size="26" fill="#5b3413">24</text><path d="M118 142h64" stroke="#5b3413" stroke-width="4"/>`,
    `<path d="M50 36h200v128H50z" fill="${B}"/><path d="M50 164h200l10 10H60z" fill="${M}"/><rect x="74" y="58" width="82" height="44" fill="#2b3fe0" stroke="${N}" stroke-width="3"/>${[186, 222].map(x => [70, 104].map(y => `<circle cx="${x}" cy="${y}" r="11" fill="#2b3fe0" stroke="${N}" stroke-width="3"/>`).join('')).join('')}<path d="M80 136h140" stroke="#2b3fe0" stroke-width="9" stroke-linecap="round"/>`,
    `<path d="M40 128h98v18h22v-18h100v44H40z" fill="#e0ae74"/><path d="M40 160h98M160 160h100M60 142h60M180 142h60" stroke="#b67b3f" stroke-width="3"/><path d="M137 146l24-120 12 2-13 118z" fill="${N}"/><path d="M141 134l19-98" stroke="#7fd0ff" stroke-width="4"/>`,
    `${[[66, 118], [176, 118], [120, 42]].map(([x, y]) => `<path d="M${x} ${y}h62v50H${x}z" fill="#d3a97f"/><path d="M${x} ${y}l14-20h62l-14 20zM${x + 62} ${y}l14-20v50l-14 20z" fill="#b98a5e"/><path d="M${x + 24} ${y}l14-20h12l-14 20v16h-12z" fill="${B}"/>`).join('')}`,
    `<path d="M62 116c0-60 40-78 88-78s88 18 88 78v34a14 14 0 0 1-14 14H76a14 14 0 0 1-14-14z" fill="${J}"/><path d="M62 122h176" stroke="#c99a00" stroke-width="5"/><path d="M92 112h20v24H92zM188 112h20v24h-20z" fill="${N}"/><circle cx="150" cy="78" r="20" fill="${N}"/><circle cx="150" cy="78" r="9" fill="#7fd0ff"/>`
  ];
  // Chaque machine est réduite pour laisser la place à l'ordinateur qui la pilote : [échelle, x, y]
  const cadres = {imprimante: [.74, 176, 114], fraiseuse: [.88, 122, 38], laser: [.8, 134, 66]};
  const cables = {imprimante: 'M112 372C112 432 210 424 294 408', fraiseuse: 'M112 372C112 432 180 416 244 392', laser: 'M112 372C112 432 160 402 213 366'};
  // Ce que montre l'écran : la pièce de l'étape 2 dans le logiciel de la machine.
  const ecrans = {
    imprimante: `<path d="M66 316v-10h20v-16H70v-28h48v28h-16v16h20v10z" fill="${J}"/><path d="M66 311h56M70 283h48M70 276h48M70 269h48" stroke="#c99a00" stroke-width="2"/>`,
    fraiseuse: `<path d="M48 289C60 262 94 262 112 284L136 268Q130 289 136 310L112 294C94 316 60 316 48 289Z" fill="none" stroke="${J}" stroke-width="3" stroke-dasharray="6 3"/><circle cx="64" cy="286" r="3" fill="${J}"/>`,
    laser: `<g transform="translate(94 289)" fill="none" stroke="${J}" stroke-width="3">${Array.from({length: 12}, (_, i) => `<path d="M-4-18l2-7h4l2 7" transform="rotate(${i * 30})"/>`).join('')}<circle r="17"/><circle r="4"/></g>`
  };
  const ordinateur = m => p('ordinateur', `<path d="${cables[m]}" fill="none" stroke="#0b1250" stroke-opacity=".4" stroke-width="9" transform="translate(0 4)"/><path d="${cables[m]}" fill="none" stroke="${J}" stroke-width="6" stroke-linecap="round"/>
    <g class="envoi"><rect x="-9" y="-11" width="18" height="22" rx="2" fill="${B}" stroke="${N}" stroke-width="2"/><path d="M-5-4H5M-5 1H5M-5 6H1" stroke="${N}" stroke-width="2"/><animateMotion dur="3.5s" repeatCount="indefinite" path="${cables[m]}"/></g>
    <rect x="20" y="238" width="148" height="100" rx="9" fill="${B}"/><rect x="29" y="247" width="130" height="82" rx="3" fill="${N}"/>${ecrans[m]}<path d="M80 338h28l5 18H75z" fill="${M}"/><path d="M34 358h120l12 18H22z" fill="${G}"/><path d="M40 364h108M36 370h116" stroke="${M}" stroke-width="3" stroke-dasharray="7 3"/>`);
  const scene = m => { const [k, x, y] = cadres[m]; return ordinateur(m) + `<g transform="translate(${x} ${y}) scale(${k})">${machines[m]()}</g>`; };
  // Position à l'écran du numéro de la pièce i ; l'ordinateur est toujours la dernière.
  const repere = (m, i) => { const [k, x, y] = cadres[m], r = reperes[m][i]; return r ? [x + k * r[0], y + k * r[1]] : [94, 226]; };
  return {scene, repere, objets};
})();
