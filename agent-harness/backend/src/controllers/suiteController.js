const { TestSuite } = require('../models/TestSuite');
const EvaluationRun = require('../models/EvaluationRun');
const { evaluateSuite } = require('../services/evaluatorEngine');

async function listSuites(req, res, next) {
  try {
    const suites = await TestSuite.find().sort({ createdAt: -1 }).lean();
    const suiteIds = suites.map((s) => s._id);

    const latestRuns = await EvaluationRun.aggregate([
      { $match: { suiteId: { $in: suiteIds } } },
      { $sort: { createdAt: -1 } },
      {
        $group: {
          _id: '$suiteId',
          latestRun: { $first: '$$ROOT' },
          runCount: { $sum: 1 },
        },
      },
    ]);

    const runMap = new Map(latestRuns.map((item) => [String(item._id), item]));
    const enriched = suites.map((suite) => {
      const stats = runMap.get(String(suite._id));
      return {
        ...suite,
        latestRun: stats ? stats.latestRun : null,
        runCount: stats ? stats.runCount : 0,
      };
    });

    res.json({ suites: enriched });
  } catch (err) {
    next(err);
  }
}

async function createSuite(req, res, next) {
  try {
    const suite = await TestSuite.create(req.body);
    res.status(201).json({ suite });
  } catch (err) {
    next(err);
  }
}

async function getSuiteById(req, res, next) {
  try {
    const suite = await TestSuite.findById(req.params.id).lean();
    if (!suite) {
      return res.status(404).json({ error: 'Test suite not found' });
    }
    const runs = await EvaluationRun.find({ suiteId: suite._id })
      .sort({ createdAt: -1 })
      .limit(20)
      .lean();
    return res.json({ suite, runs });
  } catch (err) {
    return next(err);
  }
}

async function updateSuite(req, res, next) {
  try {
    const suite = await TestSuite.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!suite) {
      return res.status(404).json({ error: 'Test suite not found' });
    }
    return res.json({ suite });
  } catch (err) {
    return next(err);
  }
}

async function deleteSuite(req, res, next) {
  try {
    const suite = await TestSuite.findByIdAndDelete(req.params.id);
    if (!suite) {
      return res.status(404).json({ error: 'Test suite not found' });
    }
    await EvaluationRun.deleteMany({ suiteId: suite._id });
    return res.json({ message: 'Test suite and associated runs deleted', id: suite._id });
  } catch (err) {
    return next(err);
  }
}

async function runSuiteEvaluation(req, res, next) {
  try {
    const suite = await TestSuite.findById(req.params.id);
    if (!suite) {
      return res.status(404).json({ error: 'Test suite not found' });
    }

    const { modelName, promptVersion } = req.body || {};
    const previousRun = await EvaluationRun.findOne({ suiteId: suite._id })
      .sort({ createdAt: -1 })
      .lean();

    const evalResult = await evaluateSuite({
      suite,
      modelNameOverride: modelName,
      promptVersion: promptVersion || 'v1.0',
    });

    const regressionDetected = previousRun
      ? evalResult.passRate < previousRun.passRate
      : false;

    const run = await EvaluationRun.create({
      suiteId: suite._id,
      suiteName: suite.name,
      ...evalResult,
      regressionDetected,
    });

    return res.status(201).json({
      run,
      previousPassRate: previousRun ? previousRun.passRate : null,
      deltaPassRate: previousRun
        ? Number((evalResult.passRate - previousRun.passRate).toFixed(1))
        : 0,
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  listSuites,
  createSuite,
  getSuiteById,
  updateSuite,
  deleteSuite,
  runSuiteEvaluation,
};
