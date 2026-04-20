const express = require('express');
const router = express.Router();
const Automation = require('../models/Automation');

// GET /api/automations
// Returns the full catalog of available automated actions
router.get('/', async (_req, res, next) => {
  try {
    const automations = await Automation.find({}, '-_id -__v -createdAt -updatedAt');
    res.json(automations);
  } catch (err) {
    next(err);
  }
});

// GET /api/automations/:id
router.get('/:id', async (req, res, next) => {
  try {
    const auto = await Automation.findOne({ id: req.params.id }, '-_id -__v');
    if (!auto) return res.status(404).json({ error: 'Automation not found' });
    res.json(auto);
  } catch (err) {
    next(err);
  }
});

module.exports = router;
