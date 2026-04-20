const mongoose = require('mongoose');

// Each automation = a reusable action the "Automated Step" node can trigger
const automationSchema = new mongoose.Schema(
  {
    id: {
      type: String,
      required: true,
      unique: true,
    },
    label: {
      type: String,
      required: true,
    },
    // parameter names that the UI should render input fields for
    params: {
      type: [String],
      default: [],
    },
    // optional longer description shown in the UI
    description: {
      type: String,
      default: '',
    },
    icon: {
      type: String,
      default: 'zap',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Automation', automationSchema);
