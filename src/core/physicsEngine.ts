/**
 * Real-time pendulum simulation physics engine.
 * Decoupled from UI, pure functions, zero allocations where possible.
 */

export interface PendulumState {
  theta: number; // Angle in radians (0 is straight down)
  omega: number; // Angular velocity (rad/s)
}

export interface PendulumParams {
  g: number;       // Gravity (m/s^2)
  length: number;  // Pendulum length (m)
  damping: number; // Damping coefficient
}

/**
 * Normalizes an angle to be within [-PI, PI] using modulo arithmetic,
 * avoiding slow while-loops.
 */
function normalizeAngle(angle: number): number {
  // ((angle + PI) % 2PI) - PI
  // Ensure positive modulo for negative angles
  const twoPi = 2 * Math.PI;
  let res = (angle + Math.PI) % twoPi;
  if (res < 0) {
    res += twoPi;
  }
  return res - Math.PI;
}

/**
 * Computes the derivatives (dTheta, dOmega) for the pendulum.
 * Equation: theta'' = -(g / L) * sin(theta) - damping * omega
 */
export function derivatives(
  state: PendulumState,
  params: PendulumParams
): { dTheta: number; dOmega: number } {
  const dTheta = state.omega;
  const dOmega = -(params.g / params.length) * Math.sin(state.theta) - params.damping * state.omega;
  return { dTheta, dOmega };
}

/**
 * Computes angular acceleration directly (useful for semi-implicit and performance).
 */
function getAngularAcceleration(theta: number, omega: number, params: PendulumParams): number {
  return -(params.g / params.length) * Math.sin(theta) - params.damping * omega;
}

/**
 * Explicit Euler Integration
 * Simple but less stable, diverges for oscillatory systems.
 */
export function stepEuler(
  state: PendulumState,
  params: PendulumParams,
  dt: number,
  out?: PendulumState
): PendulumState {
  const dOmega = getAngularAcceleration(state.theta, state.omega, params);
  
  const nextTheta = normalizeAngle(state.theta + state.omega * dt);
  const nextOmega = state.omega + dOmega * dt;

  if (out) {
    out.theta = nextTheta;
    out.omega = nextOmega;
    return out;
  }
  return { theta: nextTheta, omega: nextOmega };
}

/**
 * Semi-Implicit Euler Integration
 * Updates velocity first, then position. Much more stable for oscillatory systems.
 */
export function stepSemiImplicitEuler(
  state: PendulumState,
  params: PendulumParams,
  dt: number,
  out?: PendulumState
): PendulumState {
  const dOmega = getAngularAcceleration(state.theta, state.omega, params);
  
  const nextOmega = state.omega + dOmega * dt;
  const nextTheta = normalizeAngle(state.theta + nextOmega * dt);

  if (out) {
    out.theta = nextTheta;
    out.omega = nextOmega;
    return out;
  }
  return { theta: nextTheta, omega: nextOmega };
}

/**
 * Runge-Kutta 4th Order (RK4) Integration
 * Highly accurate and stable, but requires 4 derivative evaluations per step.
 */
export function stepRK4(
  state: PendulumState,
  params: PendulumParams,
  dt: number,
  out?: PendulumState
): PendulumState {
  const { theta, omega } = state;

  // k1
  const a1 = getAngularAcceleration(theta, omega, params);
  const k1_theta = omega;
  const k1_omega = a1;

  // k2
  const t2 = theta + 0.5 * dt * k1_theta;
  const o2 = omega + 0.5 * dt * k1_omega;
  const a2 = getAngularAcceleration(t2, o2, params);
  const k2_theta = o2;
  const k2_omega = a2;

  // k3
  const t3 = theta + 0.5 * dt * k2_theta;
  const o3 = omega + 0.5 * dt * k2_omega;
  const a3 = getAngularAcceleration(t3, o3, params);
  const k3_theta = o3;
  const k3_omega = a3;

  // k4
  const t4 = theta + dt * k3_theta;
  const o4 = omega + dt * k3_omega;
  const a4 = getAngularAcceleration(t4, o4, params);
  const k4_theta = o4;
  const k4_omega = a4;

  const nextTheta = normalizeAngle(theta + (dt / 6) * (k1_theta + 2 * k2_theta + 2 * k3_theta + k4_theta));
  const nextOmega = omega + (dt / 6) * (k1_omega + 2 * k2_omega + 2 * k3_omega + k4_omega);

  if (out) {
    out.theta = nextTheta;
    out.omega = nextOmega;
    return out;
  }
  return { theta: nextTheta, omega: nextOmega };
}

/**
 * General step function integrating the pendulum physics over a time step.
 * 
 * @param state - Current physics state
 * @param params - Pendulum physical parameters
 * @param dt - Time delta in seconds
 * @param method - Integration method (default: semi-implicit-euler)
 * @param out - Optional pre-allocated state object to avoid GC pressure
 * @returns The next state
 */
export function step(
  state: PendulumState,
  params: PendulumParams,
  dt: number,
  method: "semi-implicit-euler" | "euler" | "rk4" = "semi-implicit-euler",
  out?: PendulumState
): PendulumState {
  // Guard against extreme dt values (e.g. tab was inactive)
  const clampedDt = Math.min(dt, 0.1);

  if (method === "euler") {
    return stepEuler(state, params, clampedDt, out);
  } else if (method === "rk4") {
    return stepRK4(state, params, clampedDt, out);
  } else {
    // Default to semi-implicit
    return stepSemiImplicitEuler(state, params, clampedDt, out);
  }
}

/**
 * Computes the total energy (kinetic + potential) of the system.
 * Assumes a point mass of m = 1.
 */
export function computeEnergy(state: PendulumState, params: PendulumParams): number {
  // Kinetic Energy: 0.5 * m * v^2 = 0.5 * 1 * (L * omega)^2
  const v = params.length * state.omega;
  const kinetic = 0.5 * v * v;
  
  // Potential Energy: m * g * h = 1 * g * L * (1 - cos(theta))
  const potential = params.g * params.length * (1 - Math.cos(state.theta));
  
  return kinetic + potential;
}

/**
 * Sanity checks the state for numerical stability.
 */
export function isStable(state: PendulumState): boolean {
  return (
    Number.isFinite(state.theta) &&
    Number.isFinite(state.omega) &&
    Math.abs(state.omega) < 1e5 // Arbitrary sensible upper bound for omega
  );
}
