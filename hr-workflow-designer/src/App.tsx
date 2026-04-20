import { useCallback, useState } from 'react';
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  type Node,
  type NodeTypes,
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';

import { useWorkflowStore } from './store/workflowStore';
import { StartNode } from './components/nodes/StartNode';
import { TaskNode, ApprovalNode, AutomatedNode, EndNode } from './components/nodes/OtherNodes';
import { Sidebar } from './components/panels/Sidebar';
import { NodeFormPanel } from './components/forms/NodeFormPanel';
import { SandboxPanel } from './components/panels/SandboxPanel';
import { Toolbar } from './components/panels/Toolbar';
import type { NodeType, WorkflowNodeData } from './types';
import './App.css';

const nodeTypes: NodeTypes = {
  start: StartNode,
  task: TaskNode,
  approval: ApprovalNode,
  automated: AutomatedNode,
  end: EndNode,
};

const defaultData: Record<NodeType, WorkflowNodeData> = {
  start: { type: 'start', label: 'Start', metadata: [] },
  task: { type: 'task', label: 'New Task', description: '', assignee: '', dueDate: '', customFields: [] },
  approval: { type: 'approval', label: 'Approval', approverRole: 'Manager', autoApproveThreshold: 0 },
  automated: { type: 'automated', label: 'Automated Step', actionId: '', actionParams: {} },
  end: { type: 'end', label: 'End', endMessage: 'Workflow complete.', summaryFlag: false },
};

let idCounter = 1;

export default function App() {
  const [showSandbox, setShowSandbox] = useState(false);
  const nodes = useWorkflowStore(s => s.nodes);
  const edges = useWorkflowStore(s => s.edges);
  const onNodesChange = useWorkflowStore(s => s.onNodesChange);
  const onEdgesChange = useWorkflowStore(s => s.onEdgesChange);
  const onConnect = useWorkflowStore(s => s.onConnect);
  const addNode = useWorkflowStore(s => s.addNode);
  const setSelectedNode = useWorkflowStore(s => s.setSelectedNode);
  const importWorkflow = useWorkflowStore(s => s.importWorkflow);

  const onDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const nodeType = e.dataTransfer.getData('nodeType') as NodeType;
    if (!nodeType) return;
    const flowEl = document.querySelector('.react-flow') as HTMLElement;
    if (!flowEl) return;
    const rect = flowEl.getBoundingClientRect();
    const position = { x: e.clientX - rect.left - 75, y: e.clientY - rect.top - 40 };
    const newNode: Node<WorkflowNodeData> = {
      id: `node_${Date.now()}_${idCounter++}`,
      type: nodeType,
      position,
      data: { ...defaultData[nodeType] },
    };
    addNode(newNode);
    setSelectedNode(newNode.id);
  }, [addNode, setSelectedNode]);

  const onNodeClick = useCallback((_: React.MouseEvent, node: Node) => {
    setSelectedNode(node.id);
  }, [setSelectedNode]);

  const onPaneClick = useCallback(() => {
    setSelectedNode(null);
  }, [setSelectedNode]);

  return (
    <div className="app-root">
      <Toolbar onRunSandbox={() => setShowSandbox(true)} />
      <div className="app-body">
        <Sidebar onLoadTemplate={(n, e) => importWorkflow(n as any, e)} />
        <div className="canvas-wrapper" onDragOver={onDragOver} onDrop={onDrop}>
          <ReactFlow
            nodes={nodes}
            edges={edges}
            onNodesChange={onNodesChange}
            onEdgesChange={onEdgesChange}
            onConnect={onConnect}
            onNodeClick={onNodeClick}
            onPaneClick={onPaneClick}
            nodeTypes={nodeTypes}
            fitView
            deleteKeyCode="Delete"
          >
            <Background color="#2d2d3a" gap={20} size={1} />
            <Controls />
            <MiniMap
              nodeColor={n => {
                const colors: Record<string, string> = {
                  start: '#22c55e', task: '#6366f1', approval: '#f59e0b',
                  automated: '#ec4899', end: '#ef4444',
                };
                return colors[(n as any).type] || '#888';
              }}
              style={{ background: '#1a1a2e', border: '1px solid #2d2d3a' }}
            />
          </ReactFlow>
          {nodes.length === 0 && (
            <div className="canvas-empty">
              <div style={{ fontSize: 40 }}>🎨</div>
              <div className="canvas-empty-title">Canvas is empty</div>
              <div className="canvas-empty-sub">Drag nodes from the sidebar or load a template</div>
            </div>
          )}
        </div>
        <NodeFormPanel />
      </div>
      {showSandbox && <SandboxPanel onClose={() => setShowSandbox(false)} />}
    </div>
  );
}
