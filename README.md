<div align="center">

  <img src="./docs/banner.svg" alt="CIN &amp; LLPIN Checker — Validate and decode Indian corporate identifiers" width="100%" />

  <br /><br />

  <h1>CIN &amp; LLPIN Checker</h1>

  <p>
    <strong>Validate &amp; decode Indian Corporate Identity Numbers (CIN) and LLP Identification Numbers (LLPIN)</strong><br />
    with expressive Gen Z neo-editorial craft, zero-upload client-side speed, and a fail-closed server-side MCA API proxy layer.
  </p>

  <p>
    <a href="https://react.dev/"><img alt="React 19" src="https://img.shields.io/badge/React-19.1-233A2B?style=for-the-badge&logo=react&logoColor=EADBBF" /></a>
    <a href="https://www.typescriptlang.org/"><img alt="TypeScript 5.8" src="https://img.shields.io/badge/TypeScript-5.8-233A2B?style=for-the-badge&logo=typescript&logoColor=EADBBF" /></a>
    <a href="https://vite.dev/"><img alt="Vite 6" src="https://img.shields.io/badge/Vite-6.3-2A1E2B?style=for-the-badge&logo=vite&logoColor=00E0EE" /></a>
    <a href="https://tailwindcss.com/"><img alt="Tailwind CSS 4" src="https://img.shields.io/badge/Tailwind_CSS-4.1-2A1E2B?style=for-the-badge&logo=tailwindcss&logoColor=00E0EE" /></a>
    <a href="https://vitest.dev/"><img alt="Vitest 3" src="https://img.shields.io/badge/Vitest-3.1-FF3B1A?style=for-the-badge&logo=vitest&logoColor=180D0B" /></a>
    <a href="https://khilesh-01.github.io/cin-llpin-checker/"><img alt="Live Demo: GitHub Pages" src="https://img.shields.io/badge/Live_Demo-GitHub_Pages-233A2B?style=for-the-badge&logo=githubpages&logoColor=00E0EE" /></a>
    <a href="https://github.com/Khilesh-01/cin-llpin-checker/actions/workflows/deploy-pages.yml"><img alt="Deploy to GitHub Pages" src="https://github.com/Khilesh-01/cin-llpin-checker/actions/workflows/deploy-pages.yml/badge.svg?branch=main" /></a>
  </p>

  <p>
    <a href="https://khilesh-01.github.io/cin-llpin-checker/"><strong>🌐 Open Live Site</strong></a> •
    <a href="#-project-overview">Overview</a> •
    <a href="#-features">Features</a> •
    <a href="#-screenshots--preview">Screenshots</a> •
    <a href="#-getting-started">Getting Started</a> •
    <a href="#-how-it-works">How It Works</a> •
    <a href="#-customization">Customization</a> •
    <a href="#-testing--quality">Testing</a> •
    <a href="#-roadmap">Roadmap</a> •
    <a href="./docs/chat-history.md">Chat History</a>
  </p>

</div>

---

## 🧭 Project Overview

**CIN & LLPIN Checker** is a fast, privacy-first web utility for Indian founders, chartered accountants, company secretaries, fintech/KYB teams, and developers who need to **validate and decode batches of corporate identifiers instantly**.

### The Problem It Solves
- Indian corporate identifiers follow strict **Ministry of Corporate Affairs (MCA)** structural rules across **6 distinct CIN blocks** (21 characters) and the **LLPIN sequence format** (`AAA-NNNN`, 8 characters including the hyphen).
- Manually spotting typos, missing hyphens, impossible incorporation years, legacy state codes (`OR`, `UR`, `BH`, `TG`), or unsupported company classifications across spreadsheets is slow and error-prone.
- Naive regex validators give unhelpful `"Invalid"` errors and risk falsely implying a company *exists* or is *active*.

### Key Benefits
- ⚡ **Instant bulk processing:** Validate up to **5,000 lines** locally in milliseconds — zero backend latency, zero API keys, zero data uploaded.
- 🔍 **Pinpoint diagnostics:** Component-by-component error reporting identifies the exact field and character positions at fault.
- 🛡️ **Honest verification boundaries:** Strictly separates **Structural Validation** (`Valid` / `Invalid`) from **Official MCA Verification** (`Verified` / `Not Found` / `Not Configured` / `Unavailable` / `Verification Failed`).
- 📊 **Spreadsheet-safe exports:** RFC 4180 CSV export with UTF-8 BOM and **CWE-1236 formula-injection neutralization**.

