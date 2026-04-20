const mongoose = require('mongoose');

// Schema for storing a complete workflow graph
const workflowSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Workflow name is required'],
      trim: true,
      maxlength: [120, 'Name must be ≤ 120 chars'],
    },
    description: {
      type: String,
      default: '',
      maxlength: [500, 'Description must be ≤ 500 chars'],
    },
    // React Flow nodes array stored as mixed (arbitrary JSON)
    nodes: {
      type: [mongoose.Schema.Types.Mixed],
      default: [],
    },
    // React Flow edges array
    edges: {
      type: [mongoose.Schema.Types.Mixed],
      default: [],
    },
    // Snapshot of the last simulation result
    lastSimulation: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    tags: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: ['draft', 'active', 'archived'],
      default: 'draft',
    },
  },
  {
    timestamps: true, // adds createdAt + updatedAt
  }
);

// Index for fast name lookup
workflowSchema.index({ name: 'text' });

module.exports = mongoose.model('Workflow', workflowSchema);
