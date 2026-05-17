---
id: intro
title: N64.wasm
sidebar_label: Overview
slug: /
sidebar_position: 1
---

# N64.wasm

> The best Nintendo 64 emulator on the internet — purpose-built for the modern browser.

---

## What Is This?

**N64.wasm** is a browser-native N64 emulator that exploits every modern web API that existing emulators ignore. It's not a port of an old codebase with a wrapper — it's a ground-up rearchitecture of the browser emulation experience.

Built as part of the [TrickBook](https://thetrickbook.com) skateboarding platform to let riders play Tony Hawk's Pro Skater directly in the browser.

---

## Why Build Another N64 Emulator?

Every browser N64 emulator today is leaving **2-3x performance** on the table:

| What They're Doing Wrong | What We Do Instead |
|--------------------------|-------------------|
| WASM SIMD disabled (`-DNOSSE`) | Full 128-bit SIMD for RSP vector unit |
| Single-threaded emulation | Multi-threaded (CPU + RSP + Audio workers) |
| Emscripten 2.0.7 (circa 2021) | Latest Emscripten 3.x with LTO |
| ScriptProcessorNode (deprecated) | AudioWorklet on dedicated thread |
| Main-thread rendering | OffscreenCanvas in Web Worker |
| iframe-only integration | Native React component |
| No social features | Clips, leaderboards, challenges |

---

## The Stack

```mermaid
graph TD
    A[N64.wasm Core<br/>C/WASM + SIMD] --> B[Emulation Worker]
    B --> C[CPU Thread<br/>MIPS R4300i]
    B --> D[RSP Thread<br/>SIMD Vector Ops]
    B --> E[Audio Worklet<br/>Zero-Latency]
    B --> F[GFX Worker<br/>OffscreenCanvas]
    F --> G[WebGL2 / WebGPU]
    
    H[React Shell] --> A
    H --> I[Gamepad API]
    H --> J[Touch Controls]
    H --> K[MediaRecorder<br/>Clip Capture]
    H --> L[Cloud Saves<br/>OPFS + Sync]
```

---

## Quick Stats

| Metric | Original N64Wasm | N64.wasm (Current) |
|--------|----------------------|-----------------|
| RSP Performance | 1x (scalar) | **2-4x (WASM SIMD — 11,979 SIMD instructions)** |
| Emscripten | 2.0.7 (2021) | **5.0.7 (2026)** |
| Integration | iframe only | **Native React component (NextJS)** |
| Controller Support | Xbox/PS defaults, no C-buttons | **N64 USB adapter + auto-detect wizard** |
| UI | Bootstrap 4 generic | **Retro terminal theme** |
| Thread Count | 1 | 1 (threading planned) |
| Audio Latency | High (main thread) | High (AudioWorklet planned) |
| License | MIT | MIT (fork) |

---

## Live Demo

| | URL |
|--|-----|
| **Emulator (Standalone)** | [localhost:8064](http://localhost:8064) — original UI |
| **Emulator (NextJS)** | **[play.weshuber.com](https://play.weshuber.com)** — React component |
| **Documentation** | [n64.weshuber.com](https://n64.weshuber.com) |

---

## Project Status

:::tip PHASE 1 — COMPLETE
Forked N64Wasm, enabled WASM SIMD (11,979 instructions), upgraded Emscripten 2.0.7 → 5.0.7, fixed N64 USB controller mapping, added C-button joypad support, retro UI redesign, gamepad auto-detect wizard.
:::

:::info PHASE 2 — COMPLETE
NextJS 16 app with `N64Emulator` React component, COOP/COEP headers, deployed to play.weshuber.com via AWS Amplify CI/CD, GamepadStatus component, retro terminal theme.
:::

:::warning PHASE 3 — UP NEXT
Social features: clip recording, cloud saves, THPS leaderboards, save state sharing, challenge system.
:::

---

## Repositories

| Repo | Purpose | Link |
|------|---------|------|
| `wbaxterh/n64-wasm` | WASM core (forked from N64Wasm, SIMD-enabled) | [GitHub](https://github.com/wbaxterh/n64-wasm) |
| `wbaxterh/n64-web` | NextJS app + React emulator component | [GitHub](https://github.com/wbaxterh/n64-web) |
| `wbaxterh/n64-docs` | This documentation site | [GitHub](https://github.com/wbaxterh/n64-docs) |

---

## Legal

- Emulator distribution is **fully legal** (Sony v. Connectix, Sony v. Bleem)
- N64 requires **no BIOS file** (unlike PlayStation)
- Users provide their own ROM files — we never host or distribute ROMs
- N64Wasm base is **MIT licensed** — maximum freedom
