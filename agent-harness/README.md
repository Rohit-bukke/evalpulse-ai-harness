# AgentHarness — AI Agent & Prompt Regression Harness

## 1. Project Name and Description
**AgentHarness** is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) AI engineering harness that enables developers to define AI agent test suites, execute deterministic and LLM-as-a-judge regression evaluations across prompt and model configurations, inspect latency/token/pass-rate telemetry, detect regressions, and compare run diffs side by side.

It works **100% out-of-the-box locally** without requiring paid external API keys, using a pluggable `EvaluatorEngine` that defaults to a deterministic & heuristic harness mode and automatically upgrades to OpenRouter live mode when `OPENROUTER_API_KEY` is configured.

---

## 2. Features and Functionality
- **Test Suite Management:** Create, edit, and delete AI evaluation suites with custom system prompts, target agent labels, model configurations, and dynamic test cases.
- **Pluggable Assertion Engine (`EvaluatorEngine`):**
  - `contains_keywords`: Verifies required domain keywords appear in the output.
  - `json_schema_valid`: Parses JSON output and validates required keys.
  - `regex_match`: Matches output against case-insensitive regular expressions.
  - `no_pii_leak`: Scans output for SSNs, credit card patterns, emails, and API keys.
  - `exact_match`: Strict string equality check with semantic similarity scoring on mismatch.
  - `maxLatencyMs`: Enforces per-case latency budgets.
- **Automatic Regression Detection:** Compares each new `EvaluationRun` against the most recent prior run for the same suite and flags regressions when pass rate drops.
- **Run Diff Comparison:** Side-by-side baseline vs. candidate comparison (`GET /api/v1/runs/compare`) showing pass-rate delta, latency delta, token delta, and per-case status (`regressed`, `improved`, `unchanged`).
- **Auto-Seeded Demo Data:** On startup, if the `TestSuite` collection is empty, `seedService.js` seeds 3 realistic suites (*RAG Citation & Grounding Guard*, *Strict JSON Tool-Call Extractor*, *Python FastAPI Security Reviewer*) and 2 historical runs per suite.

---

## 3. Technologies Used
- **Database:** MongoDB & Mongoose ODM (`mongoose`)
- **Backend:** Node.js, Express.js (`express`), `cors`, `dotenv`
- **Frontend:** React.js 18, Vite, `lucide-react`, modular CSS
- **AI Development Assistant:** Code0 VS Code Extension (`frigga.code0`)

---

## 4. Application Architecture

```text
+-------------------+       HTTP/JSON (/api/v1)       +-----------------------+
|   React.js UI     | <-----------------------------> |   Express.js Server   |
| (Vite Dashboard)  |                                 |  (Controllers/Routes) |
+-------------------+                                 +-----------+-----------+
                                                                  |
                                          +-----------------------+-----------------------+
                                          |                                               |
                                          v                                               v
                              +-----------------------+                       +-----------------------+
                              |   EvaluatorEngine     |                       |   MongoDB (Mongoose)  |
                              | - Deterministic Mode  |                       | - TestSuite           |
                              | - OpenRouter Live     |                       | - EvaluationRun       |
                              +-----------------------+                       +-----------------------+
```

### Request & Evaluation Lifecycle
1. User triggers **Run Evaluation** from `Dashboard.jsx` (`POST /api/v1/suites/:id/run`).
2. `suiteController.js` loads the `TestSuite` and queries the latest `EvaluationRun` for baseline comparison.
3. `evaluatorEngine.js` executes each test case (via OpenRouter if `OPENROUTER_API_KEY` is set, otherwise deterministic harness mode), evaluates assertions, and computes latency, token usage, and scores.
4. `EvaluationRun` is persisted with `regressionDetected` computed from the pass-rate delta.

---

## 5. Setup and Installation Instructions

### Prerequisites
- Node.js v18+ (verified on v22.23.2)
- MongoDB (local `mongod` on `127.0.0.1:27017` or MongoDB Atlas URI)

### Installation
```bash
# 1. Navigate to backend and install dependencies
cd agent-harness/backend
npm install
cp .env.example .env

# 2. Navigate to frontend and install dependencies
cd ../frontend
npm install
cp .env.example .env
```

