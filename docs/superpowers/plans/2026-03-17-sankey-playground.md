# Sankey Chart Playground Implementation Plan

> **For agentic workers:** REQUIRED: Use superpowers:subagent-driven-development (if subagents available) or superpowers:executing-plans to implement this plan. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a Next.js single-page app with an interactive Sankey chart (Apache ECharts) and a playground panel for visual customization and data editing.

**Architecture:** Single-page `'use client'` app with state at page level. ECharts wrapped in a custom React component using `useRef`/`useEffect` with dynamic import. Playground panel uses shadcn/ui controls in a tabbed layout. Dark mode via `next-themes` synced with ECharts config.

**Tech Stack:** Next.js 15, React 19, Apache ECharts, Tailwind CSS v4, shadcn/ui, next-themes, TypeScript

---

## File Structure

```
/app
  layout.tsx            ← root layout: Inter font, ThemeProvider, global styles
  page.tsx              ← main page: state management, split layout

/components
  SankeyChart.tsx       ← ECharts wrapper: useRef + useEffect, dynamic import
  Playground.tsx        ← tabbed panel: Visual / Data tabs
  ThemeToggle.tsx       ← dark/light mode toggle button
  panels/
    VisualControls.tsx  ← sliders, selects, toggles for chart appearance
    DataEditor.tsx      ← node list, link list, add/remove/rename controls

/lib
  types.ts              ← SankeyNode, SankeyLink, ChartConfig types
  sampleData.ts         ← default 14-node, 18-link e-commerce dataset
  palettes.ts           ← 5 color palette definitions
  chartConfig.ts        ← builds ECharts option object from state + theme
```

---

## Chunk 1: Project Scaffolding & Core Types

### Task 1: Scaffold Next.js project

**Files:**
- Create: entire project via `create-next-app`

- [ ] **Step 1: Create Next.js app**

```bash
cd /Users/varunkelkar/Desktop/ai/sankey
npx create-next-app@latest . --typescript --tailwind --eslint --app --src=no --import-alias="@/*" --use-npm
```

Select defaults: no `src/` directory, app router, Tailwind CSS.

- [ ] **Step 2: Install dependencies**

```bash
npm install echarts next-themes
```

- [ ] **Step 3: Initialize shadcn/ui**

```bash
npx shadcn@latest init --tailwind-version v4
```

When prompted, select: New York style, Zinc base color, CSS variables.

- [ ] **Step 4: Add required shadcn components**

```bash
npx shadcn@latest add slider select tabs button input label toggle-group popover
```

- [ ] **Step 5: Verify dev server starts**

```bash
npm run dev
```

Expected: Server starts on localhost:3000, no errors.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "chore: scaffold Next.js 15 app with ECharts, shadcn/ui, next-themes"
```

---

### Task 2: Define types, sample data, and palettes

**Files:**
- Create: `lib/types.ts`
- Create: `lib/sampleData.ts`
- Create: `lib/palettes.ts`

- [ ] **Step 1: Create types**

Create `lib/types.ts`:

```typescript
export interface SankeyNode {
  name: string;
  itemStyle?: {
    color?: string;
  };
}

export interface SankeyLink {
  source: string;
  target: string;
  value: number;
}

export interface ChartConfig {
  palette: string;
  linkOpacity: number;
  linkCurvature: number;
  nodeWidth: number;
  nodeGap: number;
  orientation: "horizontal" | "vertical";
  labelPosition: "left" | "right" | "inside" | "top";
  labelFontSize: number;
  animation: boolean;
}

