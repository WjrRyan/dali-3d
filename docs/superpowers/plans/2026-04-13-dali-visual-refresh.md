# Dali Visual Refresh Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Make the Dali 3D scene feel more premium and distinctly local through camera framing, UI polish, and landmark-specific environmental detail.

**Architecture:** Keep the current module boundaries and implement the upgrade as focused improvements inside the existing scene, landmark, and UI files. Reuse Three.js primitives and current render flow so the project stays lightweight and reversible.

**Tech Stack:** Vite, Three.js, CSS

---

### Task 1: Reframe the opening experience

**Files:**
- Modify: `src/main.js`
- Modify: `src/style.css`
- Modify: `index.html`
- Test: `npm run build`

- [ ] Update the default orbit camera position/target and the first-person spawn framing so the opening shot shows Erhai, Cangshan, and architecture together.
- [ ] Expand the welcome overlay markup with stronger text hierarchy and a supporting poetic/location line.
- [ ] Restyle the overlay into a poster-like composition with layered panels, better typography, and clearer controls.
- [ ] Run `npm run build` and confirm the app still bundles.

### Task 2: Add Dali-specific environmental cues

**Files:**
- Modify: `src/world/terrain.js`
- Modify: `src/world/vegetation.js`
- Modify: `src/world/water.js`
- Test: `npm run build`

- [ ] Tune terrain and shoreline colors toward Erhai turquoise, cultivated foothills, and brighter Cangshan snow.
- [ ] Add lightweight shoreline and field details using generated geometry so the lake edge feels inhabited.
- [ ] Adjust water color/distortion values for a cleaner, more characteristic Erhai surface.
- [ ] Run `npm run build` and confirm no rendering module breaks.

### Task 3: Strengthen landmark identity

**Files:**
- Modify: `src/landmarks/old-town.js`
- Modify: `src/landmarks/three-pagodas.js`
- Test: `npm run build`

- [ ] Add a more recognizable Old Town entrance language with gate/screen-wall/plaza cues.
- [ ] Add more small-scale street props so Old Town reads less like repeated blocks.
- [ ] Expand the Three Pagodas forecourt with terraces, paths, and framing elements that improve silhouette and approach.
- [ ] Run `npm run build` and confirm the new geometry compiles cleanly.

### Task 4: Turn the HUD into a guide layer

**Files:**
- Modify: `src/main.js`
- Modify: `src/style.css`
- Modify: `index.html`
- Test: `npm run build`

- [ ] Add a short location-specific line to the HUD data flow.
- [ ] Restyle the HUD and minimap so they feel like a travel guide overlay instead of a debug panel.
- [ ] Keep the interaction model unchanged: hidden before entry, visible in first-person mode, hidden again on unlock.
- [ ] Run `npm run build` and confirm the overlay logic still works.

### Task 5: Final verification

**Files:**
- Test: `npm run build`

- [ ] Run `npm run build`.
- [ ] Review the changed files for consistency and keep the diff scoped to visual/cultural upgrades.
- [ ] Summarize any residual limitations honestly, especially places where the scene is still stylized rather than historically exact.
