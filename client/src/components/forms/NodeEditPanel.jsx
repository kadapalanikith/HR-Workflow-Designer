import React from 'react';
import useWorkflowStore from '../../store/useWorkflowStore';
import { useAutomations } from '../../hooks/useAutomations';
import {
  StartNodeForm,
  TaskNodeForm,
  ApprovalNodeForm,
  AutomatedStepNodeForm,
  EndNodeForm,
} from './NodeForms';
import {
  X,
  Trash2,
  Play,
  Flag,
  ClipboardList,
  CheckCircle,
  Zap,
} from 'lucide-react';
import './NodeEditPanel.css';

const NODE_META = {
  startNode:         { label: 'Start Node',         icon: Play,          color: 'var(--green)' },
  taskNode:          { label: 'Task Node',           icon: ClipboardList, color: 'var(--blue)' },
  approvalNode:      { label: 'Approval Node',       icon: CheckCircle,   color: 'var(--yellow)' },
  automatedStepNode: { label: 'Automated Step Node', icon: Zap,           color: 'var(--mauve)' },
  endNode:           { label: 'End Node',            icon: Flag,          color: 'var(--red)' },
};

export default function NodeEditPanel() {
  const selectedNode    = useWorkflowStore((s) => s.selectedNode);
  const clearSelection  = useWorkflowStore((s) => s.clearSelection);
  const deleteNode      = useWorkflowStore((s) => s.deleteNode);
  const { automations, loading: loadingAutomations } = useAutomations();

  if (!selectedNode) return null;

  const meta = NODE_META[selectedNode.type] || {
    label: 'Node',
    icon: Zap,
    color: 'var(--text)',
  };
  const Icon = meta.icon;

  const renderForm = () => {
    const { id, type, data } = selectedNode;
    switch (type) {
      case 'startNode':
        return <StartNodeForm nodeId={id} data={data} />;
      case 'taskNode':
        return <TaskNodeForm nodeId={id} data={data} />;
      case 'approvalNode':
        return <ApprovalNodeForm nodeId={id} data={data} />;
      case 'automatedStepNode':
        return (
          <AutomatedStepNodeForm
            nodeId={id}
            data={data}
            automations={automations}
            loadingAutomations={loadingAutomations}
          />
        );
      case 'endNode':
        return <EndNodeForm nodeId={id} data={data} />;
      default:
        return (
          <div style={{ color: 'var(--subtext0)', fontSize: 13 }}>
            No form available for this node type.
          </div>
        );
    }
  };

  return (
    <aside className="node-edit-panel animate-slide-in-right">
      {/* ── Header ── */}
      <div className="nep-header">
        <div className="nep-header-left">
          <div
            className="nep-icon"
            style={{
              color: meta.color,
              background: `${meta.color}20`,
            }}
          >
            <Icon size={15} />
          </div>
          <div>
            <div className="nep-label">{meta.label}</div>
            <div className="nep-id">
              {selectedNode.id.length > 8
                ? `${selectedNode.id.slice(0, 8)}…`
                : selectedNode.id}
            </div>
          </div>
        </div>
        <button
          type="button"
          className="btn btn-ghost btn-icon btn-sm"
          onClick={clearSelection}
          title="Close"
          aria-label="Close panel"
        >
          <X size={15} />
        </button>
      </div>

      <div className="divider" style={{ margin: 0 }} />

      {/* ── Form body ── */}
      <div className="nep-body">{renderForm()}</div>

      {/* ── Footer: delete action ── */}
      <div className="nep-footer">
        <button
          type="button"
          className="btn btn-danger btn-sm"
          onClick={() => deleteNode(selectedNode.id)}
          title="Delete this node"
        >
          <Trash2 size={13} /> Delete Node
        </button>
      </div>
    </aside>
  );
}
