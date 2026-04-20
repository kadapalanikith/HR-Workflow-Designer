import React, { memo } from 'react';
import { Handle, Position } from 'reactflow';
import { Play } from 'lucide-react';
import './nodes.css';

const StartNode = memo(({ data, selected }) => (
  <div className={`node-wrapper node-start${selected ? ' selected' : ''}`}>
    <div className="node-header">
      <div className="node-icon">
        <Play size={14} fill="currentColor" />
      </div>
      <span className="node-title">{data.label || 'Start'}</span>
    </div>

    {data.metaPairs && data.metaPairs.length > 0 && (
      <div className="node-body">
        {data.metaPairs.map((kv, i) => (
          <div key={i} style={{ fontSize: 10.5, color: 'var(--subtext0)' }}>
            <strong style={{ color: 'var(--green)' }}>{kv.key}</strong>
            {kv.value ? `: ${kv.value}` : ''}
          </div>
        ))}
      </div>
    )}

    {/* Start nodes only have an outgoing (source) connection */}
    <Handle type="source" position={Position.Right} style={{ color: 'var(--green)' }} />
  </div>
));

StartNode.displayName = 'StartNode';
export default StartNode;