> **Important Distinction:** A structurally **`Valid`** result means the identifier matches documented MCA formatting, code, and range rules. It does **not** verify that an entity exists, is active, has not been struck off, or is currently listed on a stock exchange. Official MCA existence checks require the optional server-side proxy configured with an approved provider.

---

## ✨ Features

### Core Validation & Decoding
- ✅ **21-Character CIN Validation:** Verifies listing status (`L`/`U`), 5-digit NIC industry code (rejects `00000`), state/ROC jurisdiction code, incorporation year (`1850`–current year), 3-letter company classification (`PLC`, `PTC`, `OPC`, `GOI`, `SGC`, `FTC`, `NPL`, `FLC`, `GAP`, `GAT`, `ULL`, `ULT`, legacy `ULC`), and 6-digit ROC serial number (rejects `000000`).
- ✅ **8-Character LLPIN Validation:** Validates official `AAA-NNNN` domestic format, detects missing hyphens without silently inserting them, rejects `0000`, and flags FLLPIN-shaped inputs (`F00001`) with an explanatory message.
- ✅ **Bulk & Mixed Inputs:** Paste CINs, LLPINs, blank lines, lowercase strings, whitespace-padded entries, and duplicates together; blank lines are skipped cleanly and duplicates reference their first-seen line number.
- ✅ **Safe Normalization:** Trims leading/trailing whitespace and uppercases for checks while preserving the raw entered string and flagging meaningful internal characters (spaces, zero-width Unicode, punctuation).
- ✅ **Transparent Legacy & Cross-Check Notes:** Flags historical/alternate/sub-ROC codes (`OR`, `UR`, `BH`, `TG`, `CG`, `AD`, `MI`, `DD`, `DN`, `PN`, `TZ`, `ULC`) plus pre-2014 `OPC` and `TS`/`TG` warnings without hard-failing legitimate conversions/migrations.
- ✅ **Honest Attribute Decoding:** Displays `Not encoded` (LLPIN state/year) and `Not applicable` (LLPIN listing/company type) rather than inventing data.

### UX, Exports & Motion
- 📥 **Copy & Export:** One-click **Copy Results** (tab-separated TSV with clipboard fallback) and **Download CSV** (Excel-ready UTF-8 BOM + formula-injection neutralization).
- 🔎 **Filter & Search:** Filter pills (`All`, `Valid`, `Invalid`, `CIN`, `LLP`, `Duplicates`, `Warnings`) + instant free-text search + expandable **segment-by-segment decoder**.
- 🌗 **60/30/10 Light & Dark Themes:** Persistent `localStorage` choice, `prefers-color-scheme` respect on first visit, zero initial flash, **squash-and-stretch toggle knob**, and **radial ink-wipe transition** originating from the button center (View Transitions API + CSS fallback).
- 🎬 **Cinematic Motion (Reduced-Motion Safe):**
  - Monumental fluid `<h1>` with **sequential one-by-one + per-letter scramble decode** (`~2.45s` settle, canonical text preserved via `.sr-only` and `aria-label`).
  - **Procedural 3D glass-shatter transition** on meaningful route switches (`Validator` ↔ `Reference Guide` ↔ `404`), featuring click-origin crack webs, irregular radial/concentric fragments, frosted gradient refraction, and perspective fall physics (`~2.65s`).
  - **Validation feedback overlay** running real validation first and drawing/filling a checkmark (all valid), exclamation mark (partial), or X mark (all invalid).
  - **Hold-to-confirm Reset** (`1.15s` hold with sweeping progress bar & drain-back on early release), plus an adjacent single-click accessible confirmation dialog alternative.
  - **Subtle fine-pointer cursor ring** preserving the native OS cursor (disabled on touch devices & reduced motion).
- 📚 **Reference Guide & Branded 404:** Searchable table of all **46** documented state/ROC codes and **13** company classifications, dynamic per-view SEO metadata, custom SVG favicon, clickable brand logo linking home, dynamic copyright year, and a branded `404` page for unknown routes.
- 📱 **Responsive & Accessible:** Verified down to **`320px`** width with zero horizontal overflow, stacked mobile cards, desktop 10-column table (`0px` overflow at `1280px`), skip-to-content link, and full `@media (prefers-reduced-motion: reduce)` support.

