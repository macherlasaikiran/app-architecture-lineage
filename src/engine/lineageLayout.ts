import dagre from '@dagrejs/dagre';
import type { Edge, Node } from '@xyflow/react';
import { ARCH_EDGES, ARCH_NODES } from '../data/architecture';
import type { ArchEdge, ArchNode, Platform } from '../types/lineage';

export const LINEAGE_NODE_WIDTH = 216;
export const LINEAGE_NODE_HEIGHT = 56;

export interface ProjectedEdgeData extends Record<string, unknown> {
  protocols: string[];
  kind: 'primary' | 'async' | 'infra';
  edgeCount: number;
  matchesPlatform: boolean;
  isHighlighted: boolean;
  isDimmed: boolean;
  isSimActive: boolean;
}

export interface LineageNodeData extends Record<string, unknown> {
  arch: ArchNode;
  childCount: number;
  totalDescendants: number;
  isExpanded: boolean;
  matchesPlatform: boolean;
  isSelected: boolean;
  isHovered: boolean;
  isLineageMatch: boolean;
  isDimmed: boolean;
  isSimActive: boolean;
  simStepIndex?: number;
  onToggleExpand: (id: string) => void;
}

export interface ZoneNodeData extends Record<string, unknown> {
  arch: ArchNode;
  depth: number;
  visibleCount: number;
  isSelected: boolean;
  onCollapse: (id: string) => void;
  onSelect: (id: string) => void;
}

// Fast lookup maps built once from canonical data
export const nodeMap = new Map<string, ArchNode>(ARCH_NODES.map((n) => [n.id, n]));
export const childrenMap = new Map<string, ArchNode[]>();

for (const node of ARCH_NODES) {
  if (node.parentId) {
    const list = childrenMap.get(node.parentId) ?? [];
    list.push(node);
    childrenMap.set(node.parentId, list);
  }
}

export function hasChildren(id: string): boolean {
  return (childrenMap.get(id)?.length ?? 0) > 0;
}

export function getDescendantCount(id: string): number {
  const kids = childrenMap.get(id) ?? [];
  let total = kids.length;
  for (const k of kids) total += getDescendantCount(k.id);
  return total;
}

export function getAncestors(id: string): string[] {
  const ancestors: string[] = [];
  let cur = nodeMap.get(id)?.parentId;
  while (cur) {
    ancestors.unshift(cur);
    cur = nodeMap.get(cur)?.parentId;
  }
  return ancestors;
}

export function getAllExpandableIds(): string[] {
  return ARCH_NODES.filter((n) => hasChildren(n.id)).map((n) => n.id);
}

export function getExpandableIdsUpToDepth(maxDepth: number): Set<string> {
  const result = new Set<string>();
  for (const node of ARCH_NODES) {
    if (hasChildren(node.id) && getAncestors(node.id).length < maxDepth) {
      result.add(node.id);
    }
  }
  return result;
}

export function getNodeDepth(id: string): number {
  return getAncestors(id).length;
}

function getVisibleAncestor(id: string, visibleSet: Set<string>): string | null {
  let cur: string | undefined = id;
  while (cur) {
    if (visibleSet.has(cur)) return cur;
    cur = nodeMap.get(cur)?.parentId;
  }
  return null;
}

export interface ProjectedGraph {
  visibleNodes: ArchNode[];
  visibleSet: Set<string>;
  projectedEdges: Array<{
    id: string;
    source: string;
    target: string;
    protocols: string[];
    kind: 'primary' | 'async' | 'infra';
    edgeCount: number;
    canonicalEdges: ArchEdge[];
  }>;
}

/**
 * Computes the active frontier of nodes given the expanded parent IDs,
 * and rolls up every canonical edge onto the nearest visible endpoints.
 */