export const DEFAULT_CONFIG: ChartConfig = {
  palette: "amplitude",
  linkOpacity: 0.4,
  linkCurvature: 0.5,
  nodeWidth: 20,
  nodeGap: 12,
  orientation: "horizontal",
  labelPosition: "right",
  labelFontSize: 12,
  animation: true,
};
```

- [ ] **Step 2: Create palettes**

Create `lib/palettes.ts`:

```typescript
export const PALETTES: Record<string, string[]> = {
  amplitude: [
    "#6C5CE7", "#0984E3", "#00CEC9", "#55EFC4", "#FDCB6E",
    "#E17055", "#D63031", "#E84393", "#A29BFE", "#74B9FF",
    "#81ECEC", "#FFEAA7", "#FAB1A0", "#FD79A8",
  ],
  pastel: [
    "#FFB3BA", "#FFDFBA", "#FFFFBA", "#BAFFC9", "#BAE1FF",
    "#E8BAFF", "#FFB3E6", "#B3FFB3", "#B3D9FF", "#FFD9B3",
    "#D9B3FF", "#B3FFD9", "#FFB3B3", "#B3FFFF",
  ],
  neon: [
    "#FF006E", "#FB5607", "#FFBE0B", "#8338EC", "#3A86FF",
    "#06D6A0", "#EF476F", "#FFD166", "#26547C", "#FF6B6B",
    "#4ECDC4", "#45B7D1", "#96CEB4", "#FFEEAD",
  ],
  monochrome: [
    "#1A1A2E", "#16213E", "#0F3460", "#533483", "#4A347F",
    "#3B1F6E", "#6A5ACD", "#7B68EE", "#9370DB", "#8A2BE2",
    "#9400D3", "#BA55D3", "#DA70D6", "#EE82EE",
  ],
  earth: [
    "#5D4037", "#6D4C41", "#795548", "#8D6E63", "#A1887F",
    "#4E342E", "#3E2723", "#D7CCC8", "#BCAAA4", "#8B4513",
    "#A0522D", "#CD853F", "#DEB887", "#D2B48C",
  ],
};

export const PALETTE_NAMES = Object.keys(PALETTES) as Array<keyof typeof PALETTES>;
```

- [ ] **Step 3: Create sample data**

Create `lib/sampleData.ts`:

```typescript
import { SankeyNode, SankeyLink } from "./types";
import { PALETTES } from "./palettes";

export function createSampleNodes(palette: string): SankeyNode[] {
  const colors = PALETTES[palette] || PALETTES.amplitude;
  const names = [
    "Homepage",
    "Search Results",
    "Categories",
    "Product Page",
    "Reviews",
    "Wishlist",
    "Add to Cart",
    "Save for Later",
    "Remove Item",
    "Checkout",
    "Purchase",
    "Abandon",
    "Exit (Homepage)",
    "Exit (Product Page)",
  ];
  return names.map((name, i) => ({
    name,
    itemStyle: { color: colors[i % colors.length] },
  }));
}

export const SAMPLE_LINKS: SankeyLink[] = [
  { source: "Homepage", target: "Product Page", value: 4500 },
  { source: "Homepage", target: "Search Results", value: 3200 },
  { source: "Homepage", target: "Categories", value: 2100 },
  { source: "Homepage", target: "Exit (Homepage)", value: 1200 },
  { source: "Search Results", target: "Product Page", value: 2800 },
  { source: "Categories", target: "Product Page", value: 1600 },
  { source: "Product Page", target: "Add to Cart", value: 3200 },
  { source: "Product Page", target: "Reviews", value: 1800 },
  { source: "Product Page", target: "Wishlist", value: 900 },
  { source: "Product Page", target: "Exit (Product Page)", value: 1500 },
  { source: "Reviews", target: "Add to Cart", value: 800 },
  { source: "Wishlist", target: "Add to Cart", value: 400 },
  { source: "Add to Cart", target: "Checkout", value: 2800 },
  { source: "Add to Cart", target: "Save for Later", value: 600 },
  { source: "Add to Cart", target: "Remove Item", value: 500 },
  { source: "Save for Later", target: "Checkout", value: 300 },
  { source: "Checkout", target: "Purchase", value: 2200 },
  { source: "Checkout", target: "Abandon", value: 900 },
];
```

- [ ] **Step 4: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: No errors.

- [ ] **Step 5: Commit**

```bash
git add lib/
git commit -m "feat: add types, sample data, and color palettes"
```

---

## Chunk 2: Chart Component & Config Builder

### Task 3: Build the ECharts config builder

**Files:**
- Create: `lib/chartConfig.ts`

- [ ] **Step 1: Create config builder**

Create `lib/chartConfig.ts`:

```typescript
import { SankeyNode, SankeyLink, ChartConfig } from "./types";

