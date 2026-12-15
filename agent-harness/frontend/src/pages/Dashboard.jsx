import { useEffect, useState } from 'react';
import { Play, Plus, Trash2, Edit3, GitCompare, Eye } from 'lucide-react';
import { api } from '../services/api';
import MetricsHeader from '../components/MetricsHeader';
import SuiteFormModal from '../components/SuiteFormModal';
import RunComparisonModal from '../components/RunComparisonModal';
import CaseResultDrawer from '../components/CaseResultDrawer';

export default function Dashboard({ health, onRefreshHealth }) {
  const [suites, setSuites] = useState([]);
  const [runs, setRuns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [runningId, setRunningId] = useState(null);
  const [promptVersion, setPromptVersion] = useState('v1.2-tuned');
  const [suiteFilter, setSuiteFilter] = useState('');

  const [modalOpen, setModalOpen] = useState(false);
  const [editingSuite, setEditingSuite] = useState(null);
  const [selectedRun, setSelectedRun] = useState(null);
  const [compareIds, setCompareIds] = useState([]);
  const [comparison, setComparison] = useState(null);

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [suitesRes, runsRes] = await Promise.all([api.getSuites(), api.getRuns()]);
      setSuites(suitesRes.suites || []);
      setRuns(runsRes.runs || []);
    } catch (err) {
      setError(err.message || 'Failed to load harness data. Ensure backend and MongoDB are running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleRunSuite = async (suiteId) => {
    setRunningId(suiteId);
    setError('');
    try {
      await api.runSuite(suiteId, { promptVersion: promptVersion.trim() || 'v1.2-tuned' });
      await loadData();
      onRefreshHealth?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setRunningId(null);
    }
  };

  const handleSaveSuite = async (payload) => {
    if (editingSuite) {
      await api.updateSuite(editingSuite._id, payload);
    } else {
      await api.createSuite(payload);
    }
    await loadData();
  };

  const handleDeleteSuite = async (suiteId) => {
    try {
      await api.deleteSuite(suiteId);
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  };

  const toggleCompare = (runId) => {
    setCompareIds((prev) => {
      if (prev.includes(runId)) return prev.filter((id) => id !== runId);
      if (prev.length >= 2) return [prev[1], runId];
      return [...prev, runId];
    });
  };

  const handleCompare = async () => {
    if (compareIds.length !== 2) return;
    try {
      const data = await api.compareRuns(compareIds[0], compareIds[1]);
      setComparison(data);
    } catch (err) {
      setError(err.message);
    }
  };

  const filteredRuns = suiteFilter
    ? runs.filter((r) => String(r.suiteId) === suiteFilter)
    : runs;

  return (
    <main className="container">
      {error && (
        <div className="banner-error">
          <span>{error}</span>
          <button className="btn" onClick={loadData} type="button">Retry</button>
        </div>
      )}

      <MetricsHeader suites={suites} runs={runs} />

      <div className="section-header">
        <div>
          <h1 style={{ margin: 0, fontSize: '1.25rem' }}>Test Suites</h1>
          <span style={{ fontSize: '0.83rem', color: 'var(--muted)' }}>
            Define agent assertions, trigger regression runs, and track pass-rate deltas.
          </span>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <input
            className="input"
            style={{ width: 160 }}
            value={promptVersion}
            onChange={(e) => setPromptVersion(e.target.value)}
            placeholder="Prompt version tag"
            title="Prompt version tag for next run"
          />
          <button
            className="btn btn-primary"
            onClick={() => {
              setEditingSuite(null);
              setModalOpen(true);
            }}
            type="button"
          >
            <Plus size={15} /> New Suite
          </button>
        </div>
      </div>

      {loading ? (
        <div className="suites-grid">
          <div className="skeleton" />
          <div className="skeleton" />
          <div className="skeleton" />
        </div>
      ) : suites.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: 32, marginBottom: 24 }}>
          No test suites found. Create your first AI evaluation suite to get started.
        </div>
      ) : (
        <div className="suites-grid">
          {suites.map((suite) => (
            <div key={suite._id} className="card suite-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                <div>
                  <h3 style={{ margin: '0 0 4px', fontSize: '1rem' }}>{suite.name}</h3>
                  <div style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>{suite.description}</div>
                </div>
                {suite.latestRun && (
                  <span className={`badge ${suite.latestRun.regressionDetected ? 'danger' : 'success'}`}>
                    {suite.latestRun.passRate}% Pass
                  </span>
                )}
              </div>

              <div className="suite-meta">
                <span className="badge">{suite.targetAgent}</span>
                <span className="badge">{suite.modelName}</span>
                <span className="badge">{suite.cases?.length || 0} cases</span>
              </div>

              <div className="suite-actions">
                <button
                  className="btn btn-primary"
                  disabled={runningId === suite._id}
                  onClick={() => handleRunSuite(suite._id)}
                  type="button"
                >
                  <Play size={14} /> {runningId === suite._id ? 'Running...' : 'Run Evaluation'}
                </button>
                <button
                  className="btn"
                  onClick={() => {
                    setEditingSuite(suite);
                    setModalOpen(true);
                  }}
                  type="button"
                >
                  <Edit3 size={14} /> Edit
                </button>
                <button className="btn btn-danger" onClick={() => handleDeleteSuite(suite._id)} type="button">
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="section-header">
        <div>
          <h2 style={{ margin: 0, fontSize: '1.15rem' }}>Evaluation Run History</h2>
          <span style={{ fontSize: '0.82rem', color: 'var(--muted)' }}>
            Select any 2 runs to compare baseline vs. candidate diffs.
          </span>
        </div>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <select
            className="select"
            style={{ width: 220 }}
            value={suiteFilter}
            onChange={(e) => setSuiteFilter(e.target.value)}
          >
            <option value="">All Suites</option>
            {suites.map((s) => (
              <option key={s._id} value={s._id}>{s.name}</option>
            ))}
          </select>
          <button
            className="btn btn-primary"
            disabled={compareIds.length !== 2}
            onClick={handleCompare}
            type="button"
          >
            <GitCompare size={15} /> Compare ({compareIds.length}/2)
          </button>
        </div>
      </div>

      <div className="card table-wrap">
        <table>
          <thead>
            <tr>
              <th>Compare</th>
              <th>Suite</th>
              <th>Model</th>
              <th>Version</th>
              <th>Pass Rate</th>
              <th>Avg Latency</th>
              <th>Tokens</th>
              <th>Regression</th>
              <th>Inspect</th>
            </tr>
          </thead>
          <tbody>
            {filteredRuns.length === 0 ? (
              <tr>
                <td colSpan={9} style={{ textAlign: 'center', color: 'var(--muted)' }}>
                  No evaluation runs recorded yet.
                </td>
              </tr>
            ) : (
              filteredRuns.map((run) => (
                <tr key={run._id}>
                  <td>
                    <input
                      type="checkbox"
                      checked={compareIds.includes(run._id)}
                      onChange={() => toggleCompare(run._id)}
                    />
                  </td>
                  <td>{run.suiteName}</td>
                  <td>{run.modelName}</td>
                  <td><span className="badge">{run.promptVersion}</span></td>
                  <td>
                    <span className={`badge ${run.passRate >= 80 ? 'success' : 'danger'}`}>
                      {run.passRate}% ({run.passedCases}/{run.totalCases})
                    </span>
                  </td>
                  <td>{run.avgLatencyMs} ms</td>
                  <td>{run.totalTokens}</td>
                  <td>
                    {run.regressionDetected ? (
                      <span className="badge danger">Regression</span>
                    ) : (
                      <span className="badge success">Clean</span>
                    )}
                  </td>
                  <td>
                    <button className="btn" onClick={() => setSelectedRun(run)} type="button">
                      <Eye size={14} /> Cases
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <SuiteFormModal
          initialSuite={editingSuite}
          onClose={() => setModalOpen(false)}
          onSave={handleSaveSuite}
        />
      )}

      {selectedRun && (
        <CaseResultDrawer run={selectedRun} onClose={() => setSelectedRun(null)} />
      )}

      {comparison && (
        <RunComparisonModal comparison={comparison} onClose={() => setComparison(null)} />
      )}
    </main>
  );
}
