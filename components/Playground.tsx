"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import VisualControls from "@/components/panels/VisualControls";
import DataEditor from "@/components/panels/DataEditor";
import { ChartConfig, SankeyNode, SankeyLink } from "@/lib/types";
import { Sliders, Database } from "lucide-react";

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
  nodes,
  links,
  onNodesChange,
  onLinksChange,
  onReset,
}: PlaygroundProps) {
  return (
    <Tabs defaultValue="visual" className="flex flex-col h-full !gap-0">
      <div className="px-4 pt-4 pb-3 border-b bg-sidebar/80 backdrop-blur-md sticky top-0 z-10">
        <TabsList className="w-full h-9 p-1 bg-muted/60">
          <TabsTrigger value="visual" className="flex-1 text-xs font-medium gap-1.5">
            <Sliders className="size-3.5" />
            Style
          </TabsTrigger>
          <TabsTrigger value="data" className="flex-1 text-xs font-medium gap-1.5">
            <Database className="size-3.5" />
            Data
          </TabsTrigger>
        </TabsList>
      </div>

      <TabsContent
        value="visual"
        className="flex-1 overflow-y-auto px-4 py-4 mt-0 scrollable"
      >
        <VisualControls config={config} onChange={onConfigChange} />
      </TabsContent>

      <TabsContent
        value="data"
        className="flex-1 overflow-y-auto px-4 py-4 mt-0 scrollable"
      >
        <DataEditor
          nodes={nodes}
          links={links}
          onNodesChange={onNodesChange}
          onLinksChange={onLinksChange}
          onReset={onReset}
        />
      </TabsContent>
    </Tabs>
  );
}
