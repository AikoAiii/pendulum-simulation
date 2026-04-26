export type AIMode = 'manual' | 'rule-based' | 'ml-agent';

export interface AgentInput {
  theta: number;
  omega: number;
}

export interface AgentContext {
  mode: AIMode;
  manualGravity: number;
}

/**
 * Computes gravity based on the current state and AI mode.
 */
export const computeGravity = (input: AgentInput, context: AgentContext): number => {
  switch (context.mode) {
    case 'manual':
      return context.manualGravity;

    case 'rule-based':
      // Rule: if theta > 0, flip gravity upwards to push it back
      // if theta <= 0, normal gravity
      // This is a basic unstable-equilibrium seeking rule
      return input.theta > 0 ? -9.8 : 9.8;

    case 'ml-agent':
      // Placeholder for an extensible ML agent interface.
      // This could call a pre-trained model (e.g., using ONNX.js or TensorFlow.js)
      // to predict the optimal gravity to balance the pendulum.
      return predictGravityWithML(input);

    default:
      return 9.8;
  }
};

/**
 * Placeholder for future ML-based agent implementation.
 */
const predictGravityWithML = (input: AgentInput): number => {
  // Mock ML logic: slightly dampen based on velocity to stabilize at top
  // In a real scenario, this would evaluate a neural network.
  const normalizedTheta = input.theta / Math.PI;
  return -9.8 * normalizedTheta - 0.5 * input.omega;
};
