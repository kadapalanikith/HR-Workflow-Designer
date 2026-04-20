import React, { memo } from 'react';
import { Handle, Position } from 'reactflow';
import { ClipboardList, User, Calendar } from 'lucide-react';
import './nodes.css';

const TaskNode = memo(({ data, selected }) => (
  <div className={`node-wrapper node-task${selected ? ' selected' : ''}`}>
    <div className="node-header">
      <div className="node-icon">
        <ClipboardList size={14} />
      </div>
      <span className="node-title">{data.label || 'Task'}</span>
    </div>

    <div className="node-body">
      {data.description && (
        <div style={{ marginBottom: 6, lineHeight: 1.4 }}>
          {data.description.length > 60
            ? `${data.description.slice(0, 57)}…`
            : data.description}
        </div>
      )}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        {data.assignee && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <User size={10} style={{ color: 'var(--blue)' }} />
            <span>{data.assignee}</span>
          </div>
        )}
        {data.dueDate && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <Calendar size={10} style={{ color: 'var(--blue)' }} />
            <span>{data.dueDate}</span>
          </div>
        )}
      </div>
    </div>

    <Handle type="target" position={Position.Left}  style={{ color: 'var(--blue)' }} />
    <Handle type="source" position={Position.Right} style={{ color: 'var(--blue)' }} />
  </div>
));

TaskNode.displayName = 'TaskNode';
export default TaskNode;