export function computeProjectedGraph(expandedIds: Set<string>): ProjectedGraph {
  const visibleNodes: ArchNode[] = [];

  for (const node of ARCH_NODES) {
    const ancestors = getAncestors(node.id);
    const allAncestorsExpanded = ancestors.every((a) => expandedIds.has(a));
    if (!allAncestorsExpanded) continue;

    // A node stays on the frontier if it is NOT expanded OR it is a leaf.
    const isExpandedParent = expandedIds.has(node.id) && hasChildren(node.id);
    if (!isExpandedParent) {
      visibleNodes.push(node);
    }
  }

  const visibleSet = new Set(visibleNodes.map((n) => n.id));
  const edgeBuckets = new Map<
    string,
    {
      source: string;
      target: string;
      protocols: Set<string>;
      kind: 'primary' | 'async' | 'infra';
      canonicalEdges: ArchEdge[];
    }
  >();

  const kindPriority = { primary: 3, async: 2, infra: 1 };

  for (const edge of ARCH_EDGES) {
    const src = getVisibleAncestor(edge.source, visibleSet);
    const dst = getVisibleAncestor(edge.target, visibleSet);
    if (!src || !dst || src === dst) continue;

    const key = `${src}->${dst}`;
    const incomingKind = edge.kind ?? 'primary';
    const existing = edgeBuckets.get(key);
    if (existing) {
      existing.protocols.add(edge.protocol);
      existing.canonicalEdges.push(edge);
      if (kindPriority[incomingKind] > kindPriority[existing.kind]) {
        existing.kind = incomingKind;
      }
    } else {
      edgeBuckets.set(key, {
        source: src,
        target: dst,
        protocols: new Set([edge.protocol]),
        kind: incomingKind,
        canonicalEdges: [edge],
      });
    }
  }

  const projectedEdges = Array.from(edgeBuckets.entries()).map(([id, b]) => ({
    id,
    source: b.source,
    target: b.target,
    protocols: Array.from(b.protocols),
    kind: b.kind,
    edgeCount: b.canonicalEdges.length,
    canonicalEdges: b.canonicalEdges,
  }));

  return { visibleNodes, visibleSet, projectedEdges };
}

/**
 * Full transitive upstream + downstream lineage BFS from a focus node.
 */
export function computeLineageTrace(
  focusId: string | null,
  projectedEdges: ProjectedGraph['projectedEdges']
): { nodes: Set<string>; edges: Set<string>; upstream: Set<string>; downstream: Set<string> } {
  const nodes = new Set<string>();
  const edges = new Set<string>();
  const upstream = new Set<string>();
  const downstream = new Set<string>();

  if (!focusId) return { nodes, edges, upstream, downstream };
  nodes.add(focusId);

  // Upstream traversal (exclude low-signal infra edges so tracing stays crisp unless starting from infra)
  const focusNode = nodeMap.get(focusId);
  const includeInfra = focusNode?.category === 'infra';

  const upQueue = [focusId];
  while (upQueue.length) {
    const cur = upQueue.shift()!;
    for (const e of projectedEdges) {
      if (e.target === cur && (includeInfra || e.kind !== 'infra')) {
        edges.add(e.id);
        if (!upstream.has(e.source) && e.source !== focusId) {
          upstream.add(e.source);
          nodes.add(e.source);
          upQueue.push(e.source);
        }
      }
    }
  }

  // Downstream traversal
  const downQueue = [focusId];
  while (downQueue.length) {
    const cur = downQueue.shift()!;
    for (const e of projectedEdges) {
      if (e.source === cur && (includeInfra || e.kind !== 'infra')) {
        edges.add(e.id);
        if (!downstream.has(e.target) && e.target !== focusId) {
          downstream.add(e.target);
          nodes.add(e.target);
          downQueue.push(e.target);
        }
      }
    }
  }

  return { nodes, edges, upstream, downstream };
}

/**
 * Computes direct canonical upstream & downstream neighbors for the right-side Details Panel.
 */
export function getDirectConnections(nodeId: string): {
  upstream: Array<{ node: ArchNode; protocol: string; kind: 'primary' | 'async' | 'infra' }>;
  downstream: Array<{ node: ArchNode; protocol: string; kind: 'primary' | 'async' | 'infra' }>;
} {
  const subtree = new Set<string>([nodeId]);
  const stack = [nodeId];
  while (stack.length) {
    const cur = stack.pop()!;
    for (const c of childrenMap.get(cur) ?? []) {
      subtree.add(c.id);
      stack.push(c.id);
    }
  }

  const upSeen = new Map<string, { node: ArchNode; protocol: string; kind: 'primary' | 'async' | 'infra' }>();
  const downSeen = new Map<string, { node: ArchNode; protocol: string; kind: 'primary' | 'async' | 'infra' }>();

  for (const e of ARCH_EDGES) {
    const sIn = subtree.has(e.source);
    const tIn = subtree.has(e.target);
    if (!sIn && tIn) {
      const n = nodeMap.get(e.source);
      if (n && !upSeen.has(n.id)) upSeen.set(n.id, { node: n, protocol: e.protocol, kind: e.kind ?? 'primary' });
    } else if (sIn && !tIn) {
      const n = nodeMap.get(e.target);
      if (n && !downSeen.has(n.id)) downSeen.set(n.id, { node: n, protocol: e.protocol, kind: e.kind ?? 'primary' });
    }
  }

  return {
    upstream: Array.from(upSeen.values()),
    downstream: Array.from(downSeen.values()),
  };
}

