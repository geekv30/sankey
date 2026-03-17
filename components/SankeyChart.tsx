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
