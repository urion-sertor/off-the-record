<p align="center">
  <img src="public/favicon.svg" alt="Off The Record Vinyl Groove Logo" width="84" height="84" />
</p>

<h1 align="center">OFF THE RECORD</h1>

<p align="center">
  <strong>Your music story, measured with precision and zero fluff.</strong><br/>
  100% client-side musical storytelling, acoustic DNA analysis, interactive Explorer, <code>1080×1920</code> PNG share cards &amp; optional <strong>BYOK</strong> AI narratives from <a href="https://exportify.net/">Exportify</a> CSVs.
</p>

<p align="center">
  <strong>English</strong> · <a href="README.es.md">Español</a>
</p>

<p align="center">
  <a href="https://off-the-record.urion-sertor.workers.dev/"><img src="https://img.shields.io/badge/Live%20Demo-1--Click%20Sample%20Library-E2583E?style=flat-square&labelColor=0D0C0B&color=E2583E" alt="Live Demo" /></a>
  <a href=".github/workflows/ci.yml"><img src="https://img.shields.io/badge/CI-Tests%20%7C%20Build%20%7C%20Gitleaks-629C7A?style=flat-square&labelColor=0D0C0B&color=629C7A" alt="CI" /></a>
  <img src="https://img.shields.io/badge/Privacy-100%25%20Client--Side-9C9488?style=flat-square&labelColor=0D0C0B&color=9C9488" alt="100% Client-Side" />
  <img src="https://img.shields.io/badge/AI%20Mode-Optional%20BYOK-C8A25A?style=flat-square&labelColor=0D0C0B&color=C8A25A" alt="Optional BYOK AI" />
</p>

<p align="center">
  <strong>Live Demo:</strong> <a href="https://off-the-record.urion-sertor.workers.dev/">off-the-record.urion-sertor.workers.dev</a> · <sub>no Spotify login or API key required</sub>
</p>

---

<p align="center">
  <img src="docs/screenshots/story-dossier-desktop.png" alt="Off The Record — Story Dossier" width="100%" />
</p>

---

## Why This Project Exists

Music listening tools tend to fall into two extremes:
- **Spotify Wrapped** is theatrical and shareable, but shallow and available once a year.
- **Stats.fm / spreadsheet tools** expose raw counts, but feel clinical and miss the acoustic tension underneath your habits.

**Off The Record** bridges both worlds with **zero backend**, **zero server uploads**, and **$0 creator token cost**:
1. **Deterministic local analytics engine (`src/core/`)**: parses real-world dirty Exportify CSVs entirely in browser memory, computes exact acoustic profiles (*Valence × Energy*, BPM, mastering loudness in dB, 12 pitch classes + Major/Minor mode, popularity chasms, artist centroids, grouped albums) and cross-dataset deltas (`Top Playlist` vs `Liked Songs` & `Saved Albums`).
2. **Optional BYOK AI Editorial Mode**: users who want an unfiltered psychological reading can connect their own **Google Gemini**, **OpenAI**, **Anthropic Claude**, **OpenRouter**, or **local Ollama** key directly from the browser. Only a small, inspectable aggregated `SummaryPayload` (~3–6 KB) is sent—never raw CSV rows, `Track URI`, `ISRC`, or `Added By`.
3. **Full Base Mode (free, no key needed)**: every story section, Express 5-scene stage, Explorer view, album drawer, and `1080×1920` PNG poster works completely offline after page load.

---

## Product Tour

| Landing & Multi-CSV Ingestion (`ES / EN`) | Express 5-Scene Stage (Contrast Duel) |
| :---: | :---: |
| ![Landing View](./docs/screenshots/landing-desktop.png) | ![Story Express Contrast](./docs/screenshots/story-express-desktop.png) |

