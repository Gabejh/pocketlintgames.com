// Pawn Shot: a board seen from pawn height. Click the pieces to knock them over.
{
  const svg = document.getElementById('board');
  const score = document.getElementById('score');
  const CX = 720, HORIZON = 360, F = 620, EYE = 0.75;
  const base = w => `M${-w} 0V-12Q${-w} -19 ${8 - w} -19`;
  const foot = w => `Q${w} -19 ${w} -12V0Z`;

  const SHAPES = {
    pawn: { d: `${base(34)}Q-13 -34 -12 -64H12Q13 -34 26 -19${foot(34)}M-22 -72H22V-61H-22ZM24 -92A24 24 0 0 1 -24 -92A24 24 0 0 1 24 -92Z`, eye: -92 },
    rook: { d: `${base(40)}L-24 -90H24L32 -19${foot(40)}M-36 -88V-140H-20V-126H-8V-140H8V-126H20V-140H36V-88Z`, eye: -106 },
    bishop: { d: `${base(37)}Q-13 -44 -13 -90H13Q13 -44 29 -19${foot(37)}M-24 -98H24V-87H-24ZM0 -172Q36 -134 27 -108Q20 -96 0 -96Q-20 -96 -27 -108Q-36 -134 0 -172ZM8 -174A8 8 0 0 1 -8 -174A8 8 0 0 1 8 -174Z`, eye: -122 },
    queen: { d: `${base(42)}Q-15 -50 -17 -108H17Q15 -50 34 -19${foot(42)}M-31 -106L-46 -170L-22 -148L0 -184L22 -148L46 -170L31 -106Z`, eye: -126 },
    knight: { d: `${base(40)}Q-24 -62 4 -86Q-14 -80 -28 -70Q-44 -62 -54 -78Q-58 -90 -46 -102Q-30 -126 -16 -138L-12 -164L6 -144Q46 -128 42 -72Q40 -42 32 -19${foot(40)}`, eye: -114, side: true },
  };

  // x and z are in squares: how far to the side, and how far away.
  const PIECES = [
    ['queen', -0.25, 6], ['rook', 3.5, 5.1], ['bishop', 0.95, 4.5], ['rook', -2.6, 4.2],
    ['pawn', -1.05, 3.1], ['knight', 1.5, 3], ['pawn', -2.2, 2.6],
  ];
  const CROWD = ['rook', 'knight', 'bishop', 'queen', 'pawn', 'bishop', 'knight', 'rook'];

  const at = (x, z) => [CX + x * F / z, HORIZON + EYE * F / z];
  const pt = (x, z) => at(x, z).map(n => n.toFixed(1)).join(' ');

  let squares = '';
  for (let z = 1; z < 8; z++) for (let x = -10; x < 10; x++) {
    if ((x + z) % 2 === 0) squares += `M${pt(x, z)}L${pt(x + 1, z)}L${pt(x + 1, z + 1)}L${pt(x, z + 1)}Z`;
  }

  const eyes = ({ eye, side }) => (side ? [-14] : [-9, 9]).map(x => {
    const slope = side || x < 0 ? 1 : -1;
    return `<path fill="#fff1d6" d="M${x - 6} ${eye - 3 * slope}L${x + 6} ${eye + 3 * slope}A6.7 6.7 0 0 1 ${x - 6} ${eye - 3 * slope}Z"/>`;
  }).join('');

  const piece = ([type, x, z], i) => {
    const [px, py] = at(x, z), s = F / z / 100, shape = SHAPES[type];
    return `<g transform="translate(${px} ${py}) scale(${s})">
      <ellipse class="shadow" cx="14" rx="52" ry="9" fill="#05261f" opacity=".28"/>
      <g class="piece" role="button" tabindex="0" aria-label="Knock over the ${type}" style="--d:${-i * 0.37}s;--fall:${x < 0 ? -92 : 92}deg"><g class="bob">
        <path d="${shape.d}" fill="#0c4a3e"/>
        <path d="M8 -200H80V10H8Z" fill="#05261f" opacity=".45" clip-path="url(#c-${type})"/>
        ${eyes(shape)}
      </g></g>
      <path class="burst" transform="translate(0 ${shape.eye})" fill="#fff1d6" d="M0 -62L13 -24L48 -42L28 -9L64 8L26 16L36 54L4 28L-24 58L-22 20L-62 16L-28 -6L-50 -40L-14 -24Z"/>
    </g>`;
  };

  svg.innerHTML = `
    <defs>${Object.entries(SHAPES).map(([n, s]) => `<clipPath id="c-${n}"><path d="${s.d}"/></clipPath>`).join('')}</defs>
    <circle cx="${CX - 20}" cy="${HORIZON - 40}" r="250" fill="#ffd680"/>
    <g fill="#eda32f">${CROWD.map((t, i) => `<path transform="translate(${70 + i * 186} ${HORIZON + 6}) scale(.62)" d="${SHAPES[t].d}"/>`).join('')}</g>
    <path d="M-2000 ${HORIZON}H4000V900H-2000Z" fill="#eda32f"/>
    <path d="M${pt(-10, 8)}L${pt(10, 8)}L${pt(10, 1)}L${pt(-10, 1)}Z" fill="#fff1d6"/>
    <path d="${squares}" fill="#ff7f32"/>
    ${PIECES.map(piece).join('')}`;

  const all = [...svg.querySelectorAll('.piece')];
  const start = score.textContent;
  let down = 0;

  // Narrow screens crop the ends of the board, so only count what's showing.
  const onScreen = q => {
    const r = q.getBoundingClientRect(), mid = r.left + r.width / 2;
    return mid > 0 && mid < innerWidth;
  };

  function knock(p) {
    if (p.classList.contains('out')) return;
    p.classList.add('out');
    p.parentNode.classList.add('hit');
    down++;
    const left = all.filter(q => !q.classList.contains('out') && onScreen(q)).length;
    score.textContent = left ? `${down} down, ${left} to go.` : 'Checkmate.';
    if (!left) setTimeout(() => {
      down = 0;
      for (const q of all) { q.classList.remove('out'); q.parentNode.classList.remove('hit'); }
      score.textContent = start;
    }, 2200);
  }

  for (const p of all) {
    p.addEventListener('click', () => knock(p));
    p.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); knock(p); }
    });
  }
}
