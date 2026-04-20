import React, { useState } from 'react';
import useWorkflowStore from '../../store/useWorkflowStore';
import { Plus, Trash2 } from 'lucide-react';

/**
 * Reusable key-value pairs editor (used by Start + Task nodes).
 */
function KVEditor({ pairs = [], onChange }) {
  const add = () => onChange([...pairs, { key: '', value: '' }]);
  const remove = (i) => onChange(pairs.filter((_, idx) => idx !== i));
  const update = (i, field, val) => {
    const next = [...pairs];
    next[i] = { ...next[i], [field]: val };
    onChange(next);
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      {pairs.map((kv, i) => (
        <div key={i} style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
          <input
            className="form-input"
            placeholder="Key"
            value={kv.key}
            onChange={(e) => update(i, 'key', e.target.value)}
            style={{ flex: 1 }}
          />
          <input
            className="form-input"
            placeholder="Value"
            value={kv.value}
            onChange={(e) => update(i, 'value', e.target.value)}
            style={{ flex: 1.5 }}
          />
          <button
            type="button"
            className="btn btn-ghost btn-icon btn-sm"
            onClick={() => remove(i)}
            title="Remove"
          >
            <Trash2 size={12} style={{ color: 'var(--red)' }} />
          </button>
        </div>
      ))}
      <button
        type="button"
        className="btn btn-ghost btn-sm"
        style={{ alignSelf: 'flex-start' }}
        onClick={add}
      >
        <Plus size={12} /> Add pair
      </button>
    </div>
  );
}

// ─── Start Node Form ────────────────────────────────────────────
export function StartNodeForm({ nodeId, data }) {
  const updateNodeData = useWorkflowStore((s) => s.updateNodeData);
  const set = (field, val) => updateNodeData(nodeId, { [field]: val });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      <div className="form-group">
        <label className="form-label">Start Title *</label>
        <input
          className="form-input"
          value={data.label || ''}
          onChange={(e) => set('label', e.target.value)}
          placeholder="E.g. Onboarding Start"
        />
      </div>
      <div className="form-group">
        <label className="form-label">Metadata (Key-Value Pairs)</label>
        <KVEditor
          pairs={data.metaPairs || []}
          onChange={(v) => set('metaPairs', v)}
        />
      </div>
    </div>
  );
}

// ─── Task Node Form ─────────────────────────────────────────────
export function TaskNodeForm({ nodeId, data }) {
  const updateNodeData = useWorkflowStore((s) => s.updateNodeData);
  const [titleError, setTitleError] = useState('');
  const set = (field, val) => updateNodeData(nodeId, { [field]: val });

  const handleTitle = (e) => {
    const v = e.target.value;
    set('label', v);
    setTitleError(v.trim() ? '' : 'Title is required');
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className="form-group">
        <label className="form-label">Title *</label>
        <input
          className={`form-input${titleError ? ' error' : ''}`}
          value={data.label || ''}
          onChange={handleTitle}
          placeholder="E.g. Collect Documents"
        />
        {titleError && (
          <span style={{ fontSize: 11, color: 'var(--red)' }}>{titleError}</span>
        )}
      </div>
      <div className="form-group">
        <label className="form-label">Description</label>
        <textarea
          className="form-textarea"
          value={data.description || ''}
          onChange={(e) => set('description', e.target.value)}
          placeholder="What does this task involve?"
          rows={3}
        />
      </div>
      <div className="form-group">
        <label className="form-label">Assignee</label>
        <input
          className="form-input"
          value={data.assignee || ''}
          onChange={(e) => set('assignee', e.target.value)}
          placeholder="E.g. HR Manager"
        />
      </div>
      <div className="form-group">
        <label className="form-label">Due Date</label>
        <input
          type="date"
          className="form-input"
          value={data.dueDate || ''}
          onChange={(e) => set('dueDate', e.target.value)}
        />
      </div>
      <div className="form-group">
        <label className="form-label">Custom Fields</label>
        <KVEditor
          pairs={data.customFields || []}
          onChange={(v) => set('customFields', v)}
        />
      </div>
    </div>
  );
}

// ─── Approval Node Form ─────────────────────────────────────────
const APPROVER_ROLES = ['Manager', 'HRBP', 'Director', 'CEO', 'Recruiter', 'Custom'];

