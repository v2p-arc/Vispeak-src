# Vispeak Landing (`site/`) — Implementation Plan

Source of truth for building and verifying `vispeak.v2p.su` inside `E:\Projects\Vispeak-src\site\`.

## Steps

- [x] **Step 1: Docs & Next.js 16 / Tailwind v4 Scaffold**
  - `docs/site-brief.md` and `docs/site-spec.md` created.
  - Isolated `site/` scaffolded with `next@16.4.6`, `react@19.3.1`, `tailwindcss@4`, `lucide-react`.
  - Vispeak color tokens (dark/light + 3 accents), `Golos Text` + `JetBrains Mono` via `next/font/google`, RU (`/`) and EN (`/en`) route groups, CSP headers with `?embed=1` `frame-ancestors` for `v2p.su`.
  - Done-check: `site/` structure complete, `npm install` succeeds, `package-lock.json` generated.

- [x] **Step 2: Data Layer (Models, i18n, GitHub Releases, OS Detection)**
  - Port all 16 verified models from `src-tauri/src/models.rs` and `src/i18n.ts` (`v1.6.0`).
  - Full RU and EN copy dictionaries matching `docs/site-spec.md`.
  - Server-side GitHub Releases fetcher (`v2p-arc/Vispeak`, 30-min cache + static `v1.6.0` fallback) and client OS detection helper.
  - Done-check: All 16 models, tags, ratings, sizes, and RU/EN strings match the desktop app.

- [x] **Step 3: Hero & Interactive Dictation Workbench**
  - Port the 4 Canvas equalizers (`Spectrum`, `Spectrum Wave`, `Neon Threads`, `Particles`) from `src/components/OverlayWindow.tsx`.
  - Interactive workbench supporting `Ctrl+Space` and click trigger, `Recording -> Processing -> Pasted` cycle, 3 target app tabs (`VS Code`, `Telegram`, `Notes`), 3 overlay skins, and 3 accent modes.
  - Clean `?embed=1` Hero mode.
  - Done-check: Workbench cycles smoothly on click and `Ctrl+Space` without focus or scroll hijacking.

- [x] **Step 4: Selling Sections & Download Hub**
  - Build 3-step flow, Overlay & Controls craft studio, filterable 16-model catalog, Privacy vs. Cloud comparison, OS-smart Download Hub with copyable CLI commands, Boosty/DaLink support block, and Footer.
  - Done-check: All 8 sections implemented in both RU and EN, filters and OS tabs interactive.

- [x] **Step 5: SEO, Responsive & Accessibility Polish, Docker Deploy** (`tsc --noEmit` and `next build` passed, exit 0)
  - Add `sitemap.ts`, `robots.ts`, OpenGraph/Twitter metadata.
  - Verify 360px–1440px responsiveness, `prefers-reduced-motion`, and >=4.5:1 contrast in dark & light themes.
  - Add `Dockerfile` (standalone Node 22 Alpine, port `3008`) and `deploy/` (`docker-compose.yml`, `Caddyfile.snippet`).
  - Done-check: `tsc --noEmit` and `next build` pass cleanly (with owner approval).

- [x] **Step 6: Portfolio Integration (`e:\Projects\portfolio-general\`)** (updated to v1.6.0 locally; `liveUrl`/`coverEmbed` pending `vispeak.v2p.su` deploy)
  - Update Vispeak entry in `src/lib/projects-data.ts`, `docs/cases/vispeak/case.md`, and `docs/portfolio-roadmap/README.md` to `v1.6.0` (22 releases, 16 models, no donation links).
  - Add `liveUrl` and `coverEmbed` when `vispeak.v2p.su` is ready/deployed.
