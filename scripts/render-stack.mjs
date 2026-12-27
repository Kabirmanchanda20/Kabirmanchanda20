import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const ASSETS_DIR = path.join(ROOT, 'assets');

const escapeXml = (str = '') =>
  String(str).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[ch]);

const GROUPS = [
  {
    key: 'LANGUAGES',
    accent: '#10B981',
    items: ['TypeScript', 'JavaScript', 'SQL', 'Python'],
  },
  {
    key: 'BACKEND & REALTIME',
    accent: '#14B8A6',
    items: ['Node.js', 'Express 5', 'REST APIs', 'Socket.IO', 'WebRTC', 'Auth'],
  },
  {
    key: 'FRONTEND & UI',
    accent: '#38BDF8',
    items: ['React 19', 'Next.js 16', 'Tailwind 4', 'Accessibility', 'Chrome MV3'],
  },
  {
    key: 'DATA & OPS',
    accent: '#818CF8',
    items: ['PostgreSQL', 'Supabase', 'MongoDB', 'Docker', 'GitHub Actions', 'Vitest'],
  },
  {
    key: 'HAIR STACK',
    accent: '#F59E0B',
    items: ['Leave-in Conditioner', 'Diffuser', 'Zero Flat Irons', 'Humidity Prayers'],
  },
];

const THEMES = {
  dark: {
    bg: '#0F172A',
    border: '#1E293B',
    rowBg: '#0B1221',
    chipBg: '#111C33',
    chipBorder: '#1E293B',
    title: '#F8FAFC',
    text: '#E2E8F0',
    muted: '#94A3B8',
    badgeBg: '#0F2928',
    badgeText: '#99F6E4',
  },
  light: {
    bg: '#FFFFFF',
    border: '#E2E8F0',
    rowBg: '#F8FAFC',
    chipBg: '#FFFFFF',
    chipBorder: '#E2E8F0',
    title: '#0F172A',
    text: '#1E293B',
    muted: '#64748B',
    badgeBg: '#ECFDF5',
    badgeText: '#065F46',
  },
};

function renderStack(mode) {
  const t = THEMES[mode];
  const rows = GROUPS.map((g, rowIdx) => {
    const y = 74 + rowIdx * 48;
    let cx = 214;
    const chips = g.items
      .map((item) => {
        const w = Math.max(66, item.length * 7.5 + 24);
        const svg = `
    <g transform="translate(${cx}, 8)">
      <rect width="${w}" height="24" rx="12" fill="${t.chipBg}" stroke="${t.chipBorder}" stroke-width="1"/>
      <circle cx="11" cy="12" r="2.6" fill="${g.accent}"/>
      <text x="20" y="16" class="sans" font-size="11.5" font-weight="500" fill="${t.text}">${escapeXml(item)}</text>
    </g>`;
        cx += w + 10;
        return svg;
      })
      .join('');

    return `
  <g transform="translate(36, ${y})">
    <rect width="928" height="40" rx="10" fill="${t.rowBg}" stroke="${t.border}" stroke-width="1"/>
    <rect x="0" y="9" width="3.5" height="22" rx="1.75" fill="${g.accent}"/>
    <text x="16" y="24" class="mono" font-size="10.5" font-weight="700" fill="${g.accent}" letter-spacing="0.7">${escapeXml(g.key)}</text>
    ${chips}
  </g>`;
  }).join('\n');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 330" width="1000" height="330" role="img" aria-label="Kabir's Engineering Toolkit">
  <defs>
    <style>
      .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
      .sans { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Helvetica, Arial, sans-serif; }
    </style>
  </defs>
  <rect width="1000" height="330" rx="16" fill="${t.bg}" stroke="${t.border}" stroke-width="1.5"/>
  <circle cx="44" cy="40" r="4.5" fill="#14B8A6"/>
  <text x="58" y="46" class="sans" font-size="20" font-weight="700" fill="${t.title}">Engineering Toolkit</text>
  <rect x="794" y="24" width="170" height="26" rx="13" fill="${t.badgeBg}"/>
  <text x="879" y="41" text-anchor="middle" class="mono" font-size="10.5" font-weight="600" fill="${t.badgeText}">FULL-STACK · SHIPPED</text>
  ${rows}
</svg>
`;
}

fs.mkdirSync(ASSETS_DIR, { recursive: true });
fs.writeFileSync(path.join(ASSETS_DIR, 'stack-dark.svg'), renderStack('dark'), 'utf8');
fs.writeFileSync(path.join(ASSETS_DIR, 'stack-light.svg'), renderStack('light'), 'utf8');
console.log('Rendered stack SVGs.');
