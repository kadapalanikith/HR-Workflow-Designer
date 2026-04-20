import React, { useState } from 'react';
import { ReactFlowProvider } from 'reactflow';
import Toolbar from '../components/toolbar/Toolbar';
import Sidebar from '../components/sidebar/Sidebar';
import Canvas from '../components/canvas/Canvas';
import NodeEditPanel from '../components/forms/NodeEditPanel';
import SimulationPanel from '../components/simulation/SimulationPanel';
import './WorkflowDesigner.css';

/**
 * WorkflowDesigner — top-level page component.
 * Layout: Sidebar | Canvas | NodeEditPanel (conditional)
 * Toolbar spans full top; SimulationPanel is a slide-over modal.
 */
export default function WorkflowDesigner() {
  const [simOpen, setSimOpen] = useState(false);

  return (
    <ReactFlowProvider>
      <div className="wd-root">
        {/* Top toolbar */}
        <Toolbar onOpenSimulation={() => setSimOpen(true)} />

        {/* Main content area */}
        <div className="wd-body">
          {/* Left sidebar */}
          <Sidebar />

          {/* Center canvas */}
          <Canvas />

          {/* Right: node edit panel (only when a node is selected) */}
          <NodeEditPanel />
        </div>

        {/* Simulation overlay panel */}
        <SimulationPanel isOpen={simOpen} onClose={() => setSimOpen(false)} />
      </div>
    </ReactFlowProvider>
  );
}
