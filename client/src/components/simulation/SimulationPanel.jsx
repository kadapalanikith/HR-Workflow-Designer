import React from 'react';
import useWorkflowStore from '../../store/useWorkflowStore';
import {
  X,
  Play,
  Flag,
  ClipboardList,
  CheckCircle,
  Zap,
  AlertTriangle,
  CheckCircle2,
  Clock,
  BarChart2,
  XCircle,
} from 'lucide-react';
import './SimulationPanel.css';

const NODE_ICONS = {
  startNode:         { icon: Play,         color: 'var(--green)' },
  taskNode:          { icon: ClipboardList, color: 'var(--blue)' },
  approvalNode:      { icon: CheckCircle,  color: 'var(--yellow)' },
  automatedStepNode: { icon: Zap,          color: 'var(--mauve)' },
  endNode:           { icon: Flag,         color: 'var(--red)' },
};

/** Map step.status → text colour */
const STATUS_COLOR = {
  started:   'var(--green)',
  completed: 'var(--teal)',
  finished:  'var(--red)',
};

// ── Step Card ───────────────────────────────────────────────────
function StepCard({ step, isLast }) {
  const nodeMeta = NODE_ICONS[step.nodeType] || { icon: Zap, color: 'var(--text)' };
  const NodeIcon = nodeMeta.icon;
  const isSolidFill =
    step.nodeType === 'startNode' || step.nodeType === 'endNode';

  return (
    <div className="step-card">
      {/* Timeline connector */}
      <div className="step-timeline">
        <div
          className="step-dot"
          style={{
            background: nodeMeta.color,
            boxShadow: `0 0 8px ${nodeMeta.color}60`,
          }}
        >
          <NodeIcon
            size={10}
            fill={isSolidFill ? 'currentColor' : 'none'}
            stroke={isSolidFill ? 'none' : 'currentColor'}
          />
        </div>
        {!isLast && <div className="step-line" />}
      </div>

      {/* Step content */}
      <div className="step-content">
        <div className="step-header">
          <span className="step-index">Step {step.stepIndex}</span>
          <span className="step-timestamp">
            <Clock size={9} />
            {new Date(step.timestamp).toLocaleTimeString()}
          </span>
          <span
            className="step-status-badge"
            style={{
              color: STATUS_COLOR[step.status] || 'var(--teal)',
            }}
          >
            {step.status}
          </span>
        </div>

        <div className="step-message">{step.message}</div>

        {step.detail && (
          <div className="step-detail">{step.detail}</div>
        )}

        {step.approved !== undefined && (
          <div className="step-meta">
            {step.approved ? (
              <span style={{ color: 'var(--green)' }}>✓ Approved automatically</span>
            ) : (
              <span style={{ color: 'var(--yellow)' }}>⏳ Awaiting manual approval</span>
            )}
          </div>
        )}

        {step.action && (
          <div className="step-meta">
            Action:{' '}
            <strong style={{ color: 'var(--mauve)' }}>{step.action}</strong>
            {step.params && Object.keys(step.params).length > 0 && (
              <span style={{ marginLeft: 6, color: 'var(--overlay1)' }}>
                (
                {Object.entries(step.params)
                  .map(([k, v]) => `${k}=${v || '…'}`)
                  .join(', ')}
                )
              </span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Summary Bar ─────────────────────────────────────────────────
function SummaryBar({ summary }) {
  return (
    <div className="sim-summary">
      <div className="sum-item">
        <BarChart2 size={13} style={{ color: 'var(--blue)' }} />
        <span>{summary.totalSteps} steps</span>
      </div>
      <div className="sum-item">
        <ClipboardList size={13} style={{ color: 'var(--blue)' }} />
        <span>{summary.taskCount} tasks</span>
      </div>
      <div className="sum-item">
        <CheckCircle size={13} style={{ color: 'var(--yellow)' }} />
        <span>{summary.approvalCount} approvals</span>
      </div>
      <div className="sum-item">
        <Zap size={13} style={{ color: 'var(--mauve)' }} />
        <span>{summary.automatedCount} automated</span>
      </div>
    </div>
  );
}

// ── Main Panel ──────────────────────────────────────────────────
export default function SimulationPanel({ isOpen, onClose }) {
  const simulationResult = useWorkflowStore((s) => s.simulationResult);
  const isSimulating     = useWorkflowStore((s) => s.isSimulating);

  if (!isOpen) return null;

  return (
    <div
      className="sim-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Workflow simulation panel"
      onClick={(e) => e.target === e.currentTarget && onClose()}
    >
      <div className="sim-panel animate-slide-in-right">
        {/* ── Header ── */}
        <div className="sim-header">
          <div className="sim-header-left">
            <div className="sim-header-icon">
              <Play
                size={15}
                fill="currentColor"
                style={{ color: 'var(--accent)' }}
              />
            </div>
            <div>
              <div className="sim-title">Workflow Simulation</div>
              <div className="sim-subtitle">Step-by-step execution log</div>
            </div>
          </div>
          <button
            type="button"
            className="btn btn-ghost btn-icon btn-sm"
            onClick={onClose}
            aria-label="Close simulation panel"
          >
            <X size={16} />
          </button>
        </div>

        <div className="divider" style={{ margin: 0 }} />

        {/* ── Body ── */}
        <div className="sim-body">
          {/* Loading state */}
          {isSimulating && (
            <div className="sim-loading">
              <div
                style={{ fontSize: 24, animation: 'spin 1s linear infinite' }}
              >
                ⟳
              </div>
              <span>Running simulation…</span>
            </div>
          )}

          {/* Empty / not-yet-run state */}
          {!isSimulating && !simulationResult && (
            <div className="sim-empty">
              <Play size={32} style={{ color: 'var(--surface2)' }} />
              <p>
                Click <strong>Simulate</strong> in the toolbar to run the
                workflow.
              </p>
            </div>
          )}

          {/* Results */}
          {!isSimulating && simulationResult && (
            <>
              {/* Validation errors */}
              {!simulationResult.success &&
                simulationResult.errors.length > 0 && (
                  <div className="sim-errors">
                    <div className="sim-errors-header">
                      <XCircle size={14} style={{ color: 'var(--red)' }} />
                      <span>Validation Errors</span>
                    </div>
                    {simulationResult.errors.map((err, i) => (
                      <div key={i} className="sim-error-item">
                        <AlertTriangle
                          size={11}
                          style={{ color: 'var(--red)', flexShrink: 0 }}
                        />
                        {err}
                      </div>
                    ))}
                  </div>
                )}

              {/* Success banner */}
              {simulationResult.success && (
                <div className="sim-success-banner">
                  <CheckCircle2
                    size={14}
                    style={{ color: 'var(--green)' }}
                  />
                  <span>Simulation completed successfully</span>
                  <span
                    style={{
                      marginLeft: 'auto',
                      fontSize: 11,
                      color: 'var(--overlay1)',
                    }}
                  >
                    {simulationResult.summary?.executedAt
                      ? new Date(
                          simulationResult.summary.executedAt
                        ).toLocaleTimeString()
                      : ''}
                  </span>
                </div>
              )}

              {/* Summary bar */}
              {simulationResult.success && simulationResult.summary && (
                <SummaryBar summary={simulationResult.summary} />
              )}

              {/* Execution trace */}
              {simulationResult.steps.length > 0 && (
                <div className="sim-steps">
                  <div className="sim-steps-label">Execution Trace</div>
                  {simulationResult.steps.map((step, i) => (
                    <StepCard
                      key={step.nodeId}
                      step={step}
                      isLast={i === simulationResult.steps.length - 1}
                    />
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
