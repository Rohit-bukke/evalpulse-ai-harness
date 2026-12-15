const { ASSERTION_TYPES } = require('../models/TestSuite');

function validateSuitePayload(req, res, next) {
  const { name, targetAgent, modelName, systemPrompt, cases } = req.body || {};
  const errors = [];

  if (!name || typeof name !== 'string' || !name.trim()) {
    errors.push({ field: 'name', message: 'Suite name is required' });
  }
  if (!targetAgent || typeof targetAgent !== 'string' || !targetAgent.trim()) {
    errors.push({ field: 'targetAgent', message: 'targetAgent is required' });
  }
  if (!modelName || typeof modelName !== 'string' || !modelName.trim()) {
    errors.push({ field: 'modelName', message: 'modelName is required' });
  }
  if (!systemPrompt || typeof systemPrompt !== 'string' || !systemPrompt.trim()) {
    errors.push({ field: 'systemPrompt', message: 'systemPrompt is required' });
  }
  if (!Array.isArray(cases) || cases.length === 0) {
    errors.push({ field: 'cases', message: 'At least one test case is required' });
  } else {
    cases.forEach((c, idx) => {
      if (!c || typeof c.inputPrompt !== 'string' || !c.inputPrompt.trim()) {
        errors.push({ field: `cases[${idx}].inputPrompt`, message: 'inputPrompt is required' });
      }
      if (!c || !ASSERTION_TYPES.includes(c.assertionType)) {
        errors.push({
          field: `cases[${idx}].assertionType`,
          message: `assertionType must be one of: ${ASSERTION_TYPES.join(', ')}`,
        });
      }
      if (c && c.maxLatencyMs !== undefined && (Number.isNaN(Number(c.maxLatencyMs)) || Number(c.maxLatencyMs) < 50)) {
        errors.push({
          field: `cases[${idx}].maxLatencyMs`,
          message: 'maxLatencyMs must be a number >= 50',
        });
      }
    });
  }

  if (errors.length > 0) {
    return res.status(400).json({
      error: 'Validation failed',
      details: errors,
    });
  }

  return next();
}

module.exports = { validateSuitePayload };
