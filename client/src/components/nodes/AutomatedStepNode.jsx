import React, { memo } from 'react';
import { Handle, Position } from 'reactflow';
import { Zap } from 'lucide-react';
import './nodes.css';

const AutomatedStepNode = memo(({ data, selected }) => {
  const hasParams =
    data.actionParams && Object.keys(data.actionParams).length > 0;

  return (
    <div className={`node-wrapper node-automated${selected ? ' selected' : ''}`}>
      <div className="node-header">
        <div className="node-icon">
          <Zap size={14} />
        </div>
        <span className="node-title">{data.label || 'Automated Step'}</span>
      </div>

      <div className="node-body">
        {data.actionLabel ? (
          <span
            className="node-pill"
            style={{ background: 'rgba(203,166,247,0.1)', color: 'var(--mauve)' }}
          >
            <Zap size={8} fill="currentColor" />
            {data.actionLabel}
          </span>
        ) : (
          <span style={{ color: 'var(--overlay0)', fontStyle: 'italic' }}>
            No action selected
          </span>
        )}

        {hasParams && (
          <div style={{ marginTop: 5 }}>
            {Object.entries(data.actionParams)
              .filter(([, v]) => v)
              .slice(0, 2)
              .map(([k, v]) => (
                <div key={k} style={{ fontSize: 10.5 }}>
                  <strong style={{ color: 'var(--mauve)' }}>{k}</strong>:{' '}
                  {String(v).slice(0, 20)}
                </div>
              ))}
          </div>
        )}
      </div>

      <Handle type="target" position={Position.Left}  style={{ color: 'var(--mauve)' }} />
      <Handle type="source" position={Position.Right} style={{ color: 'var(--mauve)' }} />
    </div>
  );
});

AutomatedStepNode.displayName = 'AutomatedStepNode';
export default AutomatedStepNode;
