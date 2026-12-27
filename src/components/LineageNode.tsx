import { Handle, Position, type Node, type NodeProps } from '@xyflow/react';
import { Plus } from 'lucide-react';
import { memo } from 'react';
import type { LineageNodeData } from '../engine/lineageLayout';
import { CATEGORY_META } from '../types/lineage';
import { NodeIcon } from './NodeIcon';

type LineageRFNode = Node<LineageNodeData, 'lineage'>;

function LineageNodeComponent({ data }: NodeProps<LineageRFNode>) {
  const {
    arch,
    childCount,
    isSelected,
    isHovered,
    isLineageMatch,
    isDimmed,
    isSimActive,
    simStepIndex,
    onToggleExpand,
  } = data;

  const meta = CATEGORY_META[arch.category];
  const canExpand = childCount > 0;

  const cls = [
    'lineage-node',
    isSelected ? 'is-selected' : '',
    isHovered ? 'is-hovered' : '',
    isLineageMatch ? 'is-lineage' : '',
    isDimmed ? 'is-dimmed' : '',
    isSimActive ? 'is-sim-active' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      className={cls}
      style={
        {
          '--node-accent': meta.accentVar,
          '--node-soft': meta.softVar,
        } as React.CSSProperties
      }
      title={canExpand ? `${arch.label} — click to inspect, double-click or + to expand` : `${arch.label} — click to inspect`}
    >
      <Handle
        type="target"
        position={Position.Left}
        className="lineage-handle"
        isConnectable={false}
      />

      <div className="lineage-node-icon" aria-hidden="true">
        <NodeIcon name={arch.icon} size={16} strokeWidth={2} />
      </div>

      <span className="lineage-node-label">{arch.label}</span>

      {canExpand && (
        <button
          type="button"
          className="lineage-expand-btn nodrag nopan"
          onClick={(e) => {
            e.stopPropagation();
            onToggleExpand(arch.id);
          }}
          aria-label={`Expand ${arch.label} (${childCount} nodes)`}
          title={`Expand ${childCount} connected nodes`}
        >
          <Plus size={11} strokeWidth={2.5} />
          <span>{childCount}</span>
        </button>
      )}

      {isSimActive && typeof simStepIndex === 'number' && (
        <span className="lineage-sim-badge">{simStepIndex + 1}</span>
      )}

      <Handle
        type="source"
        position={Position.Right}
        className="lineage-handle"
        isConnectable={false}
      />
    </div>
  );
}

export const LineageNode = memo(LineageNodeComponent);
