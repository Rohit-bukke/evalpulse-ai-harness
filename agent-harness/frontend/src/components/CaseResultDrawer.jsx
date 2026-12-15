import { X, CheckCircle2, XCircle } from 'lucide-react';

export default function CaseResultDrawer({ run, onClose }) {
  if (!run) return null;

  return (
    <div className="modal-backdrop" style={{ justifyContent: 'flex-end', padding: 0 }}>
      <aside className="drawer">
        <div className="section-header">
          <div>
            <h2 style={{ margin: 0, fontSize: '1.1rem' }}>{run.suiteName}</h2>
            <div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
              {run.modelName} • {run.promptVersion} • Pass Rate: {run.passRate}%
            </div>
          </div>
          <button className="btn" onClick={onClose} type="button"><X size={16} /></button>
        </div>

        <div style={{ display: 'grid', gap: 12 }}>
          {run.caseResults.map((c) => (
            <div key={c.caseIndex} className="card" style={{ background: 'var(--bg)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span className={`badge ${c.passed ? 'success' : 'danger'}`}>
                  {c.passed ? <CheckCircle2 size={13} /> : <XCircle size={13} />}
                  Case #{c.caseIndex + 1} • {c.passed ? 'PASS' : 'FAIL'}
                </span>
                <span style={{ fontSize: '0.78rem', color: 'var(--muted)' }}>
                  Score: {c.score} • {c.latencyMs}ms • {c.tokensUsed} tok
                </span>
              </div>
              <div style={{ fontSize: '0.84rem', marginBottom: 6 }}>
                <strong>Prompt:</strong> {c.inputPrompt}
              </div>
              <div style={{ fontSize: '0.82rem', color: '#cbd5e1', background: 'var(--surface)', padding: 10, borderRadius: 6, marginBottom: 6 }}>
                <strong>Actual Output:</strong> {c.actualOutput}
              </div>
              {c.failureReason && (
                <div style={{ fontSize: '0.8rem', color: '#fca5a5' }}>
                  <strong>Failure Reason:</strong> {c.failureReason}
                </div>
              )}
            </div>
          ))}
        </div>
      </aside>
    </div>
  );
}
