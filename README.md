# CIN & LLPIN Checker

A lightweight, client-side web application for structurally validating and decoding Indian **Corporate Identity Numbers (CINs)** and **Limited Liability Partnership Identification Numbers (LLPINs)** according to documented Ministry of Corporate Affairs (MCA) rules.

> **Important disclaimer:** This application performs **structural validation only**. A `Valid` result means the identifier matches documented formatting, code, and range rules—it does **not** verify that an entity exists, is active, has not been struck off/amalgamated, or is currently listed on any stock exchange.

---

## Features

- **Expressive Light & Dark Themes (60/30/10 System):**
  - **Light Mode:** Tahini Cream (`#EADBBF`), Loden Green (`#233A2B`), Vermilion Laser (`#FF3B1A`).
  - **Dark Mode:** Smoked Plum (`#2A1E2B`), Oyster Silver (`#C8C3BD`), Glacier Neon (`#00E0EE`).
  - Persists user choice in `localStorage`, respects `prefers-color-scheme` on first visit, prevents initial theme flash, and animates switches with a **squash-and-stretch knob** plus a **radial ink-wipe** originating from the toggle button (View Transitions API + CSS fallback).
- **Signature Interactions & Motion (Reduced-Motion Safe):**
  - **Text-decode scramble** on display headings with `sr-only` canonical text for SEO and screen readers.
  - **Validation feedback overlay** that runs real validation first and draws/fills an SVG checkmark (all valid), warning mark (partial), or X mark (all invalid)—never showing a misleading success state.
  - **Hold-to-confirm Reset** (`1050ms` hold with sweeping progress bar & smooth drain-back on early release), plus an adjacent single-click accessible confirmation dialog alternative.
  - **Glass-shatter view transitions** using lightweight pure-CSS polygon shards exclusively on route switches (`Validator` ↔ `Reference Guide` ↔ `404`).
  - **Subtle custom cursor ring** on fine-pointer desktop devices (preserves the native cursor; disabled on touch devices and under `prefers-reduced-motion`).
- **SEO, Routing & Brand Assets:** Dynamic per-view `<title>`, meta description, canonical URL, Open Graph/Twitter metadata, custom SVG favicon (`public/favicon.svg`), dynamic copyright year, clickable logo linking home, and a branded functional `404` route.
- **Bulk & Mixed Validation:** Validate CINs, LLPINs, or mixed lists one per line, safely skipping blank lines and flagging duplicate identifiers with their first-seen line number.
- **Safe Normalization:** Automatically trims leading/trailing whitespace and uppercases input for rule checks while preserving the original entered value and never silently altering meaningful characters (e.g., internal spaces or missing hyphens).
- **Precise, Component-Level Errors:** Reports every problematic field and position (e.g., listing status, NIC industry code, state/ROC code, incorporation year, company classification, registration sequence, or LLPIN hyphen separator).
- **Transparent Decoding:** Decodes only attributes reliably represented by the identifier:
  - **CIN (21 chars):** Listing status (identifier-encoded), 5-digit NIC code, state/UT or sub-ROC jurisdiction, incorporation year, company classification, and 6-digit ROC sequence number.
  - **LLPIN (8 chars incl. hyphen):** Entity type (`LLP`) and 4-digit sequence number; marks listing status and company type as `Not applicable`, and state and year as `Not encoded`.
- **Ambiguity & Legacy Awareness:** Explicitly flags legacy/alternate/sub-ROC codes (`OR`/`OD`, `UR`/`UT`, `TG`/`TS`, `BH`/`BR`, `CG`/`CT`, `MI`/`MZ`, `AD`/`AP`, `DD`, `DN`, `PN`, `TZ`, `ULC`) and contextual historical notes (e.g., pre-2014 `OPC` or `TS`/`TG`).
- **Interactive Breakdown:** Expand any row/card to inspect a color-coded segment-by-segment breakdown.
- **Filtering & Search:** Filter by `All`, `Valid`, `Invalid`, `CIN`, `LLP`, `Duplicates`, or `Warnings`, plus free-text search across identifiers, states, types, and errors.
- **Exports & Clipboard:** One-click **Copy Results** (TSV) and **Download CSV** (RFC 4180, UTF-8 BOM for Excel, with CWE-1236 spreadsheet formula-injection neutralization).
- **Built-in Reference Guide:** Searchable table of all documented state/ROC codes, company classifications, and format rules.
- **Security & Privacy:** 100% client-side execution—no backend, no API keys, no external runtime calls, ReDoS-safe anchored checks, batch/line-length guards, and React XSS escaping.
- **Responsive & Accessible:** Desktop table and mobile card views with semantic landmarks, ARIA labels, keyboard shortcut (`Ctrl+Enter` / `Cmd+Enter`), and visible focus states.

