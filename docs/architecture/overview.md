---
id: overview
title: System Architecture
sidebar_label: Overview
sidebar_position: 1
---

# System Architecture

> Fork. Modernize. Wrap. Differentiate.

The strategy is NOT to write a new N64 emulator core from scratch. It's to take the best existing MIT-licensed core (N64Wasm) and surround it with modern web architecture that nobody else has built.

---

## High-Level Architecture

```mermaid
graph TB
    subgraph "Browser Main Thread"
        UI[React Shell<br/>Next.js App]
        INPUT[Input Manager<br/>Keyboard + Gamepad + Touch]
        MEDIA[Media Pipeline<br/>captureStream + MediaRecorder]
    end

    subgraph "Emulation Worker (Web Worker #1)"
        CPU[MIPS R4300i CPU<br/>Cached Interpreter]
        RSP[RSP Vector Unit<br/>WASM SIMD 128-bit]
        RDP[RDP Rasterizer<br/>HLE Graphics Pipeline]
        MEM[Memory Bus<br/>RDRAM + ROM + SRAM]
    end

    subgraph "GFX Worker (Web Worker #2)"
        CANVAS[OffscreenCanvas]
        GL[WebGL2 Context]
        SHADER[Post-Processing<br/>CRT / HD / Upscale]
    end

    subgraph "Audio Thread (AudioWorklet)"
        RING[Ring Buffer<br/>SharedArrayBuffer]
        PROC[AudioWorkletProcessor]
        OUT[AudioContext.destination]
    end

    UI --> INPUT
    INPUT -->|SharedArrayBuffer| CPU
    CPU --> RSP
    CPU --> RDP
    RDP -->|Frame Buffer| CANVAS
    CANVAS --> GL
    GL --> SHADER
    RSP -->|Audio Samples| RING
    RING --> PROC
    PROC --> OUT
    MEDIA --> CANVAS
    
    style CPU fill:#cc0000,color:#fff
    style RSP fill:#0066ff,color:#fff
    style RING fill:#6600cc,color:#fff
    style CANVAS fill:#00cc00,color:#000
```

---

## Thread Model

The N64 has 3 processors that operate in parallel on real hardware. We mirror this with Web Workers:

| Thread | Responsibility | Communication |
|--------|---------------|---------------|
| **Main** | React UI, input polling, ROM loading | postMessage + SharedArrayBuffer |
| **Emulation Worker** | CPU + RSP + RDP emulation loop | SharedArrayBuffer for frame/audio |
| **GFX Worker** | OffscreenCanvas rendering + shaders | transferControlToOffscreen() |
| **Audio Worklet** | Sample output, frame pacing | SharedArrayBuffer ring buffer |

### Why This Matters

Current browser emulators run **everything on the main thread**:
- Input handling competes with emulation for CPU time
- Rendering blocks the next emulation step
- Audio processing causes frame drops
- UI becomes unresponsive during heavy scenes

Our architecture ensures:
- **Input is never blocked** — main thread is free to poll at 1000Hz
- **Audio never crackles** — dedicated thread with deterministic timing
- **Rendering is decoupled** — can drop frames gracefully without affecting emulation
- **UI stays responsive** — React state updates never compete with MIPS instructions

---

## Memory Architecture

```mermaid
graph LR
    subgraph "SharedArrayBuffer (512MB)"
        WASM[WASM Linear Memory]
        RDRAM[RDRAM<br/>4-8MB]
        ROM[ROM Space<br/>up to 64MB]
        FB[Frame Buffer<br/>320x240 RGBA]
        AUDIO[Audio Ring Buffer<br/>4096 samples]
        INPUT_BUF[Input State<br/>64 bytes]
        SAVE[Save RAM<br/>up to 128KB]
    end
    
    CPU_T[CPU Thread] --> RDRAM
    CPU_T --> ROM
    RSP_T[RSP Thread] --> RDRAM
    RSP_T --> AUDIO
    GFX_T[GFX Thread] --> FB
    AUDIO_T[Audio Thread] --> AUDIO
    MAIN_T[Main Thread] --> INPUT_BUF
    
    style WASM fill:#1a1a2e,color:#00ff41
```

All threads share a single `SharedArrayBuffer` backing the WASM linear memory. Synchronization uses `Atomics.wait()` / `Atomics.notify()` for producer-consumer patterns.

---

## Build Pipeline

```mermaid
graph LR
    SRC[N64Wasm Fork<br/>C/C++ Source] --> EMC[Emscripten 3.x]
    EMC -->|"-msimd128<br/>-pthread<br/>-O3 -flto"| WASM[n64.wasm<br/>~3MB]
    EMC --> JS[n64.js<br/>Glue Code]
    EMC --> WORKER[n64.worker.js<br/>Thread Support]
    
    WASM --> NPM[npm Package<br/>@trickbook/n64-wasm]
    JS --> NPM
    WORKER --> NPM
    
    NPM --> NEXT[NextJS App<br/>n64.weshuber.com]
    NPM --> TB[TrickBook Website<br/>thetrickbook.com/play]
    
    style EMC fill:#ffcc00,color:#000
    style NPM fill:#cc0000,color:#fff
```

---

## Key Design Decisions

### 1. Fork N64Wasm, Not EmulatorJS

| | N64Wasm | EmulatorJS |
|--|---------|-----------|
| License | **MIT** | GPL-3.0 |
| Focus | N64-only (optimized) | Multi-system (bloated) |
| Architecture | Standalone WASM | RetroArch wrapper |
| Integration | Simple, hackable | iframe-mandatory |
| Graphics | ParaLLEl core + Glide | Same cores, more overhead |

### 2. AudioWorklet Over ScriptProcessorNode

`ScriptProcessorNode` runs on the main thread with unpredictable timing — the #1 cause of audio issues in every browser emulator. `AudioWorklet` runs on a dedicated OS-level audio thread with sample-accurate timing.

### 3. OffscreenCanvas for Rendering

Moving WebGL to a Web Worker via `transferControlToOffscreen()` means:
- Main thread never touches pixel data
- Frame delivery is 4x more consistent
- GPU operations don't block input handling

### 4. OPFS Over IndexedDB for Saves

Origin Private File System is 3-4x faster than IndexedDB for binary data (90ms vs 850ms for 100MB). Critical for save states which can be several MB.
