import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const STATE_PATH = path.join(ROOT, 'tictactoe-state.json');
const ASSETS_DIR = path.join(ROOT, 'assets');

const escapeXml = (str = '') =>
  String(str).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[ch]);

const WIN_LINES = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8],
  [0, 3, 6], [1, 4, 7], [2, 5, 8],
  [0, 4, 8], [2, 4, 6],
];

function checkWinner(board) {
  for (const line of WIN_LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[b] === board[c]) {
      return { winner: board[a], winLine: line };
    }
  }
  if (board.every((cell) => cell !== '')) {
    return { winner: 'DRAW', winLine: null };
  }
  return { winner: null, winLine: null };
}

function chooseBotMove(board) {
  const empty = board.map((v, i) => (v === '' ? i : -1)).filter((i) => i >= 0);
  if (empty.length === 0) return -1;

  // 1. Take immediate win for O
  for (const idx of empty) {
    const copy = [...board];
    copy[idx] = 'O';
    if (checkWinner(copy).winner === 'O') return idx;
  }
  // 2. Block immediate win for X
  for (const idx of empty) {
    const copy = [...board];
    copy[idx] = 'X';
    if (checkWinner(copy).winner === 'X') return idx;
  }
  // 3. Take center if free (mostly)
  if (board[4] === '' && Math.random() < 0.8) return 4;

  // 4. Prefer corners, then edges (with randomness so visitors can actually beat Kabir Bot!)
  const corners = [0, 2, 6, 8].filter((i) => board[i] === '');
  if (corners.length > 0 && Math.random() < 0.7) {
    return corners[Math.floor(Math.random() * corners.length)];
  }
  return empty[Math.floor(Math.random() * empty.length)];
}

const state = JSON.parse(fs.readFileSync(STATE_PATH, 'utf8'));

const rawMove = (process.env.TTT_MOVE || '').trim().toLowerCase();
const player = (process.env.TTT_USER || '').trim().replace(/[^a-zA-Z0-9-]/g, '').slice(0, 39) || 'guest';

if (rawMove) {
  const today = new Date().toISOString().slice(0, 10);

  if (rawMove === 'reset') {
    state.board = ['', '', '', '', '', '', '', '', ''];
    state.status = 'playing';
    state.winner = null;
    state.winLine = null;
    state.lastPlayer = player;
    state.lastMove = null;
    state.message = `Board reset by @${player}! Click any square (1–9) to start fresh.`;
    state.updatedAt = today;
  } else {
    const cellNum = Number(rawMove);
    if (!Number.isInteger(cellNum) || cellNum < 1 || cellNum > 9) {
      console.error(`Invalid Tic-Tac-Toe move: ${rawMove}`);
      process.exit(1);
    }

    // If previous game ended, clicking any square starts a brand new game cleanly
    if (state.status !== 'playing') {
      state.board = ['', '', '', '', '', '', '', '', ''];
      state.status = 'playing';
      state.winner = null;
      state.winLine = null;
    }

    const idx = cellNum - 1;
    if (state.board[idx] !== '') {
      state.message = `Square #${cellNum} is already taken! Pick an empty cell.`;
      state.lastPlayer = player;
      state.updatedAt = today;
    } else {
      state.board[idx] = 'X';
      state.lastPlayer = player;
      state.lastMove = cellNum;
      state.updatedAt = today;

      const afterPlayer = checkWinner(state.board);
      if (afterPlayer.winner === 'X') {
        state.status = 'won';
        state.winner = 'X';
        state.winLine = afterPlayer.winLine;
        state.gamesPlayed += 1;
        state.stats.visitors += 1;
        state.message = `GG @${player}! Visitors beat Kabir Bot! Click any square for a rematch.`;
      } else if (afterPlayer.winner === 'DRAW') {
        state.status = 'draw';
        state.winner = 'DRAW';
        state.winLine = null;
        state.gamesPlayed += 1;
        state.stats.draws += 1;
        state.message = `Draw! @${player} held Kabir Bot to a stalemate. Rematch anytime!`;
      } else {
        const botIdx = chooseBotMove(state.board);
        if (botIdx >= 0) state.board[botIdx] = 'O';
        const afterBot = checkWinner(state.board);
        if (afterBot.winner === 'O') {
          state.status = 'won';
          state.winner = 'O';
          state.winLine = afterBot.winLine;
          state.gamesPlayed += 1;
          state.stats.bot += 1;
          state.message = `Kabir Bot strikes on #${botIdx + 1}! Better luck next round, @${player}.`;
        } else if (afterBot.winner === 'DRAW') {
          state.status = 'draw';
          state.winner = 'DRAW';
          state.winLine = null;
          state.gamesPlayed += 1;
          state.stats.draws += 1;
          state.message = `Deadlock! Nobody wins this time — click any square to play again.`;
        } else {
          state.message = `@${player} took #${cellNum} · Kabir Bot countered #${botIdx + 1}. Your turn!`;
        }
      }
    }
  }

  fs.writeFileSync(STATE_PATH, JSON.stringify(state, null, 2) + '\n', 'utf8');
}