| Explorer · Acoustic Lab (`Artists` Centroids) | Explorer · Album Detail Drawer (Acoustic DNA) |
| :---: | :---: |
| ![Explorer Acoustic Lab Artists](./docs/screenshots/explorer-lab-artists-desktop.png) | ![Explorer Album Detail Drawer](./docs/screenshots/explorer-albums-drawer-desktop.png) |

| Shareable `1080×1920` PNG Cards (`html-to-image`) | Mobile `360px` Responsive Views |
| :---: | :---: |
| ![Share Cards Studio](./docs/screenshots/share-cards-desktop.png) | <img src="./docs/screenshots/story-mobile-360.png" alt="Story Mobile 360px" width="220" /> <img src="./docs/screenshots/explorer-mobile-360.png" alt="Explorer Mobile 360px" width="220" /> |

---

## Architecture & BYOK Privacy Flow

The codebase enforces strict unidirectional boundaries via ESLint (`eslint.config.js`): **`src/core/`** is 100% pure TypeScript with zero imports of React, DOM APIs, `fetch`, or Web Storage.

```mermaid
flowchart LR
    CSV["Exportify CSVs (Local File API) or /demo/*.csv"]
    Parser["src/core/parser (PapaParse + cleaning rules)"]
    Stats["src/core/stats + stories (Profiles, Crossings, StoryDefinition)"]
    ExplorerCore["src/core/explorer (Filters, Albums, Artist Centroids)"]
    UI["src/ui (Dossier, Express Stage, Explorer, PNG Cards)"]
    Redactor["src/core/ai/privacyGuard (SummaryPayload only: 0 URIs / ISRCs / raw rows)"]
    KeyStore["src/services/ai/keyStorage (sessionStorage default / opt-in localStorage)"]
    Adapter["src/services/ai/adapters (Direct browser fetch + CSP allowlist)"]
    Zod["src/core/ai/schema (Zod v4 jitless validation + Base Mode fallback)"]
    LLM["User LLM Provider (Gemini / OpenAI / Anthropic / OpenRouter / Ollama)"]

    CSV --> Parser --> Stats
    Stats --> ExplorerCore --> UI
    Stats --> UI
    Stats --> Redactor --> Adapter
    KeyStore --> Adapter
    Adapter <-->|"HTTPS / localhost only (CSP)"| LLM
    Adapter --> Zod --> UI
```

---

## Key Technical Decisions

### 1. Battle-Tested Exportify Parser (`src/core/parser/`, TDD)
Real Exportify CSVs contain subtle data traps that silently break naive parsers. Every edge case is covered by Vitest fixtures anonymized from real exports:
- Strips UTF-8 BOM (`\uFEFF`) before header matching so `Track URI` is never corrupted.
- Splits multi-artist credits strictly on `;` (never `,`) to preserve names like `Tyler, The Creator`.
- Excludes empty `Genres` (often 36–62% of tracks) without fabricating `"Unknown"` categories, exposing `untaggedGenresRatio`.
- Never imputes `0` for missing audio features; tracks exact `analyzedTracks / totalTracks` coverage per metric.
- Ignores `1970-01-01` sentinel `Added At` timestamps common in Spotify Wrapped exports.
- Parses partial `Release Date` strings (`YYYY` / `YYYY-MM`) as literal integers to prevent UTC timezone shifts.
- Deduplicates tracks by `Track URI` and groups `Saved Albums` by `(Album Name, Release Date)`.

### 2. Zero-Leak BYOK Contract & Production CSP (`public/_headers`)
- **Single structured JSON call**: one request hydrates Chapters 1–5, the verdict archetype/contradiction spectra, and Explorer capsules in the active language (`es` or `en`), validated through a strict **Zod v4** schema with immediate fallback to Base Mode on any HTTP/CORS/schema error.
- **Defense-in-depth privacy**: users can inspect the exact JSON payload before sending inside the BYOK modal, and `assertOutboundAiPrivacy()` scans the serialized wire payload right before `fetch()`.
- **Strict Cloudflare Pages CSP (`public/_headers`)**:
  - `script-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`.
  - `connect-src` locked to `'self'`, Google Gemini, OpenAI, Anthropic, OpenRouter, and local `http://localhost:*` / `http://127.0.0.1:*` (Ollama).
  - Configured Zod v4 with `z.config({ jitless: true })` so strict CSP never receives a `new Function()` `securitypolicyviolation` probe.
