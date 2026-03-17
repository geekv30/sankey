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
