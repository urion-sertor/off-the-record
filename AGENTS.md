# AGENTS.md

Instructions for any AI agent working in **Off The Record**. Keep this file concise (`<= 60` lines); product rules live in `SPEC.md`, delivery slices in `SLICES.md`, and visual tokens in `DESIGN.md`.

## What this repo is

Client-side web app (`Vite + React + TypeScript`, deployed on Cloudflare Pages) for musical storytelling, acoustic DNA analysis, and optional BYOK AI narratives from Exportify CSVs.

## Language

- Agent instructions (`AGENTS.md`), code, identifiers, paths, and tests: **English**.
- Project docs (`SPEC.md`, `SLICES.md`, `DESIGN.md`) and commit messages: **Spanish (neutral)**.
- Product UI and AI prompt/output contracts: **Bilingual (`es` / `en`)**.

## Architecture boundaries

- `src/core/`: pure TypeScript only (Exportify CSV parser, cleaning rules, statistical engine, `StoryDefinition` registry, BYOK payload builder/redactor, Zod schemas). **Never import React, DOM APIs, `fetch`, or `localStorage`/`sessionStorage`.**
- `src/services/`: browser I/O adapters (BYOK provider `fetch` clients, key storage, lazy `public/demo/` loader, `html-to-image` PNG exporter).
- `src/ui/`: React views, scrollytelling chapters, charts, Explorer, and styles. Follow `DESIGN.md` strictly.

## Non-negotiable rules

- **TDD (`Vitest`) is mandatory** for `src/core/` (parser edge cases, stats, cross-dataset matching, BYOK redaction, Zod validation). **Zero TDD** on CSS, layout, Framer Motion, charts, or PNG rendering.
- **No raw data leaks:** never send raw CSV rows, `Track URI`, `ISRC`, or `Added By` to any LLM—only the aggregated `SummaryPayload` defined in `SPEC.md`.
- **Key hygiene:** store BYOK keys in `sessionStorage` by default (`localStorage` only on explicit opt-in); never log keys or commit `.env` / `csv-examples/`.
- **XSS safety:** render all CSV metadata and LLM text as plain React text; **never use `dangerouslySetInnerHTML`**.
- **Anti-AI-slop UI:** follow `DESIGN.md` tokens, no `alert()`, no nested card boxes or unprompted neon glow; manually verify `360px` mobile and desktop layouts.

## Commands

Run from repo root (`npm` only):

- `npm run dev` — local Vite dev server.
- `npm run typecheck` — strict `tsc --noEmit`.
- `npm run lint` — ESLint checks.
- `npm test` — Vitest suite (`src/core/` unit & contract tests).
- `npm run build` — production Vite build (`dist/`).