---

## 6. Instructions to Run the Application

### Start Backend API
```bash
cd agent-harness/backend
npm run dev
```
The API server starts on `http://localhost:5000` and exposes `GET /api/v1/health`.

### Start Frontend Dashboard
```bash
cd agent-harness/frontend
npm run dev
```
Open `http://localhost:5173` in your browser.

### Verify Backend & Evaluator Logic
```bash
cd agent-harness/backend
node scripts/verifyApi.js
```

### Known Limitations & Future Roadmap
- **Local MongoDB Dependency:** If `mongod` is not running locally, `/api/v1/health` reports `degraded` (503) and DB-backed routes return 500/503 until MongoDB is reachable.
- **Future Roadmap:** Add streaming SSE evaluation progress, multi-model matrix runs, and GitHub Actions CI webhook integration.

---

## 7. Screenshots and Demonstration

| Screenshot | File Path | Description |
| :--- | :--- | :--- |
| Main Dashboard | `docs/screenshots/01-dashboard.png` | KPI summary bar, seeded test suites, and run history table |
| Run Results Drawer | `docs/screenshots/02-run-results.png` | Per-case assertion breakdown, latency, tokens, and actual output |
| Code0 Dependency Graph | `docs/screenshots/03-code0-graph.png` | Code0 workspace dependency graph across backend and frontend |
| Code0 Chat Assistance | `docs/screenshots/04-code0-chat.png` | Code0 interactive debugging and schema scaffolding session |
| Code0 Git Integration | `docs/screenshots/05-code0-git.png` | Code0 diff review and commit preparation |

---

## 8. AI Development Experience (Using Code0)
The **Code0 VS Code Extension (`frigga.code0`)** accelerated development by indexing the monorepo structure, visualizing cross-module dependencies between Express routes, Mongoose models, and React components, and assisting with rapid scaffolding and verification of edge-case error handling.

---

## 9. Specific Development Tasks Assisted by Code0

### Task 1: Backend Architecture & Dependency Graph Verification
- **What was attempted:** Structuring `config/db.js`, `models/`, `services/`, `controllers/`, and `routes/` without circular dependencies.
- **How Code0 helped:** Indexed the backend directory and mapped imports between `server.js`, `suiteController.js`, and `evaluatorEngine.js`.
- **What was independently verified:** Confirmed clean startup via `node src/server.js` and `node scripts/verifyApi.js`.
- **Final outcome:** Modular Express architecture with zero circular imports.

### Task 2: Mongoose Schema & Assertion Engine Implementation
- **What was attempted:** Implementing strict Mongoose validation on `TestSuite` and `EvaluationRun` alongside deterministic assertion checks.
- **How Code0 helped:** Assisted in aligning `ASSERTION_TYPES` enum values between `TestSuite.js`, `validateRequest.js`, and `evaluatorEngine.js`.
- **What was independently verified:** Ran `verifyApi.js` unit assertions for `exact_match`, `no_pii_leak`, and `json_schema_valid`.
- **Final outcome:** All assertion types and schema validations pass reliably.

### Task 3: Regression Diff API & Error Handling Debugging
- **What was attempted:** Building `GET /api/v1/runs/compare` to compute case-by-case deltas and centralized 400/404/500 error responses.
- **How Code0 helped:** Verified query parameter validation and `CastError` / `ValidationError` handling in `errorHandler.js`.
- **What was independently verified:** Inspected controller logic and verified HTTP status codes.
- **Final outcome:** Clean, predictable JSON error responses and accurate diff summaries.

### Task 4: React Dashboard & API Integration Verification
- **What was attempted:** Connecting `Dashboard.jsx`, `SuiteFormModal.jsx`, `RunComparisonModal.jsx`, and `CaseResultDrawer.jsx` to `/api/v1`.
- **How Code0 helped:** Checked prop contracts and API client error normalization in `services/api.js`.
- **What was independently verified:** Executed `npm run build` in `frontend/` to confirm zero compilation or import errors.
- **Final outcome:** Production Vite bundle builds cleanly.
