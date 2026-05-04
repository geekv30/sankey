"use client";

import { ChartType, CHART_TYPES } from "@/lib/types";
import {
  GitBranchPlus,
  TrendingDown,
  CircleDot,
  Network,
  PieChart,
  BarChart3,
} from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface ChartTypeSelectorProps {
  value: ChartType;
  onChange: (type: ChartType) => void;
}

const ICONS: Record<ChartType, React.ElementType> = {
  sankey: GitBranchPlus,
  funnel: TrendingDown,
  chord: CircleDot,
  graph: Network,
  sunburst: PieChart,
  bar: BarChart3,
};

export default function ChartTypeSelector({
  value,
  onChange,
}: ChartTypeSelectorProps) {
  return (
    <TooltipProvider>
      <div className="flex items-center gap-0.5 p-1 rounded-xl bg-card/90 backdrop-blur-md border shadow-sm">
        {CHART_TYPES.map(({ value: type, label, description }) => {
          const isActive = value === type;
          const Icon = ICONS[type];
          return (
            <Tooltip key={type}>
              <TooltipTrigger
                render={
                  <button
                    onClick={() => onChange(type)}
                    className={`
                      relative flex items-center gap-1.5 px-2.5 h-7 rounded-lg text-xs font-medium
                      transition-all duration-150 cursor-pointer
                      ${
                        isActive
                          ? "bg-foreground text-background shadow-sm"
                          : "text-muted-foreground hover:text-foreground hover:bg-muted/60"
                      }
                    `}
                    aria-label={`Switch to ${label} chart`}
                    aria-pressed={isActive}
                  >
                    <Icon className="size-3.5" />
                    <span className="hidden md:inline">{label}</span>
                  </button>
                }
              />
              <TooltipContent side="bottom" sideOffset={8}>
                <p className="text-xs font-medium">{label}</p>
                <p className="text-[10px] text-muted-foreground">{description}</p>
              </TooltipContent>
            </Tooltip>
          );
        })}
      </div>
    </TooltipProvider>
  );
}
