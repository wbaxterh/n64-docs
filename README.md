# n64-docs

Documentation site for **N64.wasm** — a browser-based N64 emulator and Tony Hawk's Pro Skater modding project — published at [n64.weshuber.com](https://n64.weshuber.com).

![License: Proprietary](https://img.shields.io/badge/License-Proprietary-red)
![Docusaurus](https://img.shields.io/badge/Docusaurus-3.10.1-3ECC5F?logo=docusaurus&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-6.x-3178C6?logo=typescript&logoColor=white)

## Overview

This repo is the single source of truth for the design docs, research notes, and process documentation behind the N64.wasm project. It is a standard [Docusaurus](https://docusaurus.io/) site (docs-only mode, docs served at the site root) with Mermaid diagram support enabled.

Content is organized under `docs/` into the following sections:

| Section | Contents |
|---|---|
| **Architecture** (`docs/architecture/`) | Emulator design: overview, WASM core, rendering, audio, and threading |
| **ROM Modding** (`docs/rom-modding/`) | THPS modding pipeline: extraction, modeling, conversion, injection, and tooling |
| **Integration** (`docs/integration/`) | Embedding the emulator: Next.js integration, game library, and TrickBook ecosystem hooks |
| **Research** (`docs/research/`) | Background research: existing emulators, Rust→WASM, WASM SIMD, and WebGPU |
| **Roadmap** (`docs/roadmap.md`) | Planned milestones |
| **Changelog** (`docs/changelog.md`) | Project history |

## Getting Started

**Prerequisites:** Node.js ≥ 20 (see `engines` in `package.json`).

```bash
npm install    # install dependencies
npm start      # dev server with live reload at http://localhost:3000
npm run build  # generate static site into build/
npm run serve  # serve the production build locally
```

Run `npm run build` before shipping any change — it performs full link checking (`onBrokenLinks: 'throw'`), so broken internal links fail the build rather than reaching production.

## Scripts

| Script | Command | Purpose |
|---|---|---|
| `start` | `docusaurus start` | Local dev server with hot reload |
| `build` | `docusaurus build` | Production build with link validation |
| `serve` | `docusaurus serve` | Preview the production build locally |
| `typecheck` | `tsc` | Type-check `docusaurus.config.ts` and custom components |
| `clear` | `docusaurus clear` | Clear generated assets and caches (fixes stale-build issues) |
| `swizzle` | `docusaurus swizzle` | Eject/customize theme components |
| `deploy` | `docusaurus deploy` | Docusaurus GitHub Pages deploy — **not used**; see [Deployment](#deployment) |
| `write-translations` | `docusaurus write-translations` | Extract i18n strings (single-locale today) |
| `write-heading-ids` | `docusaurus write-heading-ids` | Add explicit heading anchors to docs |

## Deployment

Deployment is handled by `./deploy.sh`, **not** `npm run deploy`. The script:

1. Runs the production build (`npm run build`)
2. Syncs `build/` to the site's S3 bucket (`aws s3 sync --delete` — the bucket mirrors the build output exactly, so removed pages are deleted)
3. Invalidates the CloudFront distribution cache (`/*`)

Changes are live at [n64.weshuber.com](https://n64.weshuber.com) within about a minute of the invalidation. You need AWS CLI credentials with write access to the site's S3 bucket and CloudFront invalidation permissions; the specific bucket and distribution are configured in `deploy.sh`.

## Related Repositories

| Repo | Description |
|---|---|
| [n64-wasm](https://github.com/wbaxterh/n64-wasm) | The emulator core (WASM) |
| [n64-web](https://github.com/wbaxterh/n64-web) | Next.js web app that embeds the emulator |
| `n64-mods` | ROM modding scripts and tooling (local sibling repo) |

This site documents all three — architecture docs track `n64-wasm`, integration docs track `n64-web`, and the ROM modding section tracks `n64-mods`. When behavior changes in a sibling repo, update the corresponding docs section here.

## License

Copyright © Wes Huber. All rights reserved.