- **XSS safety**: all CSV metadata and LLM output render strictly as React text nodes (zero `dangerouslySetInnerHTML`, zero `alert()`/`confirm()`/`prompt()`).

### 3. Bundle Discipline & Performance
- **Lazy-loaded views & dependencies**: `StoryView`, `StoryStage`, `ExplorerView`, `ShareCardsView`, `ByokModal`, `csvLoader` (`papaparse`), and `ai/client` (`zod`) are split out of the initial Landing bundle via React `lazy()` + dynamic imports + Vite 8 / Rolldown `codeSplitting.groups`.
- **Lean Landing payload**: initial load transfers ~114 KB gzipped JS (`react` + landing shell) with zero `recharts`, `framer-motion`, `zod`, `papaparse`, `html-to-image`, or `/demo/*.csv` loaded until needed.
- **Self-hosted typography**: `@fontsource` WOFF2 subsets (`Fraunces`, `Plus Jakarta Sans`, `JetBrains Mono`) eliminate external font CDN requests and guarantee crisp font embedding during `1080×1920` PNG export (`html-to-image` + `document.fonts.ready`).

### 4. Editorial Design System & Accessibility (`DESIGN.md`)
- Warm charcoal & ivory paper mastering-studio palette (`#0D0C0B`, `#161412`, `#F2EDE4`, `#E2583E`, `#C8A25A`)—no generic SaaS blue gradients or neon glow.
- WCAG AA contrast verified across all readable labels, placeholders, tabular figures, chart axes, and PNG cards.
- Reusable `useDialogA11y` hook providing focus trapping, `Escape` closing, body scroll lock, and focus restoration across `ByokModal`, `AlbumDetailDrawer`, and the Share Cards lightbox.
- Zero horizontal overflow verified across every view at both `1280px` desktop and `360px` mobile.

---

## Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework & Build** | React 19, TypeScript (strict), Vite 8 (Rolldown), Tailwind CSS v4 |
| **Core Data & Validation** | PapaParse, Zod v4 (`jitless`), pure TypeScript statistical engine |
| **Charts & Motion** | Custom interactive SVG (Valence × Energy Quadrant & Artist Centroids), Recharts, Framer Motion |
| **PNG Export & Fonts** | `html-to-image`, `@fontsource` (`Fraunces`, `Plus Jakarta Sans`, `JetBrains Mono`), `lucide-react` |
| **Testing & Security** | Vitest (70 unit & contract tests), ESLint architecture rules, GitHub Actions CI + Gitleaks |
| **Hosting** | Cloudflare Workers Static Assets / Pages (`public/_headers` CSP & immutable asset caching) |

---

## Local Development

```bash
# Install dependencies
npm ci

# Start local dev server
npm run dev

# Full quality & contract gates
npm run typecheck
npm run lint
npm test
npm run build
```

---

## Project Documentation

- [SPEC.md](./SPEC.md) — V1 product specification, Exportify `WHEN / THEN` parser rules, and BYOK privacy contract.
- [DESIGN.md](./DESIGN.md) — Visual tokens, typography scale, and anti-AI-slop design principles.
- [SLICES.md](./SLICES.md) — Vertical delivery roadmap (`S-01` through `S-06`).

---

## License

Copyright © 2026 Oriol Torres (`urion-sertor`). **All Rights Reserved.**

This repository is public strictly as a technical portfolio and engineering case study. You may read the source code, architecture, and tests, but no license is granted to copy, modify, redistribute, or use this software or its assets commercially without explicit written permission.
