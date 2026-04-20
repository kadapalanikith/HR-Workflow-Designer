/**
 * validateWorkflow — client-side validation before simulation.
 * Returns array of error strings, empty = valid.
 */
export function validateWorkflow(nodes, edges) {
  const errors = [];

  if (nodes.length === 0) {
    errors.push('Canvas is empty. Add at least a Start and End node.');
    return errors;
  }

  const startNodes = nodes.filter((n) => n.type === 'startNode');
  const endNodes = nodes.filter((n) => n.type === 'endNode');

  if (startNodes.length === 0) errors.push('Missing Start node — every workflow must begin with a Start node.');
  if (startNodes.length > 1) errors.push('Multiple Start nodes found. Only one is allowed.');
  if (endNodes.length === 0) errors.push('Missing End node — every workflow must end with an End node.');

  // Check orphan nodes (no edges)
  const connectedIds = new Set([
    ...edges.map((e) => e.source),
    ...edges.map((e) => e.target),
  ]);
  const orphans = nodes.filter(
    (n) => !connectedIds.has(n.id) && n.type !== 'startNode'
  );
  orphans.forEach((n) => {
    errors.push(`Node "${n.data?.label || n.id}" is not connected to anything.`);
  });

  // Task nodes must have a title
  nodes
    .filter((n) => n.type === 'taskNode')
    .forEach((n) => {
      if (!n.data?.label?.trim()) {
        errors.push(`A Task node is missing a title.`);
      }
    });

  return errors;
}

/**
 * serializeWorkflow — converts RF nodes/edges to a clean API payload.
 */
export function serializeWorkflow(nodes, edges) {
  return {
    nodes: nodes.map(({ id, type, data, position }) => ({ id, type, data, position })),
    edges: edges.map(({ id, source, target, sourceHandle, targetHandle }) => ({
      id, source, target, sourceHandle, targetHandle,
    })),
  };
}
