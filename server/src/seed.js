/**
 * seed.js — Populates MongoDB with the required mock automations catalog.
 * Run once: node src/seed.js
 */
require('dotenv').config();
const mongoose = require('mongoose');
const Automation = require('./models/Automation');
const connectDB = require('./config/db');

const AUTOMATIONS = [
  {
    id: 'send_email',
    label: 'Send Email',
    params: ['to', 'subject', 'body'],
    description: 'Sends an email to the specified recipient.',
    icon: 'mail',
  },
  {
    id: 'generate_doc',
    label: 'Generate Document',
    params: ['template', 'recipient'],
    description: 'Generates a PDF document from a template.',
    icon: 'file-text',
  },
  {
    id: 'notify_slack',
    label: 'Send Slack Notification',
    params: ['channel', 'message'],
    description: 'Posts a message to a Slack channel.',
    icon: 'message-square',
  },
  {
    id: 'create_ticket',
    label: 'Create JIRA Ticket',
    params: ['project', 'summary', 'assignee'],
    description: 'Creates a ticket in the configured JIRA project.',
    icon: 'check-square',
  },
  {
    id: 'update_hris',
    label: 'Update HRIS Record',
    params: ['employeeId', 'field', 'value'],
    description: 'Updates an employee record in the HR Information System.',
    icon: 'user',
  },
  {
    id: 'schedule_meeting',
    label: 'Schedule Meeting',
    params: ['attendees', 'title', 'date'],
    description: 'Schedules a calendar meeting with specified attendees.',
    icon: 'calendar',
  },
  {
    id: 'trigger_background_check',
    label: 'Trigger Background Check',
    params: ['candidateId', 'checkType'],
    description: 'Initiates background verification via third-party provider.',
    icon: 'shield',
  },
  {
    id: 'provision_access',
    label: 'Provision System Access',
    params: ['userId', 'systems', 'role'],
    description: 'Grants access to specified systems for a new employee.',
    icon: 'key',
  },
];

async function seed() {
  await connectDB();
  try {
    await Automation.deleteMany({});
    const inserted = await Automation.insertMany(AUTOMATIONS);
    console.log(`✅ Seeded ${inserted.length} automations.`);
  } catch (err) {
    console.error('Seed failed:', err);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB.');
  }
}

seed();
