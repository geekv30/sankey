import { SankeyNode, SankeyLink, ChartConfig, ChartType } from "./types";

// ── Helpers ────────────────────────────────────────────────

function computeNodeValues(links: SankeyLink[]) {
  const values = new Map<string, number>();
  for (const link of links) {
    values.set(link.source, (values.get(link.source) || 0) + link.value);
    values.set(link.target, (values.get(link.target) || 0) + link.value);
  }
  return values;
}

function getNodeColor(nodes: SankeyNode[], name: string): string {
  const node = nodes.find((n) => n.name === name);
  return node?.itemStyle?.color || "#286EFA";
}

const FALLBACK_PALETTE = [
  "#0070F3", "#7928CA", "#FF0080", "#F5A623", "#50E3C2",
  "#79FFE1", "#FF4D4D", "#F81CE5", "#A100FF", "#67D7F0",
];

/**
 * Ensure every node referenced in `links` exists in the node list — if a link
 * source/target has no matching node, ECharts silently skips it. Auto-create
 * with a deterministic color so the chart always renders.
 */
function reconcileNodes(nodes: SankeyNode[], links: SankeyLink[]): SankeyNode[] {
  const known = new Set(nodes.map((n) => n.name));
  const result = [...nodes];
  for (const link of links) {
    for (const name of [link.source, link.target]) {
      if (!known.has(name)) {
        known.add(name);
        result.push({
          name,
          itemStyle: { color: FALLBACK_PALETTE[result.length % FALLBACK_PALETTE.length] },
        });
      }
    }
  }
  return result;
}

/**
 * Derive funnel stages by topologically ordering nodes by depth from the
 * source roots. Each stage's value = total incoming flow into that depth
 * (for the root depth, total outgoing flow from roots).
 */
function deriveFunnelStages(
  nodes: SankeyNode[],
  links: SankeyLink[]
): { name: string; value: number; color: string }[] {
  const targets = new Set(links.map((l) => l.target));
  const sources = new Set(links.map((l) => l.source));

  // Roots = nodes that source links but are never a target
  const roots = nodes.filter((n) => sources.has(n.name) && !targets.has(n.name));

  // BFS-determined depth (max distance from any root)
  const depth = new Map<string, number>();
  const queue: string[] = [];

  for (const root of roots) {
    depth.set(root.name, 0);
    queue.push(root.name);
  }
  for (const node of nodes) {
    if (!depth.has(node.name) && !targets.has(node.name)) {
      depth.set(node.name, 0);
      queue.push(node.name);
    }
  }

  while (queue.length > 0) {
    const current = queue.shift()!;
    const currentDepth = depth.get(current)!;
    for (const link of links) {
      if (link.source === current) {
        const existing = depth.get(link.target);
        if (existing === undefined || existing < currentDepth + 1) {
          depth.set(link.target, currentDepth + 1);
          queue.push(link.target);
        }
      }
    }
  }

  // Per-node incoming flow (for non-root) or outgoing flow (for root).
  const flow = new Map<string, number>();
  for (const link of links) {
    flow.set(link.target, (flow.get(link.target) || 0) + link.value);
  }
  for (const root of roots) {
    let out = 0;
    for (const link of links) if (link.source === root.name) out += link.value;
    flow.set(root.name, out);
  }

  // Group by depth
  const depthGroups = new Map<number, { names: string[]; value: number; color: string }>();
  for (const node of nodes) {
    const d = depth.get(node.name) ?? 0;
    const val = flow.get(node.name) || 0;
    if (!depthGroups.has(d)) {
      depthGroups.set(d, { names: [], value: 0, color: getNodeColor(nodes, node.name) });
    }
    const group = depthGroups.get(d)!;
    group.names.push(node.name);
    group.value += val;
  }

  return Array.from(depthGroups.entries())
    .sort(([a], [b]) => a - b)
    .map(([, group]) => ({
      name: group.names.length > 3
        ? `${group.names.slice(0, 2).join(", ")} +${group.names.length - 2}`
        : group.names.join(", "),
      value: group.value,
      color: group.color,
    }));
}

// ── Builders ───────────────────────────────────────────────

