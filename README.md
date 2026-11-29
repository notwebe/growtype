# GrowType

A cozy Windows desktop widget where every keystroke you type across any app grows a procedural pixel-art tree on your desktop.

![GrowType species and growth stages](assets/preview.png)

## Features

- **10 Procedural Pixel-Art Species**:
  - **Emerald Oak** — sturdy dome canopy, golden acorns, and perched bluebird
  - **Sakura** — curved trunk, pastel pink blossoms, and drifting cherry petals
  - **Alpine Pine** — layered spruce boughs, snow-dusted tips, pinecones, and cardinal
  - **Autumn Maple** — fiery crimson and amber canopy with falling autumn leaves
  - **Zen Bonsai** — sculpted cloud pads on a cobalt ceramic tray
  - **Weeping Willow** — cascading jade drapes, mossy river-stone base, glowing dewdrops, and kingfisher
  - **Sunset Palm** — golden beach sand mound, curved ringed trunk, tropical fronds, and coconuts
  - **Wisteria** — ivory-lavender ceramic tray, arching dark trunk, and hanging purple-to-lilac racemes
  - **Golden Ginkgo** — slate pot, notched buttercup-gold fan leaves, and goldfinch
  - **Ancient Baobab** — savanna ochre pot, iconic bottle trunk, wide umbrella crown, and cream blooms
- **6 Continuous Growth Stages**: `Seed` → `Sprout` → `Sapling` → `Young Tree` → `Full Canopy` → `Blooming Ancient`.
- **Ambient Life & Efficient Pixel Engine**: Every keystroke emits rising pixel sparkles and gently rustles the canopy; mature trees attract flapping pixel butterflies, a perched songbird, and evening fireflies—backed by pooled pixel buffers, adaptive idle FPS, and automatic hidden-window pause.
- **Transparent Floating Desktop Widget**: Frameless corner widget (`2× / 3× / 4×`) with a compact top-anchored hover count pill (quick Pause/Resume, 10-species harvest dots, flush-bottom pot placement above the Windows taskbar clock), DPI-safe dragging, smart click-through on empty sky, milestone toasts, and a Windows System Tray menu (Growth Pace, Widget Size, Always on Top, Ghost Mode, Pause, Launch on Startup, Keystroke Hook Recovery).
- **Forest Garden, Streaks & Backups**: Harvest mature trees into a persistent twilight pixel meadow, track daily typing streaks, choose your growth pace (`1.5k` / `5k` / `10k` / `25k` default), rely on continuous atomic auto-saves (`500ms` debounce + `2000ms` max wait, `.bak` recovery, and flush on quit/sleep/shutdown), and export/import JSON backups.

## Privacy-First Design

Global typing detection runs through a small, auditable Windows `WH_KEYBOARD_LL` helper ([`native/KeyHook.cs`](native/KeyHook.cs)) compiled locally with the built-in .NET Framework compiler (`csc.exe`):

- Pure modifier keys and held-key auto-repeats are ignored in memory.
- Virtual key codes are **never** logged, stored, or transmitted — the hook writes only `"K\n"` per keydown to `stdout`.
- No typed characters, key names, or active window titles are ever read or saved.

## Quick Start (Windows)

### Requirements
- Windows 10 / 11 with built-in `.NET Framework 4.x` (`csc.exe`)
- [Node.js](https://nodejs.org/) (v20+ recommended)

### Setup & Build
```powershell
npm install
npm run build
npm run install:shortcuts
```

### Launch
- **Without a terminal**: Double-click the **GrowType** shortcut on your **Desktop** / **Start Menu**, or run `GrowType.exe` directly.
- **From a terminal**:
  ```powershell
  npm start
  ```
- **Development mode (Vite + Electron)**:
  ```powershell
  npm run dev
  ```

## Scripts & Tests

- `npm run typecheck` — TypeScript check for renderer and Electron processes
- `npm test` — Run Vitest unit tests (`src/engine/__tests__` and `electron/__tests__`)
- `npm run build` — Compile `KeyHook.exe`, generate `tray-icon.png` / `growtype.ico`, build `GrowType.exe`, Electron main/preload, and Vite renderer
- `npm run install:shortcuts` — Create Desktop and Start Menu `.lnk` shortcuts for `GrowType.exe`
