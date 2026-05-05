"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { SankeyNode, SankeyLink } from "@/lib/types";
import { PALETTES } from "@/lib/palettes";
import { parseLinks, serializeLinks } from "@/lib/textParser";
import { ArrowRight, Plus, RotateCcw, X, AlertCircle } from "lucide-react";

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
    <div className="flex flex-col gap-2.5">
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
      <div className="rounded-xl border bg-card flex flex-col">{children}</div>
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
  const [mode, setMode] = useState<"builder" | "text">("builder");

  return (
    <div className="flex flex-col gap-4">
      <ToggleGroup
        value={[mode]}
        onValueChange={(v) => v.length && setMode(v[0] as "builder" | "text")}
        variant="outline"
        size="sm"
        className="w-full"
      >
        <ToggleGroupItem value="builder" className="flex-1 text-xs">
          Builder
        </ToggleGroupItem>
        <ToggleGroupItem value="text" className="flex-1 text-xs">
          Text
        </ToggleGroupItem>
      </ToggleGroup>

      {mode === "builder" ? (
        <BuilderMode
          nodes={nodes}
          links={links}
          onNodesChange={onNodesChange}
          onLinksChange={onLinksChange}
        />
      ) : (
        <TextMode
          nodes={nodes}
          links={links}
          onNodesChange={onNodesChange}
          onLinksChange={onLinksChange}
        />
      )}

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

/* ────────────────────────────────────────────────────────────
 * Builder mode
 * ──────────────────────────────────────────────────────────── */

function BuilderMode({
  nodes,
  links,
  onNodesChange,
  onLinksChange,
}: Omit<DataEditorProps, "onReset">) {
  const [editingNodeIndex, setEditingNodeIndex] = useState<number | null>(null);
  const [editingNodeName, setEditingNodeName] = useState("");
  const [editingLinkIndex, setEditingLinkIndex] = useState<number | null>(null);
  const [editingLinkValue, setEditingLinkValue] = useState("");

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

  const handleDeleteLink = (index: number) => {
    onLinksChange(links.filter((_, i) => i !== index));
  };

  const handleEditLinkValue = (index: number) => {
    const value = Number(editingLinkValue);
    if (!value || value <= 0) {
      setEditingLinkIndex(null);
      return;
    }
    onLinksChange(links.map((l, i) => (i === index ? { ...l, value } : l)));
    setEditingLinkIndex(null);
  };

  const handleAddLink = (link: SankeyLink, newNames: string[]) => {
    if (newNames.length > 0) {
      onNodesChange(addMissingNodes(nodes, newNames));
    }
    onLinksChange([...links, link]);
  };

  return (
    <div className="flex flex-col gap-4">
      <Section title="Add link">
        <div className="p-3">
          <SmartLinkInput nodes={nodes} onAdd={handleAddLink} />
          <p className="text-[10px] text-muted-foreground/70 mt-2 px-0.5">
            Type to use an existing node or create a new one. Press <kbd className="font-mono">Enter</kbd> to advance.
          </p>
        </div>
      </Section>

      <Section title="Nodes" count={nodes.length}>
        {nodes.length === 0 ? (
          <p className="text-xs text-muted-foreground/70 px-3 py-4 text-center">
            No nodes yet. Add a link above to create them automatically.
          </p>
        ) : (
          <div className="flex flex-col gap-0.5 max-h-60 overflow-y-auto p-2 scrollable">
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
        )}
      </Section>

      <Section title="Links" count={links.length}>
        {links.length === 0 ? (
          <p className="text-xs text-muted-foreground/70 px-3 py-4 text-center">
            No links yet.
          </p>
        ) : (
          <div className="flex flex-col gap-0.5 max-h-72 overflow-y-auto p-2 scrollable">
            {links.map((link, index) => (
              <div
                key={`${link.source}-${link.target}-${index}`}
                className="flex items-center gap-2 rounded-md px-1.5 py-1 hover:bg-muted/50 group transition-colors"
              >
                <span className="flex-1 truncate text-xs text-foreground/80 flex items-center gap-1.5 min-w-0">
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
        )}
      </Section>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────
 * Smart link input — autocomplete-or-create on both fields
 * ──────────────────────────────────────────────────────────── */

interface SmartLinkInputProps {
  nodes: SankeyNode[];
  onAdd: (link: SankeyLink, newNodeNames: string[]) => void;
  dropDirection?: "up" | "down";
}

export interface SmartLinkInputHandle {
  focusSource: () => void;
}

export const SmartLinkInput = forwardRef<SmartLinkInputHandle, SmartLinkInputProps>(
  function SmartLinkInput({ nodes, onAdd, dropDirection = "down" }, ref) {
    const [source, setSource] = useState("");
    const [target, setTarget] = useState("");
    const [value, setValue] = useState("100");
    const sourceRef = useRef<HTMLInputElement>(null);
    const targetRef = useRef<HTMLInputElement>(null);
    const valueRef = useRef<HTMLInputElement>(null);

    useImperativeHandle(ref, () => ({
      focusSource: () => sourceRef.current?.focus(),
    }));

    const valid =
      source.trim() &&
      target.trim() &&
      source.trim() !== target.trim() &&
      Number(value) > 0;

    const submit = () => {
      if (!valid) return;
      const s = source.trim();
      const t = target.trim();
      const newNames: string[] = [];
      if (!nodes.some((n) => n.name === s)) newNames.push(s);
      if (!nodes.some((n) => n.name === t) && t !== s) newNames.push(t);
      onAdd({ source: s, target: t, value: Number(value) }, newNames);
      setSource("");
      setTarget("");
      setValue("100");
      sourceRef.current?.focus();
    };

    const nodeNames = useMemo(() => nodes.map((n) => n.name), [nodes]);

    return (
      <div className="flex flex-col gap-2">
        <div className="flex items-center gap-1.5">
          <AutocompleteInput
            ref={sourceRef}
            value={source}
            onChange={setSource}
            options={nodeNames}
            placeholder="Source"
            dropDirection={dropDirection}
            onCommit={() => targetRef.current?.focus()}
          />
          <ArrowRight className="size-3.5 text-muted-foreground/60 shrink-0" />
          <AutocompleteInput
            ref={targetRef}
            value={target}
            onChange={setTarget}
            options={nodeNames}
            placeholder="Target"
            dropDirection={dropDirection}
            onCommit={() => valueRef.current?.focus()}
          />
        </div>
        <div className="flex gap-1.5">
          <Input
            ref={valueRef}
            type="number"
            placeholder="Value"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && submit()}
            className="flex-1 h-8 text-xs"
          />
          <Button
            onClick={submit}
            size="sm"
            className="h-8 px-3"
            disabled={!valid}
          >
            <Plus className="size-3.5" />
            <span className="ml-1">Add</span>
          </Button>
        </div>
      </div>
    );
  }
);

/* ────────────────────────────────────────────────────────────
 * Autocomplete-or-create input
 * ──────────────────────────────────────────────────────────── */

interface AutocompleteInputProps {
  value: string;
  onChange: (next: string) => void;
  options: string[];
  placeholder: string;
  onCommit: () => void;
  dropDirection?: "up" | "down";
}

export const AutocompleteInput = forwardRef<HTMLInputElement, AutocompleteInputProps>(
  function AutocompleteInput(
    { value, onChange, options, placeholder, onCommit, dropDirection = "down" },
    ref
  ) {
    const [open, setOpen] = useState(false);
    const [highlight, setHighlight] = useState(0);
    const wrapRef = useRef<HTMLDivElement>(null);

    const matches = useMemo(() => {
      const q = value.trim().toLowerCase();
      if (!q) return options.slice(0, 8);
      return options.filter((o) => o.toLowerCase().includes(q)).slice(0, 8);
    }, [value, options]);

    const isExact = options.some(
      (o) => o.toLowerCase() === value.trim().toLowerCase()
    );
    const showCreate = value.trim().length > 0 && !isExact;

    const items = [
      ...matches.map((m) => ({ kind: "match" as const, label: m })),
      ...(showCreate ? [{ kind: "create" as const, label: value.trim() }] : []),
    ];

    useEffect(() => {
      const onClick = (e: MouseEvent) => {
        if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
      };
      document.addEventListener("mousedown", onClick);
      return () => document.removeEventListener("mousedown", onClick);
    }, []);

    return (
      <div ref={wrapRef} className="relative flex-1 min-w-0">
        <Input
          ref={ref}
          value={value}
          onChange={(e) => {
            onChange(e.target.value);
            setOpen(true);
            setHighlight(0);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              e.preventDefault();
              const item = items[highlight];
              if (item) onChange(item.label);
              setOpen(false);
              onCommit();
            } else if (e.key === "ArrowDown") {
              e.preventDefault();
              setOpen(true);
              setHighlight((h) => Math.min(items.length - 1, h + 1));
            } else if (e.key === "ArrowUp") {
              e.preventDefault();
              setHighlight((h) => Math.max(0, h - 1));
            } else if (e.key === "Escape") {
              setOpen(false);
            } else if (e.key === "Tab") {
              const item = items[highlight];
              if (item) onChange(item.label);
              setOpen(false);
            }
          }}
          placeholder={placeholder}
          className="h-8 text-xs"
        />
        {open && items.length > 0 && (
          <div
            className={`absolute left-0 right-0 z-30 rounded-md border bg-popover shadow-md ring-1 ring-foreground/10 max-h-56 overflow-y-auto py-1 scrollable ${
              dropDirection === "up" ? "bottom-full mb-1" : "top-full mt-1"
            }`}
          >
            {items.map((item, idx) => (
              <button
                key={`${item.kind}-${item.label}`}
                type="button"
                className={`w-full text-left px-2 py-1 text-xs flex items-center gap-2 ${
                  idx === highlight
                    ? "bg-accent text-accent-foreground"
                    : "hover:bg-accent/60"
                }`}
                onMouseEnter={() => setHighlight(idx)}
                onMouseDown={(e) => {
                  e.preventDefault();
                  onChange(item.label);
                  setOpen(false);
                  onCommit();
                }}
              >
                {item.kind === "create" ? (
                  <>
                    <Plus className="size-3 text-muted-foreground" />
                    <span>
                      Create &ldquo;
                      <span className="font-medium">{item.label}</span>
                      &rdquo;
                    </span>
                  </>
                ) : (
                  <span className="truncate">{item.label}</span>
                )}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }
);

/* ────────────────────────────────────────────────────────────
 * Text mode
 * ──────────────────────────────────────────────────────────── */

function TextMode({
  nodes,
  links,
  onNodesChange,
  onLinksChange,
}: Omit<DataEditorProps, "onReset">) {
  const [text, setText] = useState(() => serializeLinks(links));
  const [errors, setErrors] = useState<{ line: number; raw: string; reason: string }[]>([]);
  const lastSyncedFromProps = useRef(text);

  useEffect(() => {
    const incoming = serializeLinks(links);
    // Only re-seed the textarea if the user hasn't diverged from the previous
    // synced value (i.e. an external change like a preset switch happened).
    if (lastSyncedFromProps.current === text) {
      setText(incoming);
    }
    lastSyncedFromProps.current = incoming;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [links]);

  const handleApply = () => {
    const result = parseLinks(text);
    setErrors(result.errors);
    if (result.links.length === 0) return;

    const palette = PALETTES.vercel;
    const seen = new Map<string, SankeyNode>();
    for (const n of nodes) seen.set(n.name, n);
    const ordered: SankeyNode[] = [];
    let colorIdx = 0;
    for (const link of result.links) {
      for (const name of [link.source, link.target]) {
        if (!ordered.some((n) => n.name === name)) {
          const existing = seen.get(name);
          ordered.push(
            existing ?? {
              name,
              itemStyle: { color: palette[colorIdx++ % palette.length] },
            }
          );
        }
      }
    }
    onNodesChange(ordered);
    onLinksChange(result.links);
  };

  const linesCount = text.split("\n").filter((l) => l.trim()).length;

  return (
    <div className="flex flex-col gap-3">
      <div className="rounded-xl border bg-card overflow-hidden">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
              e.preventDefault();
              handleApply();
            }
          }}
          spellCheck={false}
          placeholder={"Homepage [4500] Product Page\nHomepage [3200] Search\nSearch [2800] Product Page"}
          className="w-full h-72 px-3 py-2.5 text-xs font-mono leading-relaxed bg-transparent outline-none resize-none scrollable"
        />
        <div className="flex items-center justify-between border-t bg-muted/30 px-3 py-2">
          <div className="text-[10px] text-muted-foreground tabular-nums">
            {linesCount} line{linesCount === 1 ? "" : "s"}
          </div>
          <Button size="sm" onClick={handleApply} className="h-7 text-xs">
            Apply
            <kbd className="ml-1 text-[9px] font-mono opacity-60">⌘↵</kbd>
          </Button>
        </div>
      </div>

      {errors.length > 0 && (
        <div className="rounded-lg border border-destructive/30 bg-destructive/5 p-2.5">
          <div className="flex items-center gap-1.5 text-[11px] text-destructive font-medium mb-1.5">
            <AlertCircle className="size-3" />
            {errors.length} line{errors.length > 1 ? "s" : ""} couldn&apos;t be parsed
          </div>
          <ul className="flex flex-col gap-0.5">
            {errors.slice(0, 4).map((err) => (
              <li
                key={err.line}
                className="text-[10px] font-mono text-destructive/80 truncate"
              >
                Line {err.line}: {err.raw.trim() || "(empty)"}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="rounded-lg bg-muted/40 px-3 py-2.5 text-[10px] text-muted-foreground leading-relaxed flex flex-col gap-0.5">
        <div className="font-medium text-foreground/70 mb-1">Format examples</div>
        <code className="font-mono">Homepage [4500] Product Page</code>
        <code className="font-mono">Homepage -&gt; Search [3200]</code>
        <code className="font-mono">Search, Product Page, 2800</code>
      </div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────
 * Helpers
 * ──────────────────────────────────────────────────────────── */

function addMissingNodes(nodes: SankeyNode[], newNames: string[]): SankeyNode[] {
  if (newNames.length === 0) return nodes;
  const palette = PALETTES.vercel;
  const known = new Set(nodes.map((n) => n.name));
  const next = [...nodes];
  for (const name of newNames) {
    if (!known.has(name)) {
      next.push({
        name,
        itemStyle: { color: palette[next.length % palette.length] },
      });
      known.add(name);
    }
  }
  return next;
}
