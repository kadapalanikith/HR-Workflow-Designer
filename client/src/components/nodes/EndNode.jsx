import React, { memo } from 'react';
import { Handle, Position } from 'reactflow';
import { Flag, FileText } from 'lucide-react';
import './nodes.css';

const EndNode = memo(({ data, selected }) => (
  <div className={`node-wrapper node-end${selected ? ' selected' : ''}`}>
    <div className="node-header">
      <div className="node-icon">
        <Flag size={14} fill="currentColor" />
      </div>
      <span className="node-title">{data.label || 'End'}</span>
    </div>

    <div className="node-body">
      {data.endMessage && (
        <div style={{ marginBottom: 6, lineHeight: 1.4 }}>
          {data.endMessage.length > 60
            ? `${data.endMessage.slice(0, 57)}…`
            : data.endMessage}
        </div>
      )}
      {data.summaryFlag && (
        <span
          className="node-pill"
          style={{ background: 'rgba(243,139,168,0.1)', color: 'var(--red)' }}
        >
          <FileText size={8} />
          Summary report
        </span>
      )}
    </div>

    {/* End nodes only have an incoming (target) connection */}
    <Handle type="target" position={Position.Left} style={{ color: 'var(--red)' }} />
  </div>
));

EndNode.displayName = 'EndNode';
export default EndNode;
