import {
  Background,
  BackgroundVariant,
  Controls,
  MiniMap,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  type Edge,
  type Node,
  type NodeMouseHandler,
  type OnNodeDrag,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { DetailsPanel } from './components/DetailsPanel';
import { FlowEdge } from './components/FlowEdge';
import { GroupZoneNode } from './components/GroupZoneNode';
import { LineageNode } from './components/LineageNode';
import { SearchPalette } from './components/SearchPalette';
import { SimulationBar } from './components/SimulationBar';
import { Toolbar } from './components/Toolbar';
import {
  buildReactFlowElements,
  getAllExpandableIds,
  getAncestors,
  getExpandableIdsUpToDepth,
  hasChildren,
  LINEAGE_NODE_HEIGHT,
  LINEAGE_NODE_WIDTH,
  nodeMap,
  type ProjectedEdgeData,
} from './engine/lineageLayout';
import { CATEGORY_META, type Platform, type SimulationScenario } from './types/lineage';

const nodeTypes = {
  lineage: LineageNode,
  zone: GroupZoneNode,
};

const edgeTypes = {
  flow: FlowEdge,
};

function LineageCanvas() {
  const { fitView, setCenter, getNode } = useReactFlow();

  // Start with `ui` expanded so users immediately see the connected lineage magic!
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set(['ui']));
  const [depthPreset, setDepthPreset] = useState<'l1' | 'l2' | 'all' | 'custom'>('custom');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedEdge, setSelectedEdge] = useState<{
    id: string;
    source: string;
    target: string;
    data: ProjectedEdgeData;
  } | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [platform, setPlatform] = useState<'all' | Platform>('all');
  const [searchOpen, setSearchOpen] = useState(false);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');

  // Optional user-dragged node positions (cleared on auto-arrange / expand / collapse)
  const [customPositions, setCustomPositions] = useState<Map<string, { x: number; y: number }>>(
    () => new Map()
  );

  // Live simulation state
  const [activeSim, setActiveSim] = useState<SimulationScenario | null>(null);
  const [simStepIdx, setSimStepIdx] = useState(0);
  const [simPlaying, setSimPlaying] = useState(false);

  const pendingFitRef = useRef(false);
  const pendingFocusRef = useRef<string | null>(null);

  // Sync theme attribute on <html>
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Global keyboard shortcuts (Cmd/Ctrl+K search, Esc clear/stop)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((v) => !v);
        return;
      }
      if (e.key === '/' && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement)) {
        e.preventDefault();
        setSearchOpen(true);
        return;
      }
      if (e.key === 'Escape') {
        if (searchOpen) setSearchOpen(false);
        else if (activeSim) {
          setActiveSim(null);
          setSimPlaying(false);
        } else if (selectedId || selectedEdge) {
          setSelectedId(null);
          setSelectedEdge(null);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [searchOpen, activeSim, selectedId, selectedEdge]);

  // Auto-advance timer when simulation is playing
  useEffect(() => {
    if (!activeSim || !simPlaying) return;
    const timer = window.setInterval(() => {
      setSimStepIdx((cur) => {
        if (cur >= activeSim.steps.length - 1) {
          setSimPlaying(false);
          return cur;
        }
        return cur + 1;
      });
    }, 2400);
    return () => window.clearInterval(timer);
  }, [activeSim, simPlaying]);

  const toggleExpand = useCallback((id: string) => {
    if (!hasChildren(id)) return;
    setCustomPositions(new Map());
    setDepthPreset('custom');
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
    pendingFitRef.current = true;
  }, []);

  const handleSelectNode = useCallback((id: string) => {
    setSelectedEdge(null);
    setSelectedId(id);
    // If jumping to a collapsed/hidden node from the right panel or search, auto-expand its ancestors
    const ancestors = getAncestors(id);
    if (ancestors.length > 0) {
      setExpandedIds((prev) => {
        let changed = false;
        const next = new Set(prev);
        for (const a of ancestors) {
          if (!next.has(a)) {
            next.add(a);
            changed = true;
          }
        }
        if (changed) {
          setCustomPositions(new Map());
          setDepthPreset('custom');
          pendingFocusRef.current = id;
          return next;
        }
        pendingFocusRef.current = id;
        return prev;
      });
    } else {
      pendingFocusRef.current = id;
    }
  }, []);

  const handleDepthPreset = useCallback((preset: 'l1' | 'l2' | 'all') => {
    setCustomPositions(new Map());
    setActiveSim(null);
    setSimPlaying(false);
    setDepthPreset(preset);
    if (preset === 'l1') {
      setExpandedIds(new Set());
    } else if (preset === 'l2') {
      setExpandedIds(getExpandableIdsUpToDepth(1));
    } else {
      setExpandedIds(new Set(getAllExpandableIds()));
    }
    pendingFitRef.current = true;
  }, []);

  const handleQuickExplore = useCallback((expandList: string[], focusId: string) => {
    setActiveSim(null);
    setSimPlaying(false);
    setCustomPositions(new Map());
    setDepthPreset('custom');
    setExpandedIds(new Set(expandList));
    setSelectedEdge(null);
    setSelectedId(focusId);
    pendingFocusRef.current = focusId;
  }, []);

  const handleStartSimulation = useCallback((scenario: SimulationScenario) => {
    setCustomPositions(new Map());
    setDepthPreset('custom');
    setExpandedIds(new Set(scenario.autoExpand));
    setActiveSim(scenario);
    setSimStepIdx(0);
    setSimPlaying(true);
    setSelectedEdge(null);
    setSelectedId(scenario.steps[0]?.nodeId ?? null);
    pendingFitRef.current = true;
  }, []);

  // Compute simulation active & visited frontier IDs
  const simActiveNodeId = activeSim ? activeSim.steps[simStepIdx]?.nodeId ?? null : null;
  const simVisitedIds = useMemo(() => {
    const set = new Set<string>();
    if (!activeSim) return set;
    for (let i = 0; i <= simStepIdx; i++) {
      set.add(activeSim.steps[i].nodeId);
    }
    return set;
  }, [activeSim, simStepIdx]);

  // Sync details panel to current simulation step
  useEffect(() => {
    if (!activeSim) return;
    const step = activeSim.steps[simStepIdx];
    if (step) {
      setSelectedEdge(null);
      setSelectedId(step.nodeId);
    }
  }, [activeSim, simStepIdx]);

  // Compute projected React Flow nodes, bounding zone frames, and edges
  const { nodes, edges, projected } = useMemo(
    () =>
      buildReactFlowElements({
        expandedIds,
        selectedId,
        hoveredId,
        platform,
        simActiveNodeId,
        simVisitedIds,
        simStepIndex: activeSim ? simStepIdx : undefined,
        customPositions,
        onToggleExpand: toggleExpand,
        onSelect: handleSelectNode,
      }),
    [
      expandedIds,
      selectedId,
      hoveredId,
      platform,
      simActiveNodeId,
      simVisitedIds,
      activeSim,
      simStepIdx,
      customPositions,
      toggleExpand,
      handleSelectNode,
    ]
  );

  // Smooth fitView after layout changes
  useEffect(() => {
    if (!pendingFitRef.current) return;
    pendingFitRef.current = false;
    const raf = requestAnimationFrame(() => {
      fitView({ padding: 0.08, duration: 420, maxZoom: 1.05 });
    });
    return () => cancelAnimationFrame(raf);
  }, [nodes, fitView]);

  // Smooth camera pan to focused node (search / panel jump)
  useEffect(() => {
    const targetId = pendingFocusRef.current;
    if (!targetId) return;
    pendingFocusRef.current = null;
    const raf = requestAnimationFrame(() => {
      const rfNode = getNode(targetId);
      if (rfNode) {
        setCenter(
          rfNode.position.x + LINEAGE_NODE_WIDTH / 2,
          rfNode.position.y + LINEAGE_NODE_HEIGHT / 2,
          { zoom: 1.0, duration: 450 }
        );
      }
    });
    return () => cancelAnimationFrame(raf);
  }, [nodes, getNode, setCenter]);

  // Initial fit on first paint
  useEffect(() => {
    const timer = window.setTimeout(() => {
      fitView({ padding: 0.14, duration: 0, maxZoom: 1.0 });
    }, 60);
    return () => window.clearTimeout(timer);
  }, [fitView]);

  const onNodeClick: NodeMouseHandler = useCallback((_e, node: Node) => {
    if (node.type !== 'lineage') return;
    setSelectedEdge(null);
    setSelectedId(node.id);
  }, []);

  const onNodeDoubleClick: NodeMouseHandler = useCallback(
    (_e, node: Node) => {
      if (node.type !== 'lineage') return;
      toggleExpand(node.id);
    },
    [toggleExpand]
  );

  const onNodeMouseEnter: NodeMouseHandler = useCallback((_e, node: Node) => {
    if (node.type === 'lineage') setHoveredId(node.id);
  }, []);

  const onNodeMouseLeave: NodeMouseHandler = useCallback(() => {
    setHoveredId(null);
  }, []);

  const onNodeDragStop: OnNodeDrag = useCallback((_e, node) => {
    if (node.type !== 'lineage') return;
    setCustomPositions((prev) => {
      const next = new Map(prev);
      next.set(node.id, { x: node.position.x, y: node.position.y });
      return next;
    });
  }, []);

  const onEdgeClick = useCallback((_e: React.MouseEvent, edge: Edge) => {
    setSelectedId(null);
    setSelectedEdge({
      id: edge.id,
      source: edge.source,
      target: edge.target,
      data: edge.data as ProjectedEdgeData,
    });
  }, []);

  const onPaneClick = useCallback(() => {
    if (!activeSim) {
      setSelectedId(null);
      setSelectedEdge(null);
    }
  }, [activeSim]);

  const handleResetLayout = useCallback(() => {
    setCustomPositions(new Map());
    pendingFitRef.current = true;
  }, []);

  const handleFitView = useCallback(() => {
    fitView({ padding: 0.14, duration: 380, maxZoom: 1.05 });
  }, [fitView]);

  return (
    <div className="app-shell">
      <Toolbar
        platform={platform}
        depthPreset={depthPreset}
        visibleNodeCount={projected.visibleNodes.length}
        visibleEdgeCount={projected.projectedEdges.length}
        theme={theme}
        onPlatformChange={setPlatform}
        onDepthPreset={handleDepthPreset}
        onOpenSearch={() => setSearchOpen(true)}
        onStartSimulation={handleStartSimulation}
        onFitView={handleFitView}
        onResetLayout={handleResetLayout}
        onToggleTheme={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
      />

      <div className="workspace">
        <div className="canvas-wrap">
          {/* Custom SVG arrowhead markers referenced by FlowEdge */}
          <svg width="0" height="0" style={{ position: 'absolute', pointerEvents: 'none' }} aria-hidden="true">
            <defs>
              <marker id="lineage-arrow-default" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="var(--edge-default)" />
              </marker>
              <marker id="lineage-arrow-async" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
                <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="var(--edge-async)" />
              </marker>
              <marker id="lineage-arrow-infra" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="5.5" markerHeight="5.5" orient="auto-start-reverse">
                <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="var(--edge-infra)" />
              </marker>
              <marker id="lineage-arrow-active" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
                <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="var(--edge-active)" />
              </marker>
              <marker id="lineage-arrow-sim" viewBox="0 0 10 10" refX="8.5" refY="5" markerWidth="6.5" markerHeight="6.5" orient="auto-start-reverse">
                <path d="M 1 1.5 L 8.5 5 L 1 8.5 z" fill="var(--edge-sim)" />
              </marker>
            </defs>
          </svg>

          <ReactFlow
            nodes={nodes}
            edges={edges}
            nodeTypes={nodeTypes}
            edgeTypes={edgeTypes}
            onNodeClick={onNodeClick}
            onNodeDoubleClick={onNodeDoubleClick}
            onNodeMouseEnter={onNodeMouseEnter}
            onNodeMouseLeave={onNodeMouseLeave}
            onNodeDragStop={onNodeDragStop}
            onEdgeClick={onEdgeClick}
            onPaneClick={onPaneClick}
            minZoom={0.22}
            maxZoom={2.0}
            nodesConnectable={false}
            elevateEdgesOnSelect
            proOptions={{ hideAttribution: true }}
          >
            <Background
              variant={BackgroundVariant.Dots}
              gap={22}
              size={1.2}
              color="var(--dot-grid)"
            />
            <Controls showInteractive={false} />
            <MiniMap
              pannable
              zoomable
              nodeColor={(n) => {
                if (n.type !== 'lineage') return 'transparent';
                const arch = nodeMap.get(n.id);
                if (!arch) return 'var(--border)';
                return CATEGORY_META[arch.category].accentVar;
              }}
              maskColor={theme === 'dark' ? 'hsla(222, 24%, 6%, 0.65)' : 'hsla(210, 24%, 92%, 0.65)'}
            />
          </ReactFlow>

          {!activeSim && (
            <div className="canvas-legend">
              <span className="legend-item">
                <span className="legend-line" /> Sync flow
              </span>
              <span className="legend-item">
                <span className="legend-line is-async" /> Async events
              </span>
              <span className="legend-item">
                <span className="legend-line is-infra" /> Infra / OS
              </span>
            </div>
          )}

          {activeSim && (
            <SimulationBar
              scenario={activeSim}
              stepIndex={simStepIdx}
              isPlaying={simPlaying}
              onPrev={() => setSimStepIdx((i) => Math.max(0, i - 1))}
              onNext={() => {
                if (simStepIdx < activeSim.steps.length - 1) setSimStepIdx((i) => i + 1);
                else {
                  setActiveSim(null);
                  setSimPlaying(false);
                }
              }}
              onSelectStep={(idx) => {
                setSimPlaying(false);
                setSimStepIdx(idx);
              }}
              onTogglePlay={() => {
                if (simStepIdx >= activeSim.steps.length - 1 && !simPlaying) {
                  setSimStepIdx(0);
                  setSimPlaying(true);
                } else {
                  setSimPlaying((p) => !p);
                }
              }}
              onClose={() => {
                setActiveSim(null);
                setSimPlaying(false);
              }}
            />
          )}
        </div>

        <DetailsPanel
          selectedId={selectedId}
          selectedEdge={selectedEdge}
          expandedIds={expandedIds}
          onClose={() => {
            setSelectedId(null);
            setSelectedEdge(null);
          }}
          onSelectNode={handleSelectNode}
          onToggleExpand={toggleExpand}
          onStartSimulation={handleStartSimulation}
          onQuickExplore={handleQuickExplore}
        />
      </div>

      <SearchPalette
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        onJumpToNode={handleSelectNode}
      />
    </div>
  );
}

export default function App() {
  return (
    <ReactFlowProvider>
      <LineageCanvas />
    </ReactFlowProvider>
  );
}
