import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const STATE_PATH = path.join(ROOT, 'board-state.json');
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

const voteId = (process.env.VOTE_OPTION_ID || '').trim().toLowerCase();
const voter = (process.env.VOTE_USER || '').trim().replace(/[^a-zA-Z0-9-]/g, '').slice(0, 39);

if (voteId) {
  const target = state.options.find((opt) => opt.id === voteId);
  if (!target) {
    console.error(`Invalid vote option id: ${voteId}`);
    process.exit(1);
  }
  target.votes += 1;
  state.updatedAt = new Date().toISOString().slice(0, 10);
  state.lastVoter = voter || 'guest';
  state.lastChoice = target.label;
  fs.writeFileSync(STATE_PATH, JSON.stringify(state, null, 2) + '\n', 'utf8');
}

const totalVotes = Math.max(
  1,
  state.options.reduce((sum, opt) => sum + opt.votes, 0)
);
const maxVotes = Math.max(...state.options.map((o) => o.votes));
const leaderCount = state.options.filter((o) => o.votes === maxVotes).length;

const THEMES = {
  dark: {
    bg: '#0F172A',
    border: '#1E293B',
    title: '#F8FAFC',
    label: '#CBD5E1',
    muted: '#94A3B8',
    track: '#1E293B',
    badgeBg: '#0F2928',
    badgeText: '#99F6E4',
  },
  light: {
    bg: '#FFFFFF',
    border: '#E2E8F0',
    title: '#0F172A',
    label: '#334155',
    muted: '#64748B',
    track: '#E2E8F0',
    badgeBg: '#ECFDF5',
    badgeText: '#065F46',
  },
};

function renderBoard(mode) {
  const t = THEMES[mode];
  const barX = 48;
  const barW = 904;

  const rows = state.options
    .map((opt, idx) => {
      const y = 92 + idx * 54;
      const pct = Math.round((opt.votes / totalVotes) * 100);
      const fillW = Math.max(8, Math.round((opt.votes / totalVotes) * barW));
      const isLeader = leaderCount === 1 && opt.votes === maxVotes;
      const numX = 0;
      const labelX = 28;
      const badgeOffset = labelX + opt.label.length * 7.8 + 14;
      return `
  <g transform="translate(${barX}, ${y})">
    <circle cx="${numX + 9}" cy="-5" r="9.5" fill="${escapeXml(opt.color)}" fill-opacity="0.16"/>
    <text x="${numX + 9}" y="-1" text-anchor="middle" class="mono" font-size="10.5" font-weight="700" fill="${escapeXml(opt.color)}">${idx + 1}</text>
    <text x="${labelX}" y="0" class="sans" font-size="14" font-weight="600" fill="${t.label}">${escapeXml(opt.label)}</text>
    ${isLeader ? `<rect x="${badgeOffset}" y="-14" width="64" height="17" rx="8.5" fill="${escapeXml(opt.color)}" fill-opacity="0.18"/><text x="${badgeOffset + 32}" y="-2.5" text-anchor="middle" class="mono" font-size="8.5" font-weight="700" fill="${escapeXml(opt.color)}">LEADING</text>` : ''}
    <text x="${barW}" y="0" text-anchor="end" class="mono" font-size="12.5" fill="${t.muted}">${opt.votes} vote${opt.votes === 1 ? '' : 's'} · ${pct}%</text>
    <rect x="0" y="10" width="${barW}" height="14" rx="7" fill="${t.track}"/>
    <rect x="0" y="10" width="${fillW}" height="14" rx="7" fill="${escapeXml(opt.color)}"/>
  </g>`;
    })
    .join('\n');

  const footerText = state.lastVoter
    ? `Latest signal by @${escapeXml(state.lastVoter)} · ${escapeXml(state.lastChoice)}`
    : 'Be the first visitor to cast a vote below — zero external servers, pure GitHub Actions.';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 340" width="1000" height="340" role="img" aria-label="${escapeXml(state.title)}">
  <defs>
    <style>
      .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
      .sans { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Helvetica, Arial, sans-serif; }
      @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.35; } }
      .pulse { animation: pulse 2.2s ease-in-out infinite; }
    </style>
  </defs>
  <rect width="1000" height="340" rx="16" fill="${t.bg}" stroke="${t.border}" stroke-width="1.5"/>
  <circle cx="52" cy="42" r="4.5" fill="#14B8A6" class="pulse"/>
  <text x="66" y="48" class="sans" font-size="21" font-weight="700" fill="${t.title}">${escapeXml(state.title)}</text>
  <rect x="812" y="26" width="140" height="28" rx="14" fill="${t.badgeBg}"/>
  <text x="882" y="44" text-anchor="middle" class="mono" font-size="12" font-weight="600" fill="${t.badgeText}">${totalVotes} TOTAL VOTES</text>
  ${rows}
  <line x1="48" y1="298" x2="952" y2="298" stroke="${t.border}" stroke-width="1"/>
  <text x="48" y="321" class="mono" font-size="11.5" fill="${t.muted}">${footerText}</text>
  <text x="952" y="321" text-anchor="end" class="mono" font-size="11.5" fill="${t.muted}">updated ${escapeXml(state.updatedAt)}</text>
</svg>
`;
}

fs.mkdirSync(ASSETS_DIR, { recursive: true });
fs.writeFileSync(path.join(ASSETS_DIR, 'board-dark.svg'), renderBoard('dark'), 'utf8');
fs.writeFileSync(path.join(ASSETS_DIR, 'board-light.svg'), renderBoard('light'), 'utf8');
console.log(`Rendered board SVGs (${totalVotes} total votes).`);
