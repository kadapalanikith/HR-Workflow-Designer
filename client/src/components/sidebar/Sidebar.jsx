import React, { useState } from 'react';
import {
  Play,
  ClipboardList,
  CheckCircle,
  Zap,
  Flag,
  ChevronDown,
  ChevronRight,
  Info,
} from 'lucide-react';
import './Sidebar.css';

const NODE_TYPES = [
  {
    type: 'startNode',
    label: 'Start',
    icon: Play,
    color: 'var(--green)',
    bg: 'rgba(166,227,161,0.12)',
    description: 'Entry point of the workflow',
  },
  {
    type: 'taskNode',
    label: 'Task',
    icon: ClipboardList,
    color: 'var(--blue)',
    bg: 'rgba(137,180,250,0.12)',
    description: 'Human task — collect, review, etc.',
  },
  {
    type: 'approvalNode',
    label: 'Approval',
    icon: CheckCircle,
    color: 'var(--yellow)',
    bg: 'rgba(249,226,175,0.12)',
    description: 'Manager / HRBP approval gate',
  },
  {
    type: 'automatedStepNode',
    label: 'Automated Step',
    icon: Zap,
    color: 'var(--mauve)',
    bg: 'rgba(203,166,247,0.12)',
    description: 'System-triggered action',
  },
  {
    type: 'endNode',
    label: 'End',
    icon: Flag,
    color: 'var(--red)',
    bg: 'rgba(243,139,168,0.12)',
    description: 'Workflow completion',
  },
];

const TEMPLATES = [
  {
    name: 'Employee Onboarding',
    description: 'Start → Task → Approval → Automated → End',
    emoji: '🧑‍💼',
  },
  {
    name: 'Leave Approval',
    description: 'Start → Task → Approval → End',
    emoji: '📅',
  },
  {
    name: 'Document Verification',
    description: 'Start → Task → Automated → Approval → End',
    emoji: '📋',
  },
];

const TIPS = [
  '🖱️ Click a node to edit it',
  '🔗 Drag from handle to connect',
  '🗑️ Select + Delete key to remove',
  '💾 Save button to persist to DB',
  '↩️ Ctrl/Cmd+Z to undo',
  '📤 Export as JSON for sharing',
];

function DraggableNodeCard({ nodeType }) {
  const Icon = nodeType.icon;
  const [isDragging, setIsDragging] = useState(false);

  const onDragStart = (e) => {
    e.dataTransfer.setData('application/reactflow', nodeType.type);
    e.dataTransfer.effectAllowed = 'move';
    setIsDragging(true);
  };

  return (
    <div
      className={`sidebar-node-card${isDragging ? ' dragging' : ''}`}
      draggable
      onDragStart={onDragStart}
      onDragEnd={() => setIsDragging(false)}
      title={nodeType.description}
      role="button"
      aria-label={`Drag ${nodeType.label} node to canvas`}
    >
      <div
        className="snc-icon"
        style={{ color: nodeType.color, background: nodeType.bg }}
      >
        <Icon size={14} />
      </div>
      <div className="snc-content">
        <div className="snc-label">{nodeType.label}</div>
        <div className="snc-desc">{nodeType.description}</div>
      </div>
      <div className="snc-drag-hint" aria-hidden="true">⠿</div>
    </div>
  );
}

function CollapsibleSection({ title, children, defaultOpen = true }) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="sidebar-section">
      <button
        type="button"
        className="sidebar-section-header"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
      >
        <span>{title}</span>
        {open ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
      </button>
      {open && <div className="sidebar-section-body">{children}</div>}
    </div>
  );
}

export default function Sidebar() {
  return (
    <aside className="sidebar animate-slide-in-left" aria-label="Workflow builder sidebar">
      {/* ── Brand ── */}
      <div className="sidebar-brand">
        <div className="sidebar-brand-icon">
          <svg width="18" height="18" viewBox="0 0 32 32" fill="none" aria-hidden="true">
            <rect width="32" height="32" rx="8" fill="#6366f1" />
            <path
              d="M8 16h4l3-8 3 16 3-10 2 2h1"
              stroke="white"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>
        <div>
          <div className="sidebar-brand-name">HR Workflow</div>
          <div className="sidebar-brand-sub">Designer v1.0</div>
        </div>
      </div>

      <div className="divider" style={{ margin: '0 12px' }} />

      {/* ── Scrollable content ── */}
      <div className="sidebar-scroll">
        <CollapsibleSection title="Node Palette">
          <div className="sidebar-hint">
            <Info size={11} aria-hidden="true" /> Drag nodes onto the canvas
          </div>
          {NODE_TYPES.map((nt) => (
            <DraggableNodeCard key={nt.type} nodeType={nt} />
          ))}
        </CollapsibleSection>

        <CollapsibleSection title="Templates" defaultOpen={false}>
          {TEMPLATES.map((t) => (
            <div key={t.name} className="sidebar-template-card">
              <span className="sbt-emoji" aria-hidden="true">{t.emoji}</span>
              <div>
                <div className="sbt-name">{t.name}</div>
                <div className="sbt-desc">{t.description}</div>
              </div>
            </div>
          ))}
        </CollapsibleSection>

        <CollapsibleSection title="Tips" defaultOpen={false}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: '4px 0' }}>
            {TIPS.map((tip) => (
              <div
                key={tip}
                style={{ fontSize: 11.5, color: 'var(--subtext0)', lineHeight: 1.5 }}
              >
                {tip}
              </div>
            ))}
          </div>
        </CollapsibleSection>
      </div>
    </aside>
  );
}
