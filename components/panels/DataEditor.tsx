"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SankeyNode, SankeyLink } from "@/lib/types";
import { Plus, X, RotateCcw, ArrowRight } from "lucide-react";

const QUICK_COLORS = [
  "#0070F3", "#7928CA", "#FF0080", "#F5A623", "#50E3C2",
  "#FF4D4D", "#A100FF", "#67D7F0", "#1DC9B7", "#0A0A0A",
];

interface DataEditorProps {
  nodes: SankeyNode[];
  links: SankeyLink[];
  onNodesChange: (nodes: SankeyNode[]) => void;
  onLinksChange: (links: SankeyLink[]) => void;
  onReset: () => void;
}

function Section({
  title,
  count,
  children,
}: {
  title: string;
  count?: number;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between px-0.5">
        <Label className="text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground/80">
          {title}
        </Label>
        {count !== undefined && (
          <Badge
            variant="secondary"
            className="text-[10px] px-1.5 py-0 font-mono h-4"
          >
            {count}
          </Badge>
        )}
      </div>
      <div className="rounded-xl border bg-card p-3 flex flex-col gap-3">
        {children}
      </div>
    </div>
  );
}

export default function DataEditor({
  nodes,
  links,
  onNodesChange,
  onLinksChange,
  onReset,
}: DataEditorProps) {
  const [newNodeName, setNewNodeName] = useState("");
  const [newNodeColor, setNewNodeColor] = useState("#0070F3");
  const [editingNodeIndex, setEditingNodeIndex] = useState<number | null>(null);
  const [editingNodeName, setEditingNodeName] = useState("");

  const [newLinkSource, setNewLinkSource] = useState("");
  const [newLinkTarget, setNewLinkTarget] = useState("");
  const [newLinkValue, setNewLinkValue] = useState("100");
  const [editingLinkIndex, setEditingLinkIndex] = useState<number | null>(null);
  const [editingLinkValue, setEditingLinkValue] = useState("");

  const handleAddNode = () => {
    const trimmed = newNodeName.trim();
    if (!trimmed || nodes.some((n) => n.name === trimmed)) return;
    onNodesChange([
      ...nodes,
      { name: trimmed, itemStyle: { color: newNodeColor } },
    ]);
    setNewNodeName("");
  };

  const handleDeleteNode = (index: number) => {
    const nodeName = nodes[index].name;
    onLinksChange(
      links.filter((l) => l.source !== nodeName && l.target !== nodeName)
    );
    onNodesChange(nodes.filter((_, i) => i !== index));
  };

  const handleRenameNode = (index: number) => {
    const trimmed = editingNodeName.trim();
    if (!trimmed) {
      setEditingNodeIndex(null);
      return;
    }
    const oldName = nodes[index].name;
    if (trimmed !== oldName && nodes.some((n) => n.name === trimmed)) {
      setEditingNodeIndex(null);
      return;
    }
    onNodesChange(
      nodes.map((n, i) => (i === index ? { ...n, name: trimmed } : n))
    );
    onLinksChange(
      links.map((l) => ({
        ...l,
        source: l.source === oldName ? trimmed : l.source,
        target: l.target === oldName ? trimmed : l.target,
      }))
    );
    setEditingNodeIndex(null);
  };

  const handleUpdateNodeColor = (index: number, color: string) => {
    onNodesChange(
      nodes.map((n, i) =>
        i === index ? { ...n, itemStyle: { ...n.itemStyle, color } } : n
      )
    );
  };

  const handleAddLink = () => {
    if (!newLinkSource || !newLinkTarget || newLinkSource === newLinkTarget)
      return;
    const value = Number(newLinkValue);
    if (!value || value <= 0) return;
    onLinksChange([
      ...links,
      { source: newLinkSource, target: newLinkTarget, value },
    ]);
    setNewLinkValue("100");
  };

  const handleDeleteLink = (index: number) => {
    onLinksChange(links.filter((_, i) => i !== index));
  };

  const handleEditLinkValue = (index: number) => {
    const value = Number(editingLinkValue);
    if (!value || value <= 0) {
      setEditingLinkIndex(null);
      return;
    }
    onLinksChange(
      links.map((l, i) => (i === index ? { ...l, value } : l))
    );
    setEditingLinkIndex(null);
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Nodes section */}
      <Section title="Nodes" count={nodes.length}>
        {/* Add node row */}
        <div className="flex gap-1.5 items-center">
          <Popover>
            <PopoverTrigger
              className="size-8 rounded-md border border-input shrink-0 cursor-pointer transition-shadow hover:ring-2 hover:ring-ring/20"
              style={{ backgroundColor: newNodeColor }}
              aria-label="Pick color"
            />
            <PopoverContent className="w-auto p-3" align="start">
              <div className="flex flex-col gap-2">
                <div className="grid grid-cols-5 gap-1.5">
                  {QUICK_COLORS.map((color) => (
                    <button
                      key={color}
                      className="size-6 rounded-md border border-input cursor-pointer hover:scale-110 transition-transform"
                      style={{ backgroundColor: color }}
                      onClick={() => setNewNodeColor(color)}
                    />
                  ))}
                </div>
                <div className="h-px bg-border/60" />
                <Input
                  type="color"
                  value={newNodeColor}
                  onChange={(e) => setNewNodeColor(e.target.value)}
                  className="h-8 w-full p-0.5 cursor-pointer"
                />
              </div>
            </PopoverContent>
          </Popover>
          <Input
            placeholder="Node name"
            value={newNodeName}
            onChange={(e) => setNewNodeName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAddNode()}
            className="flex-1 h-8 text-xs"
          />
          <Button
            onClick={handleAddNode}
            size="sm"
            variant="default"
            className="h-8 px-2.5"
            disabled={!newNodeName.trim()}
          >
            <Plus className="size-3.5" />
          </Button>
        </div>

        {/* Node list */}
        {nodes.length > 0 && (
          <>
            <div className="h-px bg-border/60 -mx-1" />
            <div className="flex flex-col gap-0.5 max-h-60 overflow-y-auto -mx-1.5 px-1.5 scrollable">
              {nodes.map((node, index) => (
                <div
                  key={`${node.name}-${index}`}
                  className="flex items-center gap-2 rounded-md px-1.5 py-1 hover:bg-muted/50 group transition-colors"
                >
                  <Popover>
                    <PopoverTrigger
                      className="size-3.5 shrink-0 rounded-full ring-1 ring-border cursor-pointer hover:scale-110 transition-transform"
                      style={{ backgroundColor: node.itemStyle?.color }}
                      aria-label={`Change color for ${node.name}`}
                    />
                    <PopoverContent className="w-auto p-3" align="start">
                      <div className="flex flex-col gap-2">
                        <div className="grid grid-cols-5 gap-1.5">
                          {QUICK_COLORS.map((color) => (
                            <button
                              key={color}
                              className="size-6 rounded-md border border-input cursor-pointer hover:scale-110 transition-transform"
                              style={{ backgroundColor: color }}
                              onClick={() => handleUpdateNodeColor(index, color)}
                            />
                          ))}
                        </div>
                        <div className="h-px bg-border/60" />
                        <Input
                          type="color"
                          value={node.itemStyle?.color ?? "#0070F3"}
                          onChange={(e) =>
                            handleUpdateNodeColor(index, e.target.value)
                          }
                          className="h-8 w-full p-0.5 cursor-pointer"
                        />
                      </div>
                    </PopoverContent>
                  </Popover>
                  {editingNodeIndex === index ? (
                    <Input
                      value={editingNodeName}
                      onChange={(e) => setEditingNodeName(e.target.value)}
                      onBlur={() => handleRenameNode(index)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleRenameNode(index);
                        if (e.key === "Escape") setEditingNodeIndex(null);
                      }}
                      className="h-6 flex-1 text-xs"
                      autoFocus
                    />
                  ) : (
                    <button
                      type="button"
                      className="flex-1 truncate text-left text-xs text-foreground/80 hover:text-foreground transition-colors"
                      onClick={() => {
                        setEditingNodeIndex(index);
                        setEditingNodeName(node.name);
                      }}
                    >
                      {node.name}
                    </button>
                  )}
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-opacity"
                    onClick={() => handleDeleteNode(index)}
                    aria-label={`Delete ${node.name}`}
                  >
                    <X className="size-3" />
                  </Button>
                </div>
              ))}
            </div>
          </>
        )}
      </Section>

      {/* Links section */}
      <Section title="Links" count={links.length}>
        {/* Add link */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-1.5">
            <Select value={newLinkSource} onValueChange={(v) => setNewLinkSource(v as string)}>
              <SelectTrigger className="flex-1 h-8 text-xs min-w-0">
                <SelectValue placeholder="Source" />
              </SelectTrigger>
              <SelectContent>
                {nodes.map((n) => (
                  <SelectItem key={n.name} value={n.name} className="text-xs">
                    {n.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <ArrowRight className="size-3.5 text-muted-foreground/60 shrink-0" />
            <Select value={newLinkTarget} onValueChange={(v) => setNewLinkTarget(v as string)}>
              <SelectTrigger className="flex-1 h-8 text-xs min-w-0">
                <SelectValue placeholder="Target" />
              </SelectTrigger>
              <SelectContent>
                {nodes.map((n) => (
                  <SelectItem key={n.name} value={n.name} className="text-xs">
                    {n.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="flex gap-1.5">
            <Input
              type="number"
              placeholder="Value"
              value={newLinkValue}
              onChange={(e) => setNewLinkValue(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAddLink()}
              className="flex-1 h-8 text-xs"
            />
            <Button
              onClick={handleAddLink}
              size="sm"
              className="h-8 px-2.5"
              disabled={!newLinkSource || !newLinkTarget || newLinkSource === newLinkTarget}
            >
              <Plus className="size-3.5" />
            </Button>
          </div>
        </div>

        {/* Link list */}
        {links.length > 0 && (
          <>
            <div className="h-px bg-border/60 -mx-1" />
            <div className="flex flex-col gap-0.5 max-h-60 overflow-y-auto -mx-1.5 px-1.5 scrollable">
              {links.map((link, index) => (
                <div
                  key={`${link.source}-${link.target}-${index}`}
                  className="flex items-center gap-2 rounded-md px-1.5 py-1 hover:bg-muted/50 group transition-colors"
                >
                  <span className="flex-1 truncate text-xs text-foreground/80 flex items-center gap-1.5">
                    <span className="truncate">{link.source}</span>
                    <ArrowRight className="size-3 text-muted-foreground/50 shrink-0" />
                    <span className="truncate">{link.target}</span>
                  </span>
                  {editingLinkIndex === index ? (
                    <Input
                      type="number"
                      value={editingLinkValue}
                      onChange={(e) => setEditingLinkValue(e.target.value)}
                      onBlur={() => handleEditLinkValue(index)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") handleEditLinkValue(index);
                        if (e.key === "Escape") setEditingLinkIndex(null);
                      }}
                      className="h-6 w-20 text-xs"
                      autoFocus
                    />
                  ) : (
                    <button
                      type="button"
                      className="text-[11px] tabular-nums font-mono text-muted-foreground hover:text-foreground transition-colors shrink-0"
                      onClick={() => {
                        setEditingLinkIndex(index);
                        setEditingLinkValue(String(link.value));
                      }}
                    >
                      {link.value.toLocaleString()}
                    </button>
                  )}
                  <Button
                    variant="ghost"
                    size="icon-xs"
                    className="opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive transition-opacity"
                    onClick={() => handleDeleteLink(index)}
                    aria-label="Delete link"
                  >
                    <X className="size-3" />
                  </Button>
                </div>
              ))}
            </div>
          </>
        )}
      </Section>

      {/* Reset */}
      <Button
        variant="outline"
        onClick={onReset}
        size="sm"
        className="w-full text-xs h-8 gap-1.5"
      >
        <RotateCcw className="size-3.5" />
        Reset to preset data
      </Button>
    </div>
  );
}
