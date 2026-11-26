// Dark chassis + LCD green miniature board sculptures used on the game shelf.
const shell = (children) => `
  <svg viewBox="0 0 120 90" className="w-full h-full" aria-hidden="true">
    <rect x="21" y="6" width="78" height="78" rx="6" fill="#0A0D0F" stroke="#2A3238" stroke-width="2" />
    ${children}
  </svg>`;

export const TABLE_ART = {
  'tic-tac-toe': shell(`
    <g fill="#161B1F" stroke="#2A3238" stroke-width="1.2">
      <rect x="24" y="12" width="22" height="20" rx="3"/><rect x="49" y="12" width="22" height="20" rx="3"/><rect x="74" y="12" width="22" height="20" rx="3"/>
      <rect x="24" y="35" width="22" height="20" rx="3"/><rect x="49" y="35" width="22" height="20" rx="3"/><rect x="74" y="35" width="22" height="20" rx="3"/>
      <rect x="24" y="58" width="22" height="20" rx="3"/><rect x="49" y="58" width="22" height="20" rx="3"/><rect x="74" y="58" width="22" height="20" rx="3"/>
    </g>
    <path d="M30 17L40 27M40 17L30 27" stroke="#9BBC0F" stroke-width="3.2" stroke-linecap="square"/>
    <circle cx="60" cy="45" r="6" stroke="#E6ECE8" stroke-width="3.2" fill="none"/>
    <path d="M80 63L90 73M90 63L80 73" stroke="#9BBC0F" stroke-width="3.2" stroke-linecap="square"/>`),
  'connect-four': shell(`
    <g fill="#161B1F" stroke="#2A3238" stroke-width="1">
      ${Array.from({ length: 7 }, (_, c) => Array.from({ length: 4 }, (_, r) => `<circle cx="${28 + c * 10.5}" cy="${17 + r * 16}" r="4.2"/>`).join('')).join('')}
    </g>
    <circle cx="28" cy="65" r="4.2" fill="#9BBC0F"/><circle cx="28" cy="49" r="4.2" fill="#9BBC0F"/>
    <circle cx="38.5" cy="65" r="4.2" fill="#E6ECE8"/><circle cx="49" cy="65" r="4.2" fill="#9BBC0F"/>
    <circle cx="59.5" cy="49" r="4.2" fill="#E6ECE8"/><circle cx="59.5" cy="65" r="4.2" fill="#E6ECE8"/>`),
  memory: shell(`
    <rect x="27" y="12" width="31" height="31" rx="4" fill="#1E252B" stroke="#3A454D" stroke-width="1.5"/>
    <rect x="62" y="12" width="31" height="31" rx="4" fill="#253308" stroke="#9BBC0F" stroke-width="1.8"/>
    <rect x="27" y="47" width="31" height="31" rx="4" fill="#253308" stroke="#9BBC0F" stroke-width="1.8"/>
    <rect x="62" y="47" width="31" height="31" rx="4" fill="#1E252B" stroke="#3A454D" stroke-width="1.5"/>
    <polygon points="77.5,19 84,27.5 77.5,36 71,27.5" fill="#9BBC0F"/>
    <polygon points="42.5,54 49,62.5 42.5,71 36,62.5" fill="#9BBC0F"/>`),
  minesweeper: shell(`
    <g fill="#22292F" stroke="#38434C" stroke-width="1.2">
      ${Array.from({ length: 3 }, (_, r) => Array.from({ length: 3 }, (_, c) => `<rect x="${27 + c * 23}" y="${12 + r * 23}" width="20" height="20" rx="2"/>`).join('')).join('')}
    </g>
    <text x="60" y="27" text-anchor="middle" fill="#9BBC0F" fontFamily="Silkscreen" fontWeight="700" fontSize="11">1</text>
    <text x="37" y="50" text-anchor="middle" fill="#E6ECE8" fontFamily="Silkscreen" fontWeight="700" fontSize="11">2</text>
    <path d="M57 40v12M57 41h8l-1.5 2.5L65 46h-8" stroke="#9BBC0F" stroke-width="2" fill="#9BBC0F" stroke-linecap="square"/>`),
  '2048': shell(`
    <rect x="27" y="12" width="31" height="31" rx="4" fill="#262F37" stroke="#414F5A" stroke-width="1.5"/>
    <rect x="62" y="12" width="31" height="31" rx="4" fill="#1E252B" stroke="#354049" stroke-width="1.5"/>
    <rect x="27" y="47" width="31" height="31" rx="4" fill="#13171B" stroke="#252D33" stroke-width="1.2"/>
    <rect x="62" y="47" width="31" height="31" rx="4" fill="#9BBC0F"/>
    <text x="42.5" y="32" text-anchor="middle" fill="#E6ECE8" fontFamily="Silkscreen" fontWeight="700" fontSize="11">8</text>
    <text x="77.5" y="32" text-anchor="middle" fill="#8E9AA2" fontFamily="Silkscreen" fontWeight="700" fontSize="11">2</text>
    <text x="77.5" y="67" text-anchor="middle" fill="#0F1A0A" fontFamily="Silkscreen" fontWeight="700" fontSize="9">512</text>`),
  sudoku: shell(`
    <g fill="#161B1F" stroke="#2A3238" stroke-width="1.2">
      ${Array.from({ length: 3 }, (_, r) => Array.from({ length: 3 }, (_, c) => `<rect x="${27 + c * 23}" y="${12 + r * 23}" width="20" height="20" rx="2"/>`).join('')).join('')}
    </g>
    <text x="37" y="27" text-anchor="middle" fill="#E6ECE8" fontFamily="Silkscreen" fontWeight="700" fontSize="11">5</text>
    <text x="60" y="50" text-anchor="middle" fill="#0F1A0A" fontFamily="Silkscreen" fontWeight="700" fontSize="11" fill-opacity="0">8</text>
    <rect x="49" y="35" width="22" height="20" rx="2" fill="#9BBC0F"/>
    <text x="60" y="50" text-anchor="middle" fill="#0F1A0A" fontFamily="Silkscreen" fontWeight="700" fontSize="11">8</text>
    <text x="83" y="73" text-anchor="middle" fill="#9BBC0F" fontFamily="Silkscreen" fontWeight="700" fontSize="11">3</text>`),
  'speed-sudoku': shell(`
    <g fill="#161B1F" stroke="#2A3238" stroke-width="1.2">
      ${Array.from({ length: 2 }, (_, r) => Array.from({ length: 2 }, (_, c) => `<rect x="${31 + c * 30}" y="${16 + r * 30}" width="28" height="28" rx="2"/>`).join('')).join('')}
    </g>
    <text x="45" y="36" text-anchor="middle" fill="#9BBC0F" fontFamily="Silkscreen" fontWeight="700" fontSize="13">4</text>
    <text x="75" y="66" text-anchor="middle" fill="#E6ECE8" fontFamily="Silkscreen" fontWeight="700" fontSize="13">2</text>`),
};

