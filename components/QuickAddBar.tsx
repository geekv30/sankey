"use client";

import { SankeyLink, SankeyNode } from "@/lib/types";
import { SmartLinkInput } from "@/components/panels/DataEditor";

interface QuickAddBarProps {
  nodes: SankeyNode[];
  onAdd: (link: SankeyLink, newNodeNames: string[]) => void;
}

export default function QuickAddBar({ nodes, onAdd }: QuickAddBarProps) {
  return (
    <div className="rounded-xl border bg-card/95 backdrop-blur-md shadow-sm px-2.5 py-2 w-[460px] max-w-[calc(100vw-3rem)]">
      <div className="flex items-center gap-2 mb-1.5 px-1">
        <div className="size-1.5 rounded-full bg-emerald-500/80" />
        <span className="text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
          Quick add link
        </span>
      </div>
      <SmartLinkInput nodes={nodes} onAdd={onAdd} dropDirection="up" />
    </div>
  );
}
