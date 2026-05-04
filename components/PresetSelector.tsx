"use client";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import { PRESETS } from "@/lib/sampleData";

interface PresetSelectorProps {
  value: string;
  onChange: (id: string) => void;
}

export default function PresetSelector({
  value,
  onChange,
}: PresetSelectorProps) {
  const current = PRESETS.find((p) => p.id === value) ?? PRESETS[0];

  return (
    <Select value={value} onValueChange={(v) => v && onChange(v)}>
      <SelectTrigger
        className="h-8 px-2.5 gap-2 text-xs border-border/80 hover:bg-muted/40 transition-colors min-w-[200px]"
      >
        <span className="text-base leading-none">{current.emoji}</span>
        <span className="font-medium text-foreground/90 flex-1 text-left truncate">
          {current.name}
        </span>
      </SelectTrigger>
      <SelectContent align="center" className="min-w-[280px]" alignItemWithTrigger={false}>
        {PRESETS.map((preset) => (
          <SelectItem key={preset.id} value={preset.id} className="py-2">
            <div className="flex items-start gap-2.5 w-full">
              <span className="text-base leading-none mt-0.5">{preset.emoji}</span>
              <div className="flex flex-col gap-0.5 min-w-0">
                <span className="text-xs font-medium text-foreground">
                  {preset.name}
                </span>
                <span className="text-[10px] text-muted-foreground leading-snug">
                  {preset.description}
                </span>
              </div>
            </div>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
