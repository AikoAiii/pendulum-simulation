import { create } from 'zustand';
import { updatePhysics } from '../core/physicsEngine';
import { computeGravity, type AIMode } from '../core/aiAgent';

interface SimulationState {
  // Physics State
  theta: number;
  omega: number;
  g: number;
  L: number;
  damping: number;
  energy: number;
  
  // Controls & AI State
  isPlaying: boolean;
  speedMultiplier: number;
  mode: AIMode;
  manualGravity: number;

  // History for Analytics (keeping last N points)
  history: { time: number; theta: number; omega: number; energy: number }[];
  time: number;

  // Actions
  tick: (dt: number) => void;
  reset: () => void;
  togglePlay: () => void;
  setMode: (mode: AIMode) => void;
  setManualGravity: (g: number) => void;
  setLength: (L: number) => void;
  setDamping: (d: number) => void;
  setSpeedMultiplier: (s: number) => void;
  setInitialTheta: (theta: number) => void;
}

const INITIAL_STATE = {
  theta: Math.PI / 4, // 45 degrees
  omega: 0,
  g: 9.8,
  L: 1.0,
  damping: 0.1,
  energy: 0,
  isPlaying: false,
  speedMultiplier: 1.0,
  mode: 'manual' as AIMode,
  manualGravity: 9.8,
  history: [],
  time: 0,
};

export const useSimulationStore = create<SimulationState>((set) => ({
  ...INITIAL_STATE,

  tick: (dt) => set((state) => {
    if (!state.isPlaying) return state;

    // Time scaling based on speed multiplier
    const scaledDt = dt * state.speedMultiplier;
    
    // 1. AI computes gravity based on current state
    const currentG = computeGravity(
      { theta: state.theta, omega: state.omega },
      { mode: state.mode, manualGravity: state.manualGravity }
    );

    // 2. Physics engine updates state
    const result = updatePhysics(
      {
        theta: state.theta,
        omega: state.omega,
        g: currentG,
        L: state.L,
        damping: state.damping,
      },
      scaledDt
    );

    const newTime = state.time + scaledDt;

    // 3. Update history (keep last 100 points for performance)
    const newHistory = [
      ...state.history,
      { time: newTime, theta: result.theta, omega: result.omega, energy: result.energy }
    ].slice(-100);

    return {
      theta: result.theta,
      omega: result.omega,
      g: currentG,
      energy: result.energy,
      time: newTime,
      history: newHistory,
    };
  }),

  reset: () => set((state) => ({
    ...INITIAL_STATE,
    mode: state.mode, // Preserve user's control settings
    manualGravity: state.manualGravity,
    L: state.L,
    damping: state.damping,
    speedMultiplier: state.speedMultiplier,
  })),

  togglePlay: () => set((state) => ({ isPlaying: !state.isPlaying })),
  setMode: (mode) => set({ mode }),
  setManualGravity: (manualGravity) => set({ manualGravity }),
  setLength: (L) => set({ L }),
  setDamping: (damping) => set({ damping }),
  setSpeedMultiplier: (speedMultiplier) => set({ speedMultiplier }),
  setInitialTheta: (theta) => set({ theta, omega: 0, time: 0, history: [] }),
}));
