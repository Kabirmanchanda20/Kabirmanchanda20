<!-- Light/Dark Adaptive Hero + Portrait -->
<table align="center" width="100%">
  <tr>
    <td width="72%" valign="middle" align="left">
      <picture>
        <source media="(prefers-color-scheme: dark)" srcset="./assets/hero-dark.svg?v=4" />
        <source media="(prefers-color-scheme: light)" srcset="./assets/hero-light.svg?v=4" />
        <img alt="Kabir Manchanda — Full-Stack Software Engineer" src="./assets/hero-dark.svg?v=4" width="100%" />
      </picture>
    </td>
    <td width="28%" valign="middle" align="center">
      <img alt="Kabir Manchanda portrait" src="./assets/avatar.png" width="212" />
    </td>
  </tr>
</table>

<p align="center">
  <a href="mailto:kabirmanchanda20@gmail.com"><strong>Email</strong></a> &nbsp;·&nbsp;
  <a href="#featured-projects"><strong>Projects</strong></a> &nbsp;·&nbsp;
  <a href="#engineering-stack"><strong>Stack</strong></a> &nbsp;·&nbsp;
  <a href="#architecture-notes"><strong>Architecture</strong></a> &nbsp;·&nbsp;
  <a href="#interactive-demo"><strong>Interactive Demo</strong></a> &nbsp;·&nbsp;
  <a href="#incident-triage"><strong>Incident Sim</strong></a> &nbsp;·&nbsp;
  <a href="#terminal"><strong>Terminal</strong></a>
</p>

<p align="center">
  <img src="./assets/divider.svg" width="100%" alt="" />
</p>

### About

Computer Science student at **TIET** focused on building reliable, well-tested full-stack systems and local-first developer tools. I care about clean API contracts, predictable state, strong automated test coverage, and software that feels effortless to use.

