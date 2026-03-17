# Sankey Chart Playground — Design Spec

## Overview

A single-page Next.js app featuring an interactive Sankey chart with a rich playground panel for visual customization and data editing. Targets an Amplitude-quality visual experience for user journey / funnel flow data.

## Tech Stack

| Layer       | Choice                              |
|-------------|-------------------------------------|
| Framework   | Next.js 15 (App Router)             |
| React       | React 19                            |
| Charting    | Apache ECharts (`echarts`) with a thin custom React wrapper using `useEffect` + `useRef` (avoids `echarts-for-react` peer dep issues with React 19) |
| Styling     | Tailwind CSS v4                     |
| UI Controls | shadcn/ui (use `--tailwind-version v4` flag during init; replace `tailwindcss-animate` with v4-compatible variant if needed) |
| Font        | Inter (Google Fonts)                |
| Language    | TypeScript                          |

## Architecture

```
/app
  /page.tsx              ← single-page app ('use client')
  /layout.tsx            ← global styles, fonts, ThemeProvider (next-themes)

/components
  /SankeyChart.tsx       ← custom ECharts wrapper ('use client', useRef + useEffect)
  /Playground.tsx        ← control panel orchestrator (tabbed)
  /panels/
    VisualControls.tsx   ← colors, opacity, fonts, layout controls
    DataEditor.tsx       ← add/remove/rename nodes & links

/lib
  /sampleData.ts         ← user-journey sample dataset (14 nodes, ~20 links)
  /chartConfig.ts        ← builds ECharts option from state
  /types.ts              ← TypeScript types for nodes, links, config
  /palettes.ts           ← color palette definitions
```

### SSR Strategy

- `SankeyChart.tsx` uses `'use client'` directive and wraps ECharts initialization in `useEffect` (DOM-only)
- ECharts is imported dynamically inside `useEffect` to avoid SSR crashes (`import('echarts')`)
- No `next/dynamic` needed — the `useEffect` guard is sufficient

## Page Layout

Split layout — chart on the left (65%), playground panel on the right (35%).

- Header: title + dark/light mode toggle
- Chart area: responsive, fills available height
- Playground panel: tabbed (Visual / Data), scrollable
- Footer: subtle credit line

## Sample Data

E-commerce user journey funnel:

- **Nodes (14):** Homepage, Search Results, Categories, Product Page, Reviews, Wishlist, Add to Cart, Save for Later, Remove Item, Checkout, Purchase, Abandon, Exit (Homepage), Exit (Product Page)
- **Links (~20):** Directional flows with realistic user counts

| Source | Target | Value |
|--------|--------|-------|
| Homepage | Product Page | 4500 |
| Homepage | Search Results | 3200 |
| Homepage | Categories | 2100 |
| Homepage | Exit (Homepage) | 1200 |
| Search Results | Product Page | 2800 |
| Categories | Product Page | 1600 |
| Product Page | Add to Cart | 3200 |
| Product Page | Reviews | 1800 |
| Product Page | Wishlist | 900 |
| Product Page | Exit (Product Page) | 1500 |
| Reviews | Add to Cart | 800 |
| Wishlist | Add to Cart | 400 |
| Add to Cart | Checkout | 2800 |
| Add to Cart | Save for Later | 600 |
| Add to Cart | Remove Item | 500 |
| Save for Later | Checkout | 300 |
| Checkout | Purchase | 2200 |
| Checkout | Abandon | 900 |

## Visual Style (Amplitude-inspired)

- Soft gradient links via ECharts `lineStyle.color: 'gradient'` (source → destination color, ~40% opacity). Note: gradient direction auto-flips with orientation — this is expected behavior, no special handling needed.
- Clean node rectangles with modern color palette
- Sans-serif labels (Inter font)
- Color palettes: Amplitude (default), Pastel, Neon, Monochrome, Earth
- Hover: link brightens, tooltip shows "Source -> Target: N users (X%)"

## Dark Mode Strategy

Two systems kept in sync:

1. **Tailwind dark mode:** `next-themes` provider on `<html>` toggles the `dark` class. All UI chrome (panel, header) uses Tailwind `dark:` variants.
2. **ECharts theming:** The `chartConfig.ts` builder reads the current theme and applies matching background, label colors, and node colors to the ECharts option object. No separate ECharts theme file — just conditional config values.

The dark/light toggle in the Visual Tab controls `next-themes`'s `setTheme()`, and `chartConfig.ts` reads the current theme to keep both in sync.

## Playground Controls

### Visual Tab

| Control          | Type           | Range / Options                                      |
|------------------|----------------|------------------------------------------------------|
| Color palette    | Preset picker  | Amplitude, Pastel, Neon, Monochrome, Earth           |
| Link opacity     | Slider         | 0.1 – 1.0                                           |
| Link curvature   | Slider         | 0.0 – 1.0                                           |
| Node width       | Slider         | 10 – 60px                                           |
| Node gap         | Slider         | 5 – 50px                                            |
| Orientation      | Toggle         | Horizontal / Vertical                                |
| Label position   | Select         | Left, Right, Inside, Top                             |
| Label font size  | Slider         | 10 – 24px                                           |
| Dark / Light     | Toggle         | —                                                    |
| Animation        | Toggle         | On / Off (controls ECharts `animation` option only; CSS transitions on the panel are always on) |

### Data Tab

All node/link editing happens in the panel (not inline on the chart):

| Control          | Type                                |
|------------------|-------------------------------------|
| Add node         | Text input + color picker, "Add" button |
| Remove node      | List of nodes with delete (X) buttons. Cascade: removing a node also removes all links referencing it. |
| Rename node      | Click node name in the list → editable text input |
| Add link         | Two dropdowns (source, target) + numeric value input + "Add" button |
| Remove link      | List of links with delete (X) buttons |
| Edit link value  | Click value in the link list → editable number input |
| Reset to sample  | Button — restores default sample data |

## State Management

React `useState` + `useReducer` at page level. No external state library needed for this scope.

- `chartConfig` state: holds all visual settings
- `chartData` state: holds nodes and links arrays
- Both passed down to `SankeyChart` which builds the ECharts option via `chartConfig.ts`

## Non-Goals

- No backend / API
- No data persistence (refresh resets to defaults)
- No export/import JSON
- No code editor panel