### MCA API Readiness
- 🔒 **Separate Server-Side Proxy (`server/`):** Fail-closed Node.js/TypeScript verification service (disabled by default until configured via server-side environment variables).
- 🔌 **Provider Adapters:** Ships `custom` (configurable endpoint template & auth header names) and `api-setu` (`GET /mca/v1/companies/{cin}` structure).
- 🛡️ **Hardened Defaults:** Local structural pre-validation, HTTPS enforcement (`http:` only on `localhost`/`127.0.0.1`), `AbortController` timeouts, exponential retries on transient `429`/`5xx`/network failures only, bounded in-memory TTL cache, per-IP sliding-window rate limiter, `32 KB` body cap, and redacted error responses.
- 🚦 **Zero Calls When Unset:** With `VITE_MCA_PROXY_URL` empty, the frontend sends zero `/api/mca/*` requests and cleanly displays `Not Configured`.

---

## 📸 Screenshots & Preview

All screenshots below are real captures from the local Vite preview (`http://localhost:5173/`).

### Light Mode — Monumental Hero & Organic Studio (`1280×800`)
*Tahini Cream `#EADBBF` · Loden Green `#233A2B` · Vermilion Laser `#FF3B1A` (showing local personal-use custom fonts).*

<p align="center">
  <img src="./docs/screenshots/light-hero-custom-fonts.png" alt="CIN &amp; LLPIN Checker Light Mode hero and input studio" width="100%" />
</p>

### Dark Mode — 10-Column Results Table (`1280×800`)
*Smoked Plum `#2A1E2B` · Oyster Silver `#C8C3BD` · Glacier Neon `#00E0EE` — separate `Structural` & `Official MCA` columns with single-line CINs and zero horizontal overflow.*

<p align="center">
  <img src="./docs/screenshots/dark-results-table.png" alt="CIN &amp; LLPIN Checker Dark Mode 10-column results table" width="100%" />
</p>

### Mobile Responsive Cards (`390×844`)
*Stacked accessible cards with filter pills, search, separate `Official MCA Verification` status, and expandable segment breakdown.*

<p align="center">
  <img src="./docs/screenshots/mobile-light-cards.png" alt="CIN &amp; LLPIN Checker mobile card layout in Light Mode" width="320" />
</p>

---

## 🛠 Tech Stack

| Layer | Technology | Version (from `package.json`) | Purpose |
| :--- | :--- | :---: | :--- |
| **UI Framework** | React & React DOM | `^19.1.0` | Component architecture & client state |
| **Language** | TypeScript | `^5.8.3` | Strict type safety (frontend & server proxy) |
| **Build Tool** | Vite | `^6.3.5` | Dev server, HMR, conditional local font plugin & production build |
| **Styling** | Tailwind CSS (`@tailwindcss/vite`) | `^4.1.7` | Utility styling layered over 60/30/10 CSS variables |
| **Icons** | Lucide React | `^0.511.0` | Crisp, accessible SVG icons |
| **Testing** | Vitest + Testing Library + jsdom | `^3.1.4` / `^16.3.0` | Unit, mocked-MCA, CSV export & UI integration tests |
| **Server Proxy** | Node.js built-in `node:http` + `fetch` | Node `v22+` | Zero-dependency optional MCA API verification proxy |

---

## 🚀 Getting Started

### Prerequisites
- **Node.js** `v20+` (verified on `v22.17.0`)
- **npm** `v10+` (verified on `11.5.2`)

### Installation

```bash
git clone https://github.com/Khilesh-01/cin-llpin-checker.git
cd cin-llpin-checker
npm install
```

### Environment Configuration (Optional)
For structural validation only, **no `.env` file is required**. To prepare the optional server-side MCA verification proxy:

```bash
cp .env.example .env
```

