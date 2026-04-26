import React from 'react';
import { useSimulationStore } from '../store/useSimulationStore';
import { Play, Pause, RotateCcw } from 'lucide-react';

export const Controls: React.FC = () => {
  const {
    isPlaying,
    mode,
    manualGravity,
    L,
    damping,
    speedMultiplier,
    togglePlay,
    reset,
    setMode,
    setManualGravity,
    setLength,
    setDamping,
    setSpeedMultiplier,
  } = useSimulationStore();

  return (
    <div className="panel controls-panel">
      <h2>Controls</h2>

      <div className="button-group">
        <button className="primary-btn" onClick={togglePlay}>
          {isPlaying ? <><Pause size={18} /> Pause</> : <><Play size={18} /> Start</>}
        </button>
        <button className="secondary-btn" onClick={reset}>
          <RotateCcw size={18} /> Reset
        </button>
      </div>

      <div className="control-group">
        <label>
          AI Mode: <span className="value">{mode}</span>
        </label>
        <select
          value={mode}
          onChange={(e) => setMode(e.target.value as any)}
        >
          <option value="manual">Manual (Slider)</option>
          <option value="rule-based">Rule-based (Auto-stabilize)</option>
          <option value="ml-agent">ML Agent (Placeholder)</option>
        </select>
      </div>

      <div className="control-group">
        <label>
          Gravity: <span className="value">{manualGravity.toFixed(1)} m/s²</span>
        </label>
        <input
          type="range"
          min="-20"
          max="20"
          step="0.1"
          value={manualGravity}
          onChange={(e) => setManualGravity(parseFloat(e.target.value))}
          disabled={mode !== 'manual'}
        />
      </div>

      <div className="control-group">
        <label>
          Length: <span className="value">{L.toFixed(2)} m</span>
        </label>
        <input
          type="range"
          min="0.5"
          max="2.5"
          step="0.1"
          value={L}
          onChange={(e) => setLength(parseFloat(e.target.value))}
        />
      </div>

      <div className="control-group">
        <label>
          Damping: <span className="value">{damping.toFixed(3)}</span>
        </label>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={damping}
          onChange={(e) => setDamping(parseFloat(e.target.value))}
        />
      </div>

      <div className="control-group">
        <label>
          Speed Multiplier: <span className="value">{speedMultiplier.toFixed(1)}x</span>
        </label>
        <input
          type="range"
          min="0.1"
          max="5"
          step="0.1"
          value={speedMultiplier}
          onChange={(e) => setSpeedMultiplier(parseFloat(e.target.value))}
        />
      </div>
    </div>
  );
};
