---
id: existing-emulators
title: Existing Browser Emulators
sidebar_label: Existing Emulators
sidebar_position: 2
---

# Existing Browser N64 Emulators

> Know your competition. Every one of them has critical weaknesses.

---

## Competitive Landscape

```mermaid
quadrantChart
    title Browser N64 Emulators - Performance vs Features
    x-axis "Few Features" --> "Many Features"
    y-axis "Slow" --> "Fast"
    quadrant-1 "The Goal"
    quadrant-2 "Fast but bare"
    quadrant-3 "Dead zone"
    quadrant-4 "Feature-rich but slow"
    "N64.wasm (target)": [0.85, 0.9]
    "N64Wasm": [0.3, 0.6]
    "EmulatorJS": [0.6, 0.4]
    "mupen64plus-web": [0.2, 0.3]
```

---

## EmulatorJS

> 3,800+ stars | GPL-3.0 | Active development

**What it is:** A JavaScript frontend that wraps RetroArch libretro cores compiled to WASM. Not a standalone emulator — it's a shell.

**N64 cores:** `mupen64plus_next` (default), `parallel-n64` (alternative)

### Strengths
- Multi-system (NES through PSP)
- CDN-hosted (no build step)
- Built-in UI (save states, settings)
- Large community

### Critical Weaknesses

| Issue | Impact | Source |
|-------|--------|--------|
| Audio static (Chrome/Safari) | All Chromium users affected | Issue #739 |
| Audio degrades in Firefox | Noise after 5 seconds | Issue #928 |
| iOS performance regressions | 30fps cap on iPhone 13 | Issue #823 |
| **iframe-only for SPAs** | Cannot integrate with React/Vue/Angular | Official docs |
| N64 requires manual reset to boot | UX friction | Issue #1190 |
| 64MB ROM size limit (hardcoded) | Some ROM hacks fail | Issue #1173 |
| Mobile buttons obstruct gameplay | Poor mobile UX | Issue #926 |
| WebGL version mismatch | Visual glitches in MK64 | Issue #920 |

### Architecture Limitation

EmulatorJS explicitly states:

> "To embed within React or a SPA, the only way is to embed an iframe into your page. If you try to directly integrate, it will disrupt SPAs and modify the DOM."

This is a **fundamental architectural constraint** — not a bug to be fixed.

---

## N64Wasm (nbarkhina)

> 663 stars | MIT | Lightly maintained

**What it is:** A standalone port of the RetroArch ParaLLEl N64 core compiled to WASM via Emscripten 2.0.7.

### Strengths
- **MIT license** (maximum freedom)
- Self-contained (no RetroArch dependency at runtime)
- Three rendering options (Glide, Rice, Software)
- Gamepad support
- Works on iPhone 13, Xbox Series X browser

### Critical Weaknesses

| Issue | Impact | Evidence |
|-------|--------|----------|
| **SIMD disabled** | RSP runs 2-4x slower than possible | Makefile: `-DNOSSE` |
| **Emscripten 2.0.7** (2021) | Missing 4+ years of optimizations | Makefile |
| **Single-threaded** | No parallelism | No `-pthread` flag |
| Missing R button on mobile | Games unplayable | Issue #57 |
| Z button broken | Issues reported | Issue #61 |
| No save export | Users can't backup saves | Issue #65 |
| No audio for some users | Complete silence | Issue #49 |
| Chromebook: 5-10fps | Unplayable on low-end | Issue #6 |
| OoT crashes | Major game broken | Issue #48 |

### Why We Fork This One

Despite its issues, N64Wasm is the best starting point because:
1. **MIT license** — no copyleft concerns
2. **Standalone** — no RetroArch runtime dependency
3. **Simple build** — single Makefile, clear structure
4. **Proven** — works today, just needs optimization
5. **ParaLLEl core** — better accuracy than mupen64plus-next HLE

---

## mupen64plus-web

> 4 stars | GPL-2.0 | Minimal maintenance

**What it is:** Emscripten port of Mupen64Plus as an ES6 module.

### The Only Good Thing About It
- Clean programmatic API (no UI bundled)
- `npm install mupen64plus-web` actually works

### Why We Don't Use It
- GPL-2.0 (copyleft)
- Only Rice video plugin works
- Tiny community (4 stars)
- No SIMD, no threads, no modern APIs
- "Audio is experimental"

---

## Desktop Emulators (For Reference)

These can't run in browsers but represent the accuracy/performance targets:

### Ares
- **91.2% game compatibility** (824/903 games completable)
- Full LLE RSP + ParaLLEl-RDP (Vulkan)
- Most accurate N64 emulator available
- C++ with custom framework, Vulkan-dependent — can't port to WASM without massive effort

### gopher64
- **Rust** N64 emulator (1,100 stars, very active)
- Full LLE RSP with SSE4.1 SIMD
- ParaLLEl-RDP via Vulkan
- Same developer as simple64 (archived)
- Theoretically could target WASM if ParaLLEl-RDP replaced with WebGPU renderer

### simple64 (Archived Feb 2025)
- mupen64plus fork + ParaLLEl-RDP
- Replaced by gopher64
- Proved that integrated ParaLLEl-RDP is the right approach

---

## What We Exploit

```mermaid
graph TD
    subgraph "Their Weaknesses = Our Strengths"
        W1[No SIMD] -->|We enable| S1[2-4x RSP speedup]
        W2[Single-threaded] -->|We add workers| S2[30-50% overall speedup]
        W3[ScriptProcessorNode] -->|We use AudioWorklet| S3[Zero audio issues]
        W4[iframe-only] -->|We build React component| S4[Native SPA integration]
        W5[No social features] -->|We add clips/scores| S5[TrickBook differentiation]
        W6[Old Emscripten] -->|We upgrade| S6[Better codegen]
        W7[Main thread rendering] -->|We use OffscreenCanvas| S7[4x smoother frames]
    end
    
    style S1 fill:#00cc00,color:#000
    style S2 fill:#00cc00,color:#000
    style S3 fill:#00cc00,color:#000
    style S4 fill:#00cc00,color:#000
    style S5 fill:#00cc00,color:#000
    style S6 fill:#00cc00,color:#000
    style S7 fill:#00cc00,color:#000
```

---

## THPS Compatibility

Tony Hawk's Pro Skater 1 & 2 on N64:

| Aspect | Status |
|--------|--------|
| Microcode | Standard F3DEX2 (HLE compatible) |
| Expansion Pak | Not required |
| ROM Size | ~12MB (well within limits) |
| Known issues | THPS1 A-button bug in some mupen versions |
| Glide plugin | Best rendering option for THPS |
| Audio | Standard audio — no exotic features |

**Verdict:** THPS is in the "easy tier" for N64 emulation. Any working N64 emulator handles it. Our optimizations will make it butter-smooth.