function buildSankey(
  nodes: SankeyNode[],
  links: SankeyLink[],
  config: ChartConfig,
  isDark: boolean
) {
  const nodeValues = computeNodeValues(links);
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
        emphasis: { focus: "adjacency" as const },
        lineStyle: {
          color: "gradient" as const,
          opacity: config.linkOpacity,
          curveness: config.linkCurvature,
        },
        label: {
          show: true,
          position: config.labelPosition,
          fontSize: config.labelFontSize,
          fontFamily: "'DM Sans', sans-serif",
          color: isDark ? "#FAFAFA" : "#0A0A0A",
          formatter: (params: { name: string }) => {
            const val = nodeValues.get(params.name);
            if (config.showValues && val) return `${params.name}\n{value|${val.toLocaleString()}}`;
            return params.name;
          },
          rich: {
            value: {
              fontSize: Math.max(config.labelFontSize - 2, 9),
              color: isDark ? "#A1A1AA" : "#71717A",
              fontFamily: "'DM Sans', sans-serif",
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

function buildFunnel(
  nodes: SankeyNode[],
  links: SankeyLink[],
  config: ChartConfig,
  isDark: boolean
) {
  const stages = deriveFunnelStages(nodes, links);

  return {
    backgroundColor: "transparent",
    tooltip: {
      trigger: "item" as const,
      formatter: (params: { name: string; value: number; percent: number }) => {
        return `<strong>${params.name}</strong><br/>${params.value.toLocaleString()} users (${params.percent.toFixed(1)}%)`;
      },
    },
    legend: {
      show: false,
    },
    series: [
      {
        type: "funnel" as const,
        left: "10%",
        top: 40,
        bottom: 40,
        width: "80%",
        min: 0,
        max: Math.max(...stages.map((s) => s.value)),
        minSize: "5%",
        maxSize: "100%",
        sort: "none" as const,
        gap: 4,
        animation: config.animation,
        animationDuration: 300,
        label: {
          show: true,
          position: "inside" as const,
          fontSize: config.labelFontSize,
          fontFamily: "'DM Sans', sans-serif",
          color: "#FFFFFF",
          formatter: (params: { name: string; value: number }) => {
            return `${params.name}\n${params.value.toLocaleString()}`;
          },
        },
        emphasis: {
          label: {
            fontSize: config.labelFontSize + 2,
          },
        },
        itemStyle: {
          borderColor: isDark ? "#0A0A0A" : "#FFFFFF",
          borderWidth: 2,
        },
        data: stages.map((stage) => ({
          name: stage.name,
          value: stage.value,
          itemStyle: { color: stage.color },
        })),
      },
    ],
  };
}

function buildChord(
  nodes: SankeyNode[],
  links: SankeyLink[],
  config: ChartConfig,
  isDark: boolean
) {
  // Build a adjacency matrix for the chord diagram
  // ECharts doesn't have a native chord, so we use a graph with circular layout
  const nodeValues = computeNodeValues(links);

  const graphNodes = nodes.map((n) => ({
    name: n.name,
    symbolSize: Math.max(
      10,
      Math.min(60, Math.sqrt(nodeValues.get(n.name) || 0) / 2)
    ),
    itemStyle: { color: n.itemStyle?.color || "#286EFA" },
    label: {
      show: true,
      fontSize: config.labelFontSize,
      fontFamily: "'DM Sans', sans-serif",
      color: isDark ? "#FAFAFA" : "#0A0A0A",
    },
  }));

  const graphLinks = links.map((l) => ({
    source: l.source,
    target: l.target,
    value: l.value,
    lineStyle: {
      width: Math.max(1, Math.min(8, l.value / 500)),
      opacity: config.linkOpacity,
      curveness: 0.3,
      color: getNodeColor(nodes, l.source),
    },
  }));

  return {
    backgroundColor: "transparent",
    tooltip: {
      trigger: "item" as const,
      formatter: (params: Record<string, unknown>) => {
        if (params.dataType === "edge") {
          const data = params.data as { source: string; target: string; value: number };
          return `${data.source} → ${data.target}<br/><strong>${data.value.toLocaleString()} users</strong>`;
        }
        const name = params.name as string;
        const val = nodeValues.get(name) || 0;
        return `<strong>${name}</strong><br/>${val.toLocaleString()} users`;
      },
    },
    series: [
      {
        type: "graph" as const,
        layout: "circular" as const,
        circular: {
          rotateLabel: true,
        },
        animation: config.animation,
        animationDuration: 300,
        roam: true,
        emphasis: {
          focus: "adjacency" as const,
          lineStyle: { width: 4 },
        },
        data: graphNodes,
        links: graphLinks,
      },
    ],
  };
}

function buildGraph(
  nodes: SankeyNode[],
  links: SankeyLink[],
  config: ChartConfig,
  isDark: boolean
) {
  const nodeValues = computeNodeValues(links);

  const graphNodes = nodes.map((n) => ({
    name: n.name,
    symbolSize: Math.max(
      20,
      Math.min(70, Math.sqrt(nodeValues.get(n.name) || 0) / 1.5)
    ),
    itemStyle: {
      color: n.itemStyle?.color || "#286EFA",
      shadowBlur: 6,
      shadowColor: "rgba(0,0,0,0.15)",
    },
    label: {
      show: true,
      position: "right" as const,
      fontSize: config.labelFontSize,
      fontFamily: "'DM Sans', sans-serif",
      color: isDark ? "#FAFAFA" : "#0A0A0A",
      formatter: (params: { name: string }) => {
        const val = nodeValues.get(params.name);
        if (config.showValues && val) return `${params.name}\n${val.toLocaleString()}`;
        return params.name;
      },
    },
  }));

  const graphLinks = links.map((l) => ({
    source: l.source,
    target: l.target,
    value: l.value,
    lineStyle: {
      width: Math.max(1, Math.min(10, l.value / 400)),
      opacity: config.linkOpacity,
      curveness: config.linkCurvature * 0.5,
      color: getNodeColor(nodes, l.source),
    },
    symbol: [null, "arrow"] as [null, string],
    symbolSize: 8,
  }));

  return {
    backgroundColor: "transparent",
    tooltip: {
      trigger: "item" as const,
      formatter: (params: Record<string, unknown>) => {
        if (params.dataType === "edge") {
          const data = params.data as { source: string; target: string; value: number };
          return `${data.source} → ${data.target}<br/><strong>${data.value.toLocaleString()} users</strong>`;
        }
        const name = params.name as string;
        const val = nodeValues.get(name) || 0;
        return `<strong>${name}</strong><br/>${val.toLocaleString()} users`;
      },
    },
    series: [
      {
        type: "graph" as const,
        layout: "force" as const,
        force: {
          repulsion: 600,
          edgeLength: [120, 240],
          gravity: 0.15,
          friction: 0.6,
        },
        animation: config.animation,
        animationDuration: 300,
        roam: true,
        draggable: true,
        emphasis: {
          focus: "adjacency" as const,
          lineStyle: { width: 4 },
        },
        edgeSymbol: ["none", "arrow"],
        edgeSymbolSize: 8,
        data: graphNodes,
        links: graphLinks,
      },
    ],
  };
}

function buildSunburst(
  nodes: SankeyNode[],
  links: SankeyLink[],
  config: ChartConfig,
  isDark: boolean
) {
  // Build a tree structure from links for sunburst
  // Root → source nodes → target nodes (paths through the graph)
  const targets = new Set(links.map((l) => l.target));
  const sources = new Set(links.map((l) => l.source));
  const roots = nodes.filter((n) => sources.has(n.name) && !targets.has(n.name));

  interface SunburstItem {
    name: string;
    value?: number;
    itemStyle?: { color?: string };
    children?: SunburstItem[];
  }

  function buildChildren(parentName: string, visited: Set<string>): SunburstItem[] {
    const childLinks = links.filter((l) => l.source === parentName);
    return childLinks
      .filter((l) => !visited.has(l.target))
      .map((l) => {
        const nextVisited = new Set(visited);
        nextVisited.add(l.target);
        const children = buildChildren(l.target, nextVisited);
        return {
          name: l.target,
          value: children.length > 0 ? undefined : l.value,
          itemStyle: { color: getNodeColor(nodes, l.target) },
          children: children.length > 0 ? children : undefined,
        };
      });
  }

  const sunburstData: SunburstItem[] = roots.map((root) => {
    const visited = new Set([root.name]);
    return {
      name: root.name,
      itemStyle: { color: getNodeColor(nodes, root.name) },
      children: buildChildren(root.name, visited),
    };
  });

  return {
    backgroundColor: "transparent",
    tooltip: {
      trigger: "item" as const,
      formatter: (params: { name: string; value: number }) => {
        if (params.value) {
          return `<strong>${params.name}</strong><br/>${params.value.toLocaleString()} users`;
        }
        return `<strong>${params.name}</strong>`;
      },
    },
    series: [
      {
        type: "sunburst" as const,
        radius: ["15%", "90%"],
        animation: config.animation,
        animationDuration: 300,
        emphasis: {
          focus: "ancestor" as const,
        },
        sort: undefined,
        label: {
          fontSize: Math.max(config.labelFontSize - 2, 9),
          fontFamily: "'DM Sans', sans-serif",
          color: isDark ? "#FAFAFA" : "#0A0A0A",
          rotate: "tangential" as const,
        },
        itemStyle: {
          borderColor: isDark ? "#0A0A0A" : "#FFFFFF",
          borderWidth: 2,
          borderRadius: 4,
        },
        data: sunburstData,
      },
    ],
  };
}

function buildBar(
  nodes: SankeyNode[],
  links: SankeyLink[],
  config: ChartConfig,
  isDark: boolean
) {
  // Stacked bar: group by source, show distribution of outgoing links
  const sourceNodes = new Set(links.map((l) => l.source));

  // Get unique source categories (nodes that have outgoing links)
  const categories = nodes
    .filter((n) => sourceNodes.has(n.name))
    .map((n) => n.name);

  // Get unique targets
  const allTargets = Array.from(
    new Set(links.map((l) => l.target))
  );

  // Build series - one per target
  const series = allTargets.map((target) => ({
    name: target,
    type: "bar" as const,
    stack: "total",
    barMaxWidth: 50,
    emphasis: { focus: "series" as const },
    itemStyle: {
      color: getNodeColor(nodes, target),
      borderRadius: 2,
    },
    label: {
      show: false,
    },
    data: categories.map((source) => {
      const link = links.find((l) => l.source === source && l.target === target);
      return link ? link.value : 0;
    }),
  }));

  return {
    backgroundColor: "transparent",
    tooltip: {
      trigger: "axis" as const,
      axisPointer: { type: "shadow" as const },
      formatter: (params: Array<{ seriesName: string; value: number; color: string; marker: string }>) => {
        const filtered = params.filter((p) => p.value > 0);
        if (filtered.length === 0) return "";
        let html = `<strong>${(params[0] as unknown as { axisValue: string }).axisValue}</strong><br/>`;
        for (const p of filtered) {
          html += `${p.marker} ${p.seriesName}: <strong>${p.value.toLocaleString()}</strong><br/>`;
        }
        return html;
      },
    },
    legend: {
      type: "scroll" as const,
      bottom: 0,
      textStyle: {
        fontSize: 11,
        fontFamily: "'DM Sans', sans-serif",
        color: isDark ? "#A1A1AA" : "#71717A",
      },
    },
    grid: {
      left: "3%",
      right: "4%",
      bottom: 60,
      top: 20,
      containLabel: true,
    },
    xAxis: {
      type: "category" as const,
      data: categories,
      axisLabel: {
        fontSize: Math.max(config.labelFontSize - 1, 10),
        fontFamily: "'DM Sans', sans-serif",
        color: isDark ? "#A1A1AA" : "#71717A",
        rotate: categories.length > 6 ? 30 : 0,
      },
      axisLine: {
        lineStyle: { color: isDark ? "rgba(250,250,250,0.08)" : "#E4E4E7" },
      },
    },
    yAxis: {
      type: "value" as const,
      axisLabel: {
        fontSize: 11,
        fontFamily: "'DM Sans', sans-serif",
        color: isDark ? "#A1A1AA" : "#71717A",
        formatter: (val: number) => {
          if (val >= 1000) return `${(val / 1000).toFixed(0)}k`;
          return String(val);
        },
      },
      splitLine: {
        lineStyle: {
          color: isDark ? "rgba(250,250,250,0.06)" : "rgba(0,0,0,0.06)",
        },
      },
    },
    series,
  };
}

// ── Main dispatcher ────────────────────────────────────────

const builders: Record<
  ChartType,
  (nodes: SankeyNode[], links: SankeyLink[], config: ChartConfig, isDark: boolean) => Record<string, unknown>
> = {
  sankey: buildSankey,
  funnel: buildFunnel,
  chord: buildChord,
  graph: buildGraph,
  sunburst: buildSunburst,
  bar: buildBar,
};

export function buildChartOption(
  nodes: SankeyNode[],
  links: SankeyLink[],
  config: ChartConfig,
  isDark: boolean
): Record<string, unknown> {
  const builder = builders[config.chartType] || builders.sankey;
  const safeNodes = reconcileNodes(nodes, links);
  return builder(safeNodes, links, config, isDark);
}