export function ApprovalNodeForm({ nodeId, data }) {
  const updateNodeData = useWorkflowStore((s) => s.updateNodeData);
  const set = (field, val) => updateNodeData(nodeId, { [field]: val });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className="form-group">
        <label className="form-label">Title</label>
        <input
          className="form-input"
          value={data.label || ''}
          onChange={(e) => set('label', e.target.value)}
          placeholder="E.g. Manager Approval"
        />
      </div>
      <div className="form-group">
        <label className="form-label">Approver Role</label>
        <select
          className="form-select"
          value={data.approverRole || ''}
          onChange={(e) => set('approverRole', e.target.value)}
        >
          <option value="">Select role…</option>
          {APPROVER_ROLES.map((r) => (
            <option key={r} value={r}>{r}</option>
          ))}
        </select>
      </div>
      {data.approverRole === 'Custom' && (
        <div className="form-group">
          <label className="form-label">Custom Role Name</label>
          <input
            className="form-input"
            value={data.customApproverRole || ''}
            onChange={(e) => set('customApproverRole', e.target.value)}
            placeholder="Enter role name…"
          />
        </div>
      )}
      <div className="form-group">
        <label className="form-label">Auto-Approve Threshold</label>
        <input
          type="number"
          className="form-input"
          min={0}
          value={data.autoApproveThreshold ?? 0}
          onChange={(e) => set('autoApproveThreshold', Number(e.target.value))}
          placeholder="0 = manual, >0 auto-approves"
        />
        <span style={{ fontSize: 11, color: 'var(--overlay1)' }}>
          Set &gt; 0 to auto-approve when threshold is met.
        </span>
      </div>
    </div>
  );
}

// ─── Automated Step Node Form ────────────────────────────────────
export function AutomatedStepNodeForm({ nodeId, data, automations, loadingAutomations }) {
  const updateNodeData = useWorkflowStore((s) => s.updateNodeData);
  const set = (field, val) => updateNodeData(nodeId, { [field]: val });

  // Find the currently selected automation definition
  const selectedAuto = automations.find((a) => a.id === data.actionId);

  const handleActionChange = (e) => {
    const auto = automations.find((a) => a.id === e.target.value);
    if (!auto) {
      updateNodeData(nodeId, { actionId: '', actionLabel: '', actionParams: {} });
      return;
    }
    // Reset params when action changes so stale keys are cleared
    const emptyParams = Object.fromEntries(auto.params.map((p) => [p, '']));
    updateNodeData(nodeId, {
      actionId: auto.id,
      actionLabel: auto.label,
      actionParams: emptyParams,
    });
  };

  const handleParamChange = (param, val) => {
    set('actionParams', { ...(data.actionParams || {}), [param]: val });
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className="form-group">
        <label className="form-label">Title</label>
        <input
          className="form-input"
          value={data.label || ''}
          onChange={(e) => set('label', e.target.value)}
          placeholder="E.g. Send Welcome Email"
        />
      </div>
      <div className="form-group">
        <label className="form-label">Action *</label>
        {loadingAutomations ? (
          <div style={{ color: 'var(--subtext0)', fontSize: 12 }}>Loading actions…</div>
        ) : (
          <select
            className="form-select"
            value={data.actionId || ''}
            onChange={handleActionChange}
          >
            <option value="">Select an action…</option>
            {automations.map((a) => (
              <option key={a.id} value={a.id}>{a.label}</option>
            ))}
          </select>
        )}
        {selectedAuto?.description && (
          <span style={{ fontSize: 11, color: 'var(--overlay1)' }}>
            {selectedAuto.description}
          </span>
        )}
      </div>

      {/* Dynamic parameter inputs — rendered for each param in the selected action */}
      {selectedAuto?.params?.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <label className="form-label">Action Parameters</label>
          {selectedAuto.params.map((param) => (
            <div className="form-group" key={param}>
              <label
                style={{
                  fontSize: 11,
                  color: 'var(--subtext1)',
                  fontWeight: 500,
                  textTransform: 'capitalize',
                }}
              >
                {param.replace(/_/g, ' ')}
              </label>
              <input
                className="form-input"
                value={data.actionParams?.[param] || ''}
                onChange={(e) => handleParamChange(param, e.target.value)}
                placeholder={`Enter ${param}…`}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

// ─── End Node Form ──────────────────────────────────────────────
export function EndNodeForm({ nodeId, data }) {
  const updateNodeData = useWorkflowStore((s) => s.updateNodeData);
  const set = (field, val) => updateNodeData(nodeId, { [field]: val });

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
      <div className="form-group">
        <label className="form-label">End Title</label>
        <input
          className="form-input"
          value={data.label || ''}
          onChange={(e) => set('label', e.target.value)}
          placeholder="E.g. Onboarding Complete"
        />
      </div>
      <div className="form-group">
        <label className="form-label">End Message</label>
        <textarea
          className="form-textarea"
          value={data.endMessage || ''}
          onChange={(e) => set('endMessage', e.target.value)}
          placeholder="Final message shown to participants…"
          rows={3}
        />
      </div>
      <div className="form-group">
        <label className="form-toggle">
          <input
            type="checkbox"
            checked={!!data.summaryFlag}
            onChange={(e) => set('summaryFlag', e.target.checked)}
          />
          <span style={{ fontSize: 13, color: 'var(--subtext1)' }}>
            Generate summary report
          </span>
        </label>
      </div>
    </div>
  );
}