const THEMES = {
  dark: {
    bg: '#0F172A',
    border: '#1E293B',
    panelBg: '#0B1221',
    cellBg: '#0B1221',
    cellHover: '#111E36',
    title: '#F8FAFC',
    text: '#CBD5E1',
    muted: '#94A3B8',
    hint: '#475569',
    badgeBg: '#0F2928',
    badgeText: '#99F6E4',
    xColor: '#10B981',
    oColor: '#38BDF8',
    winBg: '#112A2A',
  },
  light: {
    bg: '#FFFFFF',
    border: '#E2E8F0',
    panelBg: '#F8FAFC',
    cellBg: '#F8FAFC',
    cellHover: '#F1F5F9',
    title: '#0F172A',
    text: '#334155',
    muted: '#64748B',
    hint: '#94A3B8',
    badgeBg: '#ECFDF5',
    badgeText: '#065F46',
    xColor: '#059669',
    oColor: '#0284C7',
    winBg: '#ECFDF5',
  },
};

function renderBoard(mode) {
  const t = THEMES[mode];
  const cellSize = 72;
  const gap = 8;
  const boardOriginX = 48;
  const boardOriginY = 76;

  const cells = state.board
    .map((val, i) => {
      const col = i % 3;
      const row = Math.floor(i / 3);
      const x = boardOriginX + col * (cellSize + gap);
      const y = boardOriginY + row * (cellSize + gap);
      const isWinCell = Array.isArray(state.winLine) && state.winLine.includes(i);
      const stroke = isWinCell
        ? state.winner === 'X'
          ? t.xColor
          : t.oColor
        : t.border;
      const fill = isWinCell ? t.winBg : t.cellBg;

      let glyph = `<text x="${cellSize / 2}" y="${cellSize / 2 + 5}" text-anchor="middle" class="mono" font-size="14" font-weight="600" fill="${t.hint}">${i + 1}</text>`;
      if (val === 'X') {
        glyph = `
    <line x1="20" y1="20" x2="52" y2="52" stroke="${t.xColor}" stroke-width="5.5" stroke-linecap="round"/>
    <line x1="52" y1="20" x2="20" y2="52" stroke="${t.xColor}" stroke-width="5.5" stroke-linecap="round"/>`;
      } else if (val === 'O') {
        glyph = `<circle cx="36" cy="36" r="17" fill="none" stroke="${t.oColor}" stroke-width="5.5"/>`;
      }

      return `
  <g transform="translate(${x}, ${y})">
    <rect width="${cellSize}" height="${cellSize}" rx="12" fill="${fill}" stroke="${stroke}" stroke-width="${isWinCell ? '2.2' : '1.3'}"/>
    ${glyph}
  </g>`;
    })
    .join('\n');

  const statusPill =
    state.winner === 'X'
      ? { label: 'VISITORS WIN', color: t.xColor }
      : state.winner === 'O'
        ? { label: 'KABIR BOT WINS', color: t.oColor }
        : state.winner === 'DRAW'
          ? { label: 'DRAW GAME', color: '#F59E0B' }
          : { label: 'LIVE MATCH · YOUR TURN', color: '#14B8A6' };

  const rightPanelContent =
    state.gamesPlayed === 0
      ? `
    <text x="24" y="30" class="mono" font-size="10.5" font-weight="700" fill="${t.muted}" letter-spacing="0.8">SERVERLESS GAME ENGINE · GITHUB-NATIVE</text>

    <g transform="translate(24, 48)">
      <rect width="184" height="72" rx="10" fill="${t.bg}" stroke="${t.xColor}" stroke-opacity="0.4" stroke-width="1.2"/>
      <text x="16" y="25" class="mono" font-size="10" font-weight="700" fill="${t.xColor}">01 · CLICK SQUARE</text>
      <text x="16" y="47" class="sans" font-size="12.5" font-weight="600" fill="${t.title}">Open pre-filled Issue</text>
      <text x="16" y="62" class="mono" font-size="9.5" fill="${t.muted}">title: [TTT] 1–9</text>
    </g>
    <g transform="translate(226, 48)">
      <rect width="184" height="72" rx="10" fill="${t.bg}" stroke="${t.oColor}" stroke-opacity="0.4" stroke-width="1.2"/>
      <text x="16" y="25" class="mono" font-size="10" font-weight="700" fill="${t.oColor}">02 · ACTIONS RUNS</text>
      <text x="16" y="47" class="sans" font-size="12.5" font-weight="600" fill="${t.title}">Validates &amp; plays bot</text>
      <text x="16" y="62" class="mono" font-size="9.5" fill="${t.muted}">concurrency-safe commit</text>
    </g>
    <g transform="translate(428, 48)">
      <rect width="184" height="72" rx="10" fill="${t.bg}" stroke="#818CF8" stroke-opacity="0.4" stroke-width="1.2"/>
      <text x="16" y="25" class="mono" font-size="10" font-weight="700" fill="#818CF8">03 · SVG UPDATES</text>
      <text x="16" y="47" class="sans" font-size="12.5" font-weight="600" fill="${t.title}">Renders live board</text>
      <text x="16" y="62" class="mono" font-size="9.5" fill="${t.muted}">dark &amp; light adaptive</text>
    </g>

    <rect x="24" y="138" width="588" height="44" rx="10" fill="${t.bg}" stroke="${t.border}" stroke-width="1"/>
    <text x="40" y="165" class="mono" font-size="11.8" fill="${t.text}">&gt; ${escapeXml(state.message.slice(0, 74))}</text>

    <text x="24" y="209" class="mono" font-size="10.5" fill="${t.muted}">Click any square (1–9) below &amp; submit the Issue to make the first move</text>
    <text x="612" y="209" text-anchor="end" class="mono" font-size="10.5" fill="${t.xColor}">score unlocks after game 1</text>`
      : `
    <text x="24" y="30" class="mono" font-size="10.5" font-weight="700" fill="${t.muted}" letter-spacing="0.8">ALL-TIME SCOREBOARD</text>

    <g transform="translate(24, 46)">
      <rect width="184" height="74" rx="10" fill="${t.bg}" stroke="${t.xColor}" stroke-opacity="0.45" stroke-width="1.2"/>
      <text x="16" y="23" class="mono" font-size="10" font-weight="700" fill="${t.xColor}">VISITORS (X)</text>
      <text x="16" y="57" class="sans" font-size="30" font-weight="700" fill="${t.title}">${state.stats.visitors}</text>
    </g>
    <g transform="translate(226, 46)">
      <rect width="184" height="74" rx="10" fill="${t.bg}" stroke="${t.oColor}" stroke-opacity="0.45" stroke-width="1.2"/>
      <text x="16" y="23" class="mono" font-size="10" font-weight="700" fill="${t.oColor}">KABIR BOT (O)</text>
      <text x="16" y="57" class="sans" font-size="30" font-weight="700" fill="${t.title}">${state.stats.bot}</text>
    </g>
    <g transform="translate(428, 46)">
      <rect width="184" height="74" rx="10" fill="${t.bg}" stroke="${t.border}" stroke-width="1.2"/>
      <text x="16" y="23" class="mono" font-size="10" font-weight="700" fill="#F59E0B">DRAWS</text>
      <text x="16" y="57" class="sans" font-size="30" font-weight="700" fill="${t.title}">${state.stats.draws}</text>
    </g>

    <rect x="24" y="138" width="588" height="44" rx="10" fill="${t.bg}" stroke="${t.border}" stroke-width="1"/>
    <text x="40" y="165" class="mono" font-size="11.8" fill="${t.text}">&gt; ${escapeXml(state.message.slice(0, 74))}</text>

    <text x="24" y="209" class="mono" font-size="10.5" fill="${t.muted}">Click square 1–9 below &amp; hit Create · Bot replies automatically</text>
    <text x="612" y="209" text-anchor="end" class="mono" font-size="10.5" fill="${t.muted}">${state.gamesPlayed} played</text>`;

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1000 350" width="1000" height="350" role="img" aria-label="Interactive GitHub-Native Tic-Tac-Toe">
  <defs>
    <style>
      .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace; }
      .sans { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, Helvetica, Arial, sans-serif; }
      @keyframes pulse { 0%, 100% { opacity: 1; } 50% { opacity: 0.35; } }
      .pulse { animation: pulse 2s ease-in-out infinite; }
    </style>
  </defs>
  <rect width="1000" height="350" rx="16" fill="${t.bg}" stroke="${t.border}" stroke-width="1.5"/>

  <!-- Header -->
  <circle cx="48" cy="40" r="4.5" fill="${statusPill.color}" class="pulse"/>
  <text x="62" y="46" class="sans" font-size="21" font-weight="700" fill="${t.title}">Tic-Tac-Toe Arena</text>
  <text x="278" y="45" class="mono" font-size="11.5" fill="${t.muted}">Visitors (X) vs Kabir Bot (O)</text>
  <rect x="760" y="24" width="200" height="28" rx="14" fill="${t.badgeBg}"/>
  <text x="860" y="42" text-anchor="middle" class="mono" font-size="10.5" font-weight="700" fill="${statusPill.color}">${statusPill.label}</text>

  <!-- 3x3 Board -->
  ${cells}

  <!-- Right-side Panel -->
  <g transform="translate(324, 76)">
    <rect width="636" height="232" rx="14" fill="${t.panelBg}" stroke="${t.border}" stroke-width="1.2"/>
    ${rightPanelContent}
  </g>

  <text x="48" y="333" class="mono" font-size="10.5" fill="${t.muted}">Powered by GitHub Issues + Actions · zero external servers</text>
  <text x="960" y="333" text-anchor="end" class="mono" font-size="10.5" fill="${t.muted}">updated ${escapeXml(state.updatedAt)}</text>
</svg>
`;
}

fs.mkdirSync(ASSETS_DIR, { recursive: true });
fs.writeFileSync(path.join(ASSETS_DIR, 'tictactoe-dark.svg'), renderBoard('dark'), 'utf8');
fs.writeFileSync(path.join(ASSETS_DIR, 'tictactoe-light.svg'), renderBoard('light'), 'utf8');
console.log(`Rendered tic-tac-toe SVGs (status=${state.status}, played=${state.gamesPlayed}).`);
