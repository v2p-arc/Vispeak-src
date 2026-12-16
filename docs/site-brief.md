# Vispeak Product Landing Page — Brief

## Overview
- **Project:** Vispeak Product Landing Page (`vispeak.v2p.su`)
- **Location:** Isolated `site/` folder inside `E:\Projects\Vispeak-src`
- **Version baseline:** `v1.6.0` (22 releases from `v0.1.1` to `v1.6.0`)
- **Languages:** Russian (`/`) and English (`/en`)

## Audience & Goals
1. **Primary (Product):** Windows 10/11 and Linux (x86_64, X11 and Wayland) desktop users looking for fast, private, subscription-free offline voice dictation.
2. **Secondary (Portfolio):** Live showcase and interactive preview (`liveUrl` and `coverEmbed: https://vispeak.v2p.su/?embed=1`) integrated into the `v2p.su` portfolio case for Vispeak.

## Core Product Truth (v1.6.0)
- **Desktop app:** Rust + Tauri 2 + React 19 + TypeScript + Tailwind CSS 4.
- **How it works:** Press a global hotkey (`Ctrl+Space` by default) in any app, speak (toggle or push-to-talk), and local speech recognition pastes the result into the active text field, restoring the clipboard afterward.
- **16 local ASR models** downloaded on demand from Hugging Face:
  - **Recommended:** `GigaAM v4 E2E RNN-T` (255 MB, RU + EN, Zapformer architecture) and `GigaAM Multilingual v2` (828 MB, 21 European & CIS languages, Zapformer).
  - **Other models:** `Parakeet Ultra 0.6B` (25 languages), `Orukeet 0.6B` (25 languages), `Parakeet TDT 0.6B v3`, `Canary 1B v2`, `GigaAM v3 E2E`, `GigaAM v3 E2E RNN-T`, `Nemotron 3.5 ASR 0.6B` (streaming), `Qwen3-ASR 0.6B` & `1.7B`, and `Whisper` (`Tiny`, `Base`, `Small`, `Medium`, `Large V3 Turbo`).
- **Privacy:** Zero telemetry, audio never leaves the machine, local history (`%LOCALAPPDATA%/app.vispeak` on Windows, `~/.local/share/app.vispeak` on Linux), network used strictly for GitHub Releases update checks and user-initiated Hugging Face model downloads.
- **Installers & Updates:** `.exe`, `.msi`, `.deb`, `.rpm` with signed auto-updates.

## Key Landing Blocks
- **Hero & Interactive Dictation Workbench:** `Ctrl+Space` or click-to-dictate simulation with live Canvas equalizers, 3 overlay skins, 3 accents, and pasting into mock `VS Code` / `Telegram` / `Notes` windows.
- **3-Step Flow:** Hotkey -> Local 16 kHz + Silero VAD recognition -> Multi-method text insertion.
- **App Craft & Customization:** 3 overlay skins, 4 Canvas equalizer styles, auto-unload from RAM, local history with re-transcription, custom context dictionary.
- **16-Model Catalog with Filters:** Verified ratings, sizes, languages, and Recommended badges.
- **Privacy vs. Cloud:** Clear breakdown of offline guarantees and zero subscription cost.
- **OS-Smart Download Hub:** Server-cached GitHub Releases fetcher (30 min TTL + static `v1.6.0` fallback), OS detection, and copyable `apt` / `dnf` commands.
- **Author Support & Footer:** Boosty (`https://boosty.to/v2p/donate`) and DaLink (`https://dalink.to/v2p`) — landing-only, excluded from the `v2p.su` portfolio case.

## SEO & Embedding
- Publicly indexed (`robots.txt`, `sitemap.xml`, `hreflang` RU/EN, OpenGraph).
- `?embed=1` mode hides header/extra sections to render a clean Hero preview inside `v2p.su` (`frame-ancestors` configured in CSP).
