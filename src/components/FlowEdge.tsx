import { BaseEdge, getBezierPath, type Edge, type EdgeProps } from '@xyflow/react';
import { memo } from 'react';
import type { ProjectedEdgeData } from '../engine/lineageLayout';

type FlowRFEdge = Edge<ProjectedEdgeData, 'flow'>;

function FlowEdgeComponent({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  data,
  selected,
}: EdgeProps<FlowRFEdge>) {
  const kind = data?.kind ?? 'primary';
  const isHighlighted = Boolean(data?.isHighlighted || selected);
  const isSimActive = Boolean(data?.isSimActive);
  const isDimmed = Boolean(data?.isDimmed && !selected);
  const isBackEdge = sourceX > targetX + 40;

  let edgePath: string;
  if (isBackEdge) {
    // Gracefully arc feedback edges (e.g. Push/Email -> User) beneath the graph
    const dropY = Math.max(sourceY, targetY) + 155;
    const midX = (sourceX + targetX) / 2;
    edgePath = `M ${sourceX} ${sourceY} C ${sourceX + 70} ${sourceY}, ${sourceX + 40} ${dropY}, ${midX} ${dropY} S ${targetX - 40} ${targetY}, ${targetX} ${targetY}`;
  } else {
    [edgePath] = getBezierPath({
      sourceX,
      sourceY,
      sourcePosition,
      targetX,
      targetY,
      targetPosition,
      curvature: 0.34,
    });
  }

  const cls = [
    'lineage-edge',
    `kind-${kind}`,
    isHighlighted ? 'is-highlighted' : '',
    isSimActive ? 'is-sim-active' : '',
    isDimmed ? 'is-dimmed' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const markerId = isSimActive
    ? 'url(#lineage-arrow-sim)'
    : isHighlighted
      ? 'url(#lineage-arrow-active)'
      : kind === 'async'
        ? 'url(#lineage-arrow-async)'
        : kind === 'infra'
          ? 'url(#lineage-arrow-infra)'
          : 'url(#lineage-arrow-default)';

  return (
    <g className={cls}>
      <BaseEdge
        id={id}
        path={edgePath}
        markerEnd={markerId}
        interactionWidth={18}
      />
      {(isHighlighted || isSimActive) && (
        <circle r={isSimActive ? 4.2 : 3.2} className={isSimActive ? 'edge-packet-sim' : 'edge-packet'}>
          <animateMotion
            dur={isSimActive ? '1.35s' : '1.9s'}
            repeatCount="indefinite"
            path={edgePath}
          />
        </circle>
      )}
    </g>
  );
}

export const FlowEdge = memo(FlowEdgeComponent);