- **Currently building:** [EnvGuard](https://github.com/Kabirmanchanda20/EnvGuard) — a local-first Chrome extension (MV3) that redacts secrets and PII before they leave the browser for AI chats.
- **Core focus:** TypeScript end-to-end across React / Next.js frontends, Express / Node.js backends, real-time communication (Socket.IO, WebRTC), and PostgreSQL / MongoDB.
- **Engineering standard:** explicit validation, CI-enforced tests, zero unnecessary external dependencies.

---

### Featured Projects

Every card links directly to its repository, source code, and test suite.

<table align="center" width="100%">
  <tr>
    <td width="50%">
      <a href="https://github.com/Kabirmanchanda20/EnvGuard">
        <picture>
          <source media="(prefers-color-scheme: dark)" srcset="./assets/project-envguard-dark.svg" />
          <source media="(prefers-color-scheme: light)" srcset="./assets/project-envguard-light.svg" />
          <img alt="EnvGuard — 100% local secret & PII redactor for AI chats" src="./assets/project-envguard-dark.svg" width="100%" />
        </picture>
      </a>
    </td>
    <td width="50%">
      <a href="https://github.com/Kabirmanchanda20/ucs503p-AgriConnect">
        <picture>
          <source media="(prefers-color-scheme: dark)" srcset="./assets/project-agriconnect-dark.svg" />
          <source media="(prefers-color-scheme: light)" srcset="./assets/project-agriconnect-light.svg" />
          <img alt="AgriConnect — Smart farm-to-market marketplace" src="./assets/project-agriconnect-dark.svg" width="100%" />
        </picture>
      </a>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <a href="https://github.com/Kabirmanchanda20/CAMPUSGIGS">
        <picture>
          <source media="(prefers-color-scheme: dark)" srcset="./assets/project-campusgigs-dark.svg" />
          <source media="(prefers-color-scheme: light)" srcset="./assets/project-campusgigs-light.svg" />
          <img alt="CampusGigs — Public-first campus marketplace" src="./assets/project-campusgigs-dark.svg" width="100%" />
        </picture>
      </a>
    </td>
    <td width="50%">
      <a href="https://github.com/Kabirmanchanda20/Donorflow">
        <picture>
          <source media="(prefers-color-scheme: dark)" srcset="./assets/project-donorflow-dark.svg" />
          <source media="(prefers-color-scheme: light)" srcset="./assets/project-donorflow-light.svg" />
          <img alt="DonorFlow — NGO resource-sharing platform API" src="./assets/project-donorflow-dark.svg" width="100%" />
        </picture>
      </a>
    </td>
  </tr>
</table>

<p align="center">
  <a href="https://github.com/Kabirmanchanda20/EnvGuard/releases/latest"><strong>EnvGuard v1.2.0 Release</strong></a>
  &nbsp;&nbsp;·&nbsp;&nbsp;
  <a href="https://ucs503p-agri-connect-dusky.vercel.app/"><strong>AgriConnect Live Demo</strong></a>
  &nbsp;&nbsp;·&nbsp;&nbsp;
  <a href="https://github.com/Kabirmanchanda20/CAMPUSGIGS"><strong>CampusGigs Repo</strong></a>
  &nbsp;&nbsp;·&nbsp;&nbsp;
  <a href="https://github.com/Kabirmanchanda20/Donorflow"><strong>DonorFlow API</strong></a>
</p>

---

### Engineering Stack

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/stack-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="./assets/stack-light.svg" />
    <img alt="Kabir's Engineering Stack" src="./assets/stack-dark.svg" width="100%" />
  </picture>
</p>

---

### Architecture Notes

Expand any project for a quick engineering snapshot — design choices, constraints, and verification.

<details>
  <summary><strong>EnvGuard</strong> — Local-first secret &amp; PII redaction (Chrome MV3 · TypeScript)</summary>
  <ul>
    <li><strong>Problem:</strong> Developers routinely paste API keys, connection strings, and client names into LLM tools.</li>
    <li><strong>Approach:</strong> 100% client-side, reversible redaction engine supporting ChatGPT, Claude, Gemini, Perplexity, and GitHub with zero default network calls.</li>
    <li><strong>Verification:</strong> Automated CI workflow, 24/24 tests passing, 0 known npm vulnerabilities, shipped as <code>v1.2.0</code>.</li>
  </ul>
</details>

<details>
  <summary><strong>AgriConnect</strong> — Real-time farm-to-market platform (Next.js 16 · Express 5 · Supabase)</summary>
  <ul>
    <li><strong>Problem:</strong> Farmers lack direct buyer access, live pricing context, and multilingual advisory tools.</li>
    <li><strong>Approach:</strong> Full-stack marketplace with live mandi pricing, cited Gemini-backed advisory, WebRTC voice negotiation, crop photo verification, and 13 Indian locales.</li>
    <li><strong>Verification:</strong> 421/421 automated tests passing with live deployments on Vercel and Render.</li>
  </ul>
</details>

<details>
  <summary><strong>CampusGigs</strong> — Public-first campus marketplace (React 19 · Express 5 · Supabase)</summary>
  <ul>
    <li><strong>Problem:</strong> Campus opportunities and workshops are fragmented across ad-hoc chats with no trust layer.</li>
    <li><strong>Approach:</strong> Browse-first experience gated to <code>@thapar.edu</code> for posting, paired with soft credits, escrow-style flows, and reputation tracking.</li>
    <li><strong>Verification:</strong> 79/79 Vitest tests passing with MVP-ready full-stack structure.</li>
  </ul>
</details>

<details>
  <summary><strong>DonorFlow</strong> — NGO resource-matching API (Node.js · TypeScript · MongoDB · Socket.IO)</summary>
  <ul>
    <li><strong>Problem:</strong> NGOs hold surplus supplies while nearby organizations face urgent shortages without real-time visibility.</li>
    <li><strong>Approach:</strong> REST API with phone OTP onboarding, admin verification guardrails, geo/category matching, and live Socket.IO notifications.</li>
    <li><strong>Verification:</strong> CI-verified Express 5 + Mongoose backend built for accountable coordination.</li>
  </ul>
</details>

---

### Interactive Demo

A zero-backend state machine running entirely on **GitHub Issues + GitHub Actions + committed SVGs**. Click any square below and submit the pre-filled Issue to play **X** against **Kabir Bot (O)** — the workflow validates your move, computes the bot's reply, prevents race conditions with concurrency locks, and updates both dark and light boards automatically.

<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/tictactoe-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="./assets/tictactoe-light.svg" />
    <img alt="Interactive GitHub-Native Tic-Tac-Toe Arena" src="./assets/tictactoe-dark.svg" width="100%" />
  </picture>
</p>

<table align="center">
  <tr>
    <td align="center"><a href="https://github.com/Kabirmanchanda20/Kabirmanchanda20/issues/new?title=%5BTTT%5D+1&body=Click+Create+to+play+X+on+square+%231."><strong>[ 1 ]</strong></a></td>
    <td align="center"><a href="https://github.com/Kabirmanchanda20/Kabirmanchanda20/issues/new?title=%5BTTT%5D+2&body=Click+Create+to+play+X+on+square+%232."><strong>[ 2 ]</strong></a></td>
    <td align="center"><a href="https://github.com/Kabirmanchanda20/Kabirmanchanda20/issues/new?title=%5BTTT%5D+3&body=Click+Create+to+play+X+on+square+%233."><strong>[ 3 ]</strong></a></td>
    <td rowspan="3" align="center" valign="middle">&nbsp;&nbsp;&nbsp;<a href="https://github.com/Kabirmanchanda20/Kabirmanchanda20/issues/new?title=%5BTTT%5D+reset&body=Click+Create+to+reset+the+Tic-Tac-Toe+board."><strong>↻ Reset Board</strong></a>&nbsp;&nbsp;&nbsp;</td>
  </tr>
  <tr>
    <td align="center"><a href="https://github.com/Kabirmanchanda20/Kabirmanchanda20/issues/new?title=%5BTTT%5D+4&body=Click+Create+to+play+X+on+square+%234."><strong>[ 4 ]</strong></a></td>
    <td align="center"><a href="https://github.com/Kabirmanchanda20/Kabirmanchanda20/issues/new?title=%5BTTT%5D+5&body=Click+Create+to+play+X+on+square+%235."><strong>[ 5 ]</strong></a></td>
    <td align="center"><a href="https://github.com/Kabirmanchanda20/Kabirmanchanda20/issues/new?title=%5BTTT%5D+6&body=Click+Create+to+play+X+on+square+%236."><strong>[ 6 ]</strong></a></td>
  </tr>
  <tr>
    <td align="center"><a href="https://github.com/Kabirmanchanda20/Kabirmanchanda20/issues/new?title=%5BTTT%5D+7&body=Click+Create+to+play+X+on+square+%237."><strong>[ 7 ]</strong></a></td>
    <td align="center"><a href="https://github.com/Kabirmanchanda20/Kabirmanchanda20/issues/new?title=%5BTTT%5D+8&body=Click+Create+to+play+X+on+square+%238."><strong>[ 8 ]</strong></a></td>
    <td align="center"><a href="https://github.com/Kabirmanchanda20/Kabirmanchanda20/issues/new?title=%5BTTT%5D+9&body=Click+Create+to+play+X+on+square+%239."><strong>[ 9 ]</strong></a></td>
  </tr>
</table>

---

### Incident Triage

Quick interactive decision scenario — click to inspect the engineering tradeoff behind each choice.

<details>
  <summary><strong>SCENARIO:</strong> Checkout API p99 latency just spiked 8× right after a deploy. What's your first action?</summary>
  <br />
  <details>
    <summary><strong>Option A:</strong> Roll back the release immediately, then investigate offline</summary>
    <blockquote>
      <strong>Tradeoff — Strong First Responder Instinct:</strong> Protects users fastest when the regression correlates tightly with a recent deploy. Caveat: if a schema migration was incompatible, rollback alone won't restore health — always check deploy notes first.
    </blockquote>
  </details>
  <details>
    <summary><strong>Option B:</strong> Inspect p99 traces, DB query plans, and error rates while keeping the build live</summary>
    <blockquote>
      <strong>Tradeoff — High Signal, Higher Risk:</strong> Great when blast radius is limited and you need live evidence (e.g., an unindexed query or lock contention). Pair it with a strict timebox (5–10 min) so user impact never drags on unchecked.
    </blockquote>
  </details>
  <details>
    <summary><strong>Option C:</strong> Disable the changed code path behind a feature flag and shed non-critical load</summary>
    <blockquote>
      <strong>Tradeoff — Best of Both Worlds:</strong> Preserves unaffected releases while isolating the fault immediately. Requires investing in feature flags and graceful degradation <em>before</em> an incident happens.
    </blockquote>
  </details>
</details>

---

### Terminal

<details>
  <summary><code>$ whoami --verbose</code></summary>
  <br />

```text
name      Kabir Manchanda
role      Full-Stack Software Engineer (CS @ TIET)
focus     TypeScript · API Design · Real-Time Systems · Local-First Tooling
contact   kabirmanchanda20@gmail.com
profile   github.com/Kabirmanchanda20
```

</details>

<details>
  <summary><code>$ ls -la projects/</code></summary>
  <br />

```text
EnvGuard/             Local-first secret & PII redactor (Chrome MV3, v1.2.0, 24/24 tests)
ucs503p-AgriConnect/  Farm-to-market platform + WebRTC + Gemini AI (421/421 tests)
CAMPUSGIGS/           Public-first @thapar.edu marketplace (79/79 Vitest tests)
Donorflow/            NGO geo-matching REST API + Socket.IO alerts
Kabirmanchanda20/     Self-hosted dark/light SVG profile & GitHub-native state machine
```

</details>

<details>
  <summary><code>$ cat principles.md</code></summary>
  <br />

```text
1. Correctness and clarity first — clever abstractions come second.
2. Tests and CI are part of shipping, not a follow-up task.
3. Prefer local-first, privacy-respecting architectures when feasible.
4. Design explicit failure modes and clear error messages early.
5. Keep interfaces calm, fast, and minimal.
```

</details>

<p align="center">
  <img src="./assets/divider.svg" width="100%" alt="" />
</p>

<p align="center">
  <sub>Dark &amp; light adaptive · self-hosted SVGs · zero external trackers</sub>
</p>
