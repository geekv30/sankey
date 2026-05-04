"use client";

interface StatsOverlayProps {
  totalFlow: number;
  nodeCount: number;
  linkCount: number;
}

function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}k`;
  return n.toLocaleString();
}

function Stat({
  label,
  value,
}: {
  label: string;
  value: string;
}) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-[10px] uppercase tracking-wider font-medium text-muted-foreground/80">
        {label}
      </span>
      <span className="text-[15px] font-semibold tabular-nums tracking-tight text-foreground leading-none">
        {value}
      </span>
    </div>
  );
}

export default function StatsOverlay({
  totalFlow,
  nodeCount,
  linkCount,
}: StatsOverlayProps) {
  return (
    <div className="rounded-xl bg-card/90 backdrop-blur-md border px-3.5 py-2.5 flex items-center gap-5 shadow-sm">
      <Stat label="Total flow" value={formatNumber(totalFlow)} />
      <div className="h-7 w-px bg-border/60" />
      <Stat label="Nodes" value={String(nodeCount)} />
      <div className="h-7 w-px bg-border/60" />
      <Stat label="Links" value={String(linkCount)} />
    </div>
  );
}
