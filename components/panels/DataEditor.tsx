"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { SankeyNode, SankeyLink } from "@/lib/types";

const LABEL_STYLE =
  "text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400";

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
    if (!trimmed) return;
    if (nodes.some((n) => n.name === trimmed)) return;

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
    <div className="flex flex-col gap-6">
      {/* Add Node */}
      <div className="flex flex-col gap-2">
        <Label className={LABEL_STYLE}>Add Node</Label>
        <div className="flex gap-2">
          <Input
            placeholder="Node name"
            value={newNodeName}
            onChange={(e) => setNewNodeName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleAddNode()}
            className="flex-1"
          />
          <input
            type="color"
            value={newNodeColor}
            onChange={(e) => setNewNodeColor(e.target.value)}
            className="h-8 w-8 cursor-pointer rounded border border-input bg-transparent p-0.5"
          />
          <Button onClick={handleAddNode} size="sm">
            Add
          </Button>
        </div>
      </div>

      {/* Node List */}
      <div className="flex flex-col gap-2">
        <Label className={LABEL_STYLE}>Nodes ({nodes.length})</Label>
        <div className="flex flex-col gap-1 max-h-48 overflow-y-auto">
          {nodes.map((node, index) => (
            <div
              key={node.name}
              className="flex items-center gap-2 rounded px-2 py-1 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <span
                className="inline-block size-3 shrink-0 rounded-full"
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
                  className="flex-1 truncate text-left text-sm text-slate-700 dark:text-slate-300"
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
                onClick={() => handleDeleteNode(index)}
                aria-label={`Delete ${node.name}`}
              >
                X
              </Button>
            </div>
          ))}
        </div>
      </div>

      {/* Add Link */}
      <div className="flex flex-col gap-2">
        <Label className={LABEL_STYLE}>Add Link</Label>
        <div className="flex gap-2">
          <Select
            value={newLinkSource}
            onValueChange={(value) => setNewLinkSource(value as string)}
          >
            <SelectTrigger className="flex-1">
              <SelectValue placeholder="Source" />
            </SelectTrigger>
            <SelectContent>
              {nodes.map((n) => (
                <SelectItem key={n.name} value={n.name}>
                  {n.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select
            value={newLinkTarget}
            onValueChange={(value) => setNewLinkTarget(value as string)}
          >
            <SelectTrigger className="flex-1">
              <SelectValue placeholder="Target" />
            </SelectTrigger>
            <SelectContent>
              {nodes.map((n) => (
                <SelectItem key={n.name} value={n.name}>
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
            className="flex-1"
          />
          <Button onClick={handleAddLink} size="sm">
            Add
          </Button>
        </div>
      </div>

      {/* Link List */}
      <div className="flex flex-col gap-2">
        <Label className={LABEL_STYLE}>Links ({links.length})</Label>
        <div className="flex flex-col gap-1 max-h-48 overflow-y-auto">
          {links.map((link, index) => (
            <div
              key={`${link.source}-${link.target}-${index}`}
              className="flex items-center gap-2 rounded px-2 py-1 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              <span className="flex-1 truncate text-sm text-slate-700 dark:text-slate-300">
                {link.source} &rarr; {link.target}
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
                  className="text-xs tabular-nums text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
                  onClick={() => {
                    setEditingLinkIndex(index);
                    setEditingLinkValue(String(link.value));
                  }}
                >
                  {link.value}
                </button>
              )}
              <Button
                variant="ghost"
                size="icon-xs"
                onClick={() => handleDeleteLink(index)}
                aria-label={`Delete link from ${link.source} to ${link.target}`}
              >
                X
              </Button>
            </div>
          ))}
        </div>
      </div>

      {/* Reset */}
      <Button variant="outline" onClick={onReset} className="w-full">
        Reset to Sample Data
      </Button>
    </div>
  );
}
