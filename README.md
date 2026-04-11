# Dali 3D - 大理·风花雪月

A browser-based first-person 3D experience recreating Dali, Yunnan. Built with Three.js and Vite.

## Features

- **Erhai Lake** - Reflective water surface with real-time sun reflection
- **Dali Old Town** - Procedural Bai-minority style architecture with white walls, gray tile roofs, red doors, latticed windows, and flower wall paintings
- **Three Pagodas** - Chongsheng Temple pagodas with gold spires and reflection pond
- **Cangshan Mountain** - Snow-capped peaks with drifting clouds and mist
- **Day/Night Cycle** - Full sun arc based on Dali latitude (25.6N), moon, stars, dawn/dusk transitions
- **Ambient Sound** - Procedural wind and bird sounds
- **First-Person Controls** - WASD + mouse with terrain following

## Screenshots

> Coming soon

## Quick Start

```bash
# Install dependencies
bun install

# Start dev server
bun run dev
```

Open `http://localhost:5173` in your browser. Click "进入大理" to enter first-person mode.

## Controls

| Key | Action |
|-----|--------|
| W/A/S/D | Move |
| Mouse | Look around |
| Shift | Sprint |
| ESC | Pause / Release mouse |

## Tech Stack

- [Three.js](https://threejs.org/) 0.183 - 3D rendering, Water/Sky addons, PointerLockControls
- [Vite](https://vitejs.dev/) 7 - Dev server & bundler
- [Howler.js](https://howlerjs.com/) 2 - Audio
- All geometry is procedural - no external 3D models needed

## Project Structure

```
src/
  main.js              # Entry: renderer, scene, game loop, HUD
  style.css            # Fullscreen canvas + UI overlay
  world/
    terrain.js         # Procedural heightmap + vertex coloring
    water.js           # Erhai Lake (Water addon)
    sky.js             # Sky + day/night cycle + moon + stars
    vegetation.js      # InstancedMesh pine & willow trees
  landmarks/
    three-pagodas.js   # Procedural pagodas
    old-town.js        # Procedural Bai-style town
  player/
    controls.js        # PointerLockControls + WASD
  audio/
    ambient.js         # Procedural wind & bird sounds
    spatial.js         # Three.js PositionalAudio
```

## License

MIT
