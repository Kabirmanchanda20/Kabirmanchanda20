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
  PowerShell: '#14B8A6',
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
  const weeks = cc.contributionCalendar.weeks || [];
  const days = weeks
    .flatMap((w) => w.contributionDays)
    .sort((a, b) => a.date.localeCompare(b.date));

  const activeDays = days.filter((d) => d.contributionCount > 0).length;

  // Compute current streak ending today or yesterday
  let currentStreak = 0;
  for (let i = days.length - 1; i >= 0; i--) {
    if (days[i].contributionCount > 0) {
      currentStreak += 1;
    } else if (i === days.length - 1) {
      continue;
    } else {
      break;
    }
  }

  // Compute longest streak over past year
  let longestStreak = 0;
  let running = 0;
  for (const d of days) {
    if (d.contributionCount > 0) {
      running += 1;
      if (running > longestStreak) longestStreak = running;
    } else {
      running = 0;
    }
  }

  // Last 16 weeks velocity totals
  const weeklyActivity = weeks.slice(-16).map((w) => ({
    week: (w.contributionDays?.[0]?.date || '').slice(5),
    count: (w.contributionDays || []).reduce((sum, d) => sum + d.contributionCount, 0),
  }));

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
    longestStreak,
    weeklyActivity,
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
    accent2: '#14B8A6',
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
    accent2: '#0D9488',
    badgeBg: '#ECFDF5',
    badgeText: '#065F46',
  },
};

