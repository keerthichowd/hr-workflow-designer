import { create } from 'zustand';
import { addEdge, applyNodeChanges, applyEdgeChanges, type Node, type Edge, type NodeChange, type EdgeChange, type Connection } from '@xyflow/react';
import type { WorkflowNodeData } from '../types';

type WFNode = Node<WorkflowNodeData>;

interface WorkflowState {
  nodes: WFNode[];
  edges: Edge[];
  selectedNodeId: string | null;
  onNodesChange: (changes: NodeChange<WFNode>[]) => void;
  onEdgesChange: (changes: EdgeChange[]) => void;
  onConnect: (connection: Connection) => void;
  addNode: (node: WFNode) => void;
  updateNodeData: (id: string, data: Partial<WorkflowNodeData>) => void;
  deleteNode: (id: string) => void;
  setSelectedNode: (id: string | null) => void;
  importWorkflow: (nodes: WFNode[], edges: Edge[]) => void;
  clearWorkflow: () => void;
}

export const useWorkflowStore = create<WorkflowState>((set) => ({
  nodes: [], edges: [], selectedNodeId: null,
  onNodesChange: (changes) => set(s => ({ nodes: applyNodeChanges(changes, s.nodes) })),
  onEdgesChange: (changes) => set(s => ({ edges: applyEdgeChanges(changes, s.edges) })),
  onConnect: (connection) => set(s => ({ edges: addEdge({ ...connection, animated: true, style: { stroke: '#6366f1' } }, s.edges) })),
  addNode: (node) => set(s => ({ nodes: [...s.nodes, node] })),
  updateNodeData: (id, data) => set(s => ({ nodes: s.nodes.map(n => n.id === id ? { ...n, data: { ...n.data, ...data } as WorkflowNodeData } : n) })),
  deleteNode: (id) => set(s => ({ nodes: s.nodes.filter(n => n.id !== id), edges: s.edges.filter(e => e.source !== id && e.target !== id), selectedNodeId: s.selectedNodeId === id ? null : s.selectedNodeId })),
  setSelectedNode: (id) => set({ selectedNodeId: id }),
  importWorkflow: (nodes, edges) => set({ nodes, edges, selectedNodeId: null }),
  clearWorkflow: () => set({ nodes: [], edges: [], selectedNodeId: null }),
}));
