# Sankey Chart Playground — Design Spec

## Overview

A single-page Next.js app featuring an interactive Sankey chart with a rich playground panel for visual customization and data editing. Targets an Amplitude-quality visual experience for user journey / funnel flow data.

## Tech Stack

| Layer       | Choice                              |
|-------------|-------------------------------------|
| Framework   | Next.js 15 (App Router)             |
| React       | React 19                            |
| Charting    | Apache ECharts via `echarts-for-react` |
| Styling     | Tailwind CSS v4                     |
| UI Controls | shadcn/ui                           |
| Font        | Inter (Google Fonts)                |
| Language    | TypeScript                          |

## Architecture

```
/app
  /page.tsx              ← single-page app
  /layout.tsx            ← global styles, fonts, dark mode provider

/components
  /SankeyChart.tsx       ← ECharts wrapper, consumes config from state
  /Playground.tsx        ← control panel orchestrator (tabbed)
  /panels/
    VisualControls.tsx   ← colors, opacity, fonts, layout controls
    DataEditor.tsx       ← add/remove/rename nodes & links

/lib
  /sampleData.ts         ← user-journey sample dataset (~15 nodes, ~20 links)
  /chartConfig.ts        ← builds ECharts option from state
  /types.ts              ← TypeScript types for nodes, links, config
```

## Page Layout

Split layout — chart on the left (65%), playground panel on the right (35%).

- Header: title + dark/light mode toggle
- Chart area: responsive, fills available height
- Playground panel: tabbed (Visual / Data), scrollable
- Footer: subtle credit line

## Sample Data

E-commerce user journey funnel:

- **Nodes (~15):** Homepage, Search Results, Categories, Product Page, Reviews, Wishlist, Add to Cart, Save for Later, Remove Item, Checkout, Purchase, Abandon, Exit (from Homepage), Exit (from Product Page)
- **Links (~20):** Directional flows with realistic user counts (e.g., Homepage → Product Page: 4500, Checkout → Purchase: 1200)

## Visual Style (Amplitude-inspired)

- Soft gradient links (source color → destination color, ~40% opacity)
- Clean node rectangles with modern color palette
- Sans-serif labels (Inter font)
- Color palettes: Amplitude (default), Pastel, Neon, Monochrome, Earth
- Hover: link brightens, tooltip shows "Source → Target: N users (X%)"
- Dark mode: deep slate background, lighter node/link colors
- Smooth animations on data/config changes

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
| Animation        | Toggle         | On / Off                                             |

### Data Tab

| Control          | Type                                |
|------------------|-------------------------------------|
| Add node         | Text input + color picker           |
| Remove node      | Click node → delete button          |
| Rename node      | Inline edit on click                |
| Add link         | Select source → target + value      |
| Remove link      | Click link → delete button          |
| Edit link value  | Inline number edit                  |
| Reset to sample  | Button                              |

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
