import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const STATE_PATH = path.join(ROOT, 'projects-state.json');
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

function wrapLine(text, maxChars = 60, maxLines = 2) {
  const words = String(text || '').split(/\s+/).filter(Boolean);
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
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  if (wordIdx < words.length && lines.length > 0) {
    const last = lines[lines.length - 1];
    lines[lines.length - 1] = last.length >= maxChars ? `${last.slice(0, maxChars - 1)}…` : `${last}…`;
  }
  return lines;
}

async function refreshFromGitHub(token) {
  let changed = false;
  for (const p of state.projects) {
    try {
      const res = await fetch(`https://api.github.com/repos/${p.repo}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/vnd.github+json',
          'User-Agent': 'profile-projects-bot',
        },
      });
      if (!res.ok) continue;
      const meta = await res.json();
      if (typeof meta.stargazers_count === 'number' && meta.stargazers_count !== p.stars) {
        p.stars = meta.stargazers_count;
        changed = true;
      }
      if (meta.pushed_at) {
        const d = String(meta.pushed_at).slice(0, 10);
        if (d !== p.pushedAt) {
          p.pushedAt = d;
          changed = true;
        }
      }
    } catch {
      // Keep last known metadata silently
    }
  }
  if (changed) {
    state.updatedAt = new Date().toISOString().slice(0, 10);
    fs.writeFileSync(STATE_PATH, JSON.stringify(state, null, 2) + '\n', 'utf8');
  }
}

const token = process.env.METRICS_TOKEN || process.env.GITHUB_TOKEN || '';
if (token && process.env.SKIP_PROJECT_FETCH !== '1') {
  await refreshFromGitHub(token);
}

const THEMES = {
  dark: {
    bg: '#0F172A',
    border: '#1E293B',
    title: '#F8FAFC',
    tagline: '#E2E8F0',
    body: '#94A3B8',
    chipBg: '#0B1221',
    chipBorder: '#1E293B',
    chipText: '#CBD5E1',
    footerBg: '#0B1221',
    muted: '#64748B',
  },
  light: {
    bg: '#FFFFFF',
    border: '#E2E8F0',
    title: '#0F172A',
    tagline: '#1E293B',
    body: '#475569',
    chipBg: '#F8FAFC',
    chipBorder: '#E2E8F0',
    chipText: '#334155',
    footerBg: '#F8FAFC',
    muted: '#64748B',
  },
};

function renderProjectCard(p, mode) {
  const t = THEMES[mode];
  const lines = wrapLine(p.detail, 64, 2);
  const badgeW = Math.max(94, p.badge.length * 7.2 + 24);
  const badgeX = 480 - 24 - badgeW;

  let cx = 24;
  const chips = p.stack
    .slice(0, 4)
    .map((s) => {
      const w = Math.max(62, s.length * 7 + 22);
      const node = `<g transform="translate(${cx}, 136)">
    <rect width="${w}" height="22" rx="11" fill="${t.chipBg}" stroke="${t.chipBorder}" stroke-width="1"/>
    <text x="${w / 2}" y="15" text-anchor="middle" class="mono" font-size="10" fill="${t.chipText}">${escapeXml(s)}</text>
  </g>`;
      cx += w + 8;
      return node;
    })
    .join('\n  ');

  const starsText = p.stars > 0 ? `★ ${p.stars}  ·  ` : '';
  const rightMeta = `${starsText}${p.pushedAt}`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 214" width="480" height="214" role="img" aria-label="${escapeXml(p.name)} — ${escapeXml(p.tagline)}">
  <defs>
    <clipPath id="card-clip-${p.id}-${mode}">
      <rect width="480" height="214" rx="14"/>
    </clipPath>
    <linearGradient id="accent-${p.id}-${mode}" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0%" stop-color="${escapeXml(p.accent)}"/>
      <stop offset="100%" stop-color="${escapeXml(p.accent)}" stop-opacity="0.15"/>
    </linearGradient>
    <style>
      .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
      .sans { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Helvetica, Arial, sans-serif; }
    </style>
  </defs>
  <g clip-path="url(#card-clip-${p.id}-${mode})">
    <rect width="480" height="214" fill="${t.bg}"/>
    <rect x="0" y="0" width="480" height="4" fill="url(#accent-${p.id}-${mode})"/>

    <!-- Header -->
    <circle cx="31" cy="34" r="5" fill="${escapeXml(p.accent)}"/>
    <text x="44" y="40" class="sans" font-size="20" font-weight="700" fill="${t.title}">${escapeXml(p.name)}</text>
    <rect x="${badgeX}" y="22" width="${badgeW}" height="22" rx="11" fill="${escapeXml(p.accent)}" fill-opacity="0.15" stroke="${escapeXml(p.accent)}" stroke-opacity="0.35" stroke-width="1"/>
    <text x="${badgeX + badgeW / 2}" y="36.5" text-anchor="middle" class="mono" font-size="9.5" font-weight="700" fill="${escapeXml(p.accent)}">${escapeXml(p.badge)}</text>

    <!-- Copy -->
    <text x="24" y="69" class="sans" font-size="13.5" font-weight="600" fill="${t.tagline}">${escapeXml(p.tagline)}</text>
    <text x="24" y="92" class="sans" font-size="12" fill="${t.body}">${escapeXml(lines[0] || '')}</text>
    ${lines[1] ? `<text x="24" y="110" class="sans" font-size="12" fill="${t.body}">${escapeXml(lines[1])}</text>` : ''}

    <!-- Stack chips -->
    ${chips}

    <!-- Footer strip -->
    <rect x="0" y="172" width="480" height="42" fill="${t.footerBg}"/>
    <line x1="0" y1="172" x2="480" y2="172" stroke="${t.border}" stroke-width="1"/>
    <text x="24" y="196" class="mono" font-size="10.5" font-weight="600" fill="${escapeXml(p.accent)}">${escapeXml(p.metric)}</text>
    <text x="456" y="196" text-anchor="end" class="mono" font-size="10" fill="${t.muted}">${escapeXml(rightMeta)}  →</text>
  </g>
  <rect x="0.75" y="0.75" width="478.5" height="212.5" rx="13.25" fill="none" stroke="${t.border}" stroke-width="1.5"/>
</svg>
`;
}

fs.mkdirSync(ASSETS_DIR, { recursive: true });
for (const p of state.projects) {
  fs.writeFileSync(path.join(ASSETS_DIR, `project-${p.id}-dark.svg`), renderProjectCard(p, 'dark'), 'utf8');
  fs.writeFileSync(path.join(ASSETS_DIR, `project-${p.id}-light.svg`), renderProjectCard(p, 'light'), 'utf8');
}
console.log(`Rendered ${state.projects.length * 2} project card SVGs.`);
