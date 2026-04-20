import type { AutomationAction, SimulationResult, NodeType } from '../types';
import type { Node, Edge } from '@xyflow/react';

const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

export const automations: AutomationAction[] = [
  { id: 'send_email', label: 'Send Email', params: ['to', 'subject', 'body'] },
  { id: 'send_sms', label: 'Send SMS', params: ['phone', 'message'] },
  { id: 'generate_doc', label: 'Generate Document', params: ['template', 'recipient'] },
  { id: 'update_hrms', label: 'Update HRMS Record', params: ['employeeId', 'field', 'value'] },
  { id: 'notify_slack', label: 'Notify Slack Channel', params: ['channel', 'message'] },
  { id: 'create_ticket', label: 'Create IT Ticket', params: ['title', 'priority', 'assignee'] },
];

export async function getAutomations(): Promise<AutomationAction[]> {
  await delay(300);
  return automations;
}

export async function simulateWorkflow(nodes: Node[], edges: Edge[]): Promise<SimulationResult> {
  await delay(600);
  const errors: string[] = [];
  const startNodes = nodes.filter(n => (n.data as any).type === 'start');
  const endNodes = nodes.filter(n => (n.data as any).type === 'end');

  if (startNodes.length === 0) errors.push('Workflow must have a Start node.');
  if (startNodes.length > 1) errors.push('Workflow can only have one Start node.');
  if (endNodes.length === 0) errors.push('Workflow must have an End node.');
  if (nodes.length < 2) errors.push('Workflow must have at least 2 nodes.');

  const connectedIds = new Set<string>();
  edges.forEach(e => { connectedIds.add(e.source); connectedIds.add(e.target); });
  const disconnected = nodes.filter(n => !connectedIds.has(n.id) && nodes.length > 1);
  if (disconnected.length > 0) errors.push(`Disconnected nodes: ${disconnected.map(n => (n.data as any).label).join(', ')}`);

  if (detectCycle(nodes, edges)) errors.push('Workflow contains a cycle.');

  if (errors.length > 0) return { success: false, steps: [], errors };

  const sorted = topologicalSort(nodes, edges);
  const steps = sorted.map(node => {
    const d = node.data as any;
    const messages: Record<NodeType, string> = {
      start: 'Workflow triggered. Initializing context and loading metadata.',
      task: `Task assigned to "${d.assignee || 'Unassigned'}". Awaiting human action.`,
      approval: `Approval request sent to role: "${d.approverRole || 'Manager'}". Evaluating threshold.`,
      automated: `Executing automation: "${d.actionId || 'none'}". System action dispatched.`,
      end: `Workflow complete. ${d.summaryFlag ? 'Summary report generated.' : 'No summary report.'}`,
    };
    return { nodeId: node.id, nodeType: d.type as NodeType, label: d.label as string, status: 'success' as const, message: messages[d.type as NodeType], duration: Math.floor(Math.random() * 800) + 200 };
  });

  return { success: true, steps, errors: [] };
}

function detectCycle(nodes: Node[], edges: Edge[]): boolean {
  const adj = new Map<string, string[]>();
  nodes.forEach(n => adj.set(n.id, []));
  edges.forEach(e => adj.get(e.source)?.push(e.target));
  const visited = new Set<string>(), inStack = new Set<string>();
  function dfs(id: string): boolean {
    visited.add(id); inStack.add(id);
    for (const nb of adj.get(id) || []) { if (!visited.has(nb) && dfs(nb)) return true; if (inStack.has(nb)) return true; }
    inStack.delete(id); return false;
  }
  for (const n of nodes) { if (!visited.has(n.id) && dfs(n.id)) return true; }
  return false;
}

function topologicalSort(nodes: Node[], edges: Edge[]): Node[] {
  const inDegree = new Map<string, number>(), adj = new Map<string, string[]>();
  nodes.forEach(n => { inDegree.set(n.id, 0); adj.set(n.id, []); });
  edges.forEach(e => { adj.get(e.source)?.push(e.target); inDegree.set(e.target, (inDegree.get(e.target) || 0) + 1); });
  const queue = nodes.filter(n => inDegree.get(n.id) === 0), result: Node[] = [];
  while (queue.length) {
    const node = queue.shift()!; result.push(node);
    for (const nb of adj.get(node.id) || []) {
      inDegree.set(nb, (inDegree.get(nb) || 0) - 1);
      if (inDegree.get(nb) === 0) queue.push(nodes.find(n => n.id === nb)!);
    }
  }
  return result;
}
