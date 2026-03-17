"use client";

import { useTheme } from "next-themes";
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
import { Separator } from "@/components/ui/separator";
import { Card, CardContent } from "@/components/ui/card";
import { ChartConfig } from "@/lib/types";
import { PALETTE_NAMES, PALETTES } from "@/lib/palettes";

interface VisualControlsProps {
  config: ChartConfig;
  onChange: (updates: Partial<ChartConfig>) => void;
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
        <Label className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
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

export default function VisualControls({
  config,
  onChange,
}: VisualControlsProps) {
  const { theme, setTheme } = useTheme();

  return (
    <div className="flex flex-col gap-3">
      {/* Colors */}
      <Card>
        <CardContent className="flex flex-col gap-4 p-3">
          <ControlRow label="Palette">
            <Select
              value={config.palette}
              onValueChange={(value) => onChange({ palette: value as string })}
            >
              <SelectTrigger className="h-8 text-xs">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PALETTE_NAMES.map((name) => (
                  <SelectItem key={name} value={name}>
                    <div className="flex items-center gap-2">
                      <div className="flex gap-0.5">
                        {PALETTES[name].slice(0, 5).map((color, i) => (
                          <span
                            key={i}
                            className="inline-block size-2.5 rounded-full"
                            style={{ backgroundColor: color }}
                          />
                        ))}
                      </div>
                      <span className="capitalize text-xs">{name}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </ControlRow>
        </CardContent>
      </Card>

      {/* Links */}
      <Card>
        <CardContent className="flex flex-col gap-4 p-3">
          <ControlRow label="Link Opacity" value={config.linkOpacity.toFixed(1)}>
            <Slider
              min={0.1}
              max={1.0}
              step={0.05}
              value={config.linkOpacity}
              onValueChange={(value) =>
                onChange({ linkOpacity: value as number })
              }
            />
          </ControlRow>

          <Separator />

          <ControlRow label="Link Curvature" value={config.linkCurvature.toFixed(1)}>
            <Slider
              min={0.0}
              max={1.0}
              step={0.05}
              value={config.linkCurvature}
              onValueChange={(value) =>
                onChange({ linkCurvature: value as number })
              }
            />
          </ControlRow>
        </CardContent>
      </Card>

      {/* Nodes */}
      <Card>
        <CardContent className="flex flex-col gap-4 p-3">
          <ControlRow label="Node Width" value={`${config.nodeWidth}px`}>
            <Slider
              min={10}
              max={60}
              step={1}
              value={config.nodeWidth}
              onValueChange={(value) =>
                onChange({ nodeWidth: value as number })
              }
            />
          </ControlRow>

          <Separator />

          <ControlRow label="Node Gap" value={`${config.nodeGap}px`}>
            <Slider
              min={5}
              max={50}
              step={1}
              value={config.nodeGap}
              onValueChange={(value) =>
                onChange({ nodeGap: value as number })
              }
            />
          </ControlRow>
        </CardContent>
      </Card>

      {/* Layout */}
      <Card>
        <CardContent className="flex flex-col gap-4 p-3">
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

          <Separator />

          <ControlRow label="Label Position">
            <Select
              value={config.labelPosition}
              onValueChange={(value) =>
                onChange({
                  labelPosition: value as ChartConfig["labelPosition"],
                })
              }
            >
              <SelectTrigger className="h-8 text-xs">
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

          <Separator />

          <ControlRow label="Label Size" value={`${config.labelFontSize}px`}>
            <Slider
              min={10}
              max={24}
              step={1}
              value={config.labelFontSize}
              onValueChange={(value) =>
                onChange({ labelFontSize: value as number })
              }
            />
          </ControlRow>
        </CardContent>
      </Card>

      {/* Toggles */}
      <Card>
        <CardContent className="flex flex-col gap-3 p-3">
          <div className="flex items-center justify-between">
            <Label className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              Dark Mode
            </Label>
            <Switch
              checked={theme === "dark"}
              onCheckedChange={(checked) =>
                setTheme(checked ? "dark" : "light")
              }
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <Label className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground">
              Animation
            </Label>
            <Switch
              checked={config.animation}
              onCheckedChange={(checked) =>
                onChange({ animation: checked })
              }
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