export function buildChartOption(
  nodes: SankeyNode[],
  links: SankeyLink[],
  config: ChartConfig,
  isDark: boolean
) {
  const totalValue = links.reduce((sum, l) => sum + l.value, 0);

  return {
    backgroundColor: "transparent",
    tooltip: {
      trigger: "item" as const,
      triggerOn: "mousemove" as const,
      formatter: (params: Record<string, unknown>) => {
        if (params.dataType === "edge") {
          const data = params.data as SankeyLink;
          const pct = ((data.value / totalValue) * 100).toFixed(1);
          return `${data.source} → ${data.target}<br/><strong>${data.value.toLocaleString()} users</strong> (${pct}%)`;
        }
        return params.name as string;
      },
    },
    series: [
      {
        type: "sankey" as const,
        orient: config.orientation,
        nodeWidth: config.nodeWidth,
        nodeGap: config.nodeGap,
        draggable: true,
        animation: config.animation,
        animationDuration: 300,
        layoutIterations: 32,
        emphasis: {
          focus: "adjacency" as const,
        },
        lineStyle: {
          color: "gradient" as const,
          opacity: config.linkOpacity,
          curveness: config.linkCurvature,
        },
        label: {
          position: config.labelPosition,
          fontSize: config.labelFontSize,
          fontFamily: "Inter, sans-serif",
          color: isDark ? "#E2E8F0" : "#1E293B",
        },
        data: nodes,
        links: links,
      },
    ],
  };
}
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: No errors.

- [ ] **Step 3: Commit**

```bash
git add lib/chartConfig.ts
git commit -m "feat: add ECharts config builder with theme support"
```

---

### Task 4: Build the SankeyChart component

**Files:**
- Create: `components/SankeyChart.tsx`

- [ ] **Step 1: Create ECharts wrapper component**

Create `components/SankeyChart.tsx`:

```tsx
"use client";

import { useRef, useEffect } from "react";
import type { ECharts } from "echarts";
import { SankeyNode, SankeyLink, ChartConfig } from "@/lib/types";
import { buildChartOption } from "@/lib/chartConfig";

interface SankeyChartProps {
  nodes: SankeyNode[];
  links: SankeyLink[];
  config: ChartConfig;
  isDark: boolean;
}

export default function SankeyChart({
  nodes,
  links,
  config,
  isDark,
}: SankeyChartProps) {
  const chartRef = useRef<HTMLDivElement>(null);
  const instanceRef = useRef<ECharts | null>(null);

  // Initialize ECharts
  useEffect(() => {
    let chart: ECharts | null = null;

    async function init() {
      const echarts = await import("echarts");
      if (!chartRef.current) return;

      chart = echarts.init(chartRef.current, undefined, {
        renderer: "canvas",
      });
      instanceRef.current = chart;

      const option = buildChartOption(nodes, links, config, isDark);
      chart.setOption(option);
    }

    init();

    return () => {
      chart?.dispose();
      instanceRef.current = null;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Update chart on prop changes
  useEffect(() => {
    if (!instanceRef.current) return;
    const option = buildChartOption(nodes, links, config, isDark);
    instanceRef.current.setOption(option, true);
  }, [nodes, links, config, isDark]);

  // Handle resize
  useEffect(() => {
    const handleResize = () => instanceRef.current?.resize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return (
    <div
      ref={chartRef}
      className="w-full h-full min-h-[500px]"
    />
  );
}
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: No errors.

- [ ] **Step 3: Commit**

```bash
git add components/SankeyChart.tsx
git commit -m "feat: add SankeyChart component with dynamic ECharts import"
```

---

### Task 5: Wire up page with chart rendering

**Files:**
- Modify: `app/layout.tsx`
- Modify: `app/page.tsx`
- Create: `components/ThemeToggle.tsx`

- [ ] **Step 1: Create ThemeToggle component**

Create `components/ThemeToggle.tsx`:

```tsx
"use client";

import { useTheme } from "next-themes";
import { Button } from "@/components/ui/button";
import { useEffect, useState } from "react";

export default function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => setMounted(true), []);

  if (!mounted) return <div className="w-9 h-9" />;

  return (
    <Button
      variant="outline"
      size="icon"
      onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
      aria-label="Toggle theme"
    >
      {theme === "dark" ? "☀️" : "🌙"}
    </Button>
  );
}
```

- [ ] **Step 2: Update layout.tsx**

Replace the contents of `app/layout.tsx`:

```tsx
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ThemeProvider } from "next-themes";
import "./globals.css";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "Sankey Playground",
  description: "Interactive Sankey chart playground powered by Apache ECharts",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={inter.className}>
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
```

- [ ] **Step 3: Update page.tsx with chart + state**

Replace the contents of `app/page.tsx`:

```tsx
"use client";

import { useState } from "react";
import { useTheme } from "next-themes";
import SankeyChart from "@/components/SankeyChart";
import ThemeToggle from "@/components/ThemeToggle";
import { ChartConfig, DEFAULT_CONFIG, SankeyNode, SankeyLink } from "@/lib/types";
import { createSampleNodes, SAMPLE_LINKS } from "@/lib/sampleData";

