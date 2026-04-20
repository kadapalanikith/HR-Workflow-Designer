import { useCallback } from 'react';
import toast from 'react-hot-toast';
import useWorkflowStore from '../store/useWorkflowStore';
import { simulateWorkflow as simulateAPI } from '../api/simulate';
import { createWorkflow, updateWorkflow } from '../api/workflows';
import { validateWorkflow, serializeWorkflow } from '../utils/workflowUtils';

/**
 * useWorkflowActions — provides save, simulate, export, import actions.
 */
export function useWorkflowActions() {
  const {
    nodes, edges,
    workflowId, workflowName, workflowDescription,
    setIsSimulating, setSimulationResult,
    setWorkflowMeta, loadWorkflow,
  } = useWorkflowStore();

  // ── Save workflow to MongoDB ──
  const saveWorkflow = useCallback(async () => {
    if (!workflowName.trim()) {
      toast.error('Please enter a workflow name before saving.');
      return;
    }
    const payload = {
      name: workflowName,
      description: workflowDescription,
      nodes,
      edges,
    };
    try {
      let saved;
      if (workflowId) {
        saved = await updateWorkflow(workflowId, payload);
        toast.success('Workflow updated ✓');
      } else {
        saved = await createWorkflow(payload);
        setWorkflowMeta({ workflowId: saved._id });
        toast.success('Workflow saved ✓');
      }
    } catch (err) {
      toast.error(`Save failed: ${err.message}`);
    }
  }, [nodes, edges, workflowId, workflowName, workflowDescription, setWorkflowMeta]);

  // ── Run simulation ──
  const runSimulation = useCallback(async () => {
    // Client-side validation first
    const errors = validateWorkflow(nodes, edges);
    if (errors.length > 0) {
      toast.error(errors[0]);
      return null;
    }

    setIsSimulating(true);
    setSimulationResult(null);

    try {
      const payload = serializeWorkflow(nodes, edges);
      const result = await simulateAPI(payload);
      setSimulationResult(result);
      if (result.success) {
        toast.success(`Simulation complete — ${result.steps.length} steps executed`);
      } else {
        toast.error(`Simulation failed: ${result.errors[0]}`);
      }
      return result;
    } catch (err) {
      toast.error(`Simulation error: ${err.message}`);
      return null;
    } finally {
      setIsSimulating(false);
    }
  }, [nodes, edges, setIsSimulating, setSimulationResult]);

  // ── Export workflow as JSON file ──
  const exportWorkflow = useCallback(() => {
    const payload = serializeWorkflow(nodes, edges);
    const data = {
      name: workflowName,
      description: workflowDescription,
      ...payload,
      exportedAt: new Date().toISOString(),
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${workflowName.replace(/\s+/g, '_')}_workflow.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Workflow exported as JSON');
  }, [nodes, edges, workflowName, workflowDescription]);

  // ── Import workflow from JSON file ──
  const importWorkflow = useCallback((file) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target.result);
        loadWorkflow(data);
        toast.success(`Imported: "${data.name || 'Workflow'}" with ${data.nodes?.length || 0} nodes`);
      } catch {
        toast.error('Invalid JSON file. Could not import workflow.');
      }
    };
    reader.readAsText(file);
  }, [loadWorkflow]);

  return { saveWorkflow, runSimulation, exportWorkflow, importWorkflow };
}
