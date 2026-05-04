# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev      # Start dev server (Next.js)
npm run build    # Production build
npm run lint     # Run ESLint
```

No test suite is configured.

## Architecture

This is a **Next.js 16 + React 19** single-page app for interactively building and customizing flow charts using **ECharts 6**. All state lives in `app/page.tsx`; there is no backend.

### State & Data Flow

`app/page.tsx` owns three top-level state slices:
- `nodes: SankeyNode[]` — chart nodes
- `links: SankeyLink[]` — directed edges between nodes
- `config: ChartConfig` — all visual settings (palette, opacity, orientation, etc.)

On any change, `SankeyChart.tsx` receives updated props and calls `buildChartOption(nodes, links, config, isDark)` from `lib/chartBuilders.ts`, which returns an ECharts option object. ECharts re-renders in place.

### Chart Types

Six chart types are supported (selected via `ChartTypeSelector`): Sankey, Funnel, Chord, Graph, Sunburst, Bar. Each has its own builder function in `lib/chartBuilders.ts` that transforms the shared `nodes`/`links` data model into a type-specific ECharts config.

### Key Files

| File | Purpose |
|------|---------|
| `app/page.tsx` | Root: all state, layout, event handlers |
| `components/SankeyChart.tsx` | ECharts wrapper with zoom/pan controls |
| `components/Playground.tsx` | Tabbed sidebar (Visual Controls / Data Editor) |
| `components/panels/VisualControls.tsx` | Sliders/selects for chart appearance |
| `components/panels/DataEditor.tsx` | CRUD UI for nodes and links |
| `lib/chartBuilders.ts` | Per-chart-type ECharts option builders |
| `lib/types.ts` | `SankeyNode`, `SankeyLink`, `ChartConfig`, `ChartType` |
| `lib/palettes.ts` | 6 named color palettes |
| `lib/sampleData.ts` | Default dataset (conversation flow) |

### Styling

- **Tailwind CSS v4** with CSS variables for theming
- **shadcn/ui** (base-nova style, neutral base color) — components live in `components/ui/`
- **next-themes** for dark/light mode; dark mode is passed as a prop into chart builders

### Path Alias

`@/` maps to the repo root (configured in `tsconfig.json`).