export interface BuildFlowOptions {
  expandedIds: Set<string>;
  selectedId: string | null;
  hoveredId: string | null;
  platform: 'all' | Platform;
  simActiveNodeId: string | null;
  simVisitedIds: Set<string>;
  simStepIndex?: number;
  customPositions?: Map<string, { x: number; y: number }>;
  onToggleExpand: (id: string) => void;
  onSelect: (id: string) => void;
}

/**
 * Generates positioned React Flow nodes, translucent bounding Zone frames for
 * expanded parents, and smooth projected lineage edges using Dagre LR layout.
 */
export function buildReactFlowElements(opts: BuildFlowOptions): {
  nodes: Node[];
  edges: Edge[];
  projected: ProjectedGraph;
} {
  const projected = computeProjectedGraph(opts.expandedIds);
  const { visibleNodes, projectedEdges } = projected;

  // Dagre automatic compound hierarchical lineage layout (left-to-right).
  // Registering expanded parent clusters via `setParent` ensures zero overlap
  // between expanded zone frames and sibling nodes/zones.
  const g = new dagre.graphlib.Graph({ multigraph: false, compound: true });
  g.setGraph({
    rankdir: 'LR',
    nodesep: 48,
    ranksep: 82,
    edgesep: 18,
    marginx: 40,
    marginy: 40,
    ranker: 'network-simplex',
  });
  g.setDefaultEdgeLabel(() => ({}));

  // Compute expanded parents that have visible descendants
  const expandedParents = Array.from(opts.expandedIds)
    .map((id) => nodeMap.get(id))
    .filter((n): n is ArchNode => Boolean(n && hasChildren(n.id)))
    .filter((parent) => visibleNodes.some((n) => getAncestors(n.id).includes(parent.id)))
    .sort((a, b) => getNodeDepth(a.id) - getNodeDepth(b.id)); // outermost first

  const expandedParentSet = new Set(expandedParents.map((p) => p.id));

  for (const parent of expandedParents) {
    g.setNode(`__cluster:${parent.id}`, {
      clusterLabelPos: 'top',
      paddingTop: 38,
      paddingBottom: 18,
      paddingLeft: 18,
      paddingRight: 18,
    });
  }

  for (const parent of expandedParents) {
    if (parent.parentId && expandedParentSet.has(parent.parentId)) {
      g.setParent(`__cluster:${parent.id}`, `__cluster:${parent.parentId}`);
    }
  }

  for (const node of visibleNodes) {
    g.setNode(node.id, { width: LINEAGE_NODE_WIDTH, height: LINEAGE_NODE_HEIGHT });
    if (node.parentId && expandedParentSet.has(node.parentId)) {
      g.setParent(node.id, `__cluster:${node.parentId}`);
    }
  }

  for (const edge of projectedEdges) {
    const weight = edge.kind === 'infra' ? 1 : edge.kind === 'async' ? 2 : 5;
    // Skip backwards loop edge (`as_notify -> user`) in rank calculation so flow stays strictly L -> R
    if (edge.source === 'as_notify' || (edge.source === 'async' && edge.target === 'user')) {
      continue;
    }
    g.setEdge(edge.source, edge.target, { weight });
  }

  dagre.layout(g);

  // Resolve final top-left positions (respecting manual user drags if present)
  const positions = new Map<string, { x: number; y: number }>();
  for (const node of visibleNodes) {
    const manual = opts.customPositions?.get(node.id);
    if (manual) {
      positions.set(node.id, manual);
    } else {
      const laid = g.node(node.id);
      positions.set(node.id, {
        x: laid.x - LINEAGE_NODE_WIDTH / 2,
        y: laid.y - LINEAGE_NODE_HEIGHT / 2,
      });
    }
  }

  // Active lineage focus (hover overrides nothing permanently; falls back to selected or simulation node)
  const focusId = opts.hoveredId ?? (opts.simActiveNodeId ? null : opts.selectedId);
  const focusOnVisible =
    focusId && projected.visibleSet.has(focusId) ? focusId : null;
  const trace = computeLineageTrace(focusOnVisible, projectedEdges);
  const hasTrace = focusOnVisible !== null;

  const platformMatches = (node: ArchNode) =>
    opts.platform === 'all' || node.platforms.includes(opts.platform);

  // Build bounding zone frames for every expanded parent with visible descendants
  const zoneNodes: Node[] = [];

  for (const parent of expandedParents) {
    const visibleDescendants = visibleNodes.filter((n) => getAncestors(n.id).includes(parent.id));
    if (visibleDescendants.length === 0) continue;

    // Max nesting depth inside this parent determines padding so nested borders don't collide
    let maxSubDepth = 0;
    const parentDepth = getNodeDepth(parent.id);
    for (const d of visibleDescendants) {
      maxSubDepth = Math.max(maxSubDepth, getNodeDepth(d.id) - parentDepth);
    }

    let minX = Infinity,
      minY = Infinity,
      maxX = -Infinity,
      maxY = -Infinity;
    for (const d of visibleDescendants) {
      const pos = positions.get(d.id)!;
      minX = Math.min(minX, pos.x);
      minY = Math.min(minY, pos.y);
      maxX = Math.max(maxX, pos.x + LINEAGE_NODE_WIDTH);
      maxY = Math.max(maxY, pos.y + LINEAGE_NODE_HEIGHT);
    }

    const padX = 14 + (maxSubDepth - 1) * 12;
    const padTop = 34 + (maxSubDepth - 1) * 20;
    const padBottom = 14 + (maxSubDepth - 1) * 12;

    const zoneData: ZoneNodeData = {
      arch: parent,
      depth: parentDepth,
      visibleCount: visibleDescendants.length,
      isSelected: opts.selectedId === parent.id,
      onCollapse: opts.onToggleExpand,
      onSelect: opts.onSelect,
    };

    zoneNodes.push({
      id: `zone:${parent.id}`,
      type: 'zone',
      position: { x: minX - padX, y: minY - padTop },
      style: {
        width: maxX - minX + padX * 2,
        height: maxY - minY + padTop + padBottom,
        zIndex: -20 + parentDepth,
        pointerEvents: 'none',
      },
      draggable: false,
      selectable: false,
      connectable: false,
      focusable: false,
      data: zoneData,
    });
  }

  // Build visible lineage nodes
  const rfNodes: Node[] = visibleNodes.map((node) => {
    const pos = positions.get(node.id)!;
    const platOk = platformMatches(node);
    const inTrace = trace.nodes.has(node.id);
    const isSimActive = opts.simActiveNodeId === node.id;
    const isSimVisited = opts.simVisitedIds.has(node.id);

    const isDimmed = opts.simActiveNodeId
      ? !isSimActive && !isSimVisited
      : !platOk || (hasTrace && !inTrace);

    const data: LineageNodeData = {
      arch: node,
      childCount: childrenMap.get(node.id)?.length ?? 0,
      totalDescendants: getDescendantCount(node.id),
      isExpanded: false,
      matchesPlatform: platOk,
      isSelected: opts.selectedId === node.id,
      isHovered: opts.hoveredId === node.id,
      isLineageMatch: hasTrace && inTrace && node.id !== focusOnVisible,
      isDimmed,
      isSimActive,
      simStepIndex: isSimActive ? opts.simStepIndex : undefined,
      onToggleExpand: opts.onToggleExpand,
    };

    return {
      id: node.id,
      type: 'lineage',
      position: pos,
      style: {
        width: LINEAGE_NODE_WIDTH,
        height: LINEAGE_NODE_HEIGHT,
        zIndex: isSimActive ? 40 : opts.selectedId === node.id ? 30 : 10,
      },
      data,
    };
  });

  // Build clean projected edges (NO cluttered text on canvas!)
  const rfEdges: Edge[] = projectedEdges.map((edge) => {
    const srcNode = nodeMap.get(edge.source)!;
    const tgtNode = nodeMap.get(edge.target)!;
    const platOk = platformMatches(srcNode) && platformMatches(tgtNode);
    const isHighlighted = trace.edges.has(edge.id);
    const isSimActive =
      Boolean(opts.simActiveNodeId) &&
      ((opts.simVisitedIds.has(edge.source) && edge.target === opts.simActiveNodeId) ||
        (opts.simVisitedIds.has(edge.source) && opts.simVisitedIds.has(edge.target)));

    const isDimmed = opts.simActiveNodeId
      ? !isSimActive
      : !platOk || (hasTrace && !isHighlighted);

    const data: ProjectedEdgeData = {
      protocols: edge.protocols,
      kind: edge.kind,
      edgeCount: edge.edgeCount,
      matchesPlatform: platOk,
      isHighlighted,
      isDimmed,
      isSimActive,
    };

    return {
      id: edge.id,
      source: edge.source,
      target: edge.target,
      type: 'flow',
      data,
      zIndex: isSimActive ? 25 : isHighlighted ? 18 : 2,
    };
  });

  return {
    nodes: [...zoneNodes, ...rfNodes],
    edges: rfEdges,
    projected,
  };
}