---

## Technology Stack

- **Framework:** React 19 + TypeScript (strict mode)
- **Build Tool:** Vite 6
- **Styling:** Tailwind CSS v4 (`@tailwindcss/vite`)
- **Typography (Temporary Open-License Fallbacks):** `Fraunces` (headlines), `Kaushan Script` (titles/subheadings), `Unbounded` (buttons), `Space Grotesk` (body), `JetBrains Mono` (identifiers/codes) — wired behind CSS variables for the requested custom fonts below
- **Icons:** Lucide React
- **Testing:** Vitest + React Testing Library + jsdom

### Custom Font Licensing Status

| Role | Requested Font | Foundry / Author | Licensing Status | Temporary Open-License (SIL OFL) Fallback |
| :--- | :--- | :--- | :--- | :--- |
| Headlines | Bunch Blossoms | Billy Argel Fonts | Personal use only free demo; commercial license (~$39 at `billyargel.com`) does not auto-include webfont embedding | `Fraunces` |
| Titles / Subheadings | Yosarosa Cursive Tattoo | GraphicSauce | Personal use only free demo; paid commercial & webfont license required (UICreative / marketplaces) | `Kaushan Script` |
| Buttons | Bakula | ArtiXLabs | Free for commercial use on 1001Fonts; direct raw file redistribution restricted; verify `License.txt` before public repo embedding | `Unbounded` |
| Body Text | Cyber Horizon | PutraCetol Studio | Personal use only free demo; paid commercial & webfont license required (PutraCetol / Creative Fabrica / MyFonts) | `Space Grotesk` (+ `JetBrains Mono` for codes) |

To activate legally licensed or local personal-use versions, place the unmodified font files inside the gitignored `public/fonts/local/` folder (`vite.config.ts` automatically detects them via `conditionalLocalFontsPlugin`, adds `<link rel="preload">` + `@font-face` with `font-display: swap`, and emits zero broken URLs on public clones where those files are absent).

### Uploaded Font ZIP Inspection Summary (No Files Committed)

| Font ZIP | Format / Weight | `OS/2 fsType` | Missing Key Glyphs | License / Embedding Finding |
| :--- | :--- | :---: | :--- | :--- |
| `bunch-blossoms-font.zip` | TTF (`209 KB`), 400 | `0x2` (Restricted) | `-.,&/():@#=+©—` (13 missing) | Personal use only; prohibits modification, renaming, and web redistribution |
| `cyber-horizon-font.zip` | TTF (`59 KB`), 400 | `0x0` | None | Personal use only; explicitly forbids uploading to the internet or editing |
| `yosarosa-cursive-tattoo-font.zip` | OTF (`35 KB`), 400 | `0x0` | `©·—` (3 missing) | `info.txt` states Freeware, Non-Commercial; no web-embedding license |
| `bakula-font.zip` | TTF (`62 KB`) + OTF (`37 KB`), 400 | `0x0` | None | Conflicting metadata (`License.txt` permits commercial use but forbids direct file redistribution; `info.txt` says commercial requires donation; embedded copyright forbids unauthorized distribution) |

*Note: `brotli` is also not installed in the local Python environment, so WOFF2 conversion was not performed.*

---

## Optional Server-Side MCA API Verification Proxy

A modular, fail-closed Node.js/TypeScript verification proxy lives under `server/` and is **disabled by default** until configured via server-side environment variables.

```bash
# Copy placeholders and configure strictly server-side credentials
cp .env.example .env

# Compile server-side TypeScript
npm run build:server
```

