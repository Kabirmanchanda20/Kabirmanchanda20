import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const STATE_PATH = path.join(ROOT, 'metrics-state.json');
const ASSETS_DIR = path.join(ROOT, 'assets');

const escapeXml = (str = '') =>
  String(str).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[ch]);

const LANG_COLORS = {
  TypeScript: '#3178C6',
  JavaScript: '#F59E0B',
  Python: '#10B981',
  CSS: '#14B8A6',
  HTML: '#F97316',
  Shell: '#64748B',
  Go: '#06B6D4',
  Rust: '#EA580C',
  Java: '#EF4444',
  'C++': '#818CF8',
  C: '#94A3B8',
  SQL: '#0EA5E9',
};

let state = JSON.parse(fs.readFileSync(STATE_PATH, 'utf8'));

async function fetchGitHubStats(username, token) {
  const query = `
    query($login: String!) {
      user(login: $login) {
        contributionsCollection {
          totalCommitContributions
          restrictedContributionsCount
          totalPullRequestContributions
          totalIssueContributions
          contributionCalendar {
            weeks {
              contributionDays {
                date
                contributionCount
              }
            }
          }
        }
        repositories(first: 40, ownerAffiliations: OWNER, isFork: false, orderBy: { field: PUSHED_AT, direction: DESC }) {
          nodes {
            languages(first: 6, orderBy: { field: SIZE, direction: DESC }) {
              edges {
                size
                node { name }
              }
            }
          }
        }
      }
    }
  `;

  const res = await fetch('https://api.github.com/graphql', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${token}`,
      'Content-Type': 'application/json',
      'User-Agent': 'profile-metrics-bot',
    },
    body: JSON.stringify({ query, variables: { login: username } }),
  });

  if (!res.ok) throw new Error(`GitHub GraphQL failed: ${res.status}`);
  const json = await res.json();
  if (json.errors) throw new Error(`GraphQL error: ${json.errors[0]?.message}`);
  const user = json.data?.user;
  if (!user) throw new Error(`User not found: ${username}`);

  const cc = user.contributionsCollection;
  const days = cc.contributionCalendar.weeks
    .flatMap((w) => w.contributionDays)
    .sort((a, b) => a.date.localeCompare(b.date));

  const activeDays = days.filter((d) => d.contributionCount > 0).length;

  // Compute current streak ending today or yesterday
  let currentStreak = 0;
  for (let i = days.length - 1; i >= 0; i--) {
    if (days[i].contributionCount > 0) {
      currentStreak += 1;
    } else if (i === days.length - 1) {
      // Allow today to have 0 commits so far without breaking streak
      continue;
    } else {
      break;
    }
  }

  // Aggregate language share across owned non-fork repos
  const langBytes = new Map();
  for (const repo of user.repositories.nodes || []) {
    for (const edge of repo.languages.edges || []) {
      const name = edge.node.name;
      langBytes.set(name, (langBytes.get(name) || 0) + edge.size);
    }
  }
  const totalBytes = [...langBytes.values()].reduce((a, b) => a + b, 0);
  const topLangs = [...langBytes.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([name, bytes]) => ({
      name,
      pct: Math.max(1, Math.round((bytes / Math.max(1, totalBytes)) * 100)),
      color: LANG_COLORS[name] || '#14B8A6',
    }));

  // Normalize percentages to sum to 100
  if (topLangs.length > 0) {
    const sumPct = topLangs.reduce((s, l) => s + l.pct, 0);
    topLangs[0].pct = Math.max(1, topLangs[0].pct + (100 - sumPct));
  }

  return {
    username,
    updatedAt: new Date().toISOString().slice(0, 10),
    commitsThisYear: cc.totalCommitContributions + cc.restrictedContributionsCount,
    prsOpened: cc.totalPullRequestContributions,
    issuesClosed: cc.totalIssueContributions,
    activeDays,
    currentStreak,
    languages: topLangs.length > 0 ? topLangs : state.languages,
    seeded: false,
  };
}

const token = process.env.METRICS_TOKEN || process.env.GITHUB_TOKEN || '';
const username = process.env.METRICS_USER || state.username || 'Kabirmanchanda20';

if (token) {
  try {
    state = await fetchGitHubStats(username, token);
    fs.writeFileSync(STATE_PATH, JSON.stringify(state, null, 2) + '\n', 'utf8');
  } catch (err) {
    console.warn(`Live metrics fetch skipped (${err.message}); rendering last saved state.`);
  }
}

const THEMES = {
  dark: {
    bg: '#0F172A',
    border: '#1E293B',
    cardBg: '#0B1221',
    title: '#F8FAFC',
    value: '#F8FAFC',
    label: '#94A3B8',
    track: '#1E293B',
    accent: '#10B981',
    badgeBg: '#0F2928',
    badgeText: '#99F6E4',
  },
  light: {
    bg: '#FFFFFF',
    border: '#E2E8F0',
    cardBg: '#F8FAFC',
    title: '#0F172A',
    value: '#0F172A',
    label: '#64748B',
    track: '#E2E8F0',
    accent: '#059669',
    badgeBg: '#ECFDF5',
    badgeText: '#065F46',
  },
};

function renderMetrics(mode) {
  const t = THEMES[mode];
  const stats = [
    { label: 'CONTRIBUTIONS (1Y)', value: state.seeded ? 'AUTO' : String(state.commitsThisYear), sub: 'commits & activity' },
    { label: 'ACTIVE DAYS', value: state.seeded ? 'SYNC' : String(state.activeDays), sub: 'in past 12 months' },
    { label: 'CURRENT STREAK', value: state.seeded ? 'LIVE' : `${state.currentStreak}d`, sub: 'consecutive coding days' },
    { label: 'PRS & ISSUES', value: state.seeded ? 'GH' : String(state.prsOpened + state.issuesClosed), sub: 'opened & collaborated' },
  ];

  const tiles = stats
    .map((s, i) => {
      const x = 40 + i * 234;
      return `
  <g transform="translate(${x}, 78)">
    <rect width="218" height="86" rx="12" fill="${t.cardBg}" stroke="${t.border}" stroke-width="1.2"/>
    <text x="18" y="25" class="mono" font-size="10" fill="${t.label}" letter-spacing="0.7">${escapeXml(s.label)}</text>
    <text x="18" y="57" class="sans" font-size="28" font-weight="700" fill="${t.value}">${escapeXml(s.value)}</text>
    <text x="18" y="75" class="mono" font-size="10" fill="${t.label}">${escapeXml(s.sub)}</text>
  </g>`;
    })
    .join('\n');

  // Stacked language bar
  const barX = 40;
  const barW = 920;
  let cursor = barX;
  const segments = state.languages
    .map((l) => {
      const w = Math.max(8, Math.round((l.pct / 100) * barW));
      const seg = `<rect x="${cursor}" y="200" width="${w}" height="12" fill="${escapeXml(l.color)}"/>`;
      cursor += w;
      return seg;
    })
    .join('');

  const legend = state.languages
    .map((l, i) => {
      const x = 40 + i * 230;
      return `
  <g transform="translate(${x}, 236)">
    <circle cx="5" cy="-4" r="4.5" fill="${escapeXml(l.color)}"/>
    <text x="16" y="0" class="sans" font-size="12.5" font-weight="600" fill="${t.value}">${escapeXml(l.name)}</text>
    <text x="${Math.min(200, 26 + l.name.length * 8 + 18)}" y="0" class="mono" font-size="11.5" fill="${t.label}">${l.pct}%</text>
  </g>`;
    })
    .join('\n');

  const statusBadge = state.seeded ? 'FIRST SYNC ON PUSH' : 'SELF-HOSTED · LIVE';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 266" width="1000" height="266" role="img" aria-label="Live Engineering Telemetry">
  <defs>
    <clipPath id="bar-clip-${mode}">
      <rect x="${barX}" y="200" width="${barW}" height="12" rx="6"/>
    </clipPath>
    <style>
      .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
      .sans { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Helvetica, Arial, sans-serif; }
    </style>
  </defs>
  <rect width="1000" height="266" rx="16" fill="${t.bg}" stroke="${t.border}" stroke-width="1.5"/>
  <circle cx="48" cy="40" r="4.5" fill="${t.accent}"/>
  <text x="62" y="46" class="sans" font-size="21" font-weight="700" fill="${t.title}">Engineering Telemetry</text>
  <rect x="780" y="24" width="180" height="28" rx="14" fill="${t.badgeBg}"/>
  <text x="870" y="42" text-anchor="middle" class="mono" font-size="11" font-weight="600" fill="${t.badgeText}">${statusBadge}</text>
  ${tiles}
  <text x="40" y="190" class="mono" font-size="10.5" fill="${t.label}" letter-spacing="0.7">LANGUAGE MIX (REFRESHES DAILY VIA GITHUB ACTIONS)</text>
  <rect x="${barX}" y="200" width="${barW}" height="12" rx="6" fill="${t.track}"/>
  <g clip-path="url(#bar-clip-${mode})">${segments}</g>
  ${legend}
  <text x="960" y="253" text-anchor="end" class="mono" font-size="10" fill="${t.label}">updated ${escapeXml(state.updatedAt)}</text>
</svg>
`;
}

fs.mkdirSync(ASSETS_DIR, { recursive: true });
fs.writeFileSync(path.join(ASSETS_DIR, 'metrics-dark.svg'), renderMetrics('dark'), 'utf8');
fs.writeFileSync(path.join(ASSETS_DIR, 'metrics-light.svg'), renderMetrics('light'), 'utf8');
console.log(`Rendered metrics SVGs (seeded=${state.seeded}).`);
