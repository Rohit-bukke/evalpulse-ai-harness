import { Layers, CheckCircle2, Clock, AlertTriangle } from 'lucide-react';

export default function MetricsHeader({ suites, runs }) {
  const totalSuites = suites.length;
  const completedRuns = runs.filter((r) => r.status === 'completed');
  const meanPassRate = completedRuns.length
    ? (completedRuns.reduce((acc, r) => acc + r.passRate, 0) / completedRuns.length).toFixed(1)
    : '0.0';
  const meanLatency = completedRuns.length
    ? Math.round(completedRuns.reduce((acc, r) => acc + r.avgLatencyMs, 0) / completedRuns.length)
    : 0;
  const regressions = runs.filter((r) => r.regressionDetected).length;

  const cards = [
    { label: 'Active Suites', value: totalSuites, icon: <Layers size={16} color="#3b82f6" /> },
    { label: 'Mean Pass Rate', value: `${meanPassRate}%`, icon: <CheckCircle2 size={16} color="#10b981" /> },
    { label: 'Mean Latency', value: `${meanLatency} ms`, icon: <Clock size={16} color="#f59e0b" /> },
    { label: 'Regressions Flagged', value: regressions, icon: <AlertTriangle size={16} color="#ef4444" /> },
  ];

  return (
    <section className="kpi-grid">
      {cards.map((c) => (
        <div key={c.label} className="card">
          <div className="kpi-label">
            <span>{c.label}</span>
            {c.icon}
          </div>
          <div className="kpi-value">{c.value}</div>
        </div>
      ))}
    </section>
  );
}
