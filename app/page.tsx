"use client";

import { useState, useCallback } from "react";
import { useTheme } from "next-themes";
import SankeyChart from "@/components/SankeyChart";
import Playground from "@/components/Playground";
import ThemeToggle from "@/components/ThemeToggle";
import { ChartConfig, DEFAULT_CONFIG, SankeyNode, SankeyLink } from "@/lib/types";
import { createSampleNodes, SAMPLE_LINKS } from "@/lib/sampleData";
import { PALETTES } from "@/lib/palettes";
import { Separator } from "@/components/ui/separator";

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
    <div className="flex flex-col h-screen bg-background">
      {/* Header */}
      <header className="flex items-center justify-between px-5 py-2.5 border-b">
        <div className="flex items-center gap-3">
          <h1 className="text-base font-semibold tracking-tight text-foreground">
            Sankey Playground
          </h1>
          <Separator orientation="vertical" className="h-4" />
          <span className="text-xs text-muted-foreground">
            {nodes.length} nodes &middot; {links.length} links
          </span>
        </div>
        <ThemeToggle />
      </header>

      {/* Main */}
      <main className="flex flex-1 overflow-hidden">
        {/* Chart */}
        <div className="flex-[65] p-3">
          <SankeyChart
            nodes={nodes}
            links={links}
            config={config}
            isDark={isDark}
          />
        </div>

        {/* Playground panel */}
        <div className="flex-[35] border-l overflow-y-auto">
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
    </div>
  );
}