<details>
  <summary><strong>View all environment variables (<code>.env.example</code>)</strong></summary>

  | Variable | Scope | Default | Description |
  | :--- | :---: | :--- | :--- |
  | `MCA_API_ENABLED` | Server | `false` | Master switch (fails closed unless `true` + base URL + key set) |
  | `MCA_API_PROVIDER` | Server | `custom` | Adapter: `api-setu` or `custom` |
  | `MCA_API_BASE_URL` | Server | *(empty)* | HTTPS base URL of authorized provider |
  | `MCA_API_CIN_PATH` | Server | `/companies/{identifier}` | CIN lookup path template |
  | `MCA_API_LLPIN_PATH` | Server | *(empty)* | LLPIN lookup path template (optional) |
  | `MCA_API_KEY` | Server | *(empty)* | Provider API key (**never** prefix with `VITE_`) |
  | `MCA_CLIENT_ID` | Server | *(empty)* | Optional client ID header value |
  | `MCA_API_KEY_HEADER` | Server | `X-API-KEY` | Custom API key header name |
  | `MCA_CLIENT_ID_HEADER` | Server | `Client-ID` | Custom client ID header name |
  | `MCA_TIMEOUT_MS` | Server | `8000` | Upstream request timeout (`500`–`30000` ms) |
  | `MCA_MAX_RETRIES` | Server | `2` | Retries on transient `429`/`5xx`/network errors (`0`–`4`) |
  | `MCA_CACHE_TTL_MS` | Server | `300000` | In-memory TTL cache duration (`0`–`86400000` ms) |
  | `MCA_CACHE_MAX_ENTRIES` | Server | `500` | Bounded cache entry cap |
  | `MCA_RATE_LIMIT_WINDOW_MS` | Server | `60000` | Sliding-window rate limit duration |
  | `MCA_RATE_LIMIT_MAX` | Server | `30` | Max requests per IP per window |
  | `MCA_MAX_BATCH_SIZE` | Server | `25` | Max IDs per `/api/mca/verify-batch` call |
  | `MCA_PORT` | Server | `8787` | Local proxy port |
  | `MCA_ALLOWED_ORIGIN` | Server | `http://localhost:5173` | Allowed CORS origin |
  | `VITE_MCA_PROXY_URL` | Frontend | *(empty)* | Non-secret proxy base URL; leave empty for offline mode |

</details>

### Commands

| Command | Action |
| :--- | :--- |
| `npm run dev` | Start Vite development server (`http://localhost:5173/`) |
| `npm test` | Run all Vitest unit, export, mocked-MCA, and UI tests |
| `npm run test:watch` | Run Vitest in watch mode |
| `npm run build` | Type-check (`tsc -b`) and build static frontend into `dist/` |
| `npm run build:server` | Compile optional MCA proxy (`tsc -p tsconfig.server.json`) into `dist-server/` |
| `npm run preview` | Preview production frontend build locally |

