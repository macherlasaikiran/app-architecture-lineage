import { Search, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { ARCH_NODES } from '../data/architecture';
import { NODE_GUIDANCE } from '../data/nodeGuidance';
import { getAncestors, nodeMap } from '../engine/lineageLayout';
import { CATEGORY_META } from '../types/lineage';
import { NodeIcon } from './NodeIcon';

interface SearchPaletteProps {
  open: boolean;
  onClose: () => void;
  onJumpToNode: (id: string) => void;
}

export function SearchPalette({ open, onClose, onJumpToNode }: SearchPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIdx(0);
      requestAnimationFrame(() => inputRef.current?.focus());
    }
  }, [open]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q
      ? ARCH_NODES.filter((n) => {
          const g = NODE_GUIDANCE[n.id];
          return (
            n.label.toLowerCase().includes(q) ||
            n.role.toLowerCase().includes(q) ||
            n.technologies.some((t) => t.toLowerCase().includes(q)) ||
            n.summary.toLowerCase().includes(q) ||
            (g?.alternatives.some((a) => a.toLowerCase().includes(q)) ?? false) ||
            (g?.optionsTable?.columns.some((c) => c.toLowerCase().includes(q)) ?? false)
          );
        })
      : ARCH_NODES.slice(0, 10);
    return list.slice(0, 14);
  }, [query]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query]);

  if (!open) return null;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIdx((i) => Math.min(results.length - 1, i + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIdx((i) => Math.max(0, i - 1));
    } else if (e.key === 'Enter' && results[activeIdx]) {
      e.preventDefault();
      onJumpToNode(results[activeIdx].id);
      onClose();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
  };

  return (
    <div className="palette-backdrop" onClick={onClose}>
      <div className="palette-modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-label="Search architecture concepts">
        <div className="palette-input-row">
          <Search size={16} className="palette-icon" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder="Jump to Apache, Nginx, V8, Kotlin, B-Tree, OAuth, Kafka…"
          />
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close search">
            <X size={15} />
          </button>
        </div>

        <div className="palette-results">
          {results.length === 0 ? (
            <div className="palette-empty">No matching concepts for “{query}”.</div>
          ) : (
            results.map((node, idx) => {
              const meta = CATEGORY_META[node.category];
              const path = getAncestors(node.id)
                .map((id) => nodeMap.get(id)?.label)
                .filter(Boolean)
                .join(' / ');
              return (
                <button
                  key={node.id}
                  type="button"
                  className={`palette-item ${idx === activeIdx ? 'is-active' : ''}`}
                  onMouseEnter={() => setActiveIdx(idx)}
                  onClick={() => {
                    onJumpToNode(node.id);
                    onClose();
                  }}
                >
                  <span
                    className="palette-item-icon"
                    style={{ background: meta.softVar, color: meta.accentVar }}
                  >
                    <NodeIcon name={node.icon} size={14} />
                  </span>
                  <div className="palette-item-body">
                    <div className="palette-item-title">{node.label}</div>
                    <div className="palette-item-path">
                      {path ? `${path} · ${node.role}` : node.role}
                    </div>
                  </div>
                  <span className="palette-item-plat">
                    {node.platforms.length === 2 ? 'W/M' : node.platforms[0]}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
