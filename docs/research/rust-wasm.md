---
id: rust-wasm
title: Rust + WASM Architecture
sidebar_label: Rust + WASM
sidebar_position: 5
---

# Rust + WASM Architecture

> The reference architecture for a next-generation browser emulator — learned from mass-nes.

---

## Why Study Rust Emulators?

While our Phase 1-3 approach uses the existing C/Emscripten pipeline (fork N64Wasm), the long-term ideal is a Rust-based architecture. This page documents what that looks like, based on the **mass-nes** reference implementation — the most sophisticated browser emulator ever built.

---

## mass-nes: The Gold Standard

**GitHub:** `nickmass/mass-nes` | NES emulator in Rust targeting WASM

This project demonstrates every architectural pattern we want:

```mermaid
graph TB
    subgraph "mass-nes Architecture"
        subgraph "Main Thread"
            WINIT[winit Event Loop<br/>spawn_app for WASM]
            INPUT[Input Manager<br/>gilrs + Keyboard]
            ROM_LOAD[ROM Loading<br/>fetch / File API]
        end
        
        subgraph "Machine Worker"
            CORE[NES Core<br/>Pure Rust, minimal deps]
            CPU_6502[CPU 6502<br/>Cycle-accurate]
            PPU[PPU<br/>Per-dot rendering]
            APU[APU<br/>5-channel audio]
        end
        
        subgraph "GFX Worker"
            OFF_CANVAS[OffscreenCanvas]
            WEBGL[WebGL2 Context]
            SHADERS[NTSC/CRT Filters]
        end
        
        subgraph "Audio Worklet"
            WASM_PROC[WASM AudioWorkletProcessor]
            RING_BUF[Ring Buffer<br/>SharedArrayBuffer]
            BLIP[Blip Buffer Resampler]
        end
    end
    
    WINIT --> INPUT
    INPUT -->|SharedArrayBuffer| CORE
    CORE --> CPU_6502
    CORE --> PPU
    CORE --> APU
    PPU -->|Frame Buffer| OFF_CANVAS
    APU -->|Samples| RING_BUF
    OFF_CANVAS --> WEBGL --> SHADERS
    RING_BUF --> WASM_PROC --> BLIP
    
    style CORE fill:#cc0000,color:#fff
    style OFF_CANVAS fill:#00cc00,color:#000
    style WASM_PROC fill:#6600cc,color:#fff
```

### Key Stats
- **WASM binary:** 767.7KB (incredibly compact)
- **JS glue:** 66.2KB
- **Threads:** 3 (main, machine, gfx)
- **Audio:** AudioWorklet with WASM running inside the worklet
- **Rendering:** OffscreenCanvas + WebGL2 in a worker
- **Frame pacing:** Audio-driven (AudioWorklet requests samples → drives emulation speed)

---

## The Workspace Pattern

mass-nes uses Cargo workspaces to cleanly separate concerns:

```
n64-wasm/                      (hypothetical Rust N64 emulator)
├── Cargo.toml                 (workspace root)
├── n64-core/                  (Pure emulation — no platform deps)
│   ├── src/
│   │   ├── cpu.rs             (MIPS R4300i)
│   │   ├── rsp/
│   │   │   ├── scalar.rs      (RSP scalar unit)
│   │   │   └── vector.rs      (RSP vector unit — SIMD)
│   │   ├── rdp.rs             (RDP renderer)
│   │   ├── memory.rs          (RDRAM, ROM, MMIO)
│   │   ├── audio.rs           (AI — sample generation)
│   │   └── video.rs           (VI — framebuffer output)
│   └── Cargo.toml             (deps: none or minimal)
│
├── n64-web/                   (WASM frontend — cdylib)
│   ├── src/
│   │   ├── lib.rs             (wasm_bindgen exports)
│   │   ├── app.rs             (winit event loop)
│   │   ├── gfx_worker.rs      (OffscreenCanvas rendering)
│   │   ├── emu_worker.rs      (Emulation in Web Worker)
│   │   └── audio.rs           (AudioWorklet integration)
│   └── Cargo.toml             (deps: wasm-bindgen, web-sys, winit)
│
├── n64-desktop/               (Native frontend)
│   ├── src/main.rs
│   └── Cargo.toml             (deps: winit, wgpu, cpal)
│
└── worklet/                   (AudioWorklet JS + WASM init)
    └── processor.js
```

The **n64-core** crate has zero platform dependencies. It outputs raw framebuffers and audio samples. This is testable, portable, and the same code runs in WASM and native.

---

## Threading in Rust/WASM

### Build Configuration

```toml
# .cargo/config.toml
[target.wasm32-unknown-unknown]
rustflags = [
    "-C", "target-feature=+atomics,+bulk-memory,+mutable-globals",
]

[unstable]
build-std = ["panic_abort", "std"]
```

```toml
# rust-toolchain.toml
[toolchain]
channel = "nightly"
targets = ["wasm32-unknown-unknown"]
```

### Shared Memory

