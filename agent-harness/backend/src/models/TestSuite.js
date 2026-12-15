const mongoose = require('mongoose');

const ASSERTION_TYPES = [
  'contains_keywords',
  'json_schema_valid',
  'regex_match',
  'no_pii_leak',
  'exact_match',
];

const testCaseSchema = new mongoose.Schema(
  {
    inputPrompt: {
      type: String,
      required: [true, 'Test case inputPrompt is required'],
      trim: true,
    },
    expectedOutput: {
      type: String,
      default: '',
      trim: true,
    },
    assertionType: {
      type: String,
      enum: ASSERTION_TYPES,
      required: [true, 'assertionType is required'],
    },
    assertionValue: {
      type: String,
      default: '',
      trim: true,
    },
    maxLatencyMs: {
      type: Number,
      default: 2000,
      min: [50, 'maxLatencyMs must be at least 50ms'],
    },
  },
  { _id: true }
);

const testSuiteSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Suite name is required'],
      trim: true,
      maxlength: [120, 'Suite name cannot exceed 120 characters'],
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    targetAgent: {
      type: String,
      required: [true, 'targetAgent is required'],
      trim: true,
    },
    modelName: {
      type: String,
      required: [true, 'modelName is required'],
      trim: true,
      default: 'gpt-4o-mini',
    },
    systemPrompt: {
      type: String,
      required: [true, 'systemPrompt is required'],
      trim: true,
    },
    cases: {
      type: [testCaseSchema],
      validate: {
        validator: (arr) => Array.isArray(arr) && arr.length > 0,
        message: 'A test suite must contain at least one test case',
      },
    },
  },
  { timestamps: true }
);

module.exports = {
  TestSuite: mongoose.model('TestSuite', testSuiteSchema),
  ASSERTION_TYPES,
};
