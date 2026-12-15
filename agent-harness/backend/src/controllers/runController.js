const EvaluationRun = require('../models/EvaluationRun');

async function listRuns(req, res, next) {
  try {
    const { suiteId, limit = 30 } = req.query;
    const filter = suiteId ? { suiteId } : {};
    const runs = await EvaluationRun.find(filter)
      .sort({ createdAt: -1 })
      .limit(Math.min(Number(limit) || 30, 100))
      .lean();

    res.json({ runs });
  } catch (err) {
    next(err);
  }
}

async function compareRuns(req, res, next) {
  try {
    const { baselineId, candidateId } = req.query;
    if (!baselineId || !candidateId) {
      return res.status(400).json({
        error: 'Both baselineId and candidateId query parameters are required',
      });
    }

    const [baseline, candidate] = await Promise.all([
      EvaluationRun.findById(baselineId).lean(),
      EvaluationRun.findById(candidateId).lean(),
    ]);

    if (!baseline || !candidate) {
      return res.status(404).json({ error: 'One or both evaluation runs not found' });
    }

    const maxLen = Math.max(baseline.caseResults.length, candidate.caseResults.length);
    const caseDiffs = [];

    for (let i = 0; i < maxLen; i += 1) {
      const baseCase = baseline.caseResults[i] || null;
      const candCase = candidate.caseResults[i] || null;

      let status = 'unchanged';
      if (baseCase && candCase) {
        if (baseCase.passed && !candCase.passed) status = 'regressed';
        else if (!baseCase.passed && candCase.passed) status = 'improved';
      } else if (!baseCase && candCase) {
        status = 'added';
      } else if (baseCase && !candCase) {
        status = 'removed';
      }

      caseDiffs.push({
        caseIndex: i,
        inputPrompt: candCase?.inputPrompt || baseCase?.inputPrompt || '',
        status,
        baseline: baseCase,
        candidate: candCase,
        latencyDeltaMs:
          baseCase && candCase ? candCase.latencyMs - baseCase.latencyMs : 0,
        scoreDelta:
          baseCase && candCase
            ? Number((candCase.score - baseCase.score).toFixed(2))
            : 0,
      });
    }

    return res.json({
      baseline,
      candidate,
      summary: {
        passRateDelta: Number((candidate.passRate - baseline.passRate).toFixed(1)),
        avgLatencyDeltaMs: candidate.avgLatencyMs - baseline.avgLatencyMs,
        totalTokensDelta: candidate.totalTokens - baseline.totalTokens,
        regressedCases: caseDiffs.filter((d) => d.status === 'regressed').length,
        improvedCases: caseDiffs.filter((d) => d.status === 'improved').length,
      },
      caseDiffs,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  listRuns,
  compareRuns,
};
