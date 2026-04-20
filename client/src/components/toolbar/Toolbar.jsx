import React, { useRef } from 'react';
import { Save, Play, Download, Upload, Undo2, Redo2, RotateCcw } from 'lucide-react';
import useWorkflowStore from '../../store/useWorkflowStore';
import { useWorkflowActions } from '../../hooks/useWorkflowActions';
import './Toolbar.css';

export default function Toolbar({ onOpenSimulation }) {
  const workflowName = useWorkflowStore((s) => s.workflowName);
  const workflowDescription = useWorkflowStore((s) => s.workflowDescription);
  const setWorkflowMeta = useWorkflowStore((s) => s.setWorkflowMeta);
  const resetCanvas = useWorkflowStore((s) => s.resetCanvas);
  const undo = useWorkflowStore((s) => s.undo);
  const redo = useWorkflowStore((s) => s.redo);
  const history = useWorkflowStore((s) => s.history);
  const future = useWorkflowStore((s) => s.future);
  const isSimulating = useWorkflowStore((s) => s.isSimulating);
  const nodes = useWorkflowStore((s) => s.nodes);
  const edges = useWorkflowStore((s) => s.edges);

  const { saveWorkflow, runSimulation, exportWorkflow, importWorkflow } =
    useWorkflowActions();
  const importRef = useRef(null);

  const handleRunSim = async () => {
    const result = await runSimulation();
    if (result) onOpenSimulation();
  };

  const handleImportFile = (e) => {
    const file = e.target.files?.[0];
    if (file) importWorkflow(file);
    // Reset input so the same file can be re-imported
    e.target.value = '';
  };

  return (
    <header className="toolbar">
      {/* ── Left: workflow name + description ── */}
      <div className="toolbar-left">
        <input
          className="toolbar-name-input"
          value={workflowName}
          onChange={(e) => setWorkflowMeta({ workflowName: e.target.value })}
          placeholder="Workflow name…"
          maxLength={80}
          aria-label="Workflow name"
        />
        <input
          className="toolbar-desc-input"
          value={workflowDescription}
          onChange={(e) =>
            setWorkflowMeta({ workflowDescription: e.target.value })
          }
          placeholder="Description (optional)"
          maxLength={200}
          aria-label="Workflow description"
        />
      </div>

      {/* ── Center: live stats ── */}
      <div className="toolbar-stats">
        <span className="stat-pill">{nodes.length} nodes</span>
        <span className="stat-pill">{edges.length} edges</span>
      </div>

      {/* ── Right: action buttons ── */}
      <div className="toolbar-right">
        {/* Undo / Redo */}
        <div className="toolbar-group">
          <button
            type="button"
            className="btn btn-ghost btn-icon btn-sm"
            onClick={undo}
            disabled={history.length === 0}
            title="Undo (Ctrl+Z)"
            aria-label="Undo"
          >
            <Undo2 size={15} />
          </button>
          <button
            type="button"
            className="btn btn-ghost btn-icon btn-sm"
            onClick={redo}
            disabled={future.length === 0}
            title="Redo (Ctrl+Y)"
            aria-label="Redo"
          >
            <Redo2 size={15} />
          </button>
        </div>

        <div className="toolbar-divider" />

        {/* Import / Export */}
        <div className="toolbar-group">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => importRef.current?.click()}
            title="Import workflow JSON"
          >
            <Upload size={13} /> Import
          </button>
          <input
            type="file"
            accept=".json"
            ref={importRef}
            onChange={handleImportFile}
            style={{ display: 'none' }}
            aria-hidden="true"
          />
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={exportWorkflow}
            title="Export as JSON"
          >
            <Download size={13} /> Export
          </button>
        </div>

        <div className="toolbar-divider" />

        {/* Reset canvas */}
        <button
          type="button"
          className="btn btn-ghost btn-icon btn-sm"
          onClick={resetCanvas}
          title="Clear canvas"
          aria-label="Clear canvas"
        >
          <RotateCcw size={15} />
        </button>

        {/* Save */}
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={saveWorkflow}
          title="Save to database (Ctrl+S)"
        >
          <Save size={13} /> Save
        </button>

        {/* Simulate */}
        <button
          type="button"
          className="btn btn-primary btn-sm"
          onClick={handleRunSim}
          disabled={isSimulating || nodes.length === 0}
          title="Run simulation"
          aria-label="Run simulation"
        >
          {isSimulating ? (
            <>
              <span
                style={{
                  display: 'inline-block',
                  animation: 'spin 1s linear infinite',
                }}
              >
                ⟳
              </span>
              Running…
            </>
          ) : (
            <>
              <Play size={13} fill="currentColor" />
              Simulate
            </>
          )}
        </button>
      </div>
    </header>
  );
}
