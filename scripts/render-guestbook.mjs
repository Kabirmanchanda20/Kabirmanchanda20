import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const STATE_PATH = path.join(ROOT, 'guestbook.json');
const ASSETS_DIR = path.join(ROOT, 'assets');

const TAG_COLORS = {
  HI: '#10B981',
  TIP: '#14B8A6',
  KUDOS: '#38BDF8',
  IDEA: '#818CF8',
  HOST: '#10B981',
};

const escapeXml = (str = '') =>
  String(str).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[ch]);

const sanitizeText = (raw = '', maxLen = 74) =>
  String(raw)
    .replace(/[\r\n\t]+/g, ' ')
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);

function wrapText(text, maxChars = 38, maxLines = 2) {
  const words = text.split(' ').filter(Boolean);
  const lines = [];
  let current = '';
  let wordIdx = 0;
  while (wordIdx < words.length) {
    const word = words[wordIdx];
    const candidate = current ? `${current} ${word}` : word;
    if (candidate.length <= maxChars) {
      current = candidate;
      wordIdx += 1;
    } else if (current) {
      lines.push(current);
      current = '';
      if (lines.length === maxLines) break;
    } else {
      lines.push(word.slice(0, maxChars));
      wordIdx += 1;
      if (lines.length === maxLines) break;
    }
  }
  if (current && lines.length < maxLines) lines.push(current);
  if (wordIdx < words.length && lines.length > 0) {
    const last = lines[lines.length - 1];
    lines[lines.length - 1] = last.length >= maxChars ? `${last.slice(0, maxChars - 1)}…` : `${last}…`;
  }
  return lines;
}

const state = JSON.parse(fs.readFileSync(STATE_PATH, 'utf8'));

const rawTag = (process.env.SIGN_TAG || '').trim().toUpperCase();
const rawUser = (process.env.SIGN_USER || '').trim().replace(/[^a-zA-Z0-9-]/g, '').slice(0, 39);
const rawMsg = sanitizeText(process.env.SIGN_MESSAGE || '', 72);

if (rawTag && rawUser && rawMsg) {
  if (!['HI', 'TIP', 'KUDOS', 'IDEA'].includes(rawTag)) {
    console.error(`Unsupported guestbook tag: ${rawTag}`);
    process.exit(1);
  }
  const today = new Date().toISOString().slice(0, 10);
  state.entries.unshift({
    user: rawUser,
    tag: rawTag,
    color: TAG_COLORS[rawTag] || '#14B8A6',
    message: rawMsg,
    date: today,
  });
  state.entries = state.entries.slice(0, 30);
  state.updatedAt = today;
  fs.writeFileSync(STATE_PATH, JSON.stringify(state, null, 2) + '\n', 'utf8');
}

const THEMES = {
  dark: {
    bg: '#0F172A',
    border: '#1E293B',
    cardBg: '#0B1221',
    cardBorder: '#1E293B',
    title: '#F8FAFC',
    text: '#CBD5E1',
    muted: '#94A3B8',
    emptyText: '#475569',
    badgeBg: '#0F2928',
    badgeText: '#99F6E4',
  },
  light: {
    bg: '#FFFFFF',
    border: '#E2E8F0',
    cardBg: '#F8FAFC',
    cardBorder: '#E2E8F0',
    title: '#0F172A',
    text: '#334155',
    muted: '#64748B',
    emptyText: '#94A3B8',
    badgeBg: '#ECFDF5',
    badgeText: '#065F46',
  },
};

