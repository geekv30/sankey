"use client";

import { useState, useCallback, useMemo, useRef } from "react";
import { useTheme } from "next-themes";
import SankeyChart from "@/components/SankeyChart";
import Playground from "@/components/Playground";
import ThemeToggle from "@/components/ThemeToggle";
import ChartTypeSelector from "@/components/ChartTypeSelector";
import PresetSelector from "@/components/PresetSelector";
import StatsOverlay from "@/components/StatsOverlay";
import HeaderActions from "@/components/HeaderActions";
import QuickAddBar from "@/components/QuickAddBar";
import { ChartConfig, ChartType, DEFAULT_CONFIG, SankeyNode, SankeyLink } from "@/lib/types";
import { deriveNodesFromLinks, getPreset, PRESETS } from "@/lib/sampleData";
import { PALETTES } from "@/lib/palettes";

export default function Home() {
  const { resolvedTheme } = useTheme();
  const isDark = resolvedTheme === "dark";

  const [presetId, setPresetId] = useState<string>(PRESETS[0].id);
  const [config, setConfig] = useState<ChartConfig>(DEFAULT_CONFIG);
  const [nodes, setNodes] = useState<SankeyNode[]>(
    deriveNodesFromLinks(PRESETS[0].links, DEFAULT_CONFIG.palette)
  );
  const [links, setLinks] = useState<SankeyLink[]>([...PRESETS[0].links]);

  const chartRef = useRef<{ exportPNG: () => void } | null>(null);

  const handleConfigChange = useCallback(
    (updates: Partial<ChartConfig>) => {
      setConfig((prev) => {
        const next = { ...prev, ...updates };
        if (updates.palette && updates.palette !== prev.palette) {
          const newColors = PALETTES[updates.palette] || PALETTES.vercel;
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

  const handleChartTypeChange = useCallback((chartType: ChartType) => {
    setConfig((prev) => ({ ...prev, chartType }));
  }, []);

  const handlePresetChange = useCallback(
    (id: string) => {
      const preset = getPreset(id);
      setPresetId(id);
      setLinks([...preset.links]);
      setNodes(deriveNodesFromLinks(preset.links, config.palette));
    },
    [config.palette]
  );

  const handleReset = useCallback(() => {
    const preset = getPreset(presetId);
    setConfig(DEFAULT_CONFIG);
    setLinks([...preset.links]);
    setNodes(deriveNodesFromLinks(preset.links, DEFAULT_CONFIG.palette));
  }, [presetId]);

  const totalFlow = useMemo(
    () => links.reduce((sum, l) => sum + l.value, 0),
    [links]
  );

  const handleQuickAdd = useCallback(
    (link: SankeyLink, newNodeNames: string[]) => {
      if (newNodeNames.length > 0) {
        const palette = PALETTES[config.palette] ?? PALETTES.vercel;
        setNodes((prev) => {
          const known = new Set(prev.map((n) => n.name));
          const next = [...prev];
          for (const name of newNodeNames) {
            if (!known.has(name)) {
              next.push({
                name,
                itemStyle: { color: palette[next.length % palette.length] },
              });
              known.add(name);
            }
          }
          return next;
        });
      }
      setLinks((prev) => [...prev, link]);
    },
    [config.palette]
  );

  return (
    <div className="flex flex-col h-screen bg-background overflow-hidden">
      {/* Header */}
      <header className="flex items-center justify-between px-5 h-14 border-b bg-background/80 backdrop-blur-md z-20 shrink-0">
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <div className="size-7 rounded-md bg-gradient-to-br from-foreground to-foreground/70 flex items-center justify-center">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M1 4c2 0 2.5 3 5 3s2.5-5 5-5M1 8c2 0 2.5 3 5 3s2.5-2 5-2M1 12h12" stroke="var(--background)" strokeWidth="1.6" strokeLinecap="round" />
              </svg>
            </div>
            <div className="flex flex-col leading-none">
              <h1 className="text-[13px] font-semibold tracking-tight text-foreground">
                Flow Studio
              </h1>
              <span className="text-[10px] text-muted-foreground mt-0.5 font-medium">
                Sankey & flow visualizer
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <PresetSelector value={presetId} onChange={handlePresetChange} />
        </div>

        <div className="flex items-center gap-1">
          <HeaderActions
            nodes={nodes}
            links={links}
            config={config}
            onImport={(n, l) => {
              setNodes(n);
              setLinks(l);
            }}
            onExportPNG={() => chartRef.current?.exportPNG()}
          />
          <div className="w-px h-5 bg-border mx-1" />
          <ThemeToggle />
        </div>
      </header>

      {/* Main */}
      <main className="flex flex-1 overflow-hidden">
        {/* Chart area */}
        <div className="flex-1 min-w-0 flex flex-col p-4 gap-3">
          {/* Chart frame */}
          <div className="flex-1 relative rounded-2xl border bg-card overflow-hidden glow-card">
            {/* Subtle grid */}
            <div className="absolute inset-0 canvas-grid pointer-events-none opacity-60" />

            {/* Top-left stats */}
            <div className="absolute top-3 left-3 z-10 pointer-events-auto">
              <StatsOverlay
                totalFlow={totalFlow}
                nodeCount={nodes.length}
                linkCount={links.length}
              />
            </div>

            {/* Top-center chart-type pill */}
            <div className="absolute top-3 left-1/2 -translate-x-1/2 z-10 pointer-events-auto">
              <ChartTypeSelector
                value={config.chartType}
                onChange={handleChartTypeChange}
              />
            </div>

            {/* Chart canvas */}
            <SankeyChart
              ref={chartRef}
              nodes={nodes}
              links={links}
              config={config}
              isDark={isDark}
            />

            {/* Bottom-center quick add */}
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 z-10 pointer-events-auto">
              <QuickAddBar nodes={nodes} onAdd={handleQuickAdd} />
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <aside className="w-[380px] shrink-0 border-l bg-sidebar flex flex-col">
          <Playground
            config={config}
            onConfigChange={handleConfigChange}
            nodes={nodes}
            links={links}
            onNodesChange={setNodes}
            onLinksChange={setLinks}
            onReset={handleReset}
          />
        </aside>
      </main>
    </div>
  );
}
