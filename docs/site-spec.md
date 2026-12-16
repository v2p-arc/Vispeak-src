# Vispeak Product Landing Page — Specification

## Visual Direction Contract
- **Palette (Default Dark):**
  - Window background: `#0d0d0d`
  - Surface / Cards: `#1c1c1e`
  - Elevated surface: `#242427`
  - Overlay card: `#141414`
  - Borders: `#2a2a2e`
  - Primary text: `#f5f5f7`
  - Secondary text: `#8e8e93`
  - Signal accents: `#ff5533` (recording / CTA), `#4dd8e6` (processing), `#7ed491` (success / pasted)
- **Palette (Light Mode Toggle):**
  - Window background: `#f4f4f5`
  - Surface / Overlay: `#ffffff`
  - Borders: `#e4e4e7`
  - Primary text: `#1c1c1e`
  - Secondary text: `#52525b` (contrast >= 4.5:1 on `#ffffff` and `#f4f4f5`)
  - Signal accents: `#e84a2b` (recording / CTA), `#0899ab` (processing), `#2e9356` (success)
- **Accent Variants:** Orange (default), White (on dark), Black (on light).
- **Typography:** Self-hosted via `next/font/google`:
  - `Golos Text` (`--font-sans`) for headings and UI copy
  - `JetBrains Mono` (`--font-mono`) strictly for hotkeys, CLI commands, model sizes, and version tags
- **Strict Visual Rules:**
  - No glassmorphism, backdrop blur decoration, or gradient text.
  - No eyebrow kickers above headings.
  - Clean 12–16px radii, pill chips, crisp 1px borders, tabular numerals for metrics.

## Architecture & Isolation
- Lives strictly in `site/` inside `E:\Projects\Vispeak-src`.
- Root Tauri app (`src/`, `src-tauri/`, `package.json`, `.github/workflows/release.yml`) remains untouched.
- Stack: Next.js 16 (`output: 'standalone'`), React 19, TypeScript, Tailwind CSS v4, `lucide-react`.

## 8-Section Structure
1. **Header** (hidden when `?embed=1`): Vispeak icon & wordmark, section anchors (Demo, Models, Privacy, Download), Theme toggle, `RU / EN` switcher, primary CTA `Download v1.6.0`.
2. **Hero + Looping Product Cinema:** Layered studio atmosphere (`AcousticBackdrop` with dot grid, subtle grain, drifting vermilion/cyan ambient glows, and live HiDPI harmonic wave canvas) + self-playing infinite dictation loop (`Ctrl+Space` keycap press -> `Recording` live Canvas equalizer -> `Processing` cyan sweep -> `Pasted · clipboard restored` across `VS Code` / `Telegram` / `Notes`) with pause/play control and live skin/equalizer/accent switches.
3. **App & Engine Marquee + How It Works (`1 -> 2 -> 3`):** Infinite horizontal ticker of supported environments and engines, followed by 3 step cards connected by an animated signal rail (`SpotlightCard` + scroll `Reveal`).
4. **Customization & App Craft:** Animated miniature overlay schematics (living micro equalizer bars + blinking caret), RAM auto-unload drop meter, local history, context prompt hints, and 5 insertion methods.
5. **16-Model Catalog:** All 16 real models from `v1.6.0` (`src-tauri/src/models.rs`) in `SpotlightCard`s with speed/accuracy dot ratings, sizes, language counts, punctuation/translation tags, Recommended badges (`GigaAM v4 E2E RNN-T`, `GigaAM Multilingual v2`), and quick filters (`Recommended`, `RU + EN`, `Multilingual`, `Low-end PC`, `All 16`).
6. **Privacy & Cloud Comparison:** Animated 2-column Data-Flow Diagram (Cloud leaking packets vs. Vispeak sealed local CPU boundary) + comparison table + local data paths (`%LOCALAPPDATA%/app.vispeak`, `~/.local/share/app.vispeak`).
7. **OS-Smart Download Hub (`#download`):** Server-cached GitHub Releases API (`v2p-arc/Vispeak`, 30 min revalidate + `v1.6.0` fallback), OS auto-detection, tabs for `Windows 10/11` (`.exe`/`.msi`), `Ubuntu 24.04+ / Debian 13+` (`.deb` + copyable `sudo apt install`), `Fedora 44` (`.rpm` + `sudo dnf install`), and honest limitations (x86_64 only, no macOS, Wayland portal permissions, models downloaded separately).
8. **Support & Footer:** Boosty (`https://boosty.to/v2p/donate`) and DaLink (`https://dalink.to/v2p`), GitHub Releases link, copyright notice (`© 2026 V2P | Vladimir Puchnin`), link to `v2p.su`.
