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

interface View {
  zoom: number;
  panX: number;
  panY: number;
}

const INITIAL_VIEW: View = { zoom: 1, panX: 0, panY: 0 };
const MIN_ZOOM = 0.4;
const MAX_ZOOM = 6;
const WHEEL_STEP = 0.0015;
const BUTTON_STEP = 0.25;

const clamp = (n: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, n));

const SankeyChart = forwardRef<SankeyChartHandle, SankeyChartProps>(
  function SankeyChart({ nodes, links, config, isDark }, ref) {
    const chartRef = useRef<HTMLDivElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const instanceRef = useRef<ECharts | null>(null);

    const [view, setView] = useState<View>(INITIAL_VIEW);
    const [isDragging, setIsDragging] = useState(false);
    const dragState = useRef({
      active: false,
      startX: 0,
      startY: 0,
      startPan: { x: 0, y: 0 },
    });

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
      setView(INITIAL_VIEW);
    }, [config.chartType]);

    // Initialize ECharts with SVG renderer (crisp at any CSS scale)
    useEffect(() => {
      let chart: ECharts | null = null;
      let cancelled = false;

      async function init() {
        const echarts = await import("echarts");
        if (cancelled || !chartRef.current) return;
        chart = echarts.init(chartRef.current, undefined, { renderer: "svg" });
        instanceRef.current = chart;
        chart.setOption(buildChartOption(nodes, links, config, isDark));
      }

      init();
      return () => {
        cancelled = true;
        chart?.dispose();
        instanceRef.current = null;
      };
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Update on prop changes
    useEffect(() => {
      if (!instanceRef.current) return;
      instanceRef.current.setOption(
        buildChartOption(nodes, links, config, isDark),
        true
      );
    }, [nodes, links, config, isDark]);

    // Resize via ResizeObserver
    useEffect(() => {
      if (!chartRef.current) return;
      const observer = new ResizeObserver(() => instanceRef.current?.resize());
      observer.observe(chartRef.current);
      const onWindowResize = () => instanceRef.current?.resize();
      window.addEventListener("resize", onWindowResize);
      return () => {
        observer.disconnect();
        window.removeEventListener("resize", onWindowResize);
      };
    }, []);

    /**
     * Zoom toward a screen point. Single state update — pan is computed
     * relative to the *previous* zoom in the same updater so rapid wheel
     * bursts compose correctly.
     */
    const zoomAt = useCallback(
      (clientX: number, clientY: number, deltaScale: number) => {
        const container = containerRef.current;
        if (!container) return;
        const rect = container.getBoundingClientRect();
        const cx = clientX - rect.left - rect.width / 2;
        const cy = clientY - rect.top - rect.height / 2;
        setView((prev) => {
          const next = clamp(prev.zoom + deltaScale, MIN_ZOOM, MAX_ZOOM);
          if (next === prev.zoom) return prev;
          const ratio = next / prev.zoom;
          return {
            zoom: next,
            panX: cx - (cx - prev.panX) * ratio,
            panY: cy - (cy - prev.panY) * ratio,
          };
        });
      },
      []
    );

    /**
     * Native non-passive wheel listener so we can preventDefault and stop
     * the page from scrolling underneath us. React's onWheel is registered
     * passively in modern browsers, which is why we attach here directly.
     */
    useEffect(() => {
      const el = containerRef.current;
      if (!el) return;
      const onWheel = (e: WheelEvent) => {
        // Trackpad pinch arrives as wheel + ctrlKey on macOS; modifier-scroll
        // is the explicit zoom gesture on a regular mouse.
        const wantsZoom = e.ctrlKey || e.metaKey;
        if (!wantsZoom) return;
        e.preventDefault();
        zoomAt(e.clientX, e.clientY, -e.deltaY * WHEEL_STEP);
      };
      el.addEventListener("wheel", onWheel, { passive: false });
      return () => el.removeEventListener("wheel", onWheel);
    }, [zoomAt]);

    const handleMouseDown = useCallback(
      (e: React.MouseEvent<HTMLDivElement>) => {
        if (e.button !== 0) return;
        if (view.zoom <= 1.001) return;
        dragState.current = {
          active: true,
          startX: e.clientX,
          startY: e.clientY,
          startPan: { x: view.panX, y: view.panY },
        };
        setIsDragging(true);
      },
      [view.zoom, view.panX, view.panY]
    );

    useEffect(() => {
      if (!isDragging) return;
      const onMove = (e: MouseEvent) => {
        if (!dragState.current.active) return;
        const dx = e.clientX - dragState.current.startX;
        const dy = e.clientY - dragState.current.startY;
        setView((prev) => ({
          ...prev,
          panX: dragState.current.startPan.x + dx,
          panY: dragState.current.startPan.y + dy,
        }));
      };
      const onUp = () => {
        dragState.current.active = false;
        setIsDragging(false);
      };
      window.addEventListener("mousemove", onMove);
      window.addEventListener("mouseup", onUp);
      return () => {
        window.removeEventListener("mousemove", onMove);
        window.removeEventListener("mouseup", onUp);
      };
    }, [isDragging]);

    const handleZoomIn = useCallback(() => {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;
      zoomAt(rect.left + rect.width / 2, rect.top + rect.height / 2, BUTTON_STEP);
    }, [zoomAt]);

    const handleZoomOut = useCallback(() => {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;
      zoomAt(rect.left + rect.width / 2, rect.top + rect.height / 2, -BUTTON_STEP);
    }, [zoomAt]);

    const handleReset = useCallback(() => setView(INITIAL_VIEW), []);

    const zoomPercent = Math.round(view.zoom * 100);
    const cursor = isDragging
      ? "grabbing"
      : view.zoom > 1.001
        ? "grab"
        : "default";

    return (
      <div className="relative w-full h-full min-h-[500px] overflow-hidden">
        <div
          ref={containerRef}
          className="w-full h-full overflow-hidden"
          style={{ cursor }}
          onMouseDown={handleMouseDown}
        >
          <div
            className="w-full h-full origin-center"
            style={{
              transform: `translate3d(${view.panX}px, ${view.panY}px, 0) scale(${view.zoom})`,
              willChange: isDragging ? "transform" : "auto",
              transition: isDragging
                ? "none"
                : "transform 160ms cubic-bezier(0.2, 0.8, 0.2, 1)",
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
                  Add a link below or pick a preset from the header.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Zoom controls */}
        <div className="absolute bottom-3 right-3 flex items-center gap-0.5 bg-card/90 backdrop-blur-md border rounded-lg p-1 shadow-sm z-10">
          <button
            onClick={handleZoomOut}
            disabled={view.zoom <= MIN_ZOOM + 0.001}
            className="size-7 flex items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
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
            disabled={view.zoom >= MAX_ZOOM - 0.001}
            className="size-7 flex items-center justify-center rounded-md text-muted-foreground hover:text-foreground hover:bg-muted/60 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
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