Key architectural guarantees:
- **Zero frontend secrets:** Credentials live exclusively in server-side env vars (never `VITE_*`).
- **Separate UI statuses:** Displays `Structural` (`Valid` / `Invalid`) independently from `Official MCA` (`Verified`, `Not Found`, `Not Configured`, `Unavailable`, `Verification Failed`, `Skipped`, `Checking…`).
- **Provider adapters:** Includes `custom` (configurable endpoint template & header names) and `api-setu` (`GET /mca/v1/companies/{cin}` aligned with API Setu's documented MCA collection path).
- **Hardening:** Local structural pre-validation (malformed IDs never hit upstream), HTTPS enforcement (plain HTTP allowed only for `localhost`/`127.0.0.1`), `AbortController` timeouts, exponential backoff retries on transient `429`/`5xx`/network failures only, bounded in-memory TTL cache, per-IP sliding-window rate limiting, `32 KB` body cap, and redacted error responses.
- **Zero background calls when unset:** When `VITE_MCA_PROXY_URL` is empty, the frontend performs zero `/api/mca/*` requests and gracefully shows `Not Configured`.

### Environment Variables (`.env.example`)

| Variable | Scope | Default | Purpose |
| :--- | :---: | :--- | :--- |
| `MCA_API_ENABLED` | Server | `false` | Master switch (fails closed unless `true` + base URL + key set) |
| `MCA_API_PROVIDER` | Server | `custom` | Adapter: `api-setu` or `custom` |
| `MCA_API_BASE_URL` | Server | *(empty)* | HTTPS base URL of authorized provider |
| `MCA_API_CIN_PATH` | Server | `/companies/{identifier}` | CIN endpoint path template |
| `MCA_API_LLPIN_PATH` | Server | *(empty)* | LLPIN endpoint path template (optional) |
| `MCA_API_KEY` | Server | *(empty)* | Provider API key (secret) |
| `MCA_CLIENT_ID` | Server | *(empty)* | Provider client ID (optional secret) |
| `MCA_API_KEY_HEADER` / `MCA_CLIENT_ID_HEADER` | Server | `X-API-KEY` / `Client-ID` | Auth header names |
| `MCA_TIMEOUT_MS` / `MCA_MAX_RETRIES` | Server | `8000` / `2` | Request timeout & transient retry count |
| `MCA_CACHE_TTL_MS` / `MCA_CACHE_MAX_ENTRIES` | Server | `300000` / `500` | Bounded TTL cache config |
| `MCA_RATE_LIMIT_WINDOW_MS` / `MCA_RATE_LIMIT_MAX` | Server | `60000` / `30` | Sliding-window per-IP rate limit |
| `MCA_MAX_BATCH_SIZE` | Server | `25` | Max identifiers per `/api/mca/verify-batch` call |
| `MCA_PORT` / `MCA_ALLOWED_ORIGIN` | Server | `8787` / `http://localhost:5173` | Proxy port and CORS origin |
| `VITE_MCA_PROXY_URL` | Frontend | *(empty)* | Non-secret proxy URL; leave empty for offline mode |

---

## Local Setup

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Run automated unit and UI tests
npm test

# Type-check and create production build
npm run build

# Preview production build locally
npm run preview
```

---

## Validation Rules

### 1. CIN — Corporate Identity Number (21 characters)

Structure: `[L|U][5 digits][2 letters][4 digits][3 letters][6 digits]`

| Position | Length | Component | Rule |
| :--- | :---: | :--- | :--- |
| `1` | 1 | Listing Status | `L` (Listed) or `U` (Unlisted) as recorded on MCA |
| `2–6` | 5 | Industry Code (NIC) | 5 ASCII digits; `00000` rejected as invalid placeholder |
| `7–8` | 2 | State / ROC Code | 2 ASCII letters matching documented active, legacy, alternate, or sub-ROC codes |
| `9–12` | 4 | Year of Incorporation | 4 ASCII digits in `1850`–current year (Companies Act history began in 1850) |
| `13–15` | 3 | Company Classification | `PLC`, `PTC`, `OPC`, `GOI`, `SGC`, `FTC`, `NPL`, `FLC`, `GAP`, `GAT`, `ULL`, `ULT`, or legacy `ULC` |
| `16–21` | 6 | ROC Registration Number | 6 ASCII digits; `000000` rejected (sequence starts at `000001`) |

**Historical cross-checks (warnings, not hard errors):**
- `OPC` with year `< 2014` (possible conversion from an older private company).
- `TS` / `TG` with year `< 2014` (possible registered office shift / migration after Telangana's formation).

### 2. LLPIN — Limited Liability Partnership Identification Number (8 characters)

Format: `AAA-0001` (`^[A-Z]{3}-[0-9]{4}$`)

| Position | Length | Component | Rule |
| :--- | :---: | :--- | :--- |
| `1–3` | 3 | Series Prefix | 3 uppercase ASCII letters (`A–Z`) |
| `4` | 1 | Separator | Literal hyphen (`-`) — missing hyphens are flagged, never auto-inserted |
| `5–8` | 4 | Sequence Number | 4 ASCII digits; `0000` rejected (sequence starts at `0001`) |

---

## Known Limitations

1. **No Live MCA Verification:** There is no public, unauthenticated, CORS-enabled MCA API for real-time Master Data lookups. Use the official [MCA V3 Portal — Find CIN](https://www.mca.gov.in/content/mca/global/en/mca/fo-llp-services/find-cin.html) to verify existence, active/struck-off status, and current legal name.
2. **Identifier-Encoded Listing Status vs. Market Status:** `L`/`U` indicates what is encoded in the CIN and may lag recent stock-exchange listings, delistings, or suspensions.
3. **NIC Revision Ambiguity:** Specific 5-digit industry descriptions are intentionally not inferred because Indian CINs span multiple NIC revisions (NIC-1987, NIC-1998, NIC-2004, NIC-2008).
4. **Ambiguous Sub-ROC Aliases:** Only widely corroborated state, legacy, and sub-ROC codes are accepted; uncertain aliases are excluded rather than guessed.
5. **Foreign Identifiers Out of Scope:** FLLPINs (e.g., `F00001`) and Foreign Company Registration Numbers (FCRNs) are not validated; FLLPIN-shaped strings receive an explanatory message.
6. **Batch Guardrails:** Up to `5,000` lines per validation run and `200` characters inspected per line to keep client-side processing responsive.

---

## Project Structure

```text
src/
├── components/
│   ├── DisclaimerBanner.tsx   # Structural validation scope notice
│   ├── EmptyState.tsx         # Visual CIN/LLPIN diagram & example CTA
│   ├── Header.tsx             # Navigation header (Validator / Reference Guide)
│   ├── ReferenceGuide.tsx     # Searchable MCA state, classification & rules reference
│   ├── ResultsView.tsx        # Filters, search, desktop table, mobile cards
│   └── SegmentBreakdown.tsx   # Expandable component-by-component decoder
├── utils/
│   ├── export.ts              # RFC 4180 CSV + formula-injection protection + TSV copy
│   └── __tests__/export.test.ts
├── validation/
│   ├── cin.ts                 # CIN component validation & decoding
│   ├── llpin.ts               # LLPIN validation & decoding
│   ├── constants.ts           # Authoritative MCA state codes, company types, examples
│   ├── types.ts               # Shared TypeScript interfaces
│   ├── index.ts               # Router & batch validator with duplicate detection
│   └── __tests__/validation.test.ts
├── __tests__/App.test.tsx     # UI integration tests
├── test/setup.ts              # Vitest + jest-dom setup
├── App.tsx
├── index.css
└── main.tsx
docs/
└── chat-history.md            # Chronological development conversation record
```

---

## Deployment

**Status:** Awaiting explicit authorization (not yet deployed).

The app builds to a static `dist/` folder with `base: './'` in `vite.config.ts`, making it compatible with free static hosting platforms:
- **Vercel:** Build command `npm run build`, output directory `dist`
- **Netlify:** Build command `npm run build`, publish directory `dist`
- **Cloudflare Pages:** Build command `npm run build`, output directory `dist`
- **GitHub Pages:** Deploy `dist/` via GitHub Actions workflow

---

## Development History

See [docs/chat-history.md](docs/chat-history.md) for the chronological record of requests, research, architecture decisions, and implementation updates.
