import { Activity, Cpu } from 'lucide-react';

export default function Navbar({ health }) {
  const isHealthy = health?.status === 'ok';
  const mode = health?.evaluatorMode || 'deterministic-harness';

  return (
    <header className="navbar">
      <div className="brand">
        <Activity size={20} color="#3b82f6" />
        <span>AgentHarness</span>
        <span className="badge">AI Regression & Eval</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
        <span className="badge">
          <Cpu size={13} />
          {mode}
        </span>
        <span className={`badge ${isHealthy ? 'success' : 'danger'}`}>
          {isHealthy ? 'API + MongoDB Connected' : 'Backend Degraded'}
        </span>
      </div>
    </header>
  );
}
