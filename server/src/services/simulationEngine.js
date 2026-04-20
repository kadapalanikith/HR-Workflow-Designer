/**
 * simulationEngine.js
 * 
 * Pure-function graph traversal engine.
 * Performs a topological walk of the workflow from Start → End,
 * generates a step-by-step execution log, and detects structural issues.
 */

// Build an adjacency map: nodeId → [targetNodeId, ...]
function buildGraph(nodes, edges) {
  const adj = {};
  const inDegree = {};

  // Initialise every node
  for (const n of nodes) {
    adj[n.id] = [];
    inDegree[n.id] = 0;
  }

  // Populate edges
  for (const e of edges) {
    if (adj[e.source] !== undefined) {
      adj[e.source].push(e.target);
    }
    if (inDegree[e.target] !== undefined) {
      inDegree[e.target] += 1;
    }
  }

  return { adj, inDegree };
}

// Kahn's algorithm — returns ordered node IDs or detects cycles
function topologicalSort(nodes, adj, inDegree) {
  const queue = nodes.filter((n) => inDegree[n.id] === 0).map((n) => n.id);
  const order = [];
  const visited = new Set();

  while (queue.length) {
    const curr = queue.shift();
    if (visited.has(curr)) continue;
    visited.add(curr);
    order.push(curr);

    for (const neighbor of adj[curr] || []) {
      inDegree[neighbor] -= 1;
      if (inDegree[neighbor] === 0) queue.push(neighbor);
    }
  }

  const hasCycle = order.length < nodes.length;
  return { order, hasCycle };
}

// Validate structural rules before simulation
function validate(nodes, edges) {
  const errors = [];

  const startNodes = nodes.filter((n) => n.type === 'startNode');
  const endNodes = nodes.filter((n) => n.type === 'endNode');

  if (startNodes.length === 0) errors.push('Workflow must have exactly one Start node.');
  if (startNodes.length > 1) errors.push('Multiple Start nodes detected. Only one allowed.');
  if (endNodes.length === 0) errors.push('Workflow must have at least one End node.');

  // Nodes with no outgoing edges (except end nodes)
  const edgeSources = new Set(edges.map((e) => e.source));
  for (const n of nodes) {
    if (n.type !== 'endNode' && !edgeSources.has(n.id)) {
      errors.push(`Node "${n.data?.label || n.id}" has no outgoing connections.`);
    }
  }

  return errors;
}

// Generate a human-readable log entry for each node
function describeStep(node, index) {
  const type = node.type;
  const data = node.data || {};
  const label = data.label || node.id;

  const baseStep = {
    stepIndex: index + 1,
    nodeId: node.id,
    nodeType: type,
    label,
    status: 'completed',
    timestamp: new Date().toISOString(),
  };

  switch (type) {
    case 'startNode':
      return { ...baseStep, message: `▶ Workflow started: "${label}"`, status: 'started' };

    case 'taskNode':
      return {
        ...baseStep,
        message: `📋 Task "${label}" assigned to ${data.assignee || 'Unassigned'}`,
        detail: data.description || '',
        dueDate: data.dueDate || null,
      };

    case 'approvalNode': {
      // Mock: auto-approve if threshold is set > 0
      const approved = data.autoApproveThreshold > 0;
      return {
        ...baseStep,
        message: `✅ Approval step "${label}" — Role: ${data.approverRole || 'N/A'}`,
        approved,
        detail: approved
          ? `Auto-approved (threshold: ${data.autoApproveThreshold})`
          : 'Pending manual approval',
      };
    }

    case 'automatedStepNode':
      return {
        ...baseStep,
        message: `⚡ Automated action "${label}" triggered`,
        action: data.actionId || 'unknown',
        params: data.actionParams || {},
        detail: `Executing: ${data.actionId || 'N/A'}`,
      };

    case 'endNode':
      return {
        ...baseStep,
        message: `🏁 Workflow ended: "${data.endMessage || 'Process complete'}"`,
        summary: data.summaryFlag ? 'Summary report generated.' : 'No summary.',
        status: 'finished',
      };

    default:
      return { ...baseStep, message: `Node "${label}" executed.` };
  }
}

/**
 * Main entry point called by the /simulate route.
 * Returns { success, errors, steps, summary }
 */
function simulateWorkflow(nodes, edges) {
  // 1. Structural validation
  const validationErrors = validate(nodes, edges);

  // 2. Build graph
  const { adj, inDegree } = buildGraph(nodes, edges);

  // 3. Topological sort
  const { order, hasCycle } = topologicalSort(nodes, adj, inDegree);

  if (hasCycle) {
    validationErrors.push('Cycle detected in the workflow graph. Execution aborted.');
  }

  if (validationErrors.length > 0) {
    return {
      success: false,
      errors: validationErrors,
      steps: [],
      summary: null,
    };
  }

  // 4. Walk in topological order and build steps
  const nodeMap = Object.fromEntries(nodes.map((n) => [n.id, n]));
  const steps = order
    .filter((id) => nodeMap[id])
    .map((id, idx) => describeStep(nodeMap[id], idx));

  // 5. Simulation summary
  const summary = {
    totalSteps: steps.length,
    taskCount: steps.filter((s) => s.nodeType === 'taskNode').length,
    approvalCount: steps.filter((s) => s.nodeType === 'approvalNode').length,
    automatedCount: steps.filter((s) => s.nodeType === 'automatedStepNode').length,
    executedAt: new Date().toISOString(),
    status: 'success',
  };

  return { success: true, errors: [], steps, summary };
}

module.exports = { simulateWorkflow };
