import { X } from 'lucide-react';

export default function RunComparisonModal({ comparison, onClose }) {
  if (!comparison) return null;
  const { baseline, candidate, summary, caseDiffs } = comparison;

  return (
    <div className="modal-backdrop">
      <div className="modal" style={{ maxWidth: 920 }}>
        <div className="section-header">
          <div>
            <h2 style={{ margin: 0, fontSize: '1.1rem' }}>Run Comparison: Baseline vs. Candidate</h2>
            <div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
              {baseline.suiteName} — {baseline.promptVersion} vs. {candidate.promptVersion}
            </div>
          </div>
          <button className="btn" onClick={onClose} type="button"><X size={16} /></button>
        </div>

        <div className="kpi-grid" style={{ marginBottom: 16 }}>
          <div className="card">
            <div className="kpi-label">Pass Rate Delta</div>
            <div className="kpi-value" style={{ color: summary.passRateDelta < 0 ? 'var(--danger)' : 'var(--success)' }}>
              {summary.passRateDelta > 0 ? `+${summary.passRateDelta}%` : `${summary.passRateDelta}%`}
            </div>
          </div>
          <div className="card">
            <div className="kpi-label">Avg Latency Delta</div>
            <div className="kpi-value">{summary.avgLatencyDeltaMs > 0 ? `+${summary.avgLatencyDeltaMs}` : summary.avgLatencyDeltaMs} ms</div>
          </div>
          <div className="card">
            <div className="kpi-label">Regressed Cases</div>
            <div className="kpi-value" style={{ color: summary.regressedCases > 0 ? 'var(--danger)' : 'var(--text)' }}>
              {summary.regressedCases}
            </div>
          </div>
          <div className="card">
            <div className="kpi-label">Improved Cases</div>
            <div className="kpi-value" style={{ color: 'var(--success)' }}>{summary.improvedCases}</div>
          </div>
        </div>

        <div className="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Case</th>
                <th>Status</th>
                <th>Baseline ({baseline.promptVersion})</th>
                <th>Candidate ({candidate.promptVersion})</th>
                <th>Latency Delta</th>
              </tr>
            </thead>
            <tbody>
              {caseDiffs.map((diff) => (
                <tr key={diff.caseIndex}>
                  <td style={{ maxWidth: 260 }}>{diff.inputPrompt}</td>
                  <td>
                    <span className={`badge ${diff.status === 'regressed' ? 'danger' : diff.status === 'improved' ? 'success' : ''}`}>
                      {diff.status}
                    </span>
                  </td>
                  <td>{diff.baseline ? (diff.baseline.passed ? 'PASS' : 'FAIL') : '—'} ({diff.baseline?.score ?? '—'})</td>
                  <td>{diff.candidate ? (diff.candidate.passed ? 'PASS' : 'FAIL') : '—'} ({diff.candidate?.score ?? '—'})</td>
                  <td>{diff.latencyDeltaMs > 0 ? `+${diff.latencyDeltaMs}` : diff.latencyDeltaMs} ms</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
