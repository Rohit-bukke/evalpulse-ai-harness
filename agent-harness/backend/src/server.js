require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { connectDB, getDBStatus } = require('./config/db');
const { seedDatabaseIfEmpty } = require('./services/seedService');
const suiteRoutes = require('./routes/suiteRoutes');
const runRoutes = require('./routes/runRoutes');
const errorHandler = require('./middleware/errorHandler');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: '1mb' }));

app.get('/api/v1/health', (req, res) => {
  const db = getDBStatus();
  res.status(db.connected ? 200 : 503).json({
    status: db.connected ? 'ok' : 'degraded',
    service: 'agent-harness-backend',
    evaluatorMode: process.env.OPENROUTER_API_KEY ? 'openrouter-live' : 'deterministic-harness',
    db,
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/v1/suites', suiteRoutes);
app.use('/api/v1/runs', runRoutes);

app.use((req, res) => {
  res.status(404).json({ error: `Route not found: ${req.method} ${req.originalUrl}` });
});

app.use(errorHandler);

async function startServer() {
  const connected = await connectDB();
  if (connected) {
    try {
      await seedDatabaseIfEmpty();
    } catch (err) {
      console.error('[seed] Failed to seed database:', err.message);
    }
  } else {
    console.warn('[server] Starting without active MongoDB connection. DB-backed routes will return 500/503 until MongoDB is available.');
  }

  app.listen(PORT, () => {
    console.log(`[server] AgentHarness API listening on http://localhost:${PORT}`);
  });
}

if (require.main === module) {
  startServer();
}

module.exports = app;
