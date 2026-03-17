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
