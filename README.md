# SystemDesignSimulation

Interactive **System Design, DSA & AI/ML Architecture Platform** built on React, TypeScript, Vite & Tailwind CSS with **242 standalone animated SVG logo cards** (including **19 official brand logos**).

## Highlights
- **242 Spec-Compliant Animated SVGs** (`app/public/svgs/` + `manifest.json` + `ai_system_design_individual_svgs.zip`):
  - **54** System Design nodes (`EXECUTABLE`)
  - **20** DSA nodes (`EXECUTABLE`)
  - **168** Data / ML / DL / GenAI / RAG / CV / NLP / TS-RL / MLOps nodes (`DESIGN_ONLY`)
  - Exact `viewBox="0 0 240 160"` with handles at `(9, 76)` & `(231, 76)`
  - Pure CSS `@keyframes` with live `data-state="active | off | error"` (pauses cleanly on `off`, red highlight on `error`)
  - Zero global ID or `@keyframes` collisions (2,007 unique IDs, 1,452 unique keyframes)
- **Infinite Architecture Canvas** (`app/src/components/DiagramCanvas.tsx`) with drag, resize, connect, comments, flows, and undo/redo
- **242-Node Searchable Palette** (`app/src/components/ComponentLibraryDrawer.tsx`) with group/mode filters and global state controls
- **Live Graph Validator** (`app/src/data/svgRegistry.ts`) checking typed port compatibility and DAG cycles
- **Object Inspector & Deterministic Micro-Simulator** (`app/src/components/ObjectInspector.tsx`) with live `ACTIVE / OFF / ERROR` toggles

## Quick Start
```bash
cd app
npm install
npm run dev
```

Build for production:
```bash
cd app
npm run build
```
