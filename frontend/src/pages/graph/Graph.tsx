import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import ForceGraph2D from "react-force-graph-2d";
import { Search, Network, AlertCircle, Maximize2 } from "lucide-react";

import { getGraph, getNodeDetails } from "../../api/graphApi";
import type { GraphNode, GraphResponse, NodeDetails } from "../../types/graph";
import { colorFor, cssVar } from "../../components/graph/graphTheme";
import NodePanel from "../../components/graph/NodePanel";

const LABEL_ZOOM_THRESHOLD = 1.2;

const endpointId = (endpoint: string | GraphNode) =>
  typeof endpoint === "string" ? endpoint : endpoint.id;

const Graph = () => {
  const containerRef = useRef<HTMLDivElement>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const graphRef = useRef<any>(undefined);

  const [graph, setGraph] = useState<GraphResponse>({ nodes: [], links: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [size, setSize] = useState({ width: 0, height: 0 });
  const [query, setQuery] = useState("");
  const [hiddenTypes, setHiddenTypes] = useState<Set<string>>(new Set());

  const [selected, setSelected] = useState<GraphNode | null>(null);
  const [details, setDetails] = useState<NodeDetails | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [hovered, setHovered] = useState<string | null>(null);

  const [ink, setInk] = useState({ fg: "#14181d", muted: "#8b95a1" });

  useEffect(() => {
    const readTheme = () =>
      setInk({ fg: cssVar("--fg"), muted: cssVar("--fg-subtle") });

    readTheme();
    const observer = new MutationObserver(readTheme);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const element = containerRef.current;
    if (!element) return;

    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setSize({ width, height });
    });

    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    getGraph()
      .then(setGraph)
      .catch((err) => {
        console.error(err);
        setError("Couldn't load the knowledge graph.");
      })
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
  if (!graphRef.current || graph.nodes.length === 0) return;
  graphRef.current.d3Force("charge")?.strength(-30);
  graphRef.current.d3Force("link")?.distance(15);
  graphRef.current.d3ReheatSimulation();
}, [graph]);

const types = useMemo(
  () => Array.from(new Set(graph.nodes.map((node) => node.type))).sort(),
  [graph.nodes]
);

const visible = useMemo(() => {
  if (hiddenTypes.size === 0) return graph;

  const nodes = graph.nodes.filter((node) => !hiddenTypes.has(node.type));
  const ids = new Set(nodes.map((node) => node.id));

  return {
    nodes,
    links: graph.links.filter(
      (link) =>
        ids.has(endpointId(link.source)) && ids.has(endpointId(link.target))
    ),
  };
}, [graph, hiddenTypes]);

const labelById = useMemo(() => {
  const map = new Map<string, string>();
  graph.nodes.forEach((node) => map.set(node.id, node.label));
  return map;
}, [graph.nodes]);

const adjacency = useMemo(() => {
  const map = new Map<string, Set<string>>();

  graph.links.forEach((link) => {
    const a = endpointId(link.source);
    const b = endpointId(link.target);
    if (!map.has(a)) map.set(a, new Set());
    if (!map.has(b)) map.set(b, new Set());
    map.get(a)!.add(b);
    map.get(b)!.add(a);
  });

  return map;
}, [graph.links]);

const focusId = hovered ?? selected?.id ?? null;

const inFocus = useMemo(() => {
  if (!focusId) return null;
  const set = new Set(adjacency.get(focusId) ?? []);
  set.add(focusId);
  return set;
}, [focusId, adjacency]);

const matches = useMemo(() => {
  const needle = query.trim().toLowerCase();
  if (!needle) return null;
  return new Set(
    graph.nodes
      .filter((node) => node.label.toLowerCase().includes(needle))
      .map((node) => node.id)
  );
}, [query, graph.nodes]);

const openNode = useCallback(async (node: GraphNode) => {
  setSelected(node);
  setDetails(null);
  setDetailsLoading(true);

  try {
    setDetails(await getNodeDetails(node.id));
  } catch (err) {
    console.error(err);
  } finally {
    setDetailsLoading(false);
  }
}, []);

const navigateTo = useCallback(
  (nodeId: string) => {
    const node = graph.nodes.find((n) => n.id === nodeId);
    if (!node) return;

    void openNode(node);
    if (node.x != null && node.y != null) {
      graphRef.current?.centerAt(node.x, node.y, 600);
      graphRef.current?.zoom(2.5, 600);
    }
  },
  [graph.nodes, openNode]
);

const toggleType = (type: string) =>
  setHiddenTypes((prev) => {
    const next = new Set(prev);
    if (next.has(type)) next.delete(type);
    else next.add(type);
    return next;
  });

const dimFor = (nodeId: string) => {
  if (matches) return matches.has(nodeId) ? 1 : 0.12;
  if (inFocus) return inFocus.has(nodeId) ? 1 : 0.12;
  return 1;
};

return (
  <div
    className="relative h-full min-h-[500px] w-full overflow-hidden bg-canvas select-none"
    ref={containerRef}
  >
    {/* Floating HUD Controls Bar */}
    <div className="absolute left-4 top-4 z-10 flex max-w-[calc(100%-2rem)] flex-wrap items-center gap-2">
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-fg-subtle"
          strokeWidth={2}
        />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search knowledge node…"
          aria-label="Find a node"
          className="h-9 w-52 sm:w-64 rounded-xl border border-line bg-surface/90 backdrop-blur-md pl-9 pr-3 text-xs text-fg shadow-md placeholder:text-fg-subtle transition-all focus:border-brand focus:ring-2 focus:ring-brand/20"
        />
      </div>

      <button
        onClick={() => graphRef.current?.zoomToFit(600, 60)}
        aria-label="Fit graph to view"
        className="grid size-9 place-items-center rounded-xl border border-line bg-surface/90 backdrop-blur-md text-fg-muted shadow-md transition-all hover:border-brand/40 hover:text-fg cursor-pointer"
        title="Zoom to Fit"
      >
        <Maximize2 className="size-4" strokeWidth={1.75} />
      </button>

        {/* Legend pills & type filters */}
        <div className="flex flex-wrap items-center gap-1 rounded-xl border border-line bg-surface/90 backdrop-blur-md p-1 shadow-md">
          {types.map((type) => {
            const off = hiddenTypes.has(type);
            return (
              <button
                key={type}
                onClick={() => toggleType(type)}
                aria-pressed={!off}
                className={[
                  "flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-medium transition-all cursor-pointer",
                  off
                    ? "text-fg-subtle opacity-50 line-through"
                  : "text-fg hover:bg-surface-2",
                ].join(" ")}
              >
          <span
            className="size-2 rounded-full transition-opacity"
            style={{
              backgroundColor: colorFor(type),
              opacity: off ? 0.3 : 1,
            }}
          />
          <span>{type}</span>
        </button>
        );
          })}
      </div>
    </div>

    {/* Loading & Empty States */}
    {loading && (
      <div className="grid h-full place-items-center">
          <div className="flex flex-col items-center gap-3 p-6 rounded-2xl bg-surface/80 border border-line backdrop-blur-md shadow-xl text-fg-subtle">
            <Network className="size-8 text-brand animate-pulse" strokeWidth={1.5} />
            <p className="text-xs font-mono font-semibold text-fg">Building neural graph topology…</p>
          </div>
        </div>
      )}

            {error && (
              <div className="absolute left-4 bottom-4 z-10 flex items-center gap-2 p-3 rounded-xl border border-danger/30 bg-danger-soft text-danger text-xs">
                <AlertCircle className="size-4" />
                <span>{error}</span>
              </div>
            )}

                {/* Interactive 2D/3D Force Graph Canvas */ }
      {!loading && size.width > 0 && size.height > 0 && (
              <ForceGraph2D
                ref={graphRef}
                width={size.width}
                height={size.height}
                graphData={visible}
                nodeId="id"
                nodeVal={(node) => ((node as GraphNode).degree ?? 1) * 2 + 2}
                nodeColor={(node) => colorFor((node as GraphNode).type)}
                linkColor={() => ink.muted}
                linkWidth={1}
                linkDirectionalParticles={1}
                linkDirectionalParticleWidth={2}
                linkDirectionalParticleSpeed={0.005}
                onNodeClick={(node) => void openNode(node as GraphNode)}
                  onNodeHover = {(node) => setHovered((node as GraphNode | null)?.id ?? null)}
            nodeCanvasObject={(node, ctx, globalScale) => {
              const n = node as GraphNode & { x: number; y: number };
              const r = Math.max(3, Math.sqrt((n.degree ?? 1) * 3 + 4));
              const dim = dimFor(n.id);
              const isHovered = n.id === hovered;
              const isSelected = n.id === selected?.id;

              ctx.save();
              ctx.globalAlpha = dim;

              ctx.beginPath();
              ctx.arc(n.x, n.y, r, 0, 2 * Math.PI, false);
              ctx.fillStyle = colorFor(n.type);
              ctx.shadowColor = colorFor(n.type);
              ctx.shadowBlur = isHovered || isSelected ? 12 : 0;
              ctx.fill();

              if (isSelected) {
                ctx.lineWidth = 2 / globalScale;
                ctx.strokeStyle = "#ffffff";
                ctx.stroke();
              }

                if (globalScale > LABEL_ZOOM_THRESHOLD || isHovered || isSelected) {
                  const fontSize = Math.max(9, 11 / globalScale);
                  ctx.font = `${fontSize}px "Plus Jakarta Sans", sans-serif`;
                  ctx.fillStyle = ink.fg;
                  ctx.textAlign = "left";
                  ctx.textBaseline = "middle";
                  ctx.fillText(` ${n.label}`, n.x + r + 2, n.y);
                }

                ctx.restore();
              }
            }
              nodePointerAreaPaint = {(node, color, ctx) => {
            const n = node as GraphNode & {x: number; y: number };
            const r = Math.max(8, Math.sqrt((n.degree ?? 1) * 3 + 8));
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(n.x, n.y, r, 0, 2 * Math.PI, false);
            ctx.fill();
          }}
        />
      )}

            {/* Selected Node Details Drawer */}
            {selected && (
              <NodePanel
                node={selected}
                details={details}
                loading={detailsLoading}
                labelOf={(id) => labelById.get(id) ?? id}
                onNavigate={navigateTo}
                onClose={() => setSelected(null)}
              />
            )}
          </div>
        );
};

        export default Graph;