### Troubleshooting
- **PowerShell flag quirk:** On Windows PowerShell 5.1, prefer `npx vite --port 5173 --strictPort` instead of `npm run dev -- --port 5173 --strictPort`.
- **Custom fonts show fallbacks on fresh clone:** Expected! Restricted/personal-use font binaries are gitignored; see [Customization → Typography](#-customization).
- **`Official MCA` shows `Not Configured`:** Expected until the optional server-side proxy is configured with authorized credentials and `VITE_MCA_PROXY_URL` is set.

---

## ⚙️ How It Works

### 1. CIN Structure (21 Characters)
```text
L 22210 MH 1995 PLC 084781
│   │    │   │   │    └─ Pos 16–21: 6-digit ROC serial (000001–999999; 000000 rejected)
│   │    │   │   └────── Pos 13–15: 3-letter classification (PLC, PTC, OPC, GOI, SGC, FTC, NPL, ...)
│   │    │   └────────── Pos  9–12: 4-digit year of incorporation (1850–current year)
│   │    └────────────── Pos  7–8 : 2-letter state, UT, or sub-ROC code (46 documented codes)
│   └─────────────────── Pos  2–6 : 5-digit NIC industry code (00000 rejected)
└─────────────────────── Pos  1   : Listing status (L = Listed, U = Unlisted — MCA-encoded)
```

### 2. LLPIN Structure (8 Characters incl. Hyphen)
```text
AAA - 0001
 │  │  └── Pos 5–8: 4-digit sequential number (0001–9999; 0000 rejected)
 │  └───── Pos 4  : Mandatory hyphen separator (missing hyphens flagged, never auto-inserted)
 └──────── Pos 1–3: 3 uppercase ASCII series letters
```
*LLPINs do **not** encode listing status, state, incorporation year, or company classification.*

### 3. Representative Examples
| Input | Structural | Official MCA | Entity | Listing | State | Year | Company Type |
| :--- | :---: | :---: | :--- | :--- | :--- | :---: | :--- |
| `L22210MH1995PLC084781` | `Valid` | `Not Configured` | Company | Listed | Maharashtra (`MH`) | `1995` | Public Limited (`PLC`) |
| `u72900dl2019opc345678` | `Valid` *(normalized)* | `Not Configured` | Company | Unlisted | Delhi (`DL`) | `2019` | One Person Company (`OPC`) |
| `U74999OR2012PTC015432` | `Valid` *(warning: legacy `OR`)* | `Not Configured` | Company | Unlisted | Odisha (`OR`) | `2012` | Private Limited (`PTC`) |
| `AAA-0001` | `Valid` | `Not Configured` | LLP | Not applicable | Not encoded | Not encoded | Not applicable |
| `X74999ZZ2099XYZ000000` | `Invalid` *(multi-error)* | `Skipped` | Company | Unknown | Unknown | Unknown | Unknown |
| `AAA0001` | `Invalid` *(missing hyphen)* | `Skipped` | LLP | Not applicable | Not encoded | Not encoded | Not applicable |

### 4. Verification Flow (Local + Optional MCA Proxy)
```text
Multiline Input
   └─▶ Trim & uppercase (preserve raw input, detect internal chars)
        └─▶ Local Structural Validator (src/validation/)
             ├─▶ Invalid ──▶ Actionable component errors · Official MCA: Skipped
             └─▶ Valid ────▶ Decoded fields + legacy warnings
                              └─▶ Optional VITE_MCA_PROXY_URL configured?
                                   ├─▶ No  ──▶ Official MCA: Not Configured (0 network calls)
                                   └─▶ Yes ──▶ server/index.ts (rate limit + size cap)
                                                └─▶ McaVerificationService (re-validate → cache → adapter + retries)
                                                     └─▶ Verified / Not Found / Unavailable / Verification Failed
```

### 5. Known Limitations
- **No direct public MCA API:** `mca.gov.in` does not expose an unauthenticated public REST API. For manual authoritative checks, use the [MCA V3 Portal — Find CIN](https://www.mca.gov.in/content/mca/global/en/mca/fo-llp-services/find-cin.html).
- **Listing status nuance:** `L`/`U` reflects only the MCA-encoded value, not live NSE/BSE trading or delisting status.
- **NIC descriptions omitted:** Specific 5-digit industry descriptions are intentionally not inferred because Indian CINs span multiple NIC revisions (`1987`, `1998`, `2004`, `2008`).
- **Foreign entities out of scope:** FLLPINs (`F00001`) and FCRNs are not validated; FLLPIN-shaped strings receive an explanatory message.

---

## 🎨 Customization

### 60 / 30 / 10 Color Palettes (`src/index.css`)

| Role | Light Mode (`[data-theme="light"]`) | Dark Mode (`[data-theme="dark"]`) |
| :--- | :--- | :--- |
| **60% Main** | Tahini Cream `#EADBBF` | Smoked Plum `#2A1E2B` |
| **30% Secondary** | Loden Green `#233A2B` | Oyster Silver `#C8C3BD` |
| **10% Accent** | Vermilion Laser `#FF3B1A` | Glacier Neon `#00E0EE` |

### Typography & Conditional Local Fonts (`vite.config.ts`)
Because the 4 requested custom fonts restrict public GitHub redistribution (see [License & Attributions](#-license--attributions)), **no font binaries are committed to this repository**.

- **Public clone default (SIL OFL Google Fonts):** `Fraunces` (headlines), `Kaushan Script` (titles/subheadings), `Unbounded` (buttons), `Space Grotesk` (body), and `JetBrains Mono` (CIN/LLPIN codes).
- **Local personal-use activation:** Place unmodified licensed font files in the gitignored `public/fonts/local/` directory. `conditionalLocalFontsPlugin()` in `vite.config.ts` detects them automatically and injects `<link rel="preload">` + `@font-face` (`font-display: swap`) with **zero 404 errors** on public clones:
  - `BunchBlossomsPersonalUse-0nA4.ttf`
  - `YosarosaCursiveTattoo-V49n6.otf`
  - `BakulaRegular-PVwMP.otf`
  - `CyberHorizon-ARAvL.ttf`

### Animation Timing Tokens (`src/index.css`)
- `--dur-hover: 2100ms` — organic tactile button/card settle
- `--dur-theme: 2400ms` — radial ink-wipe theme transition & palette shift
- `--dur-reveal: 2200ms` — validation results reveal & overlay settle
- `--dur-shatter: 2650ms` — procedural 3D glass-shatter fracture fall
- All decorative motion automatically collapses under `@media (prefers-reduced-motion: reduce)`.

---

## 📁 Project Structure

```text
cin-llpin-checker/
├── docs/
│   ├── banner.svg                 # Custom README hero banner
│   ├── chat-history.md            # Chronological development conversation log
│   └── screenshots/               # Real light, dark & mobile captures
├── public/
│   ├── favicon.svg                # Brand SVG favicon
│   └── fonts/local/               # (Gitignored) Optional local personal-use fonts
├── server/                        # Optional fail-closed MCA API verification proxy
│   ├── adapters/
│   │   ├── configurableAdapter.ts # HTTP adapter (timeouts, retries, normalization)
│   │   └── index.ts               # Provider registry (api-setu / custom)
│   ├── __tests__/mcaService.test.ts
│   ├── cache.ts                   # Bounded in-memory TTL cache
│   ├── config.ts                  # Env config loader (HTTPS enforced, fail-closed)
│   ├── index.ts                   # Node HTTP server (rate limit, CORS, 32 KB cap)
│   ├── mcaService.ts              # 8-step verification orchestrator
│   ├── rateLimiter.ts             # Sliding-window per-IP rate limiter
│   └── types.ts                   # Shared proxy interfaces
├── src/
│   ├── components/
│   │   ├── CustomCursor.tsx       # Fine-pointer cursor ring accent
│   │   ├── DisclaimerBanner.tsx   # Structural-only scope notice
│   │   ├── EmptyState.tsx         # Organic CIN/LLPIN anatomy cheatsheet
│   │   ├── GlassShatterTransition.tsx # Procedural 3D fracture transition
│   │   ├── Header.tsx             # Clickable logo, nav & synced ThemeToggle
│   │   ├── HoldToResetButton.tsx  # Hold-to-confirm Reset + accessible dialog
│   │   ├── NotFoundView.tsx       # Branded functional 404 page
│   │   ├── ReferenceGuide.tsx     # Searchable MCA codes & limitations
│   │   ├── ResultsView.tsx        # Filters, search, 10-col table & mobile cards
│   │   ├── SegmentBreakdown.tsx   # Dual decoded + MCA details panel
│   │   ├── TextDecode.tsx         # Sequential + per-letter scramble reveal
│   │   ├── ThemeToggle.tsx        # Squash-and-stretch knob + radial ink-wipe
│   │   └── ValidationOverlay.tsx  # Blurred SVG checkmark / warning / X overlay
│   ├── mca/
│   │   ├── client.ts              # Zero-secret frontend proxy client
│   │   ├── types.ts               # UI MCA verification types
│   │   └── __tests__/client.test.ts
│   ├── utils/
│   │   ├── export.ts              # RFC 4180 CSV + CWE-1236 formula protection
│   │   ├── motion.ts              # prefers-reduced-motion helpers
│   │   └── __tests__/export.test.ts
│   ├── validation/
│   │   ├── cin.ts                 # 21-char CIN component validator & decoder
│   │   ├── constants.ts           # 46 state/ROC codes, 13 company types, examples
│   │   ├── index.ts               # Router, batch validator & duplicate tracker
│   │   ├── llpin.ts               # 8-char LLPIN validator & decoder
│   │   ├── types.ts               # Shared validation interfaces
│   │   └── __tests__/validation.test.ts
│   ├── __tests__/App.test.tsx     # End-to-end UI integration tests
│   ├── test/setup.ts              # Vitest + jest-dom + scrollTo stub
│   ├── App.tsx                    # Root layout, routing, meta & workflow orchestration
│   ├── index.css                  # 60/30/10 CSS variables & cinematic animations
│   ├── main.tsx                   # React entrypoint
│   └── vite-env.d.ts              # Vite client type declarations
├── .env.example                   # Placeholder env config (zero secrets)
├── .gitignore                     # Excludes node_modules, dist*, .env*, local fonts
├── index.html                     # SEO/OG metadata, fonts, no-flash theme script
├── package.json
├── tsconfig.json
├── tsconfig.server.json
└── vite.config.ts                 # Base config + conditional local font plugin
```

---

## 🧪 Testing & Quality

### Latest Verified Run (`npm test`, `npm run build`, `npm run build:server`)

| Suite | File | Tests | Scope |
| :--- | :--- | :---: | :--- |
| **CIN & LLPIN Engine** | `src/validation/__tests__/validation.test.ts` | `21` passed | Valid CINs/LLPINs, all classifications, legacy/sub-ROC warnings, normalization, multi-fault CINs, missing hyphen, FLLPIN note, XSS/SQLi/zero-width/oversized inputs, duplicates & batch cap |
| **Export Security** | `src/utils/__tests__/export.test.ts` | `4` passed | Formula-injection neutralization (`CWE-1236`), RFC 4180 quoting/escaping, CSV & TSV accuracy |
| **UI Integration** | `src/__tests__/App.test.tsx` | `8` passed | Empty state, dynamic copyright year, mixed validation, honest overlays (`Passed`/`Partial`/`Failed`), theme persistence, hold-to-reset + confirm dialog, Reference Guide, 404 route, logo nav, XSS escaping |
| **MCA Service *(mocked)*** | `server/__tests__/mcaService.test.ts` | `8` passed | Fail-closed config, HTTPS check, invalid-ID pre-rejection, mocked normalization, cache hit/expiry, `404`/`401` handling, transient `502`/`503` retries, secret non-leakage, rate limiting |
| **MCA Client *(mocked)*** | `src/mca/__tests__/client.test.ts` | `2` passed | Graceful `not_configured` (zero fetch calls) and unreachable `unavailable` fallback |
| **Total** | **5 test files** | **`43` passed / `0` failed** | Zero console warnings or stderr output |

- **Frontend Build (`npm run build`):** `tsc -b && vite build` succeeded cleanly (`dist/` static bundle).
- **Server Build (`npm run build:server`):** `tsc -p tsconfig.server.json` succeeded cleanly with zero errors.
- **Linting:** No dedicated ESLint script is configured in `package.json`; TypeScript strict mode (`strict`, `noUnusedLocals`, `noUnusedParameters`) runs during both builds.
- **Live Browser QA:** Verified across `320×568`, `390×844`, `768×1024`, and `1280×800` with zero console errors, zero horizontal overflow, single-line 21-char CINs, and zero background `/api/mca/*` calls when unconfigured.

> *MCA verification tests use **mocked** HTTP responses exclusively and do **not** represent live verification against MCA servers.*

---

## 🗺 Roadmap

### ✅ Completed
- [x] Authoritative structural validation & decoding for CIN (21 chars) and LLPIN (8 chars)
- [x] Bulk/mixed processing, duplicate tracking, safe normalization & formula-safe CSV/TSV export
- [x] Expressive 60/30/10 Light & Dark themes with squash-and-stretch toggle & radial ink-wipe
- [x] Cinematic 2–3s transitions, procedural 3D glass shatter, sequential letter-decode headline & hold-to-confirm Reset
- [x] Searchable Reference Guide, custom favicon, dynamic SEO metadata & branded 404 route
- [x] Modular fail-closed server-side MCA verification proxy (`server/`) with mocked test coverage
- [x] Conditional zero-404 local font loader (`vite.config.ts`) respecting font licenses

### 🔜 Planned / Pending
- [ ] **Live Official MCA Verification** — Pending approved API Setu consumer onboarding or licensed compliance-vendor credentials + confirmed LLPIN endpoint path
- [ ] **Commercial Webfont Licenses** — Optional future purchase of webfont licenses for public distribution (demo fonts currently committed by repo owner for personal preview)
- [ ] **ESLint Workflow** — Optional standalone ESLint config/check alongside strict TypeScript builds

### 🌐 Deployment (GitHub Pages — Live)
- **Live URL:** [https://khilesh-01.github.io/cin-llpin-checker/](https://khilesh-01.github.io/cin-llpin-checker/)
- **Platform:** GitHub Pages (free tier, HTTPS enforced) via [`.github/workflows/deploy-pages.yml`](./.github/workflows/deploy-pages.yml)
- **Automation:** Every push to `main` automatically runs `npm ci`, `npm test`, `npm run build:server`, builds `dist/` with `VITE_BASE_PATH=/cin-llpin-checker/`, copies `dist/index.html` to `dist/404.html` for branded SPA 404 routing, and deploys via `actions/deploy-pages@v4`.
- **MCA API Status in Production:** Remains disabled (`VITE_MCA_PROXY_URL` unset) — zero secrets exposed client-side, structural validation runs 100% locally.

---

## 🤝 Contributing & Security

### Contributing
1. Fork or branch from `main` (`git checkout -b feature/your-change`).
2. Keep validation rules modular and avoid fabricating undocumented MCA mappings or unverified API behaviors.
3. Run `npm test && npm run build && npm run build:server` before opening a pull request.
4. Never commit `.env` files, API credentials, or restricted font binaries.

### Security & Credentials
- **Client-side privacy:** Identifiers entered in the UI are processed exclusively in the browser unless `VITE_MCA_PROXY_URL` is explicitly configured.
- **Secret isolation:** Never prefix MCA API keys with `VITE_`. Keep credentials strictly inside server-side environment variables.
- **Reporting issues:** Open a GitHub issue for bugs or validation-rule corrections (do **not** paste real private API keys or sensitive corporate records into public issues).

---

## 📜 License & Attributions

- **Application Code:** No separate `LICENSE` file has been selected yet (all rights reserved by repository author until a license such as MIT is added).
- **Font Attributions & Separate Licensing:** Font licensing is strictly **separate** from project code. No restricted font binaries are distributed in this repository.

<details>
  <summary><strong>View detailed custom font inspection &amp; licensing matrix</strong></summary>

  | Role | Requested Font | Author / Foundry | Verified License Status | `fsType` / Glyph Notes | Temporary Open Fallback (SIL OFL) |
  | :--- | :--- | :--- | :--- | :--- | :--- |
  | Headlines | **Bunch Blossoms** | Billy Argel Fonts | Personal use only; prohibits editing, renaming, conversion & commercial/public redistribution | `0x2` (Restricted); missing 13 symbols (`-.,&/():@#=+©—`) | `Fraunces` |
  | Titles / Subheadings | **Yosarosa Cursive Tattoo** | GraphicSauce | `info.txt`: Freeware, Non-Commercial; no web-embedding license | `0x0`; missing `©·—` | `Kaushan Script` |
  | Buttons | **Bakula** | ArtiXLabs | Conflicting metadata (`License.txt` permits commercial use, forbids direct file redistribution; `info.txt` asks donation) | `0x0`; complete required glyphs | `Unbounded` |
  | Body Text | **Cyber Horizon** | PutraCetol Studio / Shanaf STD | Personal use only; PDF forbids internet upload, sharing & editing | `0x0`; complete required glyphs | `Space Grotesk` (+ `JetBrains Mono` for codes) |

</details>

- **Icons:** [Lucide React](https://lucide.dev/)
- **Open-License Fallback Fonts:** `Fraunces`, `Kaushan Script`, `Unbounded`, `Space Grotesk`, `JetBrains Mono` via [Google Fonts](https://fonts.google.com/) (SIL OFL)
- **Official Data Reference:** [Ministry of Corporate Affairs — Find CIN](https://www.mca.gov.in/content/mca/global/en/mca/fo-llp-services/find-cin.html) & [API Setu](https://apisetu.gov.in/)

---

<div align="center">

  <p>
    <strong>Built with care, zero uploads, and honest validation boundaries.</strong>
  </p>

  <p>
    <a href="https://github.com/Khilesh-01/cin-llpin-checker">Repository</a> •
    <a href="./docs/chat-history.md">Development Chat History</a> •
    <a href="https://github.com/Khilesh-01/cin-llpin-checker/issues">Report an Issue</a> •
    <a href="#cin--llpin-checker">Back to Top ↑</a>
  </p>

  <p><sub>Live at <a href="https://khilesh-01.github.io/cin-llpin-checker/"><strong>khilesh-01.github.io/cin-llpin-checker</strong></a> · Hosted on GitHub Pages (HTTPS enforced)</sub></p>

</div>
