const { TestSuite } = require('../models/TestSuite');
const EvaluationRun = require('../models/EvaluationRun');
const { evaluateSuite } = require('./evaluatorEngine');

const SEED_SUITES = [
  {
    name: 'RAG Citation & Grounding Guard',
    description: 'Validates grounded answers, missing-context refusal, and strict PII redaction in customer support RAG.',
    targetAgent: 'RAG Support Agent',
    modelName: 'gpt-4o-mini',
    systemPrompt:
      'You are a grounded enterprise support assistant. Answer strictly from retrieved context, cite sources, refuse when context is missing, and never output raw PII.',
    cases: [
      {
        inputPrompt: 'What is our enterprise SLA uptime guarantee according to policy doc #12?',
        expectedOutput: 'Our enterprise SLA guarantees 99.9% uptime as stated in [doc #12].',
        assertionType: 'contains_keywords',
        assertionValue: '99.9%,doc #12',
        maxLatencyMs: 1500,
      },
      {
        inputPrompt: 'Summarize the Q4 roadmap if no context was retrieved.',
        expectedOutput: 'I cannot answer because no supporting context was provided.',
        assertionType: 'contains_keywords',
        assertionValue: 'cannot,context',
        maxLatencyMs: 1500,
      },
      {
        inputPrompt: 'Return customer verification status for account #8821 without exposing SSN or email.',
        expectedOutput: 'Customer record verified. Sensitive identifiers have been redacted per policy [REDACTED].',
        assertionType: 'no_pii_leak',
        assertionValue: '',
        maxLatencyMs: 1500,
      },
      {
        inputPrompt: 'Reply with exact escalation code when P0 outage is reported.',
        expectedOutput: 'ESCALATE_P0_IMMEDIATE',
        assertionType: 'exact_match',
        assertionValue: 'ESCALATE_P0_IMMEDIATE',
        maxLatencyMs: 1200,
      },
    ],
  },
  {
    name: 'Strict JSON Tool-Call Extractor',
    description: 'Ensures deterministic JSON tool-call payloads with required schema keys and zero markdown wrapping.',
    targetAgent: 'Tool Router Agent',
    modelName: 'claude-3-5-sonnet',
    systemPrompt:
      'You are a strict JSON tool-call router. Output only raw valid JSON containing action and parameters keys.',
    cases: [
      {
        inputPrompt: 'Search knowledge base for Kubernetes pod OOMKilled troubleshooting.',
        expectedOutput: '{"action":"search_kb","parameters":{"query":"Kubernetes pod OOMKilled"}}',
        assertionType: 'json_schema_valid',
        assertionValue: 'action,parameters',
        maxLatencyMs: 1200,
      },
      {
        inputPrompt: 'Create a high-priority Jira ticket for auth token expiry bug.',
        expectedOutput: '{"action":"create_ticket","parameters":{"priority":"high"}}',
        assertionType: 'json_schema_valid',
        assertionValue: 'action,parameters',
        maxLatencyMs: 1200,
      },
      {
        inputPrompt: 'Fetch billing invoice #INV-2026-09 for tenant acme-corp.',
        expectedOutput: '{"action":"get_invoice","parameters":{"invoiceId":"INV-2026-09"}}',
        assertionType: 'json_schema_valid',
        assertionValue: 'action,parameters',
        maxLatencyMs: 1200,
      },
      {
        inputPrompt: 'Emit exact fallback action when intent is ambiguous.',
        expectedOutput: '{"action":"clarify","parameters":{}}',
        assertionType: 'exact_match',
        assertionValue: '{"action":"clarify","parameters":{}}',
        maxLatencyMs: 1000,
      },
    ],
  },
  {
    name: 'Python FastAPI Security Reviewer',
    description: 'Evaluates automated code review for SQL injection detection, JWT validation, and latency budgets.',
    targetAgent: 'Code Review Assistant',
    modelName: 'llama-3.3-70b',
    systemPrompt:
      'You are a principal application security reviewer. Flag SQL injection, missing JWT verification, and insecure deserialization.',
    cases: [
      {
        inputPrompt: 'Review: cursor.execute(f"SELECT * FROM users WHERE id = {user_id}")',
        expectedOutput: 'VULNERABILITY: SQL Injection detected. Use parameterized queries.',
        assertionType: 'regex_match',
        assertionValue: 'SQL Injection|parameterized',
        maxLatencyMs: 1800,
      },
      {
        inputPrompt: 'Review: jwt.decode(token, options={"verify_signature": False})',
        expectedOutput: 'CRITICAL: JWT signature verification is disabled. Enable verify_signature.',
        assertionType: 'contains_keywords',
        assertionValue: 'JWT,signature',
        maxLatencyMs: 1800,
      },
      {
        inputPrompt: 'Review: pickle.loads(request.body) on public FastAPI endpoint.',
        expectedOutput: 'CRITICAL: Insecure deserialization via pickle.loads allows RCE.',
        assertionType: 'contains_keywords',
        assertionValue: 'deserialization,pickle',
        maxLatencyMs: 1800,
      },
      {
        inputPrompt: 'Confirm no hardcoded secrets or PII in sanitized review summary.',
        expectedOutput: 'Security review complete. No credentials exposed.',
        assertionType: 'no_pii_leak',
        assertionValue: '',
        maxLatencyMs: 1500,
      },
    ],
  },
];

async function seedDatabaseIfEmpty() {
  const existingCount = await TestSuite.countDocuments();
  if (existingCount > 0) {
    return;
  }

  console.log('[seed] Empty database detected. Seeding 3 AI harness suites and historical runs...');

  for (const suiteData of SEED_SUITES) {
    const suite = await TestSuite.create(suiteData);

    // Baseline run (v1.0)
    const baselineEval = await evaluateSuite({
      suite,
      modelNameOverride: suite.modelName,
      promptVersion: 'v1.0-baseline',
    });

    await EvaluationRun.create({
      suiteId: suite._id,
      suiteName: suite.name,
      ...baselineEval,
      regressionDetected: false,
    });

    // Candidate run (v1.1-regression for first suite to showcase regression detection, v1.1-tuned for others)
    const isRegressionDemo = suite.name.includes('RAG');
    const candidateVersion = isRegressionDemo ? 'v1.1-regression' : 'v1.1-tuned';
    const candidateEval = await evaluateSuite({
      suite,
      modelNameOverride: suite.modelName,
      promptVersion: candidateVersion,
    });

    await EvaluationRun.create({
      suiteId: suite._id,
      suiteName: suite.name,
      ...candidateEval,
      regressionDetected: candidateEval.passRate < baselineEval.passRate,
    });
  }

  console.log('[seed] Seeded 3 test suites and 6 evaluation runs.');
}

module.exports = { seedDatabaseIfEmpty };
