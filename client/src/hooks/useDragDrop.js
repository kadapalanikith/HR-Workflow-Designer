import { useCallback } from 'react';
import { useReactFlow } from 'reactflow';
import useWorkflowStore from '../store/useWorkflowStore';

/**
 * useDragDrop — handles dropping nodes from the sidebar onto the canvas.
 * Converts screen coordinates → React Flow canvas coordinates.
 */
export function useDragDrop() {
  const { screenToFlowPosition } = useReactFlow();
  const addNode = useWorkflowStore((s) => s.addNode);

  const onDragOver = useCallback((event) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event) => {
      event.preventDefault();
      const type = event.dataTransfer.getData('application/reactflow');
      if (!type) return;

      // Convert mouse position to flow canvas coordinates
      const position = screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      addNode(type, position);
    },
    [screenToFlowPosition, addNode]
  );

  return { onDragOver, onDrop };
}