export default function Home() {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  const [config, setConfig] = useState<ChartConfig>(DEFAULT_CONFIG);
  const [nodes, setNodes] = useState<SankeyNode[]>(
    createSampleNodes(DEFAULT_CONFIG.palette)
  );
  const [links, setLinks] = useState<SankeyLink[]>([...SAMPLE_LINKS]);

  return (
    <div className="flex flex-col h-screen bg-white dark:bg-slate-950">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-3 border-b border-slate-200 dark:border-slate-800">
        <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
          Sankey Playground
        </h1>
        <ThemeToggle />
      </header>

      {/* Main */}
      <main className="flex flex-1 overflow-hidden">
        {/* Chart */}
        <div className="flex-[65] p-4 bg-slate-50 dark:bg-slate-900">
          <SankeyChart
            nodes={nodes}
            links={links}
            config={config}
            isDark={isDark}
          />
        </div>

        {/* Playground panel placeholder */}
        <div className="flex-[35] border-l border-slate-200 dark:border-slate-800 p-4 overflow-y-auto">
          <p className="text-sm text-slate-500">Playground controls coming next...</p>
        </div>
      </main>

      {/* Footer */}
      <footer className="px-6 py-2 text-center text-xs text-slate-400 dark:text-slate-600 border-t border-slate-200 dark:border-slate-800">
        Built with Next.js & Apache ECharts
      </footer>
    </div>
  );
}
```

- [ ] **Step 4: Verify the app renders**

```bash
npm run dev
```

Open localhost:3000. Expected: Sankey chart renders on the left with gradient links. Right panel shows placeholder text. Header has theme toggle.

- [ ] **Step 5: Commit**

```bash
git add app/ components/ThemeToggle.tsx
git commit -m "feat: wire up page layout with chart, theme toggle, and split view"
```

---

## Chunk 3: Visual Controls Panel

### Task 6: Build the VisualControls panel

**Files:**
- Create: `components/panels/VisualControls.tsx`

- [ ] **Step 1: Create VisualControls component**

Create `components/panels/VisualControls.tsx`:

```tsx
"use client";

import { useTheme } from "next-themes";
import { ChartConfig } from "@/lib/types";
import { PALETTE_NAMES } from "@/lib/palettes";
import { Slider } from "@/components/ui/slider";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";

interface VisualControlsProps {
  config: ChartConfig;
  onChange: (updates: Partial<ChartConfig>) => void;
}

