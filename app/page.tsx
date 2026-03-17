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
