const mongoose = require('mongoose');

const caseResultSchema = new mongoose.Schema(
  {
    caseIndex: { type: Number, required: true },
    inputPrompt: { type: String, required: true },
    actualOutput: { type: String, required: true },
    passed: { type: Boolean, required: true },
    score: { type: Number, required: true, min: 0, max: 1 },
    latencyMs: { type: Number, required: true, min: 0 },
    tokensUsed: { type: Number, required: true, min: 0 },
    failureReason: { type: String, default: '' },
  },
  { _id: false }
);

const evaluationRunSchema = new mongoose.Schema(
  {
    suiteId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'TestSuite',
      required: true,
      index: true,
    },
    suiteName: { type: String, required: true, trim: true },
    modelName: { type: String, required: true, trim: true },
    promptVersion: { type: String, default: 'v1.0', trim: true },
    status: {
      type: String,
      enum: ['completed', 'failed'],
      default: 'completed',
    },
    totalCases: { type: Number, required: true, min: 0 },
    passedCases: { type: Number, required: true, min: 0 },
    failedCases: { type: Number, required: true, min: 0 },
    passRate: { type: Number, required: true, min: 0, max: 100 },
    avgLatencyMs: { type: Number, required: true, min: 0 },
    totalTokens: { type: Number, required: true, min: 0 },
    regressionDetected: { type: Boolean, default: false },
    caseResults: { type: [caseResultSchema], default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model('EvaluationRun', evaluationRunSchema);
