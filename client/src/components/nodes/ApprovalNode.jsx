import React, { memo } from 'react';
import { Handle, Position } from 'reactflow';
import { CheckCircle, Shield } from 'lucide-react';
import './nodes.css';

const ApprovalNode = memo(({ data, selected }) => (
  <div className={`node-wrapper node-approval${selected ? ' selected' : ''}`}>
    <div className="node-header">
      <div className="node-icon">
        <CheckCircle size={14} />
      </div>
      <span className="node-title">{data.label || 'Approval'}</span>
    </div>

    <div className="node-body">
      {data.approverRole && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginBottom: 4 }}>
          <Shield size={10} style={{ color: 'var(--yellow)' }} />
          <span>{data.approverRole}</span>
        </div>
      )}
      {data.autoApproveThreshold > 0 && (
        <span
          className="node-pill"
          style={{ background: 'rgba(249,226,175,0.1)', color: 'var(--yellow)' }}
        >
          Auto ≥ {data.autoApproveThreshold}
        </span>
      )}
    </div>

    <Handle type="target" position={Position.Left}  style={{ color: 'var(--yellow)' }} />
    <Handle type="source" position={Position.Right} style={{ color: 'var(--yellow)' }} />
  </div>
));

ApprovalNode.displayName = 'ApprovalNode';
export default ApprovalNode;
