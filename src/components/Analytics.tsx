import React, { useEffect, useState } from 'react';
import { useSimulationStore } from '../store/useSimulationStore';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
} from 'chart.js';
import { Line } from 'react-chartjs-2';

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

export const Analytics: React.FC = () => {
  const [data, setData] = useState({ labels: [], datasets: [] });
  const [metrics, setMetrics] = useState({ theta: 0, omega: 0, energy: 0, g: 0 });

  useEffect(() => {
    // Throttle UI updates to ~20 FPS for the chart
    let interval: number;

    const updateChart = () => {
      const state = useSimulationStore.getState();
      const history = state.history;
      
      setMetrics({
        theta: state.theta,
        omega: state.omega,
        energy: state.energy,
        g: state.g,
      });

      if (history.length > 0) {
        setData({
          labels: history.map(h => h.time.toFixed(1)) as any,
          datasets: [
            {
              label: 'Theta (rad)',
              data: history.map(h => h.theta),
              borderColor: 'hsl(190, 80%, 60%)',
              backgroundColor: 'hsla(190, 80%, 60%, 0.5)',
              tension: 0.2,
              borderWidth: 2,
              pointRadius: 0,
            },
            {
              label: 'Energy (J)',
              data: history.map(h => h.energy),
              borderColor: 'hsl(340, 80%, 60%)',
              backgroundColor: 'hsla(340, 80%, 60%, 0.5)',
              tension: 0.2,
              borderWidth: 2,
              pointRadius: 0,
            }
          ] as any,
        });
      }
    };

    interval = window.setInterval(updateChart, 50);

    return () => clearInterval(interval);
  }, []);

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    animation: {
      duration: 0 // Disable chartjs animation for real-time performance
    },
    scales: {
      x: {
        display: false,
      },
      y: {
        grid: { color: 'rgba(255,255,255,0.1)' },
        ticks: { color: '#94a3b8' }
      }
    },
    plugins: {
      legend: {
        labels: { color: '#e2e8f0' }
      }
    }
  };

  return (
    <div className="panel analytics-panel">
      <h2>Analytics</h2>
      
      <div className="metrics-grid">
        <div className="metric-box">
          <span className="label">Theta (θ)</span>
          <span className="value">{(metrics.theta * (180/Math.PI)).toFixed(1)}°</span>
        </div>
        <div className="metric-box">
          <span className="label">Omega (ω)</span>
          <span className="value">{metrics.omega.toFixed(2)} rad/s</span>
        </div>
        <div className="metric-box">
          <span className="label">Total Energy</span>
          <span className="value">{metrics.energy.toFixed(2)} J</span>
        </div>
        <div className="metric-box">
          <span className="label">Gravity (g)</span>
          <span className="value">{metrics.g.toFixed(1)} m/s²</span>
        </div>
      </div>

      <div className="chart-container">
        <Line data={data as any} options={options} />
      </div>
    </div>
  );
};
