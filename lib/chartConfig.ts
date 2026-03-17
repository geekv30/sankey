import { SankeyNode, SankeyLink, ChartConfig } from "./types";

export function buildChartOption(
  nodes: SankeyNode[],
  links: SankeyLink[],
  config: ChartConfig,
  isDark: boolean
) {
  const totalValue = links.reduce((sum, l) => sum + l.value, 0);

  // Pre-compute node totals (max of inflow vs outflow)
  const nodeValues = new Map<string, number>();
  for (const link of links) {
    nodeValues.set(
      link.source,
      (nodeValues.get(link.source) || 0) + link.value
    );
    nodeValues.set(
      link.target,
      (nodeValues.get(link.target) || 0) + link.value
    );
  }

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
        const name = params.name as string;
        const val = nodeValues.get(name) || 0;
        return `<strong>${name}</strong><br/>${val.toLocaleString()} users`;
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
          show: true,
          position: config.labelPosition,
          fontSize: config.labelFontSize,
          fontFamily: "Inter, sans-serif",
          color: isDark ? "#E2E8F0" : "#1E293B",
          formatter: (params: { name: string }) => {
            const val = nodeValues.get(params.name);
            if (val) {
              return `${params.name}\n{value|${val.toLocaleString()}}`;
            }
            return params.name;
          },
          rich: {
            value: {
              fontSize: Math.max(config.labelFontSize - 2, 9),
              color: isDark ? "#94A3B8" : "#64748B",
              fontFamily: "Inter, sans-serif",
              padding: [2, 0, 0, 0],
            },
          },
        },
        data: nodes,
        links: links,
      },
    ],
  };
}
