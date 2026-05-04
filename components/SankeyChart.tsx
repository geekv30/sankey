"use client";

import {
  useRef,
  useEffect,
  useState,
  useCallback,
  forwardRef,
  useImperativeHandle,
} from "react";
import type { ECharts } from "echarts";
import { SankeyNode, SankeyLink, ChartConfig } from "@/lib/types";
import { buildChartOption } from "@/lib/chartBuilders";
import { Maximize2, Minus, Plus } from "lucide-react";

interface SankeyChartProps {
  nodes: SankeyNode[];
  links: SankeyLink[];
  config: ChartConfig;
  isDark: boolean;
}

export interface SankeyChartHandle {
  exportPNG: () => void;
}

const MIN_ZOOM = 0.3;
const MAX_ZOOM = 5;
const ZOOM_STEP = 0.15;

const SankeyChart = forwardRef<SankeyChartHandle, SankeyChartProps>(
  function SankeyChart({ nodes, links, config, isDark }, ref) {
    const chartRef = useRef<HTMLDivElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const instanceRef = useRef<ECharts | null>(null);

    const [zoom, setZoom] = useState(1);
    const [pan, setPan] = useState({ x: 0, y: 0 });
    const isPanning = useRef(false);
    const lastMouse = useRef({ x: 0, y: 0 });

    const isEmpty = links.length === 0;

    useImperativeHandle(
      ref,
      () => ({
        exportPNG: () => {
          if (!instanceRef.current) return;
          const dataURL = instanceRef.current.getDataURL({
            type: "png",
            pixelRatio: 2,
            backgroundColor: isDark ? "#0A0A0A" : "#FFFFFF",
          });
          const a = document.createElement("a");
          a.href = dataURL;
          a.download = `flow-${Date.now()}.png`;
          a.click();
        },
      }),
      [isDark]
    );

    // Reset zoom/pan when chart type changes
    useEffect(() => {
      setZoom(1);
      setPan({ x: 0, y: 0 });
    }, [config.chartType]);

    // Initialize ECharts
    useEffect(() => {
      let chart: ECharts | null = null;
      let cancelled = false;

      async function init() {
        const echarts = await import("echarts");
        if (cancelled || !chartRef.current) return;

        chart = echarts.init(chartRef.current, undefined, {
          renderer: "canvas",
        });
        instanceRef.current = chart;

        const option = buildChartOption(nodes, links, config, isDark);
        chart.setOption(option);
      }

      init();

      return () => {
        cancelled = true;
        chart?.dispose();
        instanceRef.current = null;
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Update chart on prop changes
    useEffect(() => {
      if (!instanceRef.current) return;
      const option = buildChartOption(nodes, links, config, isDark);
      instanceRef.current.setOption(option, true);
    }, [nodes, links, config, isDark]);

    // Handle resize via ResizeObserver
    useEffect(() => {
      if (!chartRef.current) return;
      const observer = new ResizeObserver(() => {
        instanceRef.current?.resize();
      });
      observer.observe(chartRef.current);
      const onWindowResize = () => instanceRef.current?.resize();
      window.addEventListener("resize", onWindowResize);
      return () => {
        observer.disconnect();
        window.removeEventListener("resize", onWindowResize);
      };
    }, []);

    const handleWheel = useCallback((e: React.WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      const delta = e.deltaY > 0 ? -ZOOM_STEP : ZOOM_STEP;
      setZoom((prev) => Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, prev + delta)));
    }, []);

    const handleMouseDown = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
      // Only pan when zoomed in or holding space — let ECharts handle interactions otherwise
      if (e.button !== 0 || zoom === 1) return;
      isPanning.current = true;
      lastMouse.current = { x: e.clientX, y: e.clientY };
      e.currentTarget.style.cursor = "grabbing";
    }, [zoom]);

    const handleMouseMove = useCallback((e: React.MouseEvent) => {
      if (!isPanning.current) return;
      const dx = e.clientX - lastMouse.current.x;
      const dy = e.clientY - lastMouse.current.y;
      lastMouse.current = { x: e.clientX, y: e.clientY };
      setPan((prev) => ({ x: prev.x + dx, y: prev.y + dy }));
    }, []);

    const handleMouseUp = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
      isPanning.current = false;
      e.currentTarget.style.cursor = zoom > 1 ? "grab" : "default";
    }, [zoom]);

    const handleMouseLeave = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
      isPanning.current = false;
      e.currentTarget.style.cursor = zoom > 1 ? "grab" : "default";
    }, [zoom]);

    const handleZoomIn = useCallback(() => {
      setZoom((prev) => Math.min(MAX_ZOOM, prev + ZOOM_STEP * 2));
    }, []);

    const handleZoomOut = useCallback(() => {
      setZoom((prev) => Math.max(MIN_ZOOM, prev - ZOOM_STEP * 2));
    }, []);

    const handleReset = useCallback(() => {
      setZoom(1);
      setPan({ x: 0, y: 0 });
    }, []);

    const zoomPercent = Math.round(zoom * 100);

    return (
      <div className="relative w-full h-full min-h-[500px] overflow-hidden">
        <div
          ref={containerRef}
          className="w-full h-full"
          style={{ cursor: zoom > 1 ? "grab" : "default" }}
          onWheel={handleWheel}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseLeave}
        >
          <div
            className="w-full h-full origin-center"
            style={{
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
              willChange: "transform",
              transition: isPanning.current ? "none" : "transform 80ms ease-out",
            }}
          >
            <div
              ref={chartRef}
              className="w-full h-full"
              aria-hidden={isEmpty}
            />
          </div>
        </div>

        {/* Empty state */}
        {isEmpty && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none animate-fade-up">
            <div className="flex flex-col items-center gap-3 text-center max-w-sm pointer-events-auto">
              <div className="size-12 rounded-2xl bg-muted/60 flex items-center justify-center">
                <svg width="22" height="22" viewBox="0 0 22 22" fill="none">
                  <path d="M2 6c3 0 4 4 8 4s5-7 10-7M2 12c3 0 4 4 8 4s5-3 10-3M2 18h18" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" className="text-muted-foreground" />
                </svg>
              </div>
              <div className="flex flex-col gap-1">
                <p className="text-sm font-medium text-foreground">No data yet</p>
                <p className="text-xs text-muted-foreground">
                  Add links in the Data tab or pick a preset to get started.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Zoom controls */}
        <div className="absolute bottom-3 right-3 flex items-center gap-0.5 bg-card/90 backdrop-blur-md border rounded-lg p-1 shadow-sm">
          <button
            onClick={handleZoomOut}
            className="size-7 flex items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors cursor-pointer"
            aria-label="Zoom out"
          >
            <Minus className="size-3.5" />
          </button>

          <button
            onClick={handleReset}
            className="min-w-[44px] h-7 flex items-center justify-center rounded-md text-[11px] font-mono tabular-nums text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors cursor-pointer"
            aria-label="Reset zoom"
          >
            {zoomPercent}%
          </button>

          <button
            onClick={handleZoomIn}
            className="size-7 flex items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors cursor-pointer"
            aria-label="Zoom in"
          >
            <Plus className="size-3.5" />
          </button>

          <div className="w-px h-4 bg-border mx-0.5" />

          <button
            onClick={handleReset}
            className="size-7 flex items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors cursor-pointer"
            aria-label="Fit to view"
          >
            <Maximize2 className="size-3.5" />
          </button>
        </div>

      </div>
    );
  }
);

export default SankeyChart;
