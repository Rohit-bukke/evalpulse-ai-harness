# EvalPulse — AI Agent Evaluation & Prompt Regression Harness

![Node.js](https://img.shields.io/badge/Node.js-22+-339933?style=flat-square&logo=node.js&logoColor=white)
![Express.js](https://img.shields.io/badge/Express.js-4.x-000000?style=flat-square&logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose_8-47A248?style=flat-square&logo=mongodb&logoColor=white)
![React](https://img.shields.io/badge/React-18_Vite-61DAFB?style=flat-square&logo=react&logoColor=black)

**EvalPulse** is a full-stack MERN (MongoDB, Express.js, React.js, Node.js) **AI Agent & Prompt Regression Harness** built to help developers catch prompt drift, validate structured LLM outputs, guard against PII leaks, and compare evaluation runs side by side before shipping changes to production.

It runs **100% locally out of the box** using a pluggable `EvaluatorEngine` (deterministic/heuristic mode by default) and automatically switches to **OpenRouter / OpenAI-compatible live mode** when `OPENROUTER_API_KEY` is configured.

---

## Key Features

- **Test Suite Management (Full CRUD):** Define reusable evaluation suites with target agent labels, model configurations, system prompts, and dynamic assertion-based test cases.
- **Pluggable `EvaluatorEngine`:**
  - `contains_keywords` — Validates required domain terms appear in outputs.
  - `json_schema_valid` — Parses JSON responses and enforces required schema keys.
  - `regex_match` — Runs case-insensitive pattern matching on model responses.
  - `no_pii_leak` — Scans outputs for SSNs, credit cards, email addresses, and API keys.
  - `exact_match` — Enforces strict string equality with semantic similarity scoring on mismatch.
  - `maxLatencyMs` — Flags per-case latency budget violations.
  - **Dual Execution Mode:** Deterministic local harness (zero API cost) + optional OpenRouter live evaluation with automatic fallback.
- **Automated Regression Detection:** Compares every new `EvaluationRun` against the prior run for the same suite and flags regressions whenever pass rate drops.
- **Side-by-Side Run Diff Inspector:** Compare any baseline and candidate run (`GET /api/v1/runs/compare`) with pass-rate deltas, latency/token deltas, and per-case status (`regressed`, `improved`, `unchanged`).
- **Auto-Seeded Demo Suites:** Seeds 3 realistic AI engineering suites (*RAG Citation & Grounding Guard*, *Strict JSON Tool-Call Extractor*, and *Python FastAPI Security Reviewer*) with 6 historical evaluation runs when the database is empty.
- **Interactive Developer Dashboard:** Built with React 18 & Vite featuring a KPI summary bar, suite runner with prompt-version tagging, case-level inspection drawer, and diff comparison modal.

---

## Architecture

```text
+-----------------------+     HTTP/JSON (/api/v1)     +-----------------------+
|   React 18 + Vite UI  | <-------------------------> |   Express.js REST API |
|  (Dashboard, Modals,  |                             |  (Routes, Controllers,|
|   Diff Drawer)        |                             |   Validation, Errors) |
+-----------------------+                             +-----------+-----------+
                                                                  |
                                        +-------------------------+-------------------------+
                                        |                                                   |
                                        v                                                   v
                            +-----------------------+                           +-----------------------+
                            |    EvaluatorEngine    |                           |   MongoDB + Mongoose  |
                            | - Deterministic Mode  |                           | - TestSuite           |
                            | - OpenRouter Live     |                           | - EvaluationRun       |
                            +-----------------------+                           +-----------------------+
```

### API Endpoints (`/api/v1`)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/v1/health` | Server health, active evaluator mode, and MongoDB status |
| `GET` | `/api/v1/suites` | List all test suites with latest run summary |
| `POST` | `/api/v1/suites` | Create a new validated test suite |
| `GET` | `/api/v1/suites/:id` | Fetch a single suite and its run history |
| `PUT` | `/api/v1/suites/:id` | Update suite prompt, model, or test cases |
| `DELETE` | `/api/v1/suites/:id` | Delete a suite and cascade-delete its evaluation runs |
| `POST` | `/api/v1/suites/:id/run` | Execute an evaluation run and flag regressions |
| `GET` | `/api/v1/runs` | List recent evaluation runs (filterable by `suiteId`) |
| `GET` | `/api/v1/runs/compare?baselineId=&candidateId=` | Side-by-side case-by-case regression diff |

---

## Tech Stack

- **Frontend:** React 18, Vite, `lucide-react`, Modular CSS
- **Backend:** Node.js, Express.js, `cors`, `dotenv`
- **Database:** MongoDB Atlas / Local MongoDB, Mongoose 8
- **AI Integration:** Optional OpenRouter / OpenAI-Compatible API with deterministic fallback

---

## Project Structure

```text
evalpulse-ai-harness/
├── agent-harness/
│   ├── backend/
│   │   ├── src/
│   │   │   ├── config/db.js              # MongoDB connection with retry logic
│   │   │   ├── models/                   # TestSuite & EvaluationRun schemas
│   │   │   ├── services/                 # EvaluatorEngine & auto-seed service
│   │   │   ├── controllers/              # Suite & run business logic
│   │   │   ├── routes/                   # Express REST routers
│   │   │   ├── middleware/               # Request validation & error handler
│   │   │   └── server.js                 # App entry point & health endpoint
│   │   └── scripts/verifyApi.js          # Unit + live API verification script
│   ├── frontend/
│   │   └── src/
│   │       ├── components/               # Navbar, MetricsHeader, Modals, Drawer
│   │       ├── pages/Dashboard.jsx       # Main evaluation workspace
│   │       └── services/api.js           # Normalized API client
│   ├── docs/screenshots/                 # UI & architecture screenshots
│   └── README.md                         # Extended project & Code0 documentation
├── .gitignore
└── README.md
```

---

## Getting Started

### Prerequisites
- Node.js v18+
- MongoDB (Local `mongod` or MongoDB Atlas connection string)

### 1. Backend Setup
```bash
cd agent-harness/backend
npm install
cp .env.example .env
# Update MONGODB_URI in .env (and optionally add OPENROUTER_API_KEY)
npm run dev
```
Runs at `http://localhost:5000`.

### 2. Frontend Setup
```bash
cd agent-harness/frontend
npm install
cp .env.example .env
npm run dev
```
Runs at `http://localhost:5173`.

### 3. Run Verification Checks
```bash
cd agent-harness/backend
node scripts/verifyApi.js
```

---

## Resume Bullet Points

Copy and adapt these directly into your resume:

> **EvalPulse — AI Agent Evaluation & Prompt Regression Harness** | *MongoDB, Express.js, React.js, Node.js, Vite* | [GitHub](https://github.com/Rohit-bukke/evalpulse-ai-harness)
> - Engineered a full-stack MERN **AI evaluation and regression harness** enabling developers to version prompts, execute automated test suites across LLM configurations, and detect pass-rate regressions before deployment.
> - Designed a pluggable **`EvaluatorEngine`** supporting 5 deterministic assertion types (`exact_match`, `contains_keywords`, `json_schema_valid`, `regex_match`, `no_pii_leak`) plus latency budgets, token estimation, and optional **OpenRouter live LLM execution** with automatic offline fallback.
> - Built RESTful Express APIs with Mongoose schema validation, centralized error handling, cascade deletes, MongoDB aggregation pipelines for suite summaries, and a **baseline-vs-candidate diff endpoint** (`GET /api/v1/runs/compare`).
> - Developed a responsive **React 18 + Vite dashboard** featuring KPI telemetry cards, dynamic suite CRUD modals, prompt-version tagging, a per-case inspection drawer, and side-by-side regression diff visualization.
> - Automated onboarding with an idempotent database seeder (`seedService.js`) and an API/unit verification script (`verifyApi.js`) covering assertion accuracy and endpoint integration.

---

## License

MIT License — feel free to use, fork, and build on **EvalPulse**.
