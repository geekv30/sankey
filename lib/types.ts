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

export type ChartType = "sankey" | "funnel" | "chord" | "graph" | "sunburst" | "bar";

export interface ChartTypeMeta {
  value: ChartType;
  label: string;
  description: string;
}

export const CHART_TYPES: ChartTypeMeta[] = [
  { value: "sankey", label: "Sankey", description: "Show flow between stages with weighted links" },
  { value: "funnel", label: "Funnel", description: "Stage-by-stage conversion" },
  { value: "chord", label: "Chord", description: "Circular relationships between nodes" },
  { value: "graph", label: "Graph", description: "Force-directed network of nodes" },
  { value: "sunburst", label: "Sunburst", description: "Hierarchical breakdown from a root" },
  { value: "bar", label: "Bar", description: "Stacked bars per source" },
];

export interface ChartConfig {
  chartType: ChartType;
  palette: string;
  linkOpacity: number;
  linkCurvature: number;
  nodeWidth: number;
  nodeGap: number;
  orientation: "horizontal" | "vertical";
  labelPosition: "left" | "right" | "inside" | "top";
  labelFontSize: number;
  animation: boolean;
  showValues: boolean;
}

export const DEFAULT_CONFIG: ChartConfig = {
  chartType: "sankey",
  palette: "vercel",
  linkOpacity: 0.45,
  linkCurvature: 0.5,
  nodeWidth: 18,
  nodeGap: 14,
  orientation: "horizontal",
  labelPosition: "right",
  labelFontSize: 12,
  animation: true,
  showValues: true,
};
