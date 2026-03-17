"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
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

const QUICK_COLORS = [
  "#6C5CE7", "#0984E3", "#00CEC9", "#55EFC4", "#FDCB6E",
  "#E17055", "#D63031", "#E84393", "#FF006E", "#3A86FF",
];

interface DataEditorProps {
  nodes: SankeyNode[];
  links: SankeyLink[];
  onNodesChange: (nodes: SankeyNode[]) => void;
  onLinksChange: (links: SankeyLink[]) => void;
  onReset: () => void;
}

export default function DataEditor({
  nodes,
  links,
  onNodesChange,
  onLinksChange,
  onReset,
}: DataEditorProps) {
  const [newNodeName, setNewNodeName] = useState("");
  const [newNodeColor, setNewNodeColor] = useState("#6C5CE7");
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

  const handleAddLink = () => {
    if (!newLinkSource || !newLinkTarget || newLinkSource === newLinkTarget)
      return;
    const value = Number(newLinkValue);
    if (!value || value <= 0) return;
    onLinksChange([
      ...links,
      { source: newLinkSource, target: newLinkTarget, value },
    ]);
    setNewLinkSource("");
    setNewLinkTarget("");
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
    <div className="flex flex-col gap-3">
      {/* Add Node */}
      <Card>
        <CardContent className="flex flex-col gap-3 p-3">
          <Label className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            Add Node
          </Label>
          <div className="flex gap-2 items-center">
            <Input
              placeholder="Node name"
              value={newNodeName}
              onChange={(e) => setNewNodeName(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAddNode()}
              className="flex-1 h-8 text-xs"
            />
            <Popover>
              <PopoverTrigger
                className="size-8 rounded-md border border-input shrink-0 cursor-pointer"
                style={{ backgroundColor: newNodeColor }}
                aria-label="Pick color"
              />
              <PopoverContent className="w-auto p-3" align="end">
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
                  <Separator />
                  <Input
                    type="color"
                    value={newNodeColor}
                    onChange={(e) => setNewNodeColor(e.target.value)}
                    className="h-8 w-full p-0.5 cursor-pointer"
                  />
                </div>
              </PopoverContent>
            </Popover>
            <Button onClick={handleAddNode} size="sm" className="h-8 text-xs px-3">
              Add
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Node List */}
      <Card>
        <CardContent className="flex flex-col gap-2 p-3">
          <div className="flex items-center justify-between">
            <Label className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              Nodes
            </Label>
            <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
              {nodes.length}
            </Badge>
          </div>
          <div className="flex flex-col gap-0.5 max-h-52 overflow-y-auto -mx-1 px-1">
            {nodes.map((node, index) => (
              <div
                key={`${node.name}-${index}`}
                className="flex items-center gap-2 rounded-md px-2 py-1.5 hover:bg-muted/50 group"
              >
                <span
                  className="inline-block size-2.5 shrink-0 rounded-full ring-1 ring-border"
                  style={{ backgroundColor: node.itemStyle?.color }}
                />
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
                    className="flex-1 truncate text-left text-xs text-foreground/80 hover:text-foreground"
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
                  size="icon"
                  className="size-5 opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive"
                  onClick={() => handleDeleteNode(index)}
                  aria-label={`Delete ${node.name}`}
                >
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                    <path d="M3 3l6 6M9 3l-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Add Link */}
      <Card>
        <CardContent className="flex flex-col gap-3 p-3">
          <Label className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
            Add Link
          </Label>
          <div className="flex gap-2">
            <Select
              value={newLinkSource}
              onValueChange={(value) => setNewLinkSource(value as string)}
            >
              <SelectTrigger className="flex-1 h-8 text-xs">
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
            <span className="text-muted-foreground text-xs self-center">→</span>
            <Select
              value={newLinkTarget}
              onValueChange={(value) => setNewLinkTarget(value as string)}
            >
              <SelectTrigger className="flex-1 h-8 text-xs">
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
          <div className="flex gap-2">
            <Input
              type="number"
              placeholder="Value"
              value={newLinkValue}
              onChange={(e) => setNewLinkValue(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleAddLink()}
              className="flex-1 h-8 text-xs"
            />
            <Button onClick={handleAddLink} size="sm" className="h-8 text-xs px-3">
              Add
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Link List */}
      <Card>
        <CardContent className="flex flex-col gap-2 p-3">
          <div className="flex items-center justify-between">
            <Label className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              Links
            </Label>
            <Badge variant="secondary" className="text-[10px] px-1.5 py-0">
              {links.length}
            </Badge>
          </div>
          <div className="flex flex-col gap-0.5 max-h-52 overflow-y-auto -mx-1 px-1">
            {links.map((link, index) => (
              <div
                key={`${link.source}-${link.target}-${index}`}
                className="flex items-center gap-2 rounded-md px-2 py-1.5 hover:bg-muted/50 group"
              >
                <span className="flex-1 truncate text-xs text-foreground/80">
                  {link.source} → {link.target}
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
                    className="text-[11px] tabular-nums font-mono text-muted-foreground hover:text-foreground"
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
                  size="icon"
                  className="size-5 opacity-0 group-hover:opacity-100 text-muted-foreground hover:text-destructive"
                  onClick={() => handleDeleteLink(index)}
                  aria-label={`Delete link`}
                >
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                    <path d="M3 3l6 6M9 3l-6 6" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                  </svg>
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Reset */}
      <Button
        variant="outline"
        onClick={onReset}
        className="w-full text-xs h-8"
      >
        Reset to Sample Data
      </Button>
    </div>
  );
}
