# GrowType

GrowType is a Windows desktop widget. It grows a pixel-art tree on your desktop as you type in any application.

![GrowType species and growth stages](assets/preview.png)

## Features

### 10 Tree Species
- **Emerald Oak**: Wide dome canopy, golden acorns, and a bluebird.
- **Sakura**: Curved trunk, pink blossoms, and falling petals.
- **Alpine Pine**: Layered spruce boughs, snow tips, pinecones, and a cardinal.
- **Autumn Maple**: Red and orange canopy with falling autumn leaves.
- **Zen Bonsai**: Flat leaf pads in a blue ceramic tray.
- **Weeping Willow**: Hanging green branches, mossy stones, dewdrops, and a kingfisher.
- **Sunset Palm**: Curved ringed trunk, sand mound, palm fronds, and coconuts.
- **Wisteria**: Curved dark trunk, hanging purple flowers, and a light ceramic tray.
- **Golden Ginkgo**: Slate pot, yellow fan leaves, and a goldfinch.
- **Ancient Baobab**: Wide bottle trunk, flat savanna crown, and cream flowers.

### Growth and Ambient Life
- Each tree grows through 6 stages: `Seed`, `Sprout`, `Sapling`, `Young Tree`, `Full Canopy`, and `Blooming Ancient`.
- Each keystroke shows rising sparkles and moves the leaves.
- Mature trees show butterflies, a songbird, and evening fireflies.
- The pixel engine reuses memory buffers, lowers the frame rate when idle, and pauses when hidden.

### Floating Desktop Widget
- The widget uses a transparent frameless window with `2×`, `3×`, and `4×` scales.
- The pot sits at the bottom edge so you can place the tree above the Windows clock.
- Move the pointer over the tree to show a small count bar above the canopy.
- The count bar includes a Pause/Resume button, a Forest Garden button, and 10 species dots when the tree matures.
- Empty transparent areas pass mouse clicks to windows behind the widget.
- Drag the tree across high-DPI displays without resizing the window.
- Use the Windows system tray menu to change growth pace, size, Always on Top, Ghost Mode, Pause, startup launch, and hook recovery.

### Forest Garden, Streaks, and Backups
- Harvest mature trees into a saved pixel meadow in the Forest Garden window.
- Track daily keystrokes, lifetime keystrokes, trees grown, and consecutive active days.
- Select a growth pace of `1.5k`, `5k`, `10k`, or `25k` keystrokes (`25k` is the default).
- GrowType saves progress automatically (`500ms` idle delay, `2000ms` maximum wait, `.bak` backup recovery, and flush on quit, sleep, or shutdown).
- Export and import your progress as a JSON backup file.

## Privacy Design

GrowType detects global keystrokes through a small C# helper ([`native/KeyHook.cs`](native/KeyHook.cs)). The build compiles this helper locally with the built-in Windows `.NET Framework` compiler (`csc.exe`) using `WH_KEYBOARD_LL`.

- The helper ignores modifier keys and held-key repeats in memory.
- The helper does not log, store, or send virtual key codes.
- The helper writes only `"K\n"` to `stdout` for each keydown event.
- GrowType never reads or saves typed characters, key names, or window titles.

## Quick Start (Windows)

### Requirements
- Windows 10 or Windows 11 with built-in `.NET Framework 4.x` (`csc.exe`).
- [Node.js](https://nodejs.org/) (v20 or newer).

### Setup and Build
1. Install the dependencies:
   ```powershell
   npm install
   ```
2. Build the application and native helpers:
   ```powershell
   npm run build
   ```
3. Create Desktop and Start Menu shortcuts:
   ```powershell
   npm run install:shortcuts
   ```

### Launch
- **Without a terminal**: Double-click the **GrowType** shortcut on your Desktop or Start Menu, or run `GrowType.exe`.
- **From a terminal**: Run `npm start`.
- **Development mode**: Run `npm run dev` to start Vite and Electron.

## Scripts and Tests

- `npm run typecheck`: Check TypeScript types for the renderer and Electron processes.
- `npm test`: Run Vitest unit tests in `src/engine/__tests__` and `electron/__tests__`.
- `npm run build`: Compile `KeyHook.exe` and `GrowType.exe`, generate `tray-icon.png` and `growtype.ico`, and build Electron and Vite outputs.
- `npm run install:shortcuts`: Create Desktop and Start Menu `.lnk` shortcuts for `GrowType.exe`.
