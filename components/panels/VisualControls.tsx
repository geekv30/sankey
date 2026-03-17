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
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { ChartConfig } from "@/lib/types";
import { PALETTE_NAMES, PALETTES } from "@/lib/palettes";

const LABEL_STYLE =
  "text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400";

interface VisualControlsProps {
  config: ChartConfig;
  onChange: (updates: Partial<ChartConfig>) => void;
}

export default function VisualControls({
  config,
  onChange,
}: VisualControlsProps) {
  const { theme, setTheme } = useTheme();

  return (
    <div className="flex flex-col gap-5">
      {/* Color Palette */}
      <div className="flex flex-col gap-2">
        <Label className={LABEL_STYLE}>Color Palette</Label>
        <Select
          value={config.palette}
          onValueChange={(value) => onChange({ palette: value as string })}
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Select palette" />
          </SelectTrigger>
          <SelectContent>
            {PALETTE_NAMES.map((name) => (
              <SelectItem key={name} value={name}>
                <div className="flex items-center gap-2">
                  <div className="flex gap-0.5">
                    {PALETTES[name].slice(0, 5).map((color) => (
                      <span
                        key={color}
                        className="inline-block size-3 rounded-full"
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                  <span className="capitalize">{name}</span>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Link Opacity */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <Label className={LABEL_STYLE}>Link Opacity</Label>
          <span className="text-xs tabular-nums text-slate-500">
            {config.linkOpacity.toFixed(1)}
          </span>
        </div>
        <Slider
          min={0.1}
          max={1.0}
          step={0.1}
          value={config.linkOpacity}
          onValueChange={(value) =>
            onChange({ linkOpacity: value as number })
          }
        />
      </div>

      {/* Link Curvature */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <Label className={LABEL_STYLE}>Link Curvature</Label>
          <span className="text-xs tabular-nums text-slate-500">
            {config.linkCurvature.toFixed(1)}
          </span>
        </div>
        <Slider
          min={0.0}
          max={1.0}
          step={0.1}
          value={config.linkCurvature}
          onValueChange={(value) =>
            onChange({ linkCurvature: value as number })
          }
        />
      </div>

      {/* Node Width */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <Label className={LABEL_STYLE}>Node Width</Label>
          <span className="text-xs tabular-nums text-slate-500">
            {config.nodeWidth}px
          </span>
        </div>
        <Slider
          min={10}
          max={60}
          step={1}
          value={config.nodeWidth}
          onValueChange={(value) =>
            onChange({ nodeWidth: value as number })
          }
        />
      </div>

      {/* Node Gap */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <Label className={LABEL_STYLE}>Node Gap</Label>
          <span className="text-xs tabular-nums text-slate-500">
            {config.nodeGap}px
          </span>
        </div>
        <Slider
          min={5}
          max={50}
          step={1}
          value={config.nodeGap}
          onValueChange={(value) =>
            onChange({ nodeGap: value as number })
          }
        />
      </div>

      {/* Orientation */}
      <div className="flex flex-col gap-2">
        <Label className={LABEL_STYLE}>Orientation</Label>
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
        >
          <ToggleGroupItem value="horizontal" className="flex-1">
            Horizontal
          </ToggleGroupItem>
          <ToggleGroupItem value="vertical" className="flex-1">
            Vertical
          </ToggleGroupItem>
        </ToggleGroup>
      </div>

      {/* Label Position */}
      <div className="flex flex-col gap-2">
        <Label className={LABEL_STYLE}>Label Position</Label>
        <Select
          value={config.labelPosition}
          onValueChange={(value) =>
            onChange({
              labelPosition: value as ChartConfig["labelPosition"],
            })
          }
        >
          <SelectTrigger className="w-full">
            <SelectValue placeholder="Select position" />
          </SelectTrigger>
          <SelectContent>
            {(["left", "right", "inside", "top"] as const).map((pos) => (
              <SelectItem key={pos} value={pos}>
                <span className="capitalize">{pos}</span>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Label Font Size */}
      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <Label className={LABEL_STYLE}>Label Font Size</Label>
          <span className="text-xs tabular-nums text-slate-500">
            {config.labelFontSize}px
          </span>
        </div>
        <Slider
          min={10}
          max={24}
          step={1}
          value={config.labelFontSize}
          onValueChange={(value) =>
            onChange({ labelFontSize: value as number })
          }
        />
      </div>

      {/* Theme Toggle */}
      <div className="flex items-center justify-between">
        <Label className={LABEL_STYLE}>Theme</Label>
        <ToggleGroup
          value={[theme === "dark" ? "dark" : "light"]}
          onValueChange={(value) => {
            if (value.length > 0) {
              setTheme(value[0]);
            }
          }}
          variant="outline"
          size="sm"
        >
          <ToggleGroupItem value="light">Light</ToggleGroupItem>
          <ToggleGroupItem value="dark">Dark</ToggleGroupItem>
        </ToggleGroup>
      </div>

      {/* Animation Toggle */}
      <div className="flex items-center justify-between">
        <Label className={LABEL_STYLE}>Animation</Label>
        <Button
          variant={config.animation ? "default" : "outline"}
          size="sm"
          onClick={() => onChange({ animation: !config.animation })}
        >
          {config.animation ? "On" : "Off"}
        </Button>
      </div>
    </div>
  );
}
