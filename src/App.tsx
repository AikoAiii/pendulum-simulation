import { Renderer } from './components/Renderer';
import { Controls } from './components/Controls';
import { Analytics } from './components/Analytics';

function App() {
  return (
    <div className="app-container">
      <header className="app-header">
        <h1>Pendulum AI Sandbox</h1>
        <p className="subtitle">Dynamic gravity simulation with real-time physics</p>
      </header>
      
      <main className="main-layout">
        <div className="left-column">
          <Renderer />
        </div>
        <div className="right-column">
          <Controls />
          <Analytics />
        </div>
      </main>
    </div>
  );
}

export default App;
