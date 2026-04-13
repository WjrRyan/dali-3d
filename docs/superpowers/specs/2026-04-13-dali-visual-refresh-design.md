# Dali Visual Refresh Design

## Goal

Lift `dali-3d` from a functional Three.js prototype into a recognizable Dali experience by improving first-view composition, overlay art direction, and landmark-specific scene detail without adding external 3D assets.

## Constraints

- Keep the current Vite + Three.js structure.
- Do not add new runtime dependencies.
- Preserve current first-person exploration flow and day/night loop.
- Prefer programmatic geometry, materials, and CSS over imported assets.

## Current Gaps

- The welcome screen composition does not show a compelling Dali vista.
- The HUD looks like a technical overlay instead of a curated travel guide.
- Old Town and Three Pagodas read as generic procedural landmarks from medium distance.
- The Erhai shoreline lacks transitional details that make the world feel local and lived-in.

## Design Direction

Create a “poetic travel-poster” presentation:

- First view should frame Cangshan, Erhai, and a meaningful cultural silhouette.
- UI should use restrained editorial typography, indigo-and-parchment tones, and short location copy.
- The world should gain recognizable Dali cues: ceremonial gates, screen walls, lakeside reeds, flower fields, stepped courtyards, and more intentional paths.

## Scene Changes

### 1. Opening Composition

- Reposition the initial orbit camera to overlook Erhai with mountains and architecture in view.
- Add a warm atmospheric gradient treatment through fog/exposure tuning.
- Introduce a layered welcome panel with stronger hierarchy and a small poetic line.

### 2. Erhai Edge

- Add shoreline clusters using simple meshes: reeds, low flower fields, and a pier/lookout rhythm.
- Tune water and surrounding ground colors to better reflect Erhai’s turquoise-silver palette.

### 3. Dali Old Town

- Strengthen the city entrance with a gate/arch and a Bai-style screen wall.
- Add more street rhythm through banners, lantern lines, planter/flower moments, and plaza detail.

### 4. Three Pagodas Precinct

- Expand the temple forecourt with stepped stone terraces, axis paths, incense/plaza markers, and framing walls.
- Make the composition feel intentional from far away, not just three towers on a slab.

### 5. HUD / Guide Layer

- Replace the bare location/time overlay with a guide-card treatment.
- Add a short rotating line tied to key locations to reinforce place identity.
- Restyle the minimap as a crafted navigation artifact instead of a debug box.

## Verification

- `npm run build` must pass.
- The app must still load into the welcome view and enter first-person mode.
- Old Town, Three Pagodas, and Erhai should be more visually distinct in screenshots and from the initial camera view.