export function TableArt({ gameId }) {
  return <div className="w-full h-full" dangerouslySetInnerHTML={{ __html: TABLE_ART[gameId] || TABLE_ART['tic-tac-toe'] }} />;
}

export const EMBLEM_SVG = {
  snake: '<svg viewBox="0 0 48 48" class="w-full h-full"><rect width="48" height="48" fill="#0E1113"/><path d="M12 32h14v-8h-8v-8h16" stroke="#9BBC0F" stroke-width="4.5" stroke-linecap="square" fill="none"/><rect x="33" y="13" width="4" height="4" fill="#9BBC0F"/><rect x="11" y="15" width="4" height="4" fill="#E6ECE8"/></svg>',
  compass: '<svg viewBox="0 0 48 48" class="w-full h-full"><rect width="48" height="48" fill="#0E1113"/><circle cx="24" cy="24" r="13" stroke="#E6ECE8" stroke-width="2.8" fill="none"/><polygon points="24,13 28,24 24,35 20,24" fill="#9BBC0F"/><polygon points="24,24 28,24 24,35 20,24" fill="#6E8809"/></svg>',
  knight: '<svg viewBox="0 0 48 48" class="w-full h-full"><rect width="48" height="48" fill="#0E1113"/><path d="M15 35h18v-4H15v4zm3-6h12l-1-9-5-5-6 3 2 4-2 7z" fill="#9BBC0F"/></svg>',
  prism: '<svg viewBox="0 0 48 48" class="w-full h-full"><rect width="48" height="48" fill="#0E1113"/><polygon points="24,11 36,33 12,33" fill="none" stroke="#9BBC0F" stroke-width="3.2"/><line x1="24" y1="11" x2="24" y2="33" stroke="#E6ECE8" stroke-width="2.5"/></svg>',
  monolith: '<svg viewBox="0 0 48 48" class="w-full h-full"><rect width="48" height="48" fill="#0E1113"/><rect x="14" y="12" width="8" height="24" fill="#9BBC0F"/><rect x="26" y="18" width="8" height="18" fill="#E6ECE8"/></svg>',
  sol: '<svg viewBox="0 0 48 48" class="w-full h-full"><rect width="48" height="48" fill="#0E1113"/><circle cx="24" cy="24" r="7" fill="#9BBC0F"/><path d="M24 10v4M24 34v4M10 24h4M34 24h4M14.1 14.1l2.8 2.8M31.1 31.1l2.8 2.8M33.9 14.1l-2.8 2.8M16.9 31.1l-2.8 2.8" stroke="#E6ECE8" stroke-width="2.8" stroke-linecap="square"/></svg>',
};

export function EmblemArt({ id, className = '' }) {
  return <div className={className} dangerouslySetInnerHTML={{ __html: EMBLEM_SVG[id] || EMBLEM_SVG.snake }} />;
}
