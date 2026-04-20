import React, { useCallback, useEffect } from 'react';
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  BackgroundVariant,
  SelectionMode,
  MarkerType,
} from 'reactflow';
import 'reactflow/dist/style.css';

import useWorkflowStore from '../../store/useWorkflowStore';
import { useDragDrop } from '../../hooks/useDragDrop';
import nodeTypes from '../nodes';
import './Canvas.css';

export default function Canvas() {
  const nodes = useWorkflowStore((s) => s.nodes);
  const edges = useWorkflowStore((s) => s.edges);
  const onNodesChange = useWorkflowStore((s) => s.onNodesChange);
  const onEdgesChange = useWorkflowStore((s) => s.onEdgesChange);
  const onConnect = useWorkflowStore((s) => s.onConnect);
  const selectNode = useWorkflowStore((s) => s.selectNode);
  const clearSelection = useWorkflowStore((s) => s.clearSelection);

  const { onDragOver, onDrop } = useDragDrop();

  // Open node edit panel when a node is clicked
  const onNodeClick = useCallback(
    (_event, node) => {
      selectNode(node);
    },
    [selectNode]
  );

  // Close panel when clicking empty canvas
  const onPaneClick = useCallback(() => {
    clearSelection();
  }, [clearSelection]);

  // Global keyboard shortcuts: Ctrl+Z undo, Ctrl+Y / Ctrl+Shift+Z redo
  useEffect(() => {
    const handleKeyboard = (e) => {
      // Don't intercept when typing in an input/textarea
      const tag = e.target.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        useWorkflowStore.getState().undo();
      }
      if (
        (e.ctrlKey || e.metaKey) &&
        (e.key === 'y' || (e.shiftKey && e.key === 'z'))
      ) {
        e.preventDefault();
        useWorkflowStore.getState().redo();
      }
    };
    window.addEventListener('keydown', handleKeyboard);
    return () => window.removeEventListener('keydown', handleKeyboard);
  }, []);

  return (
    <div className="canvas-wrapper">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        onNodeClick={onNodeClick}
        onPaneClick={onPaneClick}
        onDragOver={onDragOver}
        onDrop={onDrop}
        deleteKeyCode={['Delete', 'Backspace']}
        selectionMode={SelectionMode.Partial}
        fitView
        fitViewOptions={{ padding: 0.3 }}
        defaultEdgeOptions={{
          type: 'smoothstep',
          style: { stroke: '#585b70', strokeWidth: 2 },
          animated: false,
          markerEnd: {
            type: MarkerType.ArrowClosed,
            color: '#585b70',
          },
        }}
        connectionLineStyle={{
          stroke: '#6366f1',
          strokeWidth: 2,
          strokeDasharray: '5 3',
        }}
        proOptions={{ hideAttribution: true }}
      >
        <Background
          variant={BackgroundVariant.Dots}
          gap={20}
          size={1.5}
          color="#313244"
        />
        <Controls showInteractive />
        <MiniMap
          nodeStrokeWidth={3}
          nodeColor={(n) => {
            const map = {
              startNode: '#a6e3a1',
              taskNode: '#89b4fa',
              approvalNode: '#f9e2af',
              automatedStepNode: '#cba6f7',
              endNode: '#f38ba8',
            };
            return map[n.type] || '#585b70';
          }}
          maskColor="rgba(17,17,27,0.7)"
          position="bottom-right"
        />
      </ReactFlow>

      {/* Empty-state hint shown only when canvas has no nodes */}
      {nodes.length === 0 && (
        <div className="canvas-empty-hint">
          <div className="ceh-icon">🎨</div>
          <div className="ceh-title">Canvas is empty</div>
          <div className="ceh-sub">
            Drag node types from the sidebar to get started
          </div>
        </div>
      )}
    </div>
  );
}
