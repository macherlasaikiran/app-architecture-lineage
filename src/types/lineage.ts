export type Platform = 'web' | 'mobile';

export type NodeCategory =
  | 'client'
  | 'network'
  | 'middleware'
  | 'server'
  | 'language'
  | 'data'
  | 'async'
  | 'infra'
  | 'security';

export interface ArchNode {
  id: string;
  /** Short, crisp label shown on the lineage graph node (no clutter). */
  label: string;
  /** Optional parent node ID in the drill-down hierarchy. Null/undefined = top-level root node. */
  parentId?: string;
  /** Icon key mapped to a Lucide icon component. */
  icon: string;
  category: NodeCategory;
  /** Human-readable layer tag displayed in the Details Panel. */
  role: string;
  platforms: Platform[];
  /** Typical real-world latency or execution budget shown in the Details Panel. */
  latency?: string;
  /** Rich explanation shown ONLY in the right-side Details Panel. */
  summary: string;
  howItWorks: string[];
  technologies: string[];
  tradeoffs?: string;
}

export interface ArchEdge {
  id: string;
  source: string;
  target: string;
  /** Protocol / interaction description shown in Details Panel (kept off the canvas!). */
  protocol: string;
  /** Edge kind controls visual styling. */
  kind?: 'primary' | 'async' | 'infra';
  platforms?: Platform[];
}

export interface SimulationStep {
  /** Node ID to highlight and explain. */
  nodeId: string;
  /** Optional protocol caption for the right-side simulation narrative. */
  headline: string;
  detail: string;
  /** Estimated cumulative or hop latency tag (e.g. "+18 ms"). */
  timing?: string;
}

export interface SimulationScenario {
  id: string;
  name: string;
  platform: Platform | 'both';
  summary: string;
  /** Nodes to auto-expand (optional) so the user sees deep lineage flow live! */
  autoExpand: string[];
  steps: SimulationStep[];
}

export interface CategoryMeta {
  label: string;
  /** Accent CSS variable name defined in styles/index.css */
  accentVar: string;
  softVar: string;
}

export const CATEGORY_META: Record<NodeCategory, CategoryMeta> = {
  client:     { label: 'Client & UI',         accentVar: 'var(--cat-client)',     softVar: 'var(--cat-client-soft)' },
  network:    { label: 'Network & Edge',      accentVar: 'var(--cat-network)',    softVar: 'var(--cat-network-soft)' },
  middleware: { label: 'Middleware & API',    accentVar: 'var(--cat-middleware)', softVar: 'var(--cat-middleware-soft)' },
  server:     { label: 'Servers & Compute',   accentVar: 'var(--cat-server)',     softVar: 'var(--cat-server-soft)' },
  language:   { label: 'Languages & VMs',     accentVar: 'var(--cat-language)',   softVar: 'var(--cat-language-soft)' },
  data:       { label: 'Data & Storage',      accentVar: 'var(--cat-data)',       softVar: 'var(--cat-data-soft)' },
  async:      { label: 'Async & Messaging',   accentVar: 'var(--cat-async)',      softVar: 'var(--cat-async-soft)' },
  infra:      { label: 'Infra & OS',          accentVar: 'var(--cat-infra)',      softVar: 'var(--cat-infra-soft)' },
  security:   { label: 'Security & Identity', accentVar: 'var(--cat-security)',   softVar: 'var(--cat-security-soft)' },
};