function renderMetrics(mode) {
  const t = THEMES[mode];
  const hasWeekly = Array.isArray(state.weeklyActivity) && state.weeklyActivity.length > 0;
  const streakSub =
    typeof state.longestStreak === 'number' && state.longestStreak > 0
      ? `best streak: ${state.longestStreak}d`
      : 'consecutive coding days';

  const stats = [
    { label: 'CONTRIBUTIONS (1Y)', value: state.seeded ? 'AUTO' : String(state.commitsThisYear), sub: 'commits & activity', accent: '#10B981' },
    { label: 'ACTIVE DAYS', value: state.seeded ? 'SYNC' : String(state.activeDays), sub: 'in past 12 months', accent: '#14B8A6' },
    { label: 'CURRENT STREAK', value: state.seeded ? 'LIVE' : `${state.currentStreak}d`, sub: streakSub, accent: '#38BDF8' },
    { label: 'PRS & ISSUES', value: state.seeded ? 'GH' : String(state.prsOpened + state.issuesClosed), sub: 'opened & collaborated', accent: '#818CF8' },
  ];

  const tiles = stats
    .map((s, i) => {
      const x = 40 + i * 234;
      return `
  <g transform="translate(${x}, 76)">
    <rect width="218" height="86" rx="12" fill="${t.cardBg}" stroke="${t.border}" stroke-width="1.2"/>
    <rect x="0" y="16" width="3.5" height="54" rx="1.75" fill="${s.accent}"/>
    <text x="18" y="25" class="mono" font-size="10" font-weight="600" fill="${t.label}" letter-spacing="0.7">${escapeXml(s.label)}</text>
    <text x="18" y="57" class="sans" font-size="28" font-weight="700" fill="${t.value}">${escapeXml(s.value)}</text>
    <text x="18" y="75" class="mono" font-size="10" fill="${t.label}">${escapeXml(s.sub)}</text>
  </g>`;
    })
    .join('\n');

  let langY = 192;
  let weeklySection = '';
  if (hasWeekly) {
    const maxVal = Math.max(1, ...state.weeklyActivity.map((w) => w.count));
    const slotW = 920 / state.weeklyActivity.length;
    const barW = Math.max(14, Math.floor(slotW - 10));
    const bars = state.weeklyActivity
      .map((w, idx) => {
        const h = w.count > 0 ? Math.max(6, Math.round((w.count / maxVal) * 44)) : 3;
        const bx = Math.round(40 + idx * slotW + (slotW - barW) / 2);
        const by = 246 - h;
        const fill = w.count > 0 ? `url(#bar-grad-${mode})` : t.track;
        return `<rect x="${bx}" y="${by}" width="${barW}" height="${h}" rx="3.5" fill="${fill}" opacity="${w.count > 0 ? '0.92' : '0.6'}"/>`;
      })
      .join('\n  ');
    const firstWk = escapeXml(state.weeklyActivity[0]?.week || '');
    const lastWk = escapeXml(state.weeklyActivity[state.weeklyActivity.length - 1]?.week || '');
    weeklySection = `
  <text x="40" y="190" class="mono" font-size="10.2" fill="${t.label}" letter-spacing="0.7">WEEKLY VELOCITY (LAST ${state.weeklyActivity.length} WEEKS)</text>
  <text x="960" y="190" text-anchor="end" class="mono" font-size="10" fill="${t.label}">peak ${maxVal} / week</text>
  <line x1="40" y1="248" x2="960" y2="248" stroke="${t.border}" stroke-width="1"/>
  ${bars}
  <text x="40" y="262" class="mono" font-size="9.5" fill="${t.label}">${firstWk}</text>
  <text x="960" y="262" text-anchor="end" class="mono" font-size="9.5" fill="${t.label}">${lastWk}</text>`;
    langY = 290;
  }

  const barX = 40;
  const barW = 920;
  const barTop = langY + 10;
  let cursor = barX;
  const segments = state.languages
    .map((l) => {
      const w = Math.max(8, Math.round((l.pct / 100) * barW));
      const seg = `<rect x="${cursor}" y="${barTop}" width="${w}" height="12" fill="${escapeXml(l.color)}"/>`;
      cursor += w;
      return seg;
    })
    .join('');

  const legendY = barTop + 36;
  const legend = state.languages
    .map((l, i) => {
      const x = 40 + i * 230;
      return `
  <g transform="translate(${x}, ${legendY})">
    <circle cx="5" cy="-4" r="4.5" fill="${escapeXml(l.color)}"/>
    <text x="16" y="0" class="sans" font-size="12.5" font-weight="600" fill="${t.value}">${escapeXml(l.name)}</text>
    <text x="148" y="0" class="mono" font-size="11.5" fill="${t.label}">${l.pct}%</text>
  </g>`;
    })
    .join('\n');

  const totalH = legendY + 40;
  const statusBadge = state.seeded ? 'FIRST SYNC ON PUSH' : 'SELF-HOSTED · LIVE';

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 ${totalH}" width="1000" height="${totalH}" role="img" aria-label="Live Engineering Telemetry">
  <defs>
    <clipPath id="bar-clip-${mode}">
      <rect x="${barX}" y="${barTop}" width="${barW}" height="12" rx="6"/>
    </clipPath>
    <linearGradient id="bar-grad-${mode}" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#38BDF8"/>
      <stop offset="100%" stop-color="${t.accent}"/>
    </linearGradient>
    <style>
      .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
      .sans { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Helvetica, Arial, sans-serif; }
      @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.35; } }
      .pulse { animation: pulse 2.2s ease-in-out infinite; }
    </style>
  </defs>
  <rect width="1000" height="${totalH}" rx="16" fill="${t.bg}" stroke="${t.border}" stroke-width="1.5"/>
  <circle cx="48" cy="40" r="4.5" fill="${t.accent}" class="pulse"/>
  <text x="62" y="46" class="sans" font-size="21" font-weight="700" fill="${t.title}">Engineering Telemetry</text>
  <rect x="780" y="24" width="180" height="28" rx="14" fill="${t.badgeBg}"/>
  <text x="870" y="42" text-anchor="middle" class="mono" font-size="11" font-weight="600" fill="${t.badgeText}">${statusBadge}</text>
  ${tiles}
  ${weeklySection}
  <text x="40" y="${langY}" class="mono" font-size="10.2" fill="${t.label}" letter-spacing="0.7">LANGUAGE MIX (REFRESHES DAILY VIA GITHUB ACTIONS)</text>
  <rect x="${barX}" y="${barTop}" width="${barW}" height="12" rx="6" fill="${t.track}"/>
  <g clip-path="url(#bar-clip-${mode})">${segments}</g>
  ${legend}
  <text x="960" y="${totalH - 13}" text-anchor="end" class="mono" font-size="10" fill="${t.label}">updated ${escapeXml(state.updatedAt)}</text>
</svg>
`;
}

fs.mkdirSync(ASSETS_DIR, { recursive: true });
fs.writeFileSync(path.join(ASSETS_DIR, 'metrics-dark.svg'), renderMetrics('dark'), 'utf8');
fs.writeFileSync(path.join(ASSETS_DIR, 'metrics-light.svg'), renderMetrics('light'), 'utf8');
console.log(`Rendered metrics SVGs (seeded=${state.seeded}, weekly=${Boolean(state.weeklyActivity?.length)}).`);
