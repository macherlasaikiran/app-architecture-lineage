import {
  ChevronDown,
  GitBranch,
  Maximize2,
  Moon,
  Play,
  RotateCcw,
  Search,
  Sun,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { SIMULATIONS } from '../data/architecture';
import type { Platform, SimulationScenario } from '../types/lineage';

interface ToolbarProps {
  platform: 'all' | Platform;
  depthPreset: 'l1' | 'l2' | 'all' | 'custom';
  visibleNodeCount: number;
  visibleEdgeCount: number;
  theme: 'dark' | 'light';
  onPlatformChange: (p: 'all' | Platform) => void;
  onDepthPreset: (preset: 'l1' | 'l2' | 'all') => void;
  onOpenSearch: () => void;
  onStartSimulation: (sim: SimulationScenario) => void;
  onFitView: () => void;
  onResetLayout: () => void;
  onToggleTheme: () => void;
}

export function Toolbar({
  platform,
  depthPreset,
  visibleNodeCount,
  visibleEdgeCount,
  theme,
  onPlatformChange,
  onDepthPreset,
  onOpenSearch,
  onStartSimulation,
  onFitView,
  onResetLayout,
  onToggleTheme,
}: ToolbarProps) {
  const [simMenuOpen, setSimMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setSimMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    return () => document.removeEventListener('mousedown', onDocClick);
  }, []);

  return (
    <header className="toolbar">
      <div className="toolbar-left">
        <div className="brand">
          <div className="brand-mark" aria-hidden="true">
            <GitBranch size={15} strokeWidth={2.4} />
          </div>
          <div className="brand-text">
            <h1>App Lineage</h1>
            <span className="brand-meta">
              {visibleNodeCount} nodes · {visibleEdgeCount} links
            </span>
          </div>
        </div>
      </div>

      <div className="toolbar-center">
        <button type="button" className="search-trigger" onClick={onOpenSearch}>
          <Search size={13} />
          <span>Search concepts…</span>
          <kbd>⌘K</kbd>
        </button>

        <div className="segmented" role="group" aria-label="Platform filter">
          {(['all', 'web', 'mobile'] as const).map((p) => (
            <button
              key={p}
              type="button"
              className={platform === p ? 'is-active' : ''}
              onClick={() => onPlatformChange(p)}
            >
              {p === 'all' ? 'All' : p === 'web' ? 'Web' : 'Mobile'}
            </button>
          ))}
        </div>

        <div className="segmented depth-seg" role="group" aria-label="Expansion depth">
          <button
            type="button"
            className={depthPreset === 'l1' ? 'is-active' : ''}
            onClick={() => onDepthPreset('l1')}
            title="Show high-level end-to-end flow"
          >
            L1
          </button>
          <button
            type="button"
            className={depthPreset === 'l2' ? 'is-active' : ''}
            onClick={() => onDepthPreset('l2')}
            title="Expand all major subsystems"
          >
            L2
          </button>
          <button
            type="button"
            className={depthPreset === 'all' ? 'is-active' : ''}
            onClick={() => onDepthPreset('all')}
            title="Expand every layer"
          >
            All
          </button>
        </div>
      </div>

      <div className="toolbar-right">
        <div className="sim-dropdown" ref={menuRef}>
          <button
            type="button"
            className="primary-btn"
            onClick={() => setSimMenuOpen((v) => !v)}
          >
            <Play size={12} fill="currentColor" />
            <span className="hide-sm">Simulate</span>
            <ChevronDown size={13} />
          </button>

          {simMenuOpen && (
            <div className="sim-menu" role="menu">
              <div className="sim-menu-label">Interactive Request Traces</div>
              {SIMULATIONS.map((sim) => (
                <button
                  key={sim.id}
                  type="button"
                  className="sim-menu-item"
                  onClick={() => {
                    setSimMenuOpen(false);
                    onStartSimulation(sim);
                  }}
                >
                  <div className="sim-menu-title">{sim.name}</div>
                  <div className="sim-menu-desc">{sim.summary}</div>
                </button>
              ))}
            </div>
          )}
        </div>

        <button
          type="button"
          className="icon-btn"
          onClick={onResetLayout}
          title="Auto-arrange layout"
          aria-label="Auto-arrange layout"
        >
          <RotateCcw size={15} />
        </button>

        <button
          type="button"
          className="icon-btn"
          onClick={onFitView}
          title="Fit graph to view"
          aria-label="Fit graph to view"
        >
          <Maximize2 size={15} />
        </button>

        <button
          type="button"
          className="icon-btn"
          onClick={onToggleTheme}
          title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
          aria-label="Toggle color theme"
        >
          {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
        </button>
      </div>
    </header>
  );
}
