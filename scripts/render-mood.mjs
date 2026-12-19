import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const STATE_PATH = path.join(ROOT, 'mood-state.json');
const ASSETS_DIR = path.join(ROOT, 'assets');

const escapeXml = (str = '') =>
  String(str).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[ch]);

const state = JSON.parse(fs.readFileSync(STATE_PATH, 'utf8'));

const actionKey = (process.env.MOOD_ACTION || '').trim().toLowerCase();
const user = (process.env.MOOD_USER || '').trim().replace(/[^a-zA-Z0-9-]/g, '').slice(0, 39);

if (actionKey) {
  const target = state.actions[actionKey];
  if (!target) {
    console.error(`Invalid mood action: ${actionKey}`);
    process.exit(1);
  }
  target.count += 1;
  state.lastAction = actionKey;
  state.lastUser = user || 'guest';
  state.statusQuote = target.quote;
  state.updatedAt = new Date().toISOString().slice(0, 10);
  fs.writeFileSync(STATE_PATH, JSON.stringify(state, null, 2) + '\n', 'utf8');
}

const totalPokes = Object.values(state.actions).reduce((sum, a) => sum + a.count, 0);
const keys = ['coffee', 'curls', 'dns', 'friday'];

// Playful "Chaos Meter" percentage weighted by Friday deploys & DNS blames
const rawChaos =
  state.actions.friday.count * 24 +
  state.actions.dns.count * 7 +
  state.actions.curls.count * 5 -
  state.actions.coffee.count * 3;
const chaosPct = Math.max(12, Math.min(99, rawChaos + 22));
const chaosLabel =
  chaosPct < 35 ? 'ZEN & HYDRATED' : chaosPct < 65 ? 'SLIGHTLY UNHINGED' : chaosPct < 85 ? 'PROD ON FIRE' : 'MAXIMUM CURL CHAOS';

const THEMES = {
  dark: {
    bg: '#0F172A',
    border: '#1E293B',
    cardBg: '#0B1221',
    title: '#F8FAFC',
    text: '#CBD5E1',
    muted: '#94A3B8',
    track: '#1E293B',
    quoteBg: '#0B1528',
    badgeBg: '#0F2928',
    badgeText: '#99F6E4',
  },
  light: {
    bg: '#FFFFFF',
    border: '#E2E8F0',
    cardBg: '#F8FAFC',
    title: '#0F172A',
    text: '#334155',
    muted: '#64748B',
    track: '#E2E8F0',
    quoteBg: '#F0FDFA',
    badgeBg: '#ECFDF5',
    badgeText: '#065F46',
  },
};

function renderMood(mode) {
  const t = THEMES[mode];
  const barW = 920;
  const chaosW = Math.round((chaosPct / 100) * barW);
  const chaosColor = chaosPct < 35 ? '#10B981' : chaosPct < 65 ? '#14B8A6' : chaosPct < 85 ? '#F59E0B' : '#EF4444';

  const tiles = keys
    .map((k, idx) => {
      const a = state.actions[k];
      const x = 40 + idx * 234;
      const highlight = state.lastAction === k;
      return `
  <g transform="translate(${x}, 78)">
    <rect width="218" height="86" rx="12" fill="${t.cardBg}" stroke="${highlight ? escapeXml(a.color) : t.border}" stroke-width="${highlight ? '1.8' : '1.2'}"/>
    <rect x="0" y="16" width="3.5" height="54" rx="1.75" fill="${escapeXml(a.color)}"/>
    <text x="16" y="25" class="mono" font-size="10" font-weight="600" fill="${escapeXml(a.color)}" letter-spacing="0.8">${escapeXml(a.icon)}</text>
    <text x="16" y="57" class="sans" font-size="28" font-weight="700" fill="${t.title}">${a.count}</text>
    <text x="16" y="75" class="mono" font-size="10" fill="${t.muted}">${escapeXml(a.label)}</text>
  </g>`;
    })
    .join('\n');

  const footerLeft = state.lastUser
    ? `Last poked by @${escapeXml(state.lastUser)} (${escapeXml(state.lastAction)})`
    : 'Pick a button below to poke Kabir via GitHub Actions';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 310" width="1000" height="310" role="img" aria-label="Kabir's Live Dev Mood Arcade">
  <defs>
    <linearGradient id="chaos-grad-${mode}" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="#10B981"/>
      <stop offset="55%" stop-color="#14B8A6"/>
      <stop offset="100%" stop-color="${chaosColor}"/>
    </linearGradient>
    <style>
      .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
      .sans { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Helvetica, Arial, sans-serif; }
    </style>
  </defs>
  <rect width="1000" height="310" rx="16" fill="${t.bg}" stroke="${t.border}" stroke-width="1.5"/>
  <text x="40" y="46" class="sans" font-size="21" font-weight="700" fill="${t.title}">Live Dev Mood Arcade</text>
  <rect x="812" y="24" width="148" height="28" rx="14" fill="${t.badgeBg}"/>
  <text x="886" y="42" text-anchor="middle" class="mono" font-size="11.5" font-weight="600" fill="${t.badgeText}">${totalPokes} TOTAL POKES</text>
  ${tiles}
  <text x="40" y="192" class="mono" font-size="10.5" fill="${t.muted}" letter-spacing="0.7">CHAOS METER</text>
  <text x="960" y="192" text-anchor="end" class="mono" font-size="10.5" font-weight="700" fill="${chaosColor}">${chaosPct}% · ${escapeXml(chaosLabel)}</text>
  <rect x="40" y="202" width="${barW}" height="12" rx="6" fill="${t.track}"/>
  <rect x="40" y="202" width="${chaosW}" height="12" rx="6" fill="url(#chaos-grad-${mode})"/>
  <rect x="40" y="230" width="920" height="40" rx="10" fill="${t.quoteBg}" stroke="${t.border}" stroke-width="1"/>
  <text x="58" y="255" class="mono" font-size="12.5" fill="${t.text}">&gt; ${escapeXml(state.statusQuote)}</text>
  <text x="40" y="294" class="mono" font-size="11" fill="${t.muted}">${footerLeft}</text>
  <text x="960" y="294" text-anchor="end" class="mono" font-size="11" fill="${t.muted}">updated ${escapeXml(state.updatedAt)}</text>
</svg>
`;
}

fs.mkdirSync(ASSETS_DIR, { recursive: true });
fs.writeFileSync(path.join(ASSETS_DIR, 'mood-dark.svg'), renderMood('dark'), 'utf8');
fs.writeFileSync(path.join(ASSETS_DIR, 'mood-light.svg'), renderMood('light'), 'utf8');
console.log(`Rendered mood SVGs (${totalPokes} pokes, chaos=${chaosPct}%).`);
