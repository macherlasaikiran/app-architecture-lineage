import { type Node, type NodeProps } from '@xyflow/react';
import { ChevronDown } from 'lucide-react';
import { memo } from 'react';
import type { ZoneNodeData } from '../engine/lineageLayout';
import { CATEGORY_META } from '../types/lineage';
import { NodeIcon } from './NodeIcon';

type ZoneRFNode = Node<ZoneNodeData, 'zone'>;

function GroupZoneNodeComponent({ data }: NodeProps<ZoneRFNode>) {
  const { arch, depth, isSelected, onCollapse, onSelect } = data;
  const meta = CATEGORY_META[arch.category];

  return (
    <div
      className={`lineage-zone depth-${Math.min(depth, 3)} ${isSelected ? 'is-selected' : ''}`}
      style={
        {
          '--zone-accent': meta.accentVar,
          '--zone-soft': meta.softVar,
        } as React.CSSProperties
      }
    >
      <div className="lineage-zone-chip-wrap">
        <button
          type="button"
          className="lineage-zone-chip nodrag nopan"
          onClick={(e) => {
            e.stopPropagation();
            onSelect(arch.id);
          }}
          title={`Inspect ${arch.label}`}
        >
          <span className="lineage-zone-dot" aria-hidden="true">
            <NodeIcon name={arch.icon} size={11} strokeWidth={2.2} />
          </span>
          <span className="lineage-zone-title">{arch.label}</span>
        </button>

        <button
          type="button"
          className="lineage-zone-collapse nodrag nopan"
          onClick={(e) => {
            e.stopPropagation();
            onCollapse(arch.id);
          }}
          title={`Collapse ${arch.label}`}
          aria-label={`Collapse ${arch.label}`}
        >
          <ChevronDown size={13} strokeWidth={2.4} />
        </button>
      </div>
    </div>
  );
}

export const GroupZoneNode = memo(GroupZoneNodeComponent);