```rust
// Shared state between threads via SharedArrayBuffer
use std::sync::Arc;
use std::sync::atomic::{AtomicU32, Ordering};

struct SharedState {
    frame_buffer: Vec<u16>,      // 320*240 pixels
    audio_buffer: Vec<i16>,      // Ring buffer
    input_state: AtomicU32,      // Packed button state
    write_head: AtomicU32,       // Audio ring buffer position
    frame_ready: AtomicU32,      // Signal new frame
}

// Arc<SharedState> works across Web Workers because the
// underlying memory is a SharedArrayBuffer
```

### Worker Spawning

```rust
use web_sys::{Worker, WorkerOptions, WorkerType};

fn spawn_worker(module: &JsValue, memory: &JsValue) -> Worker {
    let opts = WorkerOptions::new();
    opts.set_type(WorkerType::Module);
    
    let worker = Worker::new_with_options("./worker.js", &opts).unwrap();
    
    // Transfer WASM module + shared memory to worker
    let msg = js_sys::Array::new();
    msg.push(module);
    msg.push(memory);
    worker.post_message(&msg).unwrap();
    
    worker
}
```

---

## Audio-Driven Frame Pacing

The most elegant pattern from mass-nes — the audio system drives emulation speed:

```mermaid
sequenceDiagram
    participant HW as Audio Hardware (48kHz)
    participant AW as AudioWorklet
    participant RB as Ring Buffer
    participant EMU as Emulation Core
    
    loop Every 2.67ms (128 samples at 48kHz)
        HW->>AW: Need 128 samples
        AW->>RB: Read samples
        
        alt Buffer has enough
            RB-->>AW: Return samples
            AW-->>HW: Output audio
        else Buffer low
            RB->>EMU: Signal: need samples
            EMU->>EMU: Step N64 (generate samples)
            EMU->>RB: Write new samples
            RB-->>AW: Return samples
            AW-->>HW: Output audio
        end
    end
```

**Why this is brilliant:**
- Audio hardware has the most consistent clock in the system
- Emulation speed automatically matches audio output rate
- No manual frame timing needed (no `requestAnimationFrame` timing hacks)
- If GPU is slow, audio still plays smoothly (just frame drops)
- If CPU is fast, it doesn't run ahead and waste power

---

## gopher64: The Rust N64 Reference

gopher64 is the most mature Rust N64 emulator. Key architectural patterns worth adopting:

### RSP Vector Unit (from gopher64)

```rust
// gopher64 uses x86 SSE4.1 intrinsics directly
use std::arch::x86_64::*;

fn rsp_vmulf(vs: __m128i, vt: __m128i) -> __m128i {
    unsafe {
        let lo = _mm_mullo_epi16(vs, vt);
        let hi = _mm_mulhi_epi16(vs, vt);
        let sign = _mm_srai_epi16(lo, 15);
        let result = _mm_sub_epi16(_mm_add_epi16(hi, hi), sign);
        result
    }
}
```

For WASM, this would use `std::arch::wasm32` SIMD intrinsics:

```rust
#[cfg(target_arch = "wasm32")]
use std::arch::wasm32::*;

#[cfg(target_arch = "wasm32")]
fn rsp_vmulf(vs: v128, vt: v128) -> v128 {
    let lo = i16x8_mul(vs, vt);  // Lower 16 bits of each product
    // ... accumulator logic with WASM SIMD ...
    result
}
```

---

## Why Not Rust Right Now?

For Phase 1-3, we use the C/Emscripten path because:

1. **N64Wasm already works** — proven, MIT, just needs optimization
2. **Rewriting in Rust would take years** — N64 is far more complex than NES
3. **The SSE2 → WASM SIMD path is free** — Emscripten handles translation
4. **Risk is lower** — we can ship something fast

### When Rust Makes Sense

- **Phase 5+** — if we want to build a truly custom emulator
- **ParaLLEl-RDP in wgpu** — Rust + wgpu targets both Vulkan and WebGPU
- **Clean WASM SIMD** — Rust's `std::arch::wasm32` is more ergonomic than C intrinsics
- **Memory safety** — emulator memory handling has many subtle bugs in C

---

## The Long-Term Vision

```mermaid
timeline
    title N64.wasm Evolution
    section Phase 1-3 (2026)
        Fork N64Wasm (C/Emscripten) : Enable SIMD, threading
        : AudioWorklet, OffscreenCanvas
        : React component, social features
    section Phase 4 (2027)
        WebGPU ParaLLEl-RDP : Port ~30 shaders to WGSL
        : Bitexact rendering in browser
    section Phase 5 (Future)
        Rust Rewrite : gopher64-inspired core
        : wgpu for unified GPU backend
        : Native + WASM from one codebase
```

The Rust rewrite is the endgame — a single codebase that produces:
- A desktop app (via wgpu/Vulkan)
- A browser app (via wgpu/WebGPU + WASM)
- A mobile app (via wgpu/Metal/Vulkan)

All with the same accuracy, the same code, the same features.
