const express = require('express');
const router = express.Router();
const { simulateWorkflow } = require('../services/simulationEngine');

// POST /api/simulate
// Accepts { nodes, edges } and returns step-by-step mock execution log
router.post('/', async (req, res, next) => {
  try {
    const { nodes, edges } = req.body;

    if (!nodes || !Array.isArray(nodes)) {
      return res.status(400).json({ error: '`nodes` array is required' });
    }
    if (!edges || !Array.isArray(edges)) {
      return res.status(400).json({ error: '`edges` array is required' });
    }

    const result = simulateWorkflow(nodes, edges);
    res.json(result);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
