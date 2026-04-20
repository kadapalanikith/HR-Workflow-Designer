import { create } from 'zustand';
import { addEdge, applyNodeChanges, applyEdgeChanges } from 'reactflow';
import { v4 as uuid } from '../utils/uuid';

/**
 * useWorkflowStore — central state for the canvas.
 * Built on Zustand for simplicity and performance.
 */
const useWorkflowStore = create((set, get) => ({
  // ── Canvas state ──
  nodes: [],
  edges: [],
  selectedNode: null,

  // ── Saved workflow metadata ──
  workflowId: null,
  workflowName: 'My HR Workflow',
  workflowDescription: '',

  // ── Simulation state ──
  simulationResult: null,
  isSimulating: false,

  // ── History (undo/redo) ──
  history: [],          // stack of { nodes, edges } snapshots
  future: [],           // redo stack

  // ─────────────────────────────────────────────────────────────
  // Canvas actions
  // ─────────────────────────────────────────────────────────────

  /** Apply ReactFlow node change events (drag, select, remove, etc.) */
  onNodesChange: (changes) =>
    set((s) => ({ nodes: applyNodeChanges(changes, s.nodes) })),

  /** Apply ReactFlow edge change events (remove, select, etc.) */
  onEdgesChange: (changes) =>
    set((s) => ({ edges: applyEdgeChanges(changes, s.edges) })),

  /** Connect two nodes  */
  onConnect: (connection) =>
    set((s) => {
      get()._pushHistory();
      return { edges: addEdge({ ...connection, id: uuid(), animated: false }, s.edges) };
    }),

  // ─────────────────────────────────────────────────────────────
  // Node Management
  // ─────────────────────────────────────────────────────────────

  /** Add a new node at the specified canvas position */
  addNode: (type, position, initialData = {}) => {
    get()._pushHistory();
    const node = {
      id: uuid(),
      type,
      position,
      data: { label: defaultLabel(type), ...initialData },
    };
    set((s) => ({ nodes: [...s.nodes, node] }));
    return node;
  },

  /** Update a node's data fields (from the edit form) */
  updateNodeData: (nodeId, newData) =>
    set((s) => ({
      nodes: s.nodes.map((n) =>
        n.id === nodeId ? { ...n, data: { ...n.data, ...newData } } : n
      ),
      // Keep selectedNode in sync
      selectedNode:
        s.selectedNode?.id === nodeId
          ? { ...s.selectedNode, data: { ...s.selectedNode.data, ...newData } }
          : s.selectedNode,
    })),

  /** Remove a node and its connected edges */
  deleteNode: (nodeId) => {
    get()._pushHistory();
    set((s) => ({
      nodes: s.nodes.filter((n) => n.id !== nodeId),
      edges: s.edges.filter((e) => e.source !== nodeId && e.target !== nodeId),
      selectedNode: s.selectedNode?.id === nodeId ? null : s.selectedNode,
    }));
  },

  /** Remove an edge by ID */
  deleteEdge: (edgeId) => {
    get()._pushHistory();
    set((s) => ({ edges: s.edges.filter((e) => e.id !== edgeId) }));
  },

  /** Select a node (opens the edit form panel) */
  selectNode: (node) => set({ selectedNode: node }),

  /** Clear selection */
  clearSelection: () => set({ selectedNode: null }),

  // ─────────────────────────────────────────────────────────────
  // Workflow metadata
  // ─────────────────────────────────────────────────────────────

  setWorkflowMeta: (meta) => set(meta),

  /** Replace entire canvas (e.g. when loading a saved workflow) */
  loadWorkflow: (workflow) =>
    set({
      nodes: workflow.nodes || [],
      edges: workflow.edges || [],
      workflowId: workflow._id || null,
      workflowName: workflow.name || 'Untitled Workflow',
      workflowDescription: workflow.description || '',
      selectedNode: null,
      simulationResult: null,
      history: [],
      future: [],
    }),

  /** Clear canvas */
  resetCanvas: () => {
    get()._pushHistory();
    set({ nodes: [], edges: [], selectedNode: null, simulationResult: null });
  },

  // ─────────────────────────────────────────────────────────────
  // Simulation
  // ─────────────────────────────────────────────────────────────

  setIsSimulating: (v) => set({ isSimulating: v }),
  setSimulationResult: (result) => set({ simulationResult: result }),

  // ─────────────────────────────────────────────────────────────
  // History (undo / redo)
  // ─────────────────────────────────────────────────────────────

  _pushHistory: () =>
    set((s) => ({
      history: [...s.history.slice(-49), { nodes: s.nodes, edges: s.edges }],
      future: [],
    })),

  undo: () =>
    set((s) => {
      if (s.history.length === 0) return {};
      const prev = s.history[s.history.length - 1];
      return {
        nodes: prev.nodes,
        edges: prev.edges,
        history: s.history.slice(0, -1),
        future: [{ nodes: s.nodes, edges: s.edges }, ...s.future.slice(0, 49)],
        selectedNode: null,
      };
    }),

  redo: () =>
    set((s) => {
      if (s.future.length === 0) return {};
      const next = s.future[0];
      return {
        nodes: next.nodes,
        edges: next.edges,
        history: [...s.history.slice(-49), { nodes: s.nodes, edges: s.edges }],
        future: s.future.slice(1),
        selectedNode: null,
      };
    }),
}));

function defaultLabel(type) {
  const map = {
    startNode: 'Start',
    taskNode: 'New Task',
    approvalNode: 'Approval',
    automatedStepNode: 'Automated Step',
    endNode: 'End',
  };
  return map[type] || 'Node';
}

export default useWorkflowStore;
