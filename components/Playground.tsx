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
    <Tabs defaultValue="visual" className="flex flex-col h-full">
      <TabsList className="w-full shrink-0">
        <TabsTrigger value="visual">Visual</TabsTrigger>
        <TabsTrigger value="data">Data</TabsTrigger>
      </TabsList>

      <TabsContent value="visual" className="flex-1 overflow-y-auto p-4">
        <VisualControls config={config} onChange={onConfigChange} />
      </TabsContent>

      <TabsContent value="data" className="flex-1 overflow-y-auto p-4">
        <p className="text-sm text-slate-500">
          Data editor coming next...
        </p>
      </TabsContent>
    </Tabs>
  );
}
