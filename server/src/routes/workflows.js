const express = require('express');
const router = express.Router();
const Workflow = require('../models/Workflow');

// GET /api/workflows — list all
router.get('/', async (_req, res, next) => {
  try {
    const workflows = await Workflow.find({}, 'name description status tags createdAt updatedAt').sort({ updatedAt: -1 });
    res.json(workflows);
  } catch (err) {
    next(err);
  }
});

// GET /api/workflows/:id — get one with full nodes+edges
router.get('/:id', async (req, res, next) => {
  try {
    const wf = await Workflow.findById(req.params.id);
    if (!wf) return res.status(404).json({ error: 'Workflow not found' });
    res.json(wf);
  } catch (err) {
    next(err);
  }
});

// POST /api/workflows — create new
router.post('/', async (req, res, next) => {
  try {
    const { name, description, nodes, edges, tags, status } = req.body;
    const wf = await Workflow.create({ name, description, nodes, edges, tags, status });
    res.status(201).json(wf);
  } catch (err) {
    // Mongoose validation error
    if (err.name === 'ValidationError') {
      return res.status(400).json({ error: err.message });
    }
    next(err);
  }
});

// PUT /api/workflows/:id — update (full replace of nodes/edges)
router.put('/:id', async (req, res, next) => {
  try {
    const { name, description, nodes, edges, tags, status, lastSimulation } = req.body;
    const wf = await Workflow.findByIdAndUpdate(
      req.params.id,
      { name, description, nodes, edges, tags, status, lastSimulation },
      { new: true, runValidators: true }
    );
    if (!wf) return res.status(404).json({ error: 'Workflow not found' });
    res.json(wf);
  } catch (err) {
    if (err.name === 'ValidationError') {
      return res.status(400).json({ error: err.message });
    }
    next(err);
  }
});

// DELETE /api/workflows/:id
router.delete('/:id', async (req, res, next) => {
  try {
    const wf = await Workflow.findByIdAndDelete(req.params.id);
    if (!wf) return res.status(404).json({ error: 'Workflow not found' });
    res.json({ message: 'Workflow deleted successfully' });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
