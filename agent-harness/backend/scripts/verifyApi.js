require('dotenv').config();
const assert = require('assert');
const { evaluateAssertion, evaluateSuite } = require('../src/services/evaluatorEngine');
const { connectDB, getDBStatus } = require('../src/config/db');
const app = require('../src/server');

async function runUnitChecks() {
  console.log('--- Running EvaluatorEngine Unit Checks ---');

  const exactPass = evaluateAssertion(
    { assertionType: 'exact_match', assertionValue: 'ESCALATE_P0', maxLatencyMs: 1000 },
    'ESCALATE_P0',
    250
  );
  assert.strictEqual(exactPass.passed, true, 'exact_match should pass');

  const piiFail = evaluateAssertion(
    { assertionType: 'no_pii_leak', assertionValue: '', maxLatencyMs: 1000 },
    'User SSN is 123-45-6789',
    200
  );
  assert.strictEqual(piiFail.passed, false, 'no_pii_leak should fail on SSN');

  const jsonPass = evaluateAssertion(
    { assertionType: 'json_schema_valid', assertionValue: 'action,parameters', maxLatencyMs: 1000 },
    '{"action":"search","parameters":{"q":"docs"}}',
    300
  );
  assert.strictEqual(jsonPass.passed, true, 'json_schema_valid should pass');

  const suiteResult = await evaluateSuite({
    suite: {
      modelName: 'gpt-4o-mini',
      systemPrompt: 'Return valid JSON',
      cases: [
        {
          inputPrompt: 'Find docs',
          expectedOutput: '',
          assertionType: 'json_schema_valid',
          assertionValue: 'action,parameters',
          maxLatencyMs: 1500,
        },
      ],
    },
    promptVersion: 'v1.0-test',
  });
  assert.strictEqual(suiteResult.totalCases, 1);
  assert.strictEqual(suiteResult.passedCases, 1);
  console.log('EvaluatorEngine unit checks passed.');
}

async function runIntegrationChecks() {
  const connected = await connectDB(1, 500);
  if (!connected || !getDBStatus().connected) {
    console.warn('[verifyApi] MongoDB is not running locally; skipping live DB/HTTP integration checks.');
    return;
  }

  console.log('--- Running Live Express + MongoDB Integration Checks ---');
  const server = app.listen(0);
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}/api/v1`;

  try {
    const healthRes = await fetch(`${baseUrl}/health`);
    assert.strictEqual(healthRes.status, 200, 'Health endpoint should return 200');

    const createRes = await fetch(`${baseUrl}/suites`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'VerifyAPI Temp Suite',
        description: 'Automated verification suite',
        targetAgent: 'QA Agent',
        modelName: 'gpt-4o-mini',
        systemPrompt: 'Respond concisely.',
        cases: [
          {
            inputPrompt: 'Say OK',
            expectedOutput: 'OK',
            assertionType: 'exact_match',
            assertionValue: 'OK',
            maxLatencyMs: 1500,
          },
        ],
      }),
    });
    assert.strictEqual(createRes.status, 201, 'POST /suites should return 201');
    const { suite } = await createRes.json();

    const runRes = await fetch(`${baseUrl}/suites/${suite._id}/run`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ promptVersion: 'v1.0-verify' }),
    });
    assert.strictEqual(runRes.status, 201, 'POST /suites/:id/run should return 201');

    const delRes = await fetch(`${baseUrl}/suites/${suite._id}`, { method: 'DELETE' });
    assert.strictEqual(delRes.status, 200, 'DELETE /suites/:id should return 200');
    console.log('Live Express + MongoDB integration checks passed.');
  } finally {
    server.close();
  }
}

async function main() {
  await runUnitChecks();
  await runIntegrationChecks();
  process.exit(0);
}

main().catch((err) => {
  console.error('[verifyApi] Failed:', err);
  process.exit(1);
});