export default function VisualControls({ config, onChange }: VisualControlsProps) {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <div className="space-y-5">
      {/* Color Palette */}
      <div className="space-y-2">
        <Label className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
          Color Palette
        </Label>
        <div className="flex flex-wrap gap-2">
          {PALETTE_NAMES.map((name) => (
            <Button
              key={name}
              variant={config.palette === name ? "default" : "outline"}
              size="sm"
              className="capitalize text-xs"
              onClick={() => onChange({ palette: name })}
            >
              {name}
            </Button>
          ))}
        </div>
      </div>

      {/* Link Opacity */}
      <div className="space-y-2">
        <Label className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
          Link Opacity: {config.linkOpacity.toFixed(2)}
        </Label>
        <Slider
          value={[config.linkOpacity]}
          min={0.1}
          max={1}
          step={0.05}
          onValueChange={([v]) => onChange({ linkOpacity: v })}
        />
      </div>

      {/* Link Curvature */}
      <div className="space-y-2">
        <Label className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
          Link Curvature: {config.linkCurvature.toFixed(2)}
        </Label>
        <Slider
          value={[config.linkCurvature]}
          min={0}
          max={1}
          step={0.05}
          onValueChange={([v]) => onChange({ linkCurvature: v })}
        />
      </div>

      {/* Node Width */}
      <div className="space-y-2">
        <Label className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
          Node Width: {config.nodeWidth}px
        </Label>
        <Slider
          value={[config.nodeWidth]}
          min={10}
          max={60}
          step={1}
          onValueChange={([v]) => onChange({ nodeWidth: v })}
        />
      </div>

      {/* Node Gap */}
      <div className="space-y-2">
        <Label className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
          Node Gap: {config.nodeGap}px
        </Label>
        <Slider
          value={[config.nodeGap]}
          min={5}
          max={50}
          step={1}
          onValueChange={([v]) => onChange({ nodeGap: v })}
        />
      </div>

      {/* Orientation */}
      <div className="space-y-2">
        <Label className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
          Orientation
        </Label>
        <div className="flex gap-2">
          {(["horizontal", "vertical"] as const).map((o) => (
            <Button
              key={o}
              variant={config.orientation === o ? "default" : "outline"}
              size="sm"
              className="capitalize text-xs"
              onClick={() => onChange({ orientation: o })}
            >
              {o}
            </Button>
          ))}
        </div>
      </div>

      {/* Label Position */}
      <div className="space-y-2">
        <Label className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
          Label Position
        </Label>
        <Select
          value={config.labelPosition}
          onValueChange={(v) =>
            onChange({ labelPosition: v as ChartConfig["labelPosition"] })
          }
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {(["left", "right", "inside", "top"] as const).map((pos) => (
              <SelectItem key={pos} value={pos} className="capitalize">
                {pos}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Label Font Size */}
      <div className="space-y-2">
        <Label className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
          Label Size: {config.labelFontSize}px
        </Label>
        <Slider
          value={[config.labelFontSize]}
          min={10}
          max={24}
          step={1}
          onValueChange={([v]) => onChange({ labelFontSize: v })}
        />
      </div>

      {/* Dark / Light Mode */}
      <div className="space-y-2">
        <Label className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
          Theme
        </Label>
        <div className="flex gap-2">
          {(["light", "dark"] as const).map((t) => (
            <Button
              key={t}
              variant={resolvedTheme === t ? "default" : "outline"}
              size="sm"
              className="capitalize text-xs"
              onClick={() => setTheme(t)}
            >
              {t}
            </Button>
          ))}
        </div>
      </div>

      {/* Animation */}
      <div className="space-y-2">
        <Label className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
          Animation
        </Label>
        <div className="flex gap-2">
          {[true, false].map((v) => (
            <Button
              key={String(v)}
              variant={config.animation === v ? "default" : "outline"}
              size="sm"
              className="text-xs"
              onClick={() => onChange({ animation: v })}
            >
              {v ? "On" : "Off"}
            </Button>
          ))}
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

- [ ] **Step 3: Commit**

```bash
git add components/panels/VisualControls.tsx
git commit -m "feat: add VisualControls panel with all visual playground controls"
```

---

### Task 7: Build the Playground tabbed container and wire up VisualControls

**Files:**
- Create: `components/Playground.tsx`
- Modify: `app/page.tsx`

- [ ] **Step 1: Create Playground component**

Create `components/Playground.tsx`:

```tsx
"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import VisualControls from "@/components/panels/VisualControls";
import { ChartConfig, SankeyNode, SankeyLink } from "@/lib/types";

interface PlaygroundProps {
  config: ChartConfig;
  onConfigChange: (updates: Partial<ChartConfig>) => void;
  nodes: SankeyNode[];
  links: SankeyLink[];
  onNodesChange: (nodes: SankeyNode[]) => void;
  onLinksChange: (links: SankeyLink[]) => void;
  onReset: () => void;
}

export default function Playground({
  config,
  onConfigChange,
}: PlaygroundProps) {
  return (
    <Tabs defaultValue="visual" className="w-full">
      <TabsList className="w-full">
        <TabsTrigger value="visual" className="flex-1">Visual</TabsTrigger>
        <TabsTrigger value="data" className="flex-1">Data</TabsTrigger>
      </TabsList>
      <TabsContent value="visual" className="mt-4">
        <VisualControls config={config} onChange={onConfigChange} />
      </TabsContent>
      <TabsContent value="data" className="mt-4">
        <p className="text-sm text-slate-500">Data editor coming next...</p>
      </TabsContent>
    </Tabs>
  );
}
```

- [ ] **Step 2: Update page.tsx to use Playground**

In `app/page.tsx`, replace the playground placeholder div with the `Playground` component. Update the state management to handle config changes and palette-driven node color updates:

```tsx
"use client";

import { useState, useCallback } from "react";
import { useTheme } from "next-themes";
import SankeyChart from "@/components/SankeyChart";
import Playground from "@/components/Playground";
import ThemeToggle from "@/components/ThemeToggle";
import { ChartConfig, DEFAULT_CONFIG, SankeyNode, SankeyLink } from "@/lib/types";
import { createSampleNodes, SAMPLE_LINKS } from "@/lib/sampleData";
import { PALETTES } from "@/lib/palettes";

export default function Home() {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  const [config, setConfig] = useState<ChartConfig>(DEFAULT_CONFIG);
  const [nodes, setNodes] = useState<SankeyNode[]>(
    createSampleNodes(DEFAULT_CONFIG.palette)
  );
  const [links, setLinks] = useState<SankeyLink[]>([...SAMPLE_LINKS]);

  const handleConfigChange = useCallback(
    (updates: Partial<ChartConfig>) => {
      setConfig((prev) => {
        const next = { ...prev, ...updates };
        if (updates.palette && updates.palette !== prev.palette) {
          // Remap colors onto existing nodes (preserves custom nodes/renames)
          const newColors = PALETTES[updates.palette] || PALETTES.amplitude;
          setNodes((currentNodes) =>
            currentNodes.map((n, i) => ({
              ...n,
              itemStyle: { color: newColors[i % newColors.length] },
            }))
          );
        }
        return next;
      });
    },
    []
  );

  const handleReset = useCallback(() => {
    setConfig(DEFAULT_CONFIG);
    setNodes(createSampleNodes(DEFAULT_CONFIG.palette));
    setLinks([...SAMPLE_LINKS]);
  }, []);

  return (
    <div className="flex flex-col h-screen bg-white dark:bg-slate-950">
      <header className="flex items-center justify-between px-6 py-3 border-b border-slate-200 dark:border-slate-800">
        <h1 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
          Sankey Playground
        </h1>
        <ThemeToggle />
      </header>

      <main className="flex flex-1 overflow-hidden">
        <div className="flex-[65] p-4 bg-slate-50 dark:bg-slate-900">
          <SankeyChart
            nodes={nodes}
            links={links}
            config={config}
            isDark={isDark}
          />
        </div>

        <div className="flex-[35] border-l border-slate-200 dark:border-slate-800 p-4 overflow-y-auto">
          <Playground
            config={config}
            onConfigChange={handleConfigChange}
            nodes={nodes}
            links={links}
            onNodesChange={setNodes}
            onLinksChange={setLinks}
            onReset={handleReset}
          />
        </div>
      </main>

      <footer className="px-6 py-2 text-center text-xs text-slate-400 dark:text-slate-600 border-t border-slate-200 dark:border-slate-800">
        Built with Next.js & Apache ECharts
      </footer>
    </div>
  );
}
```

- [ ] **Step 3: Verify visual controls work**

```bash
npm run dev
```

Open localhost:3000. Expected: Visual tab shows all controls. Changing sliders/buttons updates the Sankey chart in real time.

- [ ] **Step 4: Commit**

```bash
git add components/Playground.tsx app/page.tsx
git commit -m "feat: add Playground container and wire up VisualControls to chart state"
```

---

## Chunk 4: Data Editor Panel

### Task 8: Build the DataEditor panel

**Files:**
- Create: `components/panels/DataEditor.tsx`
- Modify: `components/Playground.tsx`

- [ ] **Step 1: Create DataEditor component**

Create `components/panels/DataEditor.tsx`:

```tsx
"use client";

import { useState } from "react";
import { SankeyNode, SankeyLink } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

interface DataEditorProps {
  nodes: SankeyNode[];
  links: SankeyLink[];
  onNodesChange: (nodes: SankeyNode[]) => void;
  onLinksChange: (links: SankeyLink[]) => void;
  onReset: () => void;
}

export default function DataEditor({
  nodes,
  links,
  onNodesChange,
  onLinksChange,
  onReset,
}: DataEditorProps) {
  const [newNodeName, setNewNodeName] = useState("");
  const [newNodeColor, setNewNodeColor] = useState("#6C5CE7");
  const [newLinkSource, setNewLinkSource] = useState("");
  const [newLinkTarget, setNewLinkTarget] = useState("");
  const [newLinkValue, setNewLinkValue] = useState("");
  const [editingNode, setEditingNode] = useState<string | null>(null);
  const [editingNodeName, setEditingNodeName] = useState("");
  const [editingLink, setEditingLink] = useState<number | null>(null);
  const [editingLinkValue, setEditingLinkValue] = useState("");

  const addNode = () => {
    const name = newNodeName.trim();
    if (!name || nodes.some((n) => n.name === name)) return;
    onNodesChange([...nodes, { name, itemStyle: { color: newNodeColor } }]);
    setNewNodeName("");
  };

  const removeNode = (name: string) => {
    onNodesChange(nodes.filter((n) => n.name !== name));
    onLinksChange(
      links.filter((l) => l.source !== name && l.target !== name)
    );
  };

  const renameNode = (oldName: string) => {
    const newName = editingNodeName.trim();
    if (!newName || (newName !== oldName && nodes.some((n) => n.name === newName))) return;
    onNodesChange(
      nodes.map((n) => (n.name === oldName ? { ...n, name: newName } : n))
    );
    onLinksChange(
      links.map((l) => ({
        ...l,
        source: l.source === oldName ? newName : l.source,
        target: l.target === oldName ? newName : l.target,
      }))
    );
    setEditingNode(null);
  };

  const addLink = () => {
    const value = parseInt(newLinkValue, 10);
    if (!newLinkSource || !newLinkTarget || !value || newLinkSource === newLinkTarget) return;
    onLinksChange([
      ...links,
      { source: newLinkSource, target: newLinkTarget, value },
    ]);
    setNewLinkValue("");
  };

  const removeLink = (index: number) => {
    onLinksChange(links.filter((_, i) => i !== index));
  };

  const updateLinkValue = (index: number) => {
    const value = parseInt(editingLinkValue, 10);
    if (!value || value <= 0) return;
    onLinksChange(
      links.map((l, i) => (i === index ? { ...l, value } : l))
    );
    setEditingLink(null);
  };

  return (
    <div className="space-y-6">
      {/* Add Node */}
      <div className="space-y-2">
        <Label className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
          Add Node
        </Label>
        <div className="flex gap-2">
          <Input
            placeholder="Node name"
            value={newNodeName}
            onChange={(e) => setNewNodeName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addNode()}
            className="flex-1 text-sm"
          />
          <input
            type="color"
            value={newNodeColor}
            onChange={(e) => setNewNodeColor(e.target.value)}
            className="w-9 h-9 rounded border cursor-pointer"
          />
          <Button size="sm" onClick={addNode}>
            Add
          </Button>
        </div>
      </div>

      {/* Node List */}
      <div className="space-y-2">
        <Label className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
          Nodes ({nodes.length})
        </Label>
        <div className="space-y-1 max-h-48 overflow-y-auto">
          {nodes.map((node) => (
            <div
              key={node.name}
              className="flex items-center gap-2 px-2 py-1 rounded text-sm bg-slate-100 dark:bg-slate-800"
            >
              <div
                className="w-3 h-3 rounded-full shrink-0"
                style={{ backgroundColor: node.itemStyle?.color }}
              />
              {editingNode === node.name ? (
                <Input
                  value={editingNodeName}
                  onChange={(e) => setEditingNodeName(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && renameNode(node.name)}
                  onBlur={() => renameNode(node.name)}
                  className="h-6 text-xs flex-1"
                  autoFocus
                />
              ) : (
                <span
                  className="flex-1 cursor-pointer hover:underline"
                  onClick={() => {
                    setEditingNode(node.name);
                    setEditingNodeName(node.name);
                  }}
                >
                  {node.name}
                </span>
              )}
              <Button
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0 text-slate-400 hover:text-red-500"
                onClick={() => removeNode(node.name)}
              >
                ×
              </Button>
            </div>
          ))}
        </div>
      </div>

      {/* Add Link */}
      <div className="space-y-2">
        <Label className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
          Add Link
        </Label>
        <div className="flex gap-2">
          <Select value={newLinkSource} onValueChange={setNewLinkSource}>
            <SelectTrigger className="flex-1 text-xs">
              <SelectValue placeholder="Source" />
            </SelectTrigger>
            <SelectContent>
              {nodes.map((n) => (
                <SelectItem key={n.name} value={n.name} className="text-xs">
                  {n.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={newLinkTarget} onValueChange={setNewLinkTarget}>
            <SelectTrigger className="flex-1 text-xs">
              <SelectValue placeholder="Target" />
            </SelectTrigger>
            <SelectContent>
              {nodes.map((n) => (
                <SelectItem key={n.name} value={n.name} className="text-xs">
                  {n.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Input
            type="number"
            placeholder="Value"
            value={newLinkValue}
            onChange={(e) => setNewLinkValue(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && addLink()}
            className="w-20 text-xs"
          />
          <Button size="sm" onClick={addLink}>
            Add
          </Button>
        </div>
      </div>

      {/* Link List */}
      <div className="space-y-2">
        <Label className="text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
          Links ({links.length})
        </Label>
        <div className="space-y-1 max-h-48 overflow-y-auto">
          {links.map((link, i) => (
            <div
              key={`${link.source}-${link.target}-${i}`}
              className="flex items-center gap-2 px-2 py-1 rounded text-xs bg-slate-100 dark:bg-slate-800"
            >
              <span className="flex-1 truncate">
                {link.source} → {link.target}
              </span>
              {editingLink === i ? (
                <Input
                  type="number"
                  value={editingLinkValue}
                  onChange={(e) => setEditingLinkValue(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && updateLinkValue(i)}
                  onBlur={() => updateLinkValue(i)}
                  className="w-20 h-6 text-xs"
                  autoFocus
                />
              ) : (
                <span
                  className="cursor-pointer hover:underline font-mono"
                  onClick={() => {
                    setEditingLink(i);
                    setEditingLinkValue(String(link.value));
                  }}
                >
                  {link.value.toLocaleString()}
                </span>
              )}
              <Button
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0 text-slate-400 hover:text-red-500"
                onClick={() => removeLink(i)}
              >
                ×
              </Button>
            </div>
          ))}
        </div>
      </div>

      {/* Reset */}
      <Button variant="outline" className="w-full" onClick={onReset}>
        Reset to Sample Data
      </Button>
    </div>
  );
}
```

- [ ] **Step 2: Wire DataEditor into Playground**

Update `components/Playground.tsx` to import and render `DataEditor` in the data tab:

```tsx
"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import VisualControls from "@/components/panels/VisualControls";
import DataEditor from "@/components/panels/DataEditor";
import { ChartConfig, SankeyNode, SankeyLink } from "@/lib/types";

interface PlaygroundProps {
  config: ChartConfig;
  onConfigChange: (updates: Partial<ChartConfig>) => void;
  nodes: SankeyNode[];
  links: SankeyLink[];
  onNodesChange: (nodes: SankeyNode[]) => void;
  onLinksChange: (links: SankeyLink[]) => void;
  onReset: () => void;
}

export default function Playground({
  config,
  onConfigChange,
  nodes,
  links,
  onNodesChange,
  onLinksChange,
  onReset,
}: PlaygroundProps) {
  return (
    <Tabs defaultValue="visual" className="w-full">
      <TabsList className="w-full">
        <TabsTrigger value="visual" className="flex-1">Visual</TabsTrigger>
        <TabsTrigger value="data" className="flex-1">Data</TabsTrigger>
      </TabsList>
      <TabsContent value="visual" className="mt-4">
        <VisualControls config={config} onChange={onConfigChange} />
      </TabsContent>
      <TabsContent value="data" className="mt-4">
        <DataEditor
          nodes={nodes}
          links={links}
          onNodesChange={onNodesChange}
          onLinksChange={onLinksChange}
          onReset={onReset}
        />
      </TabsContent>
    </Tabs>
  );
}
```

- [ ] **Step 3: Verify data editor works**

```bash
npm run dev
```

Open localhost:3000, switch to Data tab. Expected: node list with delete buttons, link list with editable values, add node/link forms, reset button. All changes update the chart.

- [ ] **Step 4: Commit**

```bash
git add components/panels/DataEditor.tsx components/Playground.tsx
git commit -m "feat: add DataEditor panel with node/link CRUD and reset"
```

---

## Chunk 5: Polish & Final Verification

### Task 9: Final polish and verification

**Files:**
- Possibly modify: `app/globals.css` (minor tweaks)
- Possibly modify: any component for visual fixes

- [ ] **Step 1: Run TypeScript check**

```bash
npx tsc --noEmit
```

Expected: No errors.

- [ ] **Step 2: Run lint**

```bash
npm run lint
```

Expected: No errors (fix any warnings).

- [ ] **Step 3: Run production build**

```bash
npm run build
```

Expected: Build succeeds with no errors.

- [ ] **Step 4: Manual verification checklist**

Run `npm run dev` and verify:

1. Chart renders with gradient links and 14 nodes
2. All Visual controls update chart in real time:
   - Palette switching recolors nodes and links
   - Link opacity slider changes link transparency
   - Link curvature slider changes link bend
   - Node width/gap sliders adjust node sizing
   - Orientation toggle flips chart
   - Label position/size controls work
   - Animation toggle works
3. Data tab:
   - Can add a new node with custom color
   - Can rename a node by clicking its name
   - Can delete a node (links cascade-deleted)
   - Can add a link between two nodes
   - Can edit a link value by clicking it
   - Can delete a link
   - Reset button restores default data
4. Dark mode toggle works for both UI and chart
5. Chart resizes when window is resized

- [ ] **Step 5: Final commit**

```bash
git add -A
git commit -m "chore: polish and verify sankey playground"
```
