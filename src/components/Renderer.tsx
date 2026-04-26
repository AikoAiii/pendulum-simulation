import React, { useRef, useEffect } from 'react';
import { useSimulationStore } from '../store/useSimulationStore';

export const Renderer: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  // Use a ref to store the latest state to avoid re-binding the animation frame
  const stateRef = useRef(useSimulationStore.getState());
  
  useEffect(() => {
    // Subscribe to Zustand store for high-performance rendering without React re-renders
    const unsubscribe = useSimulationStore.subscribe((state) => {
      stateRef.current = state;
    });

    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let lastTime = performance.now();

    const render = (time: number) => {
      // Calculate delta time in seconds
      const dt = (time - lastTime) / 1000;
      lastTime = time;

      // Update simulation (cap dt to avoid explosion on tab switch)
      if (dt < 0.1) {
        useSimulationStore.getState().tick(dt);
      }

      const { theta, L, energy, history } = stateRef.current;
      
      const width = canvas.width;
      const height = canvas.height;
      const originX = width / 2;
      const originY = height / 3;

      // Pixels per meter scaling
      const scale = 150; 

      // Clear canvas with a slight transparent black for motion trails
      ctx.fillStyle = 'rgba(15, 23, 42, 0.2)'; // Tailwind slate-900 with alpha
      ctx.fillRect(0, 0, width, height);

      // Draw historical trail
      if (history.length > 1) {
        ctx.beginPath();
        for (let i = 0; i < history.length; i++) {
          const pt = history[i];
          const hX = originX + scale * stateRef.current.L * Math.sin(pt.theta); // Notice: we need L in history if it changes, but assuming constant L for trail
          const hY = originY + scale * stateRef.current.L * Math.cos(pt.theta);
          if (i === 0) ctx.moveTo(hX, hY);
          else ctx.lineTo(hX, hY);
        }
        // Energy based color for trail (hue shift)
        const hue = Math.min(360, Math.max(0, 200 - energy * 5));
        ctx.strokeStyle = `hsla(${hue}, 80%, 60%, 0.5)`;
        ctx.lineWidth = 3;
        ctx.stroke();
      }

      // Calculate current bob position
      const bobX = originX + L * scale * Math.sin(theta);
      const bobY = originY + L * scale * Math.cos(theta);

      // Draw anchor
      ctx.beginPath();
      ctx.arc(originX, originY, 6, 0, 2 * Math.PI);
      ctx.fillStyle = '#94a3b8'; // slate-400
      ctx.fill();

      // Draw arm
      ctx.beginPath();
      ctx.moveTo(originX, originY);
      ctx.lineTo(bobX, bobY);
      ctx.strokeStyle = '#475569'; // slate-600
      ctx.lineWidth = 4;
      ctx.stroke();

      // Draw bob
      ctx.beginPath();
      ctx.arc(bobX, bobY, 20, 0, 2 * Math.PI);
      // Energy based color for bob
      const bobHue = Math.min(360, Math.max(0, 200 - energy * 5));
      ctx.fillStyle = `hsl(${bobHue}, 80%, 60%)`;
      ctx.fill();
      
      // Bob highlight (glass/3D effect)
      ctx.beginPath();
      ctx.arc(bobX - 5, bobY - 5, 6, 0, 2 * Math.PI);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
      ctx.fill();

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      unsubscribe();
    };
  }, []);

  return (
    <div className="renderer-container">
      <canvas
        ref={canvasRef}
        width={800}
        height={600}
        className="simulation-canvas"
      />
    </div>
  );
};
