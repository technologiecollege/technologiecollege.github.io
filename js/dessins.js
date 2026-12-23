// Dessins partagés par l'accueil et la simulation. Chaque appareil est centré sur (0,0) et tient dans 84 x 64.
const DESSINS = {
  poste: `
    <path d="M-12 14h24l4 14h-32z" fill="#aeb6ea"/><rect x="-24" y="26" width="48" height="6" rx="3" fill="#fff"/>
    <rect x="-39" y="-32" width="78" height="50" rx="6" fill="#fff"/><rect x="-33" y="-26" width="66" height="38" rx="2" fill="#14183d"/>
    <path d="M-33-26h40l-26 38h-14z" fill="#2c347a"/><rect x="-26" y="-18" width="26" height="4" rx="2" fill="#ffd137"/><rect x="-26" y="-10" width="38" height="4" rx="2" fill="#aeb6ea"/><rect x="-26" y="-2" width="18" height="4" rx="2" fill="#aeb6ea"/>`,
  imprimante: `
    <path d="M-22-32h44v22h-44z" fill="#fff"/><path d="M-16-26h26M-16-19h18" stroke="#aeb6ea" stroke-width="3"/>
    <rect x="-39" y="-14" width="78" height="32" rx="6" fill="#dfe3ff"/><path d="M-39 4h78v8a6 6 0 0 1-6 6h-66a6 6 0 0 1-6-6z" fill="#aeb6ea"/>
    <circle cx="28" cy="-5" r="4" fill="#ff6b4a"/><rect x="-26" y="4" width="52" height="5" rx="2" fill="#14183d"/>
    <path d="M-22 9h44l5 22h-54z" fill="#fff"/><path d="M-15 17h28M-16 24h20" stroke="#aeb6ea" stroke-width="3"/>`,
  camera: `
    <rect x="-39" y="-26" width="8" height="46" rx="4" fill="#aeb6ea"/><path d="M-33-6h16v8h-16z" fill="#aeb6ea"/>
    <path d="M-22-22l54-6a6 6 0 0 1 7 6v26a6 6 0 0 1-6 6h-55z" fill="#fff"/><path d="M-22 0h61v4a6 6 0 0 1-6 6h-55z" fill="#cdd3f8"/>
    <circle cx="22" cy="-8" r="13" fill="#14183d"/><circle cx="22" cy="-8" r="7" fill="#2b3fe0"/><circle cx="18" cy="-12" r="3" fill="#fff"/><circle cx="-10" cy="-10" r="3.5" fill="#ff6b4a"/>`,
  commutateur: `
    <path d="M-42-10l8-10h68l8 10z" fill="#fff"/><rect x="-42" y="-10" width="84" height="28" rx="4" fill="#dfe3ff"/><path d="M-42 8h84v6a4 4 0 0 1-4 4h-76a4 4 0 0 1-4-4z" fill="#aeb6ea"/>
    ${[0,1,2,3,4,5,6,7].map(i=>`<rect x="${-37+i*9.4}" y="-3" width="7" height="9" rx="1" fill="#14183d"/><circle cx="${-33.5+i*9.4}" cy="-6.5" r="1.4" fill="#ff6b4a"/>`).join('')}`,
  enveloppe: `<rect x="-17" y="-12" width="34" height="24" rx="3" fill="#ff6b4a" stroke="#fff" stroke-width="2.5"/><path d="M-15-9l15 12 15-12" fill="none" stroke="#fff" stroke-width="2.5"/>`
};

{
  const pose = (n, x, y, k) => `<g transform="translate(${x} ${y}) scale(${k})">${DESSINS[n]}</g>`;
  const fil = d => `<path d="${d}" stroke="#0b1250" stroke-opacity=".35" stroke-width="9" fill="none" transform="translate(0 6)"/><path d="${d}" stroke="#ffd137" stroke-width="8" fill="none" stroke-linecap="round"/>`;
  document.getElementById('une-dessin').innerHTML =
    fil('M125 125C125 230 250 190 280 225') + fil('M495 125C495 230 370 190 340 225') + fil('M125 330C160 390 270 350 290 240') + fil('M500 325C470 390 350 350 330 240') +
    pose('poste', 125, 90, 2.05) + pose('poste', 495, 90, 2.05) + pose('imprimante', 115, 320, 1.75) + pose('camera', 510, 320, 1.75) +
    pose('commutateur', 310, 228, 2) + pose('enveloppe', 200, 200, 1.25);
}
