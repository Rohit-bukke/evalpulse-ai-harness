const express = require('express');
const {
  listSuites,
  createSuite,
  getSuiteById,
  updateSuite,
  deleteSuite,
  runSuiteEvaluation,
} = require('../controllers/suiteController');
const { validateSuitePayload } = require('../middleware/validateRequest');

const router = express.Router();

router.get('/', listSuites);
router.post('/', validateSuitePayload, createSuite);
router.get('/:id', getSuiteById);
router.put('/:id', validateSuitePayload, updateSuite);
router.delete('/:id', deleteSuite);
router.post('/:id/run', runSuiteEvaluation);

module.exports = router;
