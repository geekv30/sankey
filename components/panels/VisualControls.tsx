"use client";

import { Slider } from "@/components/ui/slider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { ChartConfig } from "@/lib/types";
import { PALETTE_LIST, PALETTES } from "@/lib/palettes";

interface VisualControlsProps {
  config: ChartConfig;
  onChange: (updates: Partial<ChartConfig>) => void;
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-3">
      <Label className="text-[10px] font-semibold uppercase tracking-[0.08em] text-muted-foreground/80 px-0.5">
        {title}
      </Label>
      <div className="rounded-xl border bg-card p-3.5 flex flex-col gap-4">
        {children}
      </div>
    </div>
  );
}

function ControlRow({
  label,
  value,
  children,
}: {
  label: string;
  value?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between">
        <Label className="text-xs font-medium text-foreground/80">
          {label}
        </Label>
        {value && (
          <span className="text-[11px] tabular-nums text-muted-foreground font-mono">
            {value}
          </span>
        )}
      </div>
      {children}
    </div>
  );
}

function InlineRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between">
      <Label className="text-xs font-medium text-foreground/80">{label}</Label>
      {children}
    </div>
  );
}

function Divider() {
  return <div className="h-px bg-border/60 -mx-1.5" />;
}

export default function VisualControls({
  config,
  onChange,
}: VisualControlsProps) {
  return (
    <div className="flex flex-col gap-5">
      {/* Theme — Palette */}
      <Section title="Theme">
        <ControlRow label="Color palette">
          <Select
            value={config.palette}
            onValueChange={(value) => onChange({ palette: value as string })}
          >
            <SelectTrigger className="h-8 text-xs w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {PALETTE_LIST.map((p) => (
                <SelectItem key={p.id} value={p.id}>
                  <div className="flex items-center gap-2 w-full">
                    <div className="flex">
                      {PALETTES[p.id].slice(0, 5).map((color, i) => (
                        <span
                          key={i}
                          className="inline-block size-2.5 rounded-full ring-1 ring-background"
                          style={{
                            backgroundColor: color,
                            marginLeft: i === 0 ? 0 : -3,
                          }}
                        />
                      ))}
                    </div>
                    <span className="text-xs">{p.label}</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </ControlRow>

        <Divider />

        <div className="flex flex-wrap gap-1">
          {PALETTES[config.palette]?.slice(0, 10).map((c, i) => (
            <span
              key={i}
              className="size-5 rounded-md ring-1 ring-border"
              style={{ backgroundColor: c }}
            />
          ))}
        </div>
      </Section>

      {/* Links */}
      <Section title="Links">
        <ControlRow label="Opacity" value={config.linkOpacity.toFixed(2)}>
          <Slider
            min={0.1}
            max={1.0}
            step={0.05}
            value={config.linkOpacity}
            onValueChange={(v) => onChange({ linkOpacity: v as number })}
          />
        </ControlRow>

        <Divider />

        <ControlRow label="Curvature" value={config.linkCurvature.toFixed(2)}>
          <Slider
            min={0.0}
            max={1.0}
            step={0.05}
            value={config.linkCurvature}
            onValueChange={(v) => onChange({ linkCurvature: v as number })}
          />
        </ControlRow>
      </Section>

      {/* Nodes */}
      <Section title="Nodes">
        <ControlRow label="Width" value={`${config.nodeWidth}px`}>
          <Slider
            min={6}
            max={60}
            step={1}
            value={config.nodeWidth}
            onValueChange={(v) => onChange({ nodeWidth: v as number })}
          />
        </ControlRow>

        <Divider />

        <ControlRow label="Gap" value={`${config.nodeGap}px`}>
          <Slider
            min={2}
            max={50}
            step={1}
            value={config.nodeGap}
            onValueChange={(v) => onChange({ nodeGap: v as number })}
          />
        </ControlRow>
      </Section>

      {/* Layout */}
      <Section title="Layout">
        <ControlRow label="Orientation">
          <ToggleGroup
            value={[config.orientation]}
            onValueChange={(value) => {
              if (value.length > 0) {
                onChange({
                  orientation: value[0] as ChartConfig["orientation"],
                });
              }
            }}
            variant="outline"
            className="w-full"
            size="sm"
          >
            <ToggleGroupItem value="horizontal" className="flex-1 text-xs">
              Horizontal
            </ToggleGroupItem>
            <ToggleGroupItem value="vertical" className="flex-1 text-xs">
              Vertical
            </ToggleGroupItem>
          </ToggleGroup>
        </ControlRow>

        <Divider />

        <ControlRow label="Label position">
          <Select
            value={config.labelPosition}
            onValueChange={(value) =>
              onChange({
                labelPosition: value as ChartConfig["labelPosition"],
              })
            }
          >
            <SelectTrigger className="h-8 text-xs w-full">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {(["left", "right", "inside", "top"] as const).map((pos) => (
                <SelectItem key={pos} value={pos}>
                  <span className="capitalize text-xs">{pos}</span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </ControlRow>

        <Divider />

        <ControlRow label="Label size" value={`${config.labelFontSize}px`}>
          <Slider
            min={9}
            max={22}
            step={1}
            value={config.labelFontSize}
            onValueChange={(v) => onChange({ labelFontSize: v as number })}
          />
        </ControlRow>
      </Section>

      {/* Display toggles */}
      <Section title="Display">
        <InlineRow label="Show values">
          <Switch
            checked={config.showValues}
            onCheckedChange={(checked) => onChange({ showValues: checked })}
          />
        </InlineRow>

        <Divider />

        <InlineRow label="Animations">
          <Switch
            checked={config.animation}
            onCheckedChange={(checked) => onChange({ animation: checked })}
          />
        </InlineRow>
      </Section>
    </div>
  );
}
