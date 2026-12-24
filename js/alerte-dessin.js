// Le hall du collège, sur l'écran d'accueil de l'escape game.
{
  const casier = (x, c, ouvert) => `<g transform="translate(${x} 150)"><path d="M0 0h52v170H0z" fill="${c}"/><path d="M44 0h8v170h-8z" fill="#14183d" opacity=".22"/>${ouvert ? '<path d="M5 8h40v154H5z" fill="#14183d"/><path d="M5 62h40v5H5z" fill="#aeb6ea"/><path d="M13 34h7v28h-7zM21 40h6v22h-6z" fill="#ffd137"/><path d="M28 36h8v26h-8z" fill="#fff"/>' : '<path d="M12 16h26M12 26h26M12 36h26" stroke="#14183d" stroke-width="4" opacity=".55"/><rect x="34" y="82" width="7" height="22" rx="3" fill="#14183d"/>'}</g>`;
  document.getElementById('al-dessin').innerHTML = `
    <rect width="620" height="400" fill="#ff6b4a"/><path d="M0 0h620v34H0z" fill="#e2543a"/><path d="M0 320h620v80H0z" fill="#14183d"/><path d="M130 320h300l70 80H60z" fill="#2c347a"/>
    <path d="M205 34v28M415 34v28" stroke="#14183d" stroke-width="7"/><path d="M150 72h330v196H150z" fill="#b83c25"/>
    <rect x="140" y="58" width="340" height="198" rx="12" fill="#14183d"/><rect x="152" y="70" width="316" height="174" rx="4" fill="#2b3fe0"/><path d="M152 70h150l-90 174h-60z" fill="#4456ea"/>
    <path d="M196 92l24 42h-48z" fill="#ffd137"/><path d="M196 106v14" stroke="#14183d" stroke-width="5" stroke-linecap="round"/><circle cx="196" cy="127" r="2.8" fill="#14183d"/>
    <text x="236" y="122" font-size="25" font-weight="700" fill="#fff">Message officiel</text><text x="172" y="176" font-size="33" font-weight="800" fill="#ffd137">Collège fermé</text><text x="172" y="214" font-size="33" font-weight="800" fill="#ffd137">vendredi</text>
    ${casier(8, '#fff')}${casier(66, '#aeb6ea', true)}
    <path d="M500 118h112v202H500z" fill="#14183d"/><path d="M508 126h46v194h-46zM558 126h46v194h-46z" fill="#ffd137"/><path d="M516 138h30v84h-30zM566 138h30v84h-30z" fill="#fff"/><path d="M516 138h30l-30 50zM566 138h30l-30 50z" fill="#dfe3ff"/><path d="M548 236v28M564 236v28" stroke="#14183d" stroke-width="5" stroke-linecap="round"/>
    <circle cx="556" cy="74" r="28" fill="#fff" stroke="#14183d" stroke-width="6"/><path d="M556 74l11 8M556 74l15-12" stroke="#14183d" stroke-width="5" stroke-linecap="round"/>
    <path d="M196 352l128-8 12 20-132 10z" fill="#070a24"/><g transform="translate(262 330)"><path d="M-46 14l10-44h72l10 44z" fill="#fff"/><path d="M-40 10l8-36h64l8 36z" fill="#2b3fe0"/><path d="M-58 14H58l8 12H-66z" fill="#dfe3ff"/><path d="M-10-4v-6a10 10 0 0 1 20 0v6" fill="none" stroke="#ffd137" stroke-width="5"/><rect x="-14" y="-6" width="28" height="13" rx="3" fill="#ffd137"/></g>`;
}
