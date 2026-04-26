export interface PhysicsState {
  theta: number; // Angle in radians (0 is straight down)
  omega: number; // Angular velocity
  g: number;     // Gravity
  L: number;     // Length of the pendulum
  damping: number; // Damping coefficient
}

export interface PhysicsResult {
  theta: number;
  omega: number;
  alpha: number;
  energy: number;
}

/**
 * Computes the next state of the pendulum using semi-implicit Euler integration.
 * @param state Current physics state
 * @param dt Time step in seconds
 * @returns New physics state and energy
 */
export const updatePhysics = (state: PhysicsState, dt: number): PhysicsResult => {
  const { theta, omega, g, L, damping } = state;

  // Angular acceleration: alpha = -(g / L) * sin(theta) - damping * omega
  const alpha = -(g / L) * Math.sin(theta) - damping * omega;

  // Semi-implicit Euler integration
  // Update velocity first, then position using the new velocity
  const newOmega = omega + alpha * dt;
  let newTheta = theta + newOmega * dt;

  // Normalize theta to be within [-PI, PI] for stable rendering and analytics
  while (newTheta > Math.PI) newTheta -= 2 * Math.PI;
  while (newTheta < -Math.PI) newTheta += 2 * Math.PI;

  // Energy Calculation (Mass is assumed to be 1 for simplicity)
  // Kinetic Energy = 0.5 * m * v^2 = 0.5 * m * (L * omega)^2
  // Potential Energy = m * g * h = m * g * L * (1 - cos(theta))
  const kineticEnergy = 0.5 * Math.pow(L * newOmega, 2);
  const potentialEnergy = g * L * (1 - Math.cos(newTheta));
  const totalEnergy = kineticEnergy + potentialEnergy;

  return {
    theta: newTheta,
    omega: newOmega,
    alpha,
    energy: totalEnergy,
  };
};
