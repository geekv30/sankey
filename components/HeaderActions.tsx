"use client";

import { useRef } from "react";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Download, Upload, Image as ImageIcon, FileJson } from "lucide-react";
import { ChartConfig, SankeyNode, SankeyLink } from "@/lib/types";

interface HeaderActionsProps {
  nodes: SankeyNode[];
  links: SankeyLink[];
  config: ChartConfig;
  onImport: (nodes: SankeyNode[], links: SankeyLink[]) => void;
  onExportPNG: () => void;
}

export default function HeaderActions({
  nodes,
  links,
  config,
  onImport,
  onExportPNG,
}: HeaderActionsProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleExportJSON = () => {
    const payload = { nodes, links, config };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `flow-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(String(ev.target?.result));
        if (Array.isArray(data.nodes) && Array.isArray(data.links)) {
          onImport(data.nodes, data.links);
        }
      } catch {
        // ignore malformed input
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  return (
    <>
      <input
        ref={fileInputRef}
        type="file"
        accept="application/json"
        onChange={handleFileChange}
        className="hidden"
      />
      <Popover>
        <PopoverTrigger
          render={
            <Button
              variant="ghost"
              size="sm"
              className="h-8 gap-1.5 text-xs text-muted-foreground hover:text-foreground"
            >
              <Download className="size-3.5" />
              Export
            </Button>
          }
        />
        <PopoverContent align="end" className="w-44 p-1">
          <button
            onClick={onExportPNG}
            className="flex items-center gap-2 w-full px-2 py-1.5 text-xs rounded-md hover:bg-muted/60 transition-colors text-left"
          >
            <ImageIcon className="size-3.5 text-muted-foreground" />
            <span>Export as PNG</span>
          </button>
          <button
            onClick={handleExportJSON}
            className="flex items-center gap-2 w-full px-2 py-1.5 text-xs rounded-md hover:bg-muted/60 transition-colors text-left"
          >
            <FileJson className="size-3.5 text-muted-foreground" />
            <span>Export as JSON</span>
          </button>
          <div className="h-px bg-border my-1 -mx-1" />
          <button
            onClick={handleImportClick}
            className="flex items-center gap-2 w-full px-2 py-1.5 text-xs rounded-md hover:bg-muted/60 transition-colors text-left"
          >
            <Upload className="size-3.5 text-muted-foreground" />
            <span>Import JSON</span>
          </button>
        </PopoverContent>
      </Popover>
    </>
  );
}
