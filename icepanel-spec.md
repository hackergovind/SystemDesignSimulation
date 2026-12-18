# IcePanel C4 Diagram Editor Clone Specification

Observed from authenticated `https://app.icepanel.io/landscapes/AvdToy1z5igKaaojKZi7/versions/latest/diagrams/editor` ("Context Diagram | Blogwoman landscape | IcePanel App").

## 1. Visual Design System & Colors
- **Theme**: Dark mode (`#1f2121` canvas background) with a subtle `13px x 13px` repeating dot grid.
- **Neutral `rock` Palette**:
  - `rock-0`: `#ffffff`
  - `rock-50`: `#f5f6f6`
  - `rock-100`: `#e5e7e8`
  - `rock-150`: `#dadddd`
  - `rock-200`: `#cfd2d2`
  - `rock-300`: `#adb3b3`
  - `rock-400`: `#838a8d`
  - `rock-500`: `#595f61`
  - `rock-600`: `#4c5152`
  - `rock-700`: `#434647`
  - `rock-750`: `#393b3c` (floating pill border)
  - `rock-800`: `#323435` (secondary button surface: Flows, Drafts)
  - `rock-900`: `#1f2121` (main canvas background)
  - `rock-925`: `#161717` (floating pill/panel surface at 90% opacity + `backdrop-blur-[4px]`)
  - `rock-950`: `#0c0d0d`
- **Accents**:
  - Cyan: `#73e5f6` (`cyan-300`), `#27cde9` (`cyan-400`), `#0bb0cf` (`cyan-500`) — Trial bar & Prompt sparkle icon
  - Emerald: `#00d492` (`emerald-400`), `#00bc7d` (`emerald-500`) — Checklist completion & progress bar
  - Blue: `#2b7fff` (`blue-500`) — User avatar badge (`K`)
- **Typography**: System sans-serif (`14px` medium for UI controls, `12px` for zoom/subtext), monospace for shortcuts (`Ctrl+K`).

## 2. Layout & Floating Chrome (Over Full-Viewport Interactive Canvas)
1. **Top-Left Floating Navigation Pill** (`left: 8px, top: 8px`, `height: 44px`):
   - Home icon button (switches to Landscape Overview view)
   - Back / Forward history buttons
   - Vertical divider
   - `Diagrams` dropdown (Context diagrams, App diagrams, Component diagrams, Recents)
   - Vertical divider
   - `Context Diagram` button with isometric stacked-layers icon (opens diagram metadata popover: Level 1 - Context diagram, editable name, Belongs to Default domain, description)
   - Standalone `Drafts` pill beside it (branch icon + `Drafts` + caret)
2. **Secondary Action Bar** (`left: 8px, top: 62px`, `height: 32px`):
   - `Flows` dropdown (list of flows + `+ New flow`)
   - `Filter` popover button (Search + Tags, Technology, Status, Teams filters)
3. **Top-Right Floating Appbar Pill** (`right: 8px, top: 8px`, `height: 44px`):
   - `Trial: 7 days` with 4px cyan progress bar underneath
   - `Ctrl+K` Search button (opens Global Search modal)
   - Comments counter (`0`)
   - `?` Help menu (Docs, Getting started, Keyboard shortcuts, etc.)
   - User Avatar (`K` in blue circle with green online dot)
   - `Share` + `Export` (JSON / SVG / PNG) split button group
4. **Bottom-Left Zoom Controls** (`left: 8px, bottom: 8px`):
   - `-` Zoom Out, `100%` tabular percentage, `+` Zoom In, divider, Fit/Reset expand button
5. **Bottom-Center Editor Toolbar** (`bottom: 8px`, centered):
   - `+ Add` primary high-contrast white button (`#ffffff` bg, `#000000` text) — opens Add Object menu:
     - Level 1: `Person`, `Bot`, `System`, `Group`
     - Level 2: `Web App`, `API`, `Database`, `Bucket`, `App`
     - Level 3: `Controller`, `Library`, `Event`, `UI View`, `Client`
   - `Prompt` AI button with cyan sparkle icon (opens quick AI diagram generator/assistant prompt bar)
   - Divider + `Comment` pin button with caret
6. **Right Floating Panel — Getting Started Checklist** (collapsible, `340px` wide):
   - `"Get started, Kecome"` + progress bar (`1/6` -> updates dynamically as user adds objects, connections, zooms, etc.!)
   - 6 steps: Create your first diagram (done), Create your first object, Create your first connection, Zoom into an object, Add details to an object, Connect MCP.
7. **Empty-State Helper**:
   - Centered translucent card (`Double click anywhere to add an object` with `+` icon), automatically hidden once objects exist on the canvas.

## 3. Core Interactive Capabilities
- **Interactive C4 Canvas**:
  - Pan (drag background or space+drag) & Zoom (wheel or bottom-left controls, 25%–200%).
  - Double-click anywhere on canvas OR click `+ Add` to place C4 objects (`Person`, `Bot`, `System`, `Group`, `Web App`, `API`, `Database`, `Bucket`, `App`, `Controller`, `Library`, `Event`, `UI View`, `Client`).
  - Drag nodes to reposition, resize `Group` boundaries, connect nodes via port handles to create labeled directional connections/arrows, and place canvas comments.
- **Right-Side Object Inspector** (opens when selecting any node or connection):
  - Tabs: `Details`, `Connections`, `Diagrams`, `Tags`, `Technology`.
  - Edit name, description, C4 type/level, status, technology tags, and team ownership.
- **Multi-Diagram & Landscape Overview**:
  - Clicking Home opens the `Blogwoman` Landscape Overview with the 12-item left sidebar (`Overview`, `Diagrams`, `Model objects`, `Model viewer`, `Model connections`, `Flows`, `Dependencies`, `Drafts`, `Decision records`, `Ownership teams`, `Technologies`, `History`), plus quick-create and sample template loader.
  - Persistent state in `localStorage` so changes survive reloads, plus a "Load Sample C4 Architecture" option.
