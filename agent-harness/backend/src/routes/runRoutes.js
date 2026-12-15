const express = require('express');
const { listRuns, compareRuns } = require('../controllers/runController');

const router = express.Router();

router.get('/', listRuns);
router.get('/compare', compareRuns);

module.exports = router;
