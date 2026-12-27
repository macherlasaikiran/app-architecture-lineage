# App Architecture Lineage

An interactive, expandable **lineage graph** visualizing how web and mobile applications work end to end — built with **TypeScript, React, React Flow (`@xyflow/react`), and Dagre**.

## Highlights

- **Single unified expandable lineage graph:** Expand any subsystem (`User Interface` → `Web Servers` → `Apache` → `MPM Workers`, `Module Pipeline`, `C & APR Runtime`, etc.) right inside the same connected graph. Child nodes wire directly into upstream and downstream nodes via automatic edge projection and roll-up.
- **Clean, text-free lineage nodes:** Nodes stay sleek and scannable (icon + short title + inline `+N` expand badge). Clicking any node or edge opens full explanations, how-it-works notes, latencies, trade-offs, technologies, and clickable upstream/downstream lineage links in the **right-side Details Panel**.
- **Interactive lineage tracing:** Hover any node to instantly illuminate its full transitive upstream & downstream path with animated flowing packets.
- **Request simulations:** Step through or auto-play real end-to-end scenarios (*Web Load via Apache*, *Mobile Tap → Order*, *Inside a SQL Read/Write*).
- **Instant Command Search (`⌘K` / `/`):** Jump to any concept across all levels; ancestor groups auto-expand and the camera smoothly centers on it.
- **Platform filter (`All` / `Web` / `Mobile`) & depth presets (`L1` / `L2` / `All`)**, plus drag-to-arrange, auto-layout, minimap, and dark/light themes.

## Getting Started

```bash
npm install
npm run dev
```

Build for production & run strict TypeScript check:

```bash
npm run build
```

## Project Structure

- `src/types/lineage.ts` — Core TypeScript interfaces and category metadata
- `src/data/architecture.ts` — Canonical multi-level node graph, cross-level edges, and simulation scenarios
- `src/engine/lineageLayout.ts` — Visible-frontier projection, edge roll-up, BFS lineage tracing, and Dagre LR auto-layout
- `src/components/LineageNode.tsx` — Minimal icon/label/expand node component
- `src/components/GroupZoneNode.tsx` — Translucent cluster boundary with collapse chip
- `src/components/FlowEdge.tsx` — Animated lineage edge with traveling pulse packets
- `src/components/DetailsPanel.tsx` — Right-side inspector with full docs & clickable lineage hops
- `src/components/Toolbar.tsx`, `SearchPalette.tsx`, `SimulationBar.tsx` — Navigation, `⌘K` search, and simulation controls
