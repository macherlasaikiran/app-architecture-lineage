import { ChevronLeft, ChevronRight, Pause, Play, X } from 'lucide-react';
import type { SimulationScenario } from '../types/lineage';

interface SimulationBarProps {
  scenario: SimulationScenario;
  stepIndex: number;
  isPlaying: boolean;
  onPrev: () => void;
  onNext: () => void;
  onSelectStep: (idx: number) => void;
  onTogglePlay: () => void;
  onClose: () => void;
}

export function SimulationBar({
  scenario,
  stepIndex,
  isPlaying,
  onPrev,
  onNext,
  onSelectStep,
  onTogglePlay,
  onClose,
}: SimulationBarProps) {
  const step = scenario.steps[stepIndex];
  if (!step) return null;

  return (
    <div className="sim-bar" role="region" aria-label="Simulation walkthrough">
      <div className="sim-bar-top">
        <div className="sim-bar-meta">
          <span className="sim-step-pill">
            {stepIndex + 1} / {scenario.steps.length}
          </span>
          <strong className="sim-bar-scenario">{scenario.name}</strong>
          {step.timing && <span className="sim-timing">{step.timing}</span>}
        </div>
        <button type="button" className="icon-btn" onClick={onClose} aria-label="Stop simulation">
          <X size={14} />
        </button>
      </div>

      <div className="sim-bar-body">
        <div className="sim-bar-headline">{step.headline}</div>
        <p className="sim-bar-detail">{step.detail}</p>
      </div>

      <div className="sim-bar-controls">
        <div className="sim-dots">
          {scenario.steps.map((s, idx) => (
            <button
              key={idx}
              type="button"
              className={`sim-dot ${idx === stepIndex ? 'is-current' : idx < stepIndex ? 'is-done' : ''}`}
              onClick={() => onSelectStep(idx)}
              title={`${idx + 1}. ${s.headline}`}
              aria-label={`Jump to step ${idx + 1}`}
            />
          ))}
        </div>

        <div className="sim-btns">
          <button
            type="button"
            className="sim-ctrl-btn"
            onClick={onPrev}
            disabled={stepIndex === 0}
            aria-label="Previous step"
          >
            <ChevronLeft size={14} />
          </button>
          <button
            type="button"
            className="sim-ctrl-btn is-primary"
            onClick={onTogglePlay}
            aria-label={isPlaying ? 'Pause' : 'Auto-play'}
          >
            {isPlaying ? <Pause size={13} /> : <Play size={13} fill="currentColor" />}
            <span>{isPlaying ? 'Pause' : 'Play'}</span>
          </button>
          <button
            type="button"
            className="sim-ctrl-btn"
            onClick={onNext}
            aria-label={stepIndex === scenario.steps.length - 1 ? 'Finish' : 'Next step'}
          >
            <ChevronRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}