function renderGuestbook(mode) {
  const t = THEMES[mode];
  const visible = state.entries.slice(0, 6);
  const cards = [];

  for (let i = 0; i < 6; i++) {
    const col = i % 3;
    const row = Math.floor(i / 3);
    const x = 40 + col * 314;
    const y = 78 + row * 106;
    const entry = visible[i];

    if (entry) {
      const lines = wrapText(sanitizeText(entry.message, 72), 39, 2);
      const color = TAG_COLORS[entry.tag] || entry.color || '#14B8A6';
      const initial = escapeXml((entry.user || '?').charAt(0).toUpperCase());
      cards.push(`
  <g transform="translate(${x}, ${y})">
    <rect width="292" height="92" rx="12" fill="${t.cardBg}" stroke="${t.cardBorder}" stroke-width="1.2"/>
    <rect x="0" y="14" width="3.5" height="64" rx="1.75" fill="${escapeXml(color)}"/>
    <circle cx="25" cy="22" r="10.5" fill="${escapeXml(color)}" fill-opacity="0.18" stroke="${escapeXml(color)}" stroke-opacity="0.45" stroke-width="1"/>
    <text x="25" y="26" text-anchor="middle" class="mono" font-size="10.5" font-weight="700" fill="${escapeXml(color)}">${initial}</text>
    <text x="42" y="26" class="mono" font-size="11.2" font-weight="600" fill="${t.title}">@${escapeXml(entry.user.slice(0, 19))}</text>
    <rect x="224" y="13" width="54" height="18" rx="9" fill="${escapeXml(color)}" fill-opacity="0.16"/>
    <text x="251" y="25" text-anchor="middle" class="mono" font-size="9.2" font-weight="700" fill="${escapeXml(color)}">${escapeXml(entry.tag)}</text>
    <text x="16" y="51" class="sans" font-size="12.2" fill="${t.text}">${escapeXml(lines[0] || '')}</text>
    ${lines[1] ? `<text x="16" y="68" class="sans" font-size="12.2" fill="${t.text}">${escapeXml(lines[1])}</text>` : ''}
    <text x="276" y="81" text-anchor="end" class="mono" font-size="9.2" fill="${t.muted}">${escapeXml(entry.date)}</text>
  </g>`);
    } else {
      cards.push(`
  <g transform="translate(${x}, ${y})">
    <rect width="292" height="92" rx="12" fill="none" stroke="${t.cardBorder}" stroke-width="1.2" stroke-dasharray="5 5"/>
    <text x="146" y="42" text-anchor="middle" class="mono" font-size="10.8" font-weight="600" fill="${t.emptyText}">OPEN SLOT #${i + 1}</text>
    <text x="146" y="61" text-anchor="middle" class="sans" font-size="11.5" fill="${t.emptyText}">Claim it using a tag below</text>
  </g>`);
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 322" width="1000" height="322" role="img" aria-label="Visitor Guestbook">
  <defs>
    <style>
      .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
      .sans { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Helvetica, Arial, sans-serif; }
      @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.35; } }
      .pulse { animation: pulse 2.2s ease-in-out infinite; }
    </style>
  </defs>
  <rect width="1000" height="322" rx="16" fill="${t.bg}" stroke="${t.border}" stroke-width="1.5"/>
  <circle cx="48" cy="40" r="4.5" fill="#818CF8" class="pulse"/>
  <text x="62" y="46" class="sans" font-size="21" font-weight="700" fill="${t.title}">${escapeXml(state.title)}</text>
  <rect x="810" y="24" width="150" height="28" rx="14" fill="${t.badgeBg}"/>
  <text x="885" y="42" text-anchor="middle" class="mono" font-size="11.5" font-weight="600" fill="${t.badgeText}">${state.entries.length} ${state.entries.length === 1 ? 'SIGNATURE' : 'SIGNATURES'}</text>
  ${cards.join('\n')}
  <text x="40" y="305" class="mono" font-size="11" fill="${t.muted}">Sanitized &amp; rendered via GitHub Actions · latest 6 shown</text>
  <text x="960" y="305" text-anchor="end" class="mono" font-size="11" fill="${t.muted}">updated ${escapeXml(state.updatedAt)}</text>
</svg>
`;
}

fs.mkdirSync(ASSETS_DIR, { recursive: true });
fs.writeFileSync(path.join(ASSETS_DIR, 'guestbook-dark.svg'), renderGuestbook('dark'), 'utf8');
fs.writeFileSync(path.join(ASSETS_DIR, 'guestbook-light.svg'), renderGuestbook('light'), 'utf8');
console.log(`Rendered guestbook SVGs (${state.entries.length} entries).`);
