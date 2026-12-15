import { useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';

const ASSERTION_OPTIONS = [
  'contains_keywords',
  'json_schema_valid',
  'regex_match',
  'no_pii_leak',
  'exact_match',
];

const EMPTY_CASE = {
  inputPrompt: '',
  expectedOutput: '',
  assertionType: 'contains_keywords',
  assertionValue: '',
  maxLatencyMs: 1500,
};

export default function SuiteFormModal({ initialSuite, onClose, onSave }) {
  const [name, setName] = useState(initialSuite?.name || '');
  const [description, setDescription] = useState(initialSuite?.description || '');
  const [targetAgent, setTargetAgent] = useState(initialSuite?.targetAgent || 'RAG Support Agent');
  const [modelName, setModelName] = useState(initialSuite?.modelName || 'gpt-4o-mini');
  const [systemPrompt, setSystemPrompt] = useState(initialSuite?.systemPrompt || '');
  const [cases, setCases] = useState(
    initialSuite?.cases?.length ? initialSuite.cases : [{ ...EMPTY_CASE }]
  );
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const updateCase = (idx, field, value) => {
    setCases((prev) => prev.map((c, i) => (i === idx ? { ...c, [field]: value } : c)));
  };

  const addCase = () => setCases((prev) => [...prev, { ...EMPTY_CASE }]);
  const removeCase = (idx) => {
    if (cases.length <= 1) return;
    setCases((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!name.trim() || !targetAgent.trim() || !modelName.trim() || !systemPrompt.trim()) {
      setError('Name, Target Agent, Model Name, and System Prompt are required.');
      return;
    }
    if (cases.some((c) => !c.inputPrompt.trim())) {
      setError('Every test case must have an input prompt.');
      return;
    }

    setSaving(true);
    try {
      await onSave({
        name: name.trim(),
        description: description.trim(),
        targetAgent: targetAgent.trim(),
        modelName: modelName.trim(),
        systemPrompt: systemPrompt.trim(),
        cases: cases.map((c) => ({
          ...c,
          maxLatencyMs: Number(c.maxLatencyMs) || 1500,
        })),
      });
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop">
      <div className="modal">
        <div className="section-header">
          <h2 style={{ margin: 0, fontSize: '1.1rem' }}>
            {initialSuite ? 'Edit Test Suite' : 'Create Test Suite'}
          </h2>
          <button className="btn" onClick={onClose} type="button">
            <X size={16} />
          </button>
        </div>

        {error && <div className="banner-error">{error}</div>}

        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 12 }}>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div>
              <label style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>Suite Name *</label>
              <input className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. RAG Citation Guard" />
            </div>
            <div>
              <label style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>Target Agent *</label>
              <input className="input" value={targetAgent} onChange={(e) => setTargetAgent(e.target.value)} />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            <div>
              <label style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>Model Name *</label>
              <input className="input" value={modelName} onChange={(e) => setModelName(e.target.value)} />
            </div>
            <div>
              <label style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>Description</label>
              <input className="input" value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Short summary" />
            </div>
          </div>

          <div>
            <label style={{ fontSize: '0.8rem', color: 'var(--muted)' }}>System Prompt *</label>
            <textarea className="textarea" rows={3} value={systemPrompt} onChange={(e) => setSystemPrompt(e.target.value)} />
          </div>

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 6 }}>
            <strong style={{ fontSize: '0.9rem' }}>Test Cases ({cases.length})</strong>
            <button className="btn" type="button" onClick={addCase}>
              <Plus size={14} /> Add Case
            </button>
          </div>

          {cases.map((c, idx) => (
            <div key={idx} className="card" style={{ background: 'var(--bg)', display: 'grid', gap: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="badge">Case #{idx + 1}</span>
                {cases.length > 1 && (
                  <button className="btn btn-danger" type="button" onClick={() => removeCase(idx)}>
                    <Trash2 size={13} />
                  </button>
                )}
              </div>
              <input
                className="input"
                placeholder="Input Prompt *"
                value={c.inputPrompt}
                onChange={(e) => updateCase(idx, 'inputPrompt', e.target.value)}
              />
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 120px', gap: 8 }}>
                <select
                  className="select"
                  value={c.assertionType}
                  onChange={(e) => updateCase(idx, 'assertionType', e.target.value)}
                >
                  {ASSERTION_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
                <input
                  className="input"
                  placeholder="Assertion value (keywords/keys/regex)"
                  value={c.assertionValue}
                  onChange={(e) => updateCase(idx, 'assertionValue', e.target.value)}
                />
                <input
                  className="input"
                  type="number"
                  min={50}
                  value={c.maxLatencyMs}
                  onChange={(e) => updateCase(idx, 'maxLatencyMs', e.target.value)}
                  title="Max Latency (ms)"
                />
              </div>
              <input
                className="input"
                placeholder="Expected Output (optional)"
                value={c.expectedOutput}
                onChange={(e) => updateCase(idx, 'expectedOutput', e.target.value)}
              />
            </div>
          ))}

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 8 }}>
            <button className="btn" type="button" onClick={onClose}>Cancel</button>
            <button className="btn btn-primary" type="submit" disabled={saving}>
              {saving ? 'Saving...' : initialSuite ? 'Update Suite' : 'Create Suite'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
