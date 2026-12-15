const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api/v1';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const detailMsg = Array.isArray(data.details)
      ? data.details.map((d) => `${d.field}: ${d.message}`).join('; ')
      : '';
    throw new Error(detailMsg || data.error || `Request failed (${res.status})`);
  }
  return data;
}

export const api = {
  getHealth: () => request('/health'),
  getSuites: () => request('/suites'),
  createSuite: (payload) => request('/suites', { method: 'POST', body: JSON.stringify(payload) }),
  updateSuite: (id, payload) => request(`/suites/${id}`, { method: 'PUT', body: JSON.stringify(payload) }),
  deleteSuite: (id) => request(`/suites/${id}`, { method: 'DELETE' }),
  runSuite: (id, payload = {}) => request(`/suites/${id}/run`, { method: 'POST', body: JSON.stringify(payload) }),
  getRuns: (suiteId = '') => request(`/runs${suiteId ? `?suiteId=${encodeURIComponent(suiteId)}` : ''}`),
  compareRuns: (baselineId, candidateId) =>
    request(`/runs/compare?baselineId=${encodeURIComponent(baselineId)}&candidateId=${encodeURIComponent(candidateId)}`),
};
