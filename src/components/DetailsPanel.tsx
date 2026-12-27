import {
  ArrowDownRight,
  ArrowLeft,
  ArrowRight,
  ArrowUpLeft,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  CircleDashed,
  Clock,
  Columns2,
  Compass,
  Maximize2,
  Minimize2,
  Play,
  Shuffle,
  Sparkles,
  TrendingUp,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { SIMULATIONS } from '../data/architecture';
import { NODE_GUIDANCE } from '../data/nodeGuidance';
import {
  childrenMap,
  getAncestors,
  getDescendantCount,
  getDirectConnections,
  nodeMap,
  type ProjectedEdgeData,
} from '../engine/lineageLayout';
import {
  CATEGORY_META,
  NECESSITY_META,
  type NecessityLevel,
  type SimulationScenario,
} from '../types/lineage';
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

function NecessityIcon({ level }: { level: NecessityLevel }) {
  if (level === 'required') return <CheckCircle2 size={12} />;
  if (level === 'recommended') return <Compass size={12} />;
  return <CircleDashed size={12} />;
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
  const [isWide, setIsWide] = useState(false);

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
              Click any node to see whether it’s <strong>required or optional</strong>, compare
              options side by side in tables, explore alternatives, and see what the industry uses.
            </p>
          </div>

          <section className="details-section">
            <h3 className="details-section-title">Quick Deep-Dives</h3>
            <div className="details-link-stack">
              <button
                type="button"
                className="details-cta-card"
                onClick={() => onQuickExplore(['ui', 'ui_web'], 'web_frameworks')}
              >
                <span className="details-cta-title">Compare UI Frameworks</span>
                <span className="details-cta-sub">React · Angular · Vue · Svelte table</span>
              </button>
              <button
                type="button"
                className="details-cta-card"
                onClick={() => onQuickExplore(['ui', 'ui_webserver', 'ws_apache'], 'ui_webserver')}
              >
                <span className="details-cta-title">UI → Web Server → Apache</span>
                <span className="details-cta-sub">Apache · Nginx · Caddy · Managed Edge</span>
              </button>
              <button
                type="button"
                className="details-cta-card"
                onClick={() => onQuickExplore(['app_server'], 'app_langs')}
              >
                <span className="details-cta-title">Compare Backend Languages</span>
                <span className="details-cta-sub">Node/TS · Python · Java/Kotlin · Go · Rust</span>
              </button>
              <button
                type="button"
                className="details-cta-card"
                onClick={() => onQuickExplore(['database', 'db_sql'], 'db_sql')}
              >
                <span className="details-cta-title">Database &amp; SQL Engines</span>
                <span className="details-cta-sub">PostgreSQL · MySQL · SQLite · CockroachDB</span>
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
  const guidance = NODE_GUIDANCE[node.id];
  const necMeta = guidance ? NECESSITY_META[guidance.necessity] : null;
  const kids = childrenMap.get(node.id) ?? [];
  const totalDesc = getDescendantCount(node.id);
  const isExpanded = expandedIds.has(node.id);
  const hasTable = Boolean(guidance?.optionsTable);
  const ancestors = getAncestors(node.id)
    .map((id) => nodeMap.get(id))
    .filter((n): n is NonNullable<typeof n> => Boolean(n));
  const { upstream, downstream } = getDirectConnections(node.id);

  // Auto-use wider layout slightly when user toggles Wide mode on tables
  const panelCls = ['details-panel', isWide ? 'is-wide' : ''].filter(Boolean).join(' ');

  return (
    <aside
      className={panelCls}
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

          <div className="details-header-actions">
            {hasTable && (
              <button
                type="button"
                className="icon-btn hide-mobile"
                onClick={() => setIsWide((w) => !w)}
                title={isWide ? 'Narrow details panel' : 'Widen panel for comparison table'}
                aria-label={isWide ? 'Narrow details panel' : 'Widen details panel'}
              >
                {isWide ? <Minimize2 size={14} /> : <Maximize2 size={14} />}
              </button>
            )}
            <button type="button" className="icon-btn" onClick={onClose} aria-label="Close details">
              <X size={15} />
            </button>
          </div>
        </div>

        <div className="details-meta-row">
          {necMeta && guidance && (
            <span
              className="details-necessity-pill"
              style={
                {
                  '--nec-color': necMeta.colorVar,
                  '--nec-soft': necMeta.softVar,
                } as React.CSSProperties
              }
            >
              <NecessityIcon level={guidance.necessity} />
              {necMeta.shortLabel}
            </span>
          )}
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

        {/* Do You Need This? Decision Guide */}
        {guidance && necMeta && (
          <section
            className="decision-card"
            style={
              {
                '--nec-color': necMeta.colorVar,
                '--nec-soft': necMeta.softVar,
              } as React.CSSProperties
            }
          >
            <div className="decision-card-head">
              <span className="decision-card-title">Do You Need This?</span>
              <span className="decision-card-status">
                <NecessityIcon level={guidance.necessity} />
                {necMeta.label}
              </span>
            </div>
            <div className="decision-block">
              <span className="decision-label">When needed</span>
              <p>{guidance.whenNeeded}</p>
            </div>
            {guidance.skipWhen && (
              <div className="decision-block">
                <span className="decision-label is-skip">When you can skip / defer</span>
                <p>{guidance.skipWhen}</p>
              </div>
            )}
          </section>
        )}

        {/* Side-by-side Options Table (each option is a COLUMN!) */}
        {guidance?.optionsTable && (
          <section className="details-section">
            <div className="table-section-head">
              <h3 className="details-section-title">
                <Columns2 size={12} /> {guidance.optionsTable.title ?? 'Options Compared'}
              </h3>
              {!isWide && (
                <button
                  type="button"
                  className="table-expand-link hide-mobile"
                  onClick={() => setIsWide(true)}
                >
                  Widen ⤢
                </button>
              )}
            </div>
            <div className="options-table-wrap">
              <table className="options-table">
                <thead>
                  <tr>
                    <th className="options-sticky-col">Criteria</th>
                    {guidance.optionsTable.columns.map((col) => (
                      <th key={col}>{col}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {guidance.optionsTable.rows.map((row) => (
                    <tr key={row.criterion}>
                      <th scope="row" className="options-sticky-col">
                        {row.criterion}
                      </th>
                      {row.values.map((val, idx) => (
                        <td key={`${row.criterion}-${idx}`}>{val}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {/* Industry Trends & Adoption */}
        {guidance?.industryTrends && (
          <section className="industry-card">
            <div className="industry-card-head">
              <TrendingUp size={13} />
              <span>What the Industry Follows</span>
            </div>
            <p>{guidance.industryTrends}</p>
          </section>
        )}

        {/* Alternatives */}
        {guidance && guidance.alternatives.length > 0 && (
          <section className="details-section">
            <h3 className="details-section-title">
              <Shuffle size={12} /> Alternatives &amp; Substitutes
            </h3>
            <div className="tech-tags">
              {guidance.alternatives.map((alt) => (
                <span key={alt} className="alt-tag">
                  {alt}
                </span>
              ))}
            </div>
          </section>
        )}

        {kids.length > 0 && (
          <section className="details-section">
            <h3 className="details-section-title">Inside {node.label} ({kids.length})</h3>
            <div className="details-link-stack">
              {kids.map((child) => {
                const cMeta = CATEGORY_META[child.category];
                const cNec = NODE_GUIDANCE[child.id]?.necessity;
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
                      {grandKids > 0 ? `+${grandKids}` : cNec ? NECESSITY_META[cNec].shortLabel : child.role}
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
