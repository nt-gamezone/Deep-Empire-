# DEEP EMPIRE — 3D Island Strategy Prototype

A mobile-friendly browser game prototype based on the supplied DEEP EMPIRE visual portfolio.

## Included
- Real-time 3D island scene with ocean, beach, hills, trees, rocks, lighting and shadows
- Orbit camera: drag to rotate, scroll/pinch to zoom
- Build placement: Town Hall, Residence, Lumber Mill, Steel Works, Naval Port and Airbase
- Resource economy with gold, wood, steel and energy
- Military deployment: patrol boat, frigate, fighter jet and tank (prototype 3D models)
- Research menu, world intelligence panel, day/night toggle, raid expedition and mission updates
- Responsive mobile interface

## Run locally
This project uses ES modules and Three.js from a CDN. It must be served over HTTP (opening `index.html` directly may block modules).

### Option A — Python
```bash
python -m http.server 8000
```
Open `http://localhost:8000` in a browser.

### Option B — Node.js
```bash
npx serve .
```

## Publish with GitHub Pages
1. Create a GitHub repository.
2. Upload the contents of this folder (keep `index.html`, `style.css`, and `src/` at the repository root).
3. Open **Settings → Pages**.
4. Choose **Deploy from a branch**, select `main` and `/ (root)`, then Save.
5. Open the published Pages URL on Android Chrome.

## Important technical notes
- This is a playable vertical-slice prototype, not a finished AAA game.
- Three.js is loaded from jsDelivr CDN, so an internet connection is required on first load and during play.
- Art is made from procedural 3D geometry; no licensed external game assets are included.
- Combat, diplomacy, save/load, multiplayer, AI opponents, detailed pathfinding, and native Android packaging are not yet implemented. The current raid button is a mission/event prototype, not a full battle simulation.
- For a production Android game, a later phase should add optimized GLTF models, sound, persistent saves, pathfinding, AI, battle simulation, performance profiling and Android packaging (e.g. Capacitor or a native game engine).
