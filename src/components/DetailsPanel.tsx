import {
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  ArrowUpLeft,
  ChevronDown,
  ChevronRight,
  Clock,
  Play,
  Sparkles,
  X,
} from 'lucide-react';
import {
  childrenMap,
  getAncestors,
  getDescendantCount,
  getDirectConnections,
  nodeMap,
  type ProjectedEdgeData,
} from '../engine/lineageLayout';
import { SIMULATIONS } from '../data/architecture';
import { CATEGORY_META, type SimulationScenario } from '../types/lineage';
import { NodeIcon } from './NodeIcon';

interface DetailsPanelProps {
  selectedId: string | null;
  selectedEdge: { id: string; source: string; target: string; data: ProjectedEdgeData } | null;
  expandedIds: Set<string>;
  onClose: () => void;
  onSelectNode: (id: string) => void;
  onToggleExpand: (id: string) => void;
  onStartSimulation: (scenario: SimulationScenario) => void;
  onQuickExplore: (expandIds: string[], focusId: string) => void;
}

export function DetailsPanel({
  selectedId,
  selectedEdge,
  expandedIds,
  onClose,
  onSelectNode,
  onToggleExpand,
  onStartSimulation,
  onQuickExplore,
}: DetailsPanelProps) {
  // Edge inspection view
  if (selectedEdge && !selectedId) {
    const src = nodeMap.get(selectedEdge.source);
    const dst = nodeMap.get(selectedEdge.target);
    return (
      <aside className="details-panel">
        <div className="details-header">
          <div className="details-header-top">
            <span className="details-badge" style={{ '--badge-accent': 'var(--primary)' } as React.CSSProperties}>
              Lineage Connection
            </span>
            <button type="button" className="icon-btn" onClick={onClose} aria-label="Close panel">
              <X size={15} />
            </button>
          </div>
          <h2 className="details-title">
            {src?.label ?? selectedEdge.source} <ArrowRight size={15} className="inline-arrow" />{' '}
            {dst?.label ?? selectedEdge.target}
          </h2>
          <p className="details-role">
            {selectedEdge.data.kind === 'async'
              ? 'Asynchronous event / queue path'
              : selectedEdge.data.kind === 'infra'
                ? 'Infrastructure & execution substrate'
                : 'Primary synchronous request/data path'}
          </p>
        </div>

        <div className="details-scroll">
          <section className="details-section">
            <h3 className="details-section-title">
              Protocols &amp; Flows ({selectedEdge.data.protocols.length})
            </h3>
            <ul className="details-list">
              {selectedEdge.data.protocols.map((p, i) => (
                <li key={i}>
                  <span className="details-bullet" />
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="details-section">
            <h3 className="details-section-title">Endpoints</h3>
            <div className="details-link-stack">
              {src && (
                <button type="button" className="details-link-row" onClick={() => onSelectNode(src.id)}>
                  <span className="details-link-left">
                    <ArrowUpLeft size={13} />
                    <NodeIcon name={src.icon} size={13} />
                    <strong>{src.label}</strong>
                  </span>
                  <span className="details-link-meta">Source</span>
                </button>
              )}
              {dst && (
                <button type="button" className="details-link-row" onClick={() => onSelectNode(dst.id)}>
                  <span className="details-link-left">
                    <ArrowDownRight size={13} />
                    <NodeIcon name={dst.icon} size={13} />
                    <strong>{dst.label}</strong>
                  </span>
                  <span className="details-link-meta">Target</span>
                </button>
              )}
            </div>
          </section>
        </div>
      </aside>
    );
  }

  // Empty welcome state (guides user into interactive lineage without cluttering canvas!)
  if (!selectedId) {
    return (
      <aside className="details-panel details-panel-empty">
        <div className="details-scroll">
          <div className="empty-hero">
            <div className="empty-hero-icon">
              <Sparkles size={18} />
            </div>
            <h2>Explore Live Lineage</h2>
            <p>
              Click any node to inspect details here, hover to trace its full upstream &amp;
              downstream path, or click <strong>+</strong> to expand subsystems right inside the
              connected graph.
            </p>
          </div>

          <section className="details-section">
            <h3 className="details-section-title">Quick Deep-Dives</h3>
            <div className="details-link-stack">
              <button
                type="button"
                className="details-cta-card"
                onClick={() => onQuickExplore(['ui', 'ui_webserver', 'ws_apache'], 'ap_mpm')}
              >
                <span className="details-cta-title">UI → Web Server → Apache</span>
                <span className="details-cta-sub">Expand MPM, modules &amp; C/APR inline</span>
              </button>
              <button
                type="button"
                className="details-cta-card"
                onClick={() => onQuickExplore(['ui', 'ui_web', 'web_languages'], 'lang_ts')}
              >
                <span className="details-cta-title">Web Languages &amp; Browser</span>
                <span className="details-cta-sub">HTML, CSS, TS, JS, WASM → V8</span>
              </button>
              <button
                type="button"
                className="details-cta-card"
                onClick={() => onQuickExplore(['ui', 'ui_mobile'], 'mob_ios')}
              >
                <span className="details-cta-title">Mobile App Stack</span>
                <span className="details-cta-sub">iOS, Android, Cross-Platform &amp; Stores</span>
              </button>
              <button
                type="button"
                className="details-cta-card"
                onClick={() => onQuickExplore(['database', 'db_sql'], 'sql_indexes')}
              >
                <span className="details-cta-title">Inside a SQL Database</span>
                <span className="details-cta-sub">Planner, B-Tree, MVCC/WAL &amp; Disk</span>
              </button>
            </div>
          </section>

          <section className="details-section">
            <h3 className="details-section-title">Simulate a Request</h3>
            <div className="details-link-stack">
              {SIMULATIONS.map((sim) => (
                <button
                  key={sim.id}
                  type="button"
                  className="details-link-row"
                  onClick={() => onStartSimulation(sim)}
                >
                  <span className="details-link-left">
                    <Play size={13} />
                    <strong>{sim.name}</strong>
                  </span>
                  <span className="details-link-meta">{sim.steps.length} hops</span>
                </button>
              ))}
            </div>
          </section>

          <section className="details-section">
            <h3 className="details-section-title">Shortcuts</h3>
            <div className="shortcut-grid">
              <span><kbd>⌘K</kbd> Search</span>
              <span><kbd>Click</kbd> Inspect</span>
              <span><kbd>Dbl-click</kbd> Expand</span>
              <span><kbd>Hover</kbd> Trace path</span>
            </div>
          </section>
        </div>
      </aside>
    );
  }

  const node = nodeMap.get(selectedId);
  if (!node) return null;

  const meta = CATEGORY_META[node.category];
  const kids = childrenMap.get(node.id) ?? [];
  const totalDesc = getDescendantCount(node.id);
  const isExpanded = expandedIds.has(node.id);
  const ancestors = getAncestors(node.id)
    .map((id) => nodeMap.get(id))
    .filter((n): n is NonNullable<typeof n> => Boolean(n));
  const { upstream, downstream } = getDirectConnections(node.id);

  return (
    <aside
      className="details-panel"
      style={
        {
          '--node-accent': meta.accentVar,
          '--node-soft': meta.softVar,
        } as React.CSSProperties
      }
    >
      <div className="details-header">
        {ancestors.length > 0 && (
          <nav className="details-crumbs" aria-label="Parent hierarchy">
            {ancestors.map((a, idx) => (
              <span key={a.id} className="details-crumb-item">
                {idx > 0 && <ChevronRight size={11} className="details-crumb-sep" />}
                <button type="button" onClick={() => onSelectNode(a.id)}>
                  {a.label}
                </button>
              </span>
            ))}
          </nav>
        )}

        <div className="details-header-top">
          <div className="details-title-row">
            <div className="details-node-icon">
              <NodeIcon name={node.icon} size={18} strokeWidth={2} />
            </div>
            <div>
              <h2 className="details-title">{node.label}</h2>
              <p className="details-role">{node.role}</p>
            </div>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close details">
            <X size={15} />
          </button>
        </div>

        <div className="details-meta-row">
          <span className="details-badge">{meta.label}</span>
          <span className="details-chip">
            {node.platforms.length === 2 ? 'Web & Mobile' : node.platforms[0] === 'web' ? 'Web' : 'Mobile'}
          </span>
          {node.latency && (
            <span className="details-chip details-chip-mono">
              <Clock size={11} />
              {node.latency}
            </span>
          )}
        </div>

        {kids.length > 0 && (
          <button
            type="button"
            className={`details-expand-cta ${isExpanded ? 'is-expanded' : ''}`}
            onClick={() => onToggleExpand(node.id)}
          >
            {isExpanded ? (
              <>
                <ChevronDown size={14} />
                <span>Collapse {kids.length} child nodes</span>
              </>
            ) : (
              <>
                <ChevronRight size={14} />
                <span>
                  Expand {kids.length} connected nodes
                  {totalDesc > kids.length ? ` (${totalDesc} total)` : ''}
                </span>
              </>
            )}
          </button>
        )}
      </div>

      <div className="details-scroll">
        <p className="details-summary">{node.summary}</p>

        {kids.length > 0 && (
          <section className="details-section">
            <h3 className="details-section-title">Inside {node.label} ({kids.length})</h3>
            <div className="details-link-stack">
              {kids.map((child) => {
                const cMeta = CATEGORY_META[child.category];
                const grandKids = childrenMap.get(child.id)?.length ?? 0;
                return (
                  <button
                    key={child.id}
                    type="button"
                    className="details-link-row"
                    onClick={() => onSelectNode(child.id)}
                  >
                    <span className="details-link-left">
                      <span className="details-dot" style={{ background: cMeta.accentVar }} />
                      <NodeIcon name={child.icon} size={13} />
                      <strong>{child.label}</strong>
                    </span>
                    <span className="details-link-meta">
                      {grandKids > 0 ? `+${grandKids}` : child.role}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        <section className="details-section">
          <h3 className="details-section-title">How It Works</h3>
          <ul className="details-list">
            {node.howItWorks.map((step, i) => (
              <li key={i}>
                <span className="details-bullet" />
                <span>{step}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="details-section">
          <h3 className="details-section-title">Technologies &amp; Standards</h3>
          <div className="tech-tags">
            {node.technologies.map((tech) => (
              <span key={tech} className="tech-tag">
                {tech}
              </span>
            ))}
          </div>
        </section>

        {node.tradeoffs && (
          <section className="details-callout">
            <span className="details-callout-label">Design Trade-off</span>
            <p>{node.tradeoffs}</p>
          </section>
        )}

        {upstream.length > 0 && (
          <section className="details-section">
            <h3 className="details-section-title">
              <ArrowLeft size={12} /> Upstream Lineage ({upstream.length})
            </h3>
            <div className="details-link-stack">
              {upstream.slice(0, 8).map((u) => (
                <button
                  key={u.node.id}
                  type="button"
                  className="details-link-row details-link-flow"
                  onClick={() => onSelectNode(u.node.id)}
                >
                  <div className="details-link-col">
                    <span className="details-link-left">
                      <NodeIcon name={u.node.icon} size={13} />
                      <strong>{u.node.label}</strong>
                    </span>
                    <span className="details-link-proto">{u.protocol}</span>
                  </div>
                  <ArrowUpLeft size={13} className="details-link-arrow" />
                </button>
              ))}
            </div>
          </section>
        )}

        {downstream.length > 0 && (
          <section className="details-section">
            <h3 className="details-section-title">
              Downstream Lineage ({downstream.length}) <ArrowRight size={12} />
            </h3>
            <div className="details-link-stack">
              {downstream.slice(0, 8).map((d) => (
                <button
                  key={d.node.id}
                  type="button"
                  className="details-link-row details-link-flow"
                  onClick={() => onSelectNode(d.node.id)}
                >
                  <div className="details-link-col">
                    <span className="details-link-left">
                      <NodeIcon name={d.node.icon} size={13} />
                      <strong>{d.node.label}</strong>
                    </span>
                    <span className="details-link-proto">{d.protocol}</span>
                  </div>
                  <ArrowDownRight size={13} className="details-link-arrow" />
                </button>
              ))}
            </div>
          </section>
        )}
      </div>
    </aside>
  );
}
