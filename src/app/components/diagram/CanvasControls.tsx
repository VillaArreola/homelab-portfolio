"use client";

import { useCallback, useEffect, useRef } from "react";
import { LocateFixed, Maximize, Minus, Plus } from "lucide-react";
import { getNodesBounds, getViewportForBounds, useReactFlow, useStore, useViewport, type Node } from "reactflow";

export const MIN_ZOOM = 0.01;
const MAX_ZOOM = 2;

function motionDuration() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 300;
}

type Props = { nodes: Node[]; filter: string; active: boolean };

export default function CanvasControls({ nodes, filter, active }: Props) {
  const { setViewport, zoomTo, viewportInitialized } = useReactFlow();
  const { x, y, zoom } = useViewport();
  const width = useStore(state => state.width);
  const height = useStore(state => state.height);
  const lastFilter = useRef<string | null>(nodes.length === 0 ? filter : null);
  const ready = active && viewportInitialized && width > 0 && height > 0 &&
    nodes.length > 0 && nodes.every(node => node.width && node.height);

  const lost = ready && !nodes.some(node => {
    const left = x + node.position.x * zoom;
    const top = y + node.position.y * zoom;
    return left < width && top < height &&
      left + (node.width ?? 0) * zoom > 0 && top + (node.height ?? 0) * zoom > 0;
  });

  const frame = useCallback((mode: "fit" | "center" | "initial") => {
    if (!ready) return;
    // Leave space below the nodes for the controls and the minimap.
    const bottom = Math.min(height * 0.42, width >= 720 && height >= 500 ? 176 : 78);
    const availableHeight = height - bottom;
    const bounds = getNodesBounds(nodes);
    let centerX = bounds.x + bounds.width / 2;
    // On narrow screens the middle of a wide tree can be an empty gap.
    // Start on the nearest branching host, without assuming any particular node ID.
    if (mode === "initial" && width < 720 && bounds.width > width * 2) {
      const counts = new Map<string, number>();
      for (const { data } of nodes) {
        if (data.parent) counts.set(data.parent, (counts.get(data.parent) ?? 0) + 1);
      }
      const hosts = nodes.filter(node => (counts.get(node.id) ?? 0) > 1);
      const middle = (node: Node) => node.position.x + (node.width ?? 0) / 2;
      const distance = (node: Node) => Math.abs(middle(node) - centerX);
      const closest = hosts.sort((a, b) => distance(a) - distance(b))[0];
      if (closest) centerX = middle(closest);
    }
    const target = getViewportForBounds(bounds, width, availableHeight, MIN_ZOOM, MAX_ZOOM, 0.1);
    // Start close enough to explore on a phone. Fit View always shows the whole selection.
    const level = mode === "center" ? zoom :
      mode === "initial" && width < 720 ? Math.max(0.5, target.zoom) : target.zoom;

    setViewport({
      x: width / 2 - centerX * level,
      y: availableHeight / 2 - (bounds.y + bounds.height / 2) * level,
      zoom: level,
    }, { duration: mode === "initial" ? 0 : motionDuration() });
  }, [height, nodes, ready, setViewport, width, zoom]);

  useEffect(() => {
    if (!ready || lastFilter.current === filter) return;
    const initial = lastFilter.current === null;
    lastFilter.current = filter;
    if (initial) frame("initial");
    else if (lost) frame("fit");
  }, [filter, frame, lost, ready]);

  if (!ready) return null;

  return (
    <>
      {lost && (
        <button
          type="button"
          onClick={() => frame("fit")}
          className="absolute left-1/2 top-1/2 z-20 flex -translate-x-1/2 -translate-y-1/2 items-center gap-2 whitespace-nowrap rounded-xl border border-blue-400/40 bg-slate-900 px-4 py-3 text-sm font-semibold text-blue-300 shadow-lg hover:bg-slate-800 focus-visible:outline-cyan-300"
        >
          <LocateFixed size={18} /> Return to map
        </button>
      )}
      <div role="group" aria-label="Diagram view controls" className="canvas-controls absolute z-20 flex items-center rounded-2xl border border-slate-700 bg-slate-900/95 p-1 text-sm font-medium text-slate-300 shadow-xl backdrop-blur-xl">
        <button type="button" onClick={() => frame("center")} title="Center without changing zoom">
          <LocateFixed size={17} /> Center
        </button>
        <button type="button" onClick={() => frame("fit")} title="Fit all filtered nodes">
          <Maximize size={16} /> Fit View
        </button>
        <button type="button" aria-label="Zoom Out" disabled={zoom <= MIN_ZOOM} onClick={() => zoomTo(zoom / 1.35, { duration: motionDuration() })}>
          <Minus size={17} />
        </button>
        <output aria-label="Zoom level" aria-live="off" className="min-w-10 text-center font-mono text-xs tabular-nums">{Math.round(zoom * 100)}%</output>
        <button type="button" aria-label="Zoom In" disabled={zoom >= MAX_ZOOM} onClick={() => zoomTo(zoom * 1.35, { duration: motionDuration() })}>
          <Plus size={17} />
        </button>
      </div>
    </>
  );
}
