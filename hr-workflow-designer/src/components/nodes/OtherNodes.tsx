import { Handle, Position, type NodeProps } from '@xyflow/react';
import type { TaskNodeData, ApprovalNodeData, AutomatedNodeData, EndNodeData } from '../../types';
import { ClipboardList, CheckSquare, Zap, Flag } from 'lucide-react';

export function TaskNode({ data, selected }: NodeProps) {
  const d = data as unknown as TaskNodeData;
  return (
    <div className={`workflow-node task-node ${selected ? 'selected' : ''}`}>
      <Handle type="target" position={Position.Top} />
      <div className="node-header">
        <ClipboardList size={14} />
        <span className="node-type-label">TASK</span>
      </div>
      <div className="node-title">{d.label || 'Task'}</div>
      {d.assignee && <div className="node-meta">👤 {d.assignee}</div>}
      {d.dueDate && <div className="node-meta">📅 {d.dueDate}</div>}
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}

export function ApprovalNode({ data, selected }: NodeProps) {
  const d = data as unknown as ApprovalNodeData;
  return (
    <div className={`workflow-node approval-node ${selected ? 'selected' : ''}`}>
      <Handle type="target" position={Position.Top} />
      <div className="node-header">
        <CheckSquare size={14} />
        <span className="node-type-label">APPROVAL</span>
      </div>
      <div className="node-title">{d.label || 'Approval'}</div>
      {d.approverRole && <div className="node-meta">🏷 {d.approverRole}</div>}
      {d.autoApproveThreshold > 0 && (
        <div className="node-meta">⚡ Auto ≥ {d.autoApproveThreshold}%</div>
      )}
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}

export function AutomatedNode({ data, selected }: NodeProps) {
  const d = data as unknown as AutomatedNodeData;
  return (
    <div className={`workflow-node automated-node ${selected ? 'selected' : ''}`}>
      <Handle type="target" position={Position.Top} />
      <div className="node-header">
        <Zap size={14} />
        <span className="node-type-label">AUTOMATED</span>
      </div>
      <div className="node-title">{d.label || 'Automated Step'}</div>
      {d.actionId && <div className="node-meta">⚙️ {d.actionId}</div>}
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}

export function EndNode({ data, selected }: NodeProps) {
  const d = data as unknown as EndNodeData;
  return (
    <div className={`workflow-node end-node ${selected ? 'selected' : ''}`}>
      <Handle type="target" position={Position.Top} />
      <div className="node-header">
        <Flag size={14} />
        <span className="node-type-label">END</span>
      </div>
      <div className="node-title">{d.label || 'End'}</div>
      {d.endMessage && <div className="node-meta" style={{ fontSize: '10px', opacity: 0.8 }}>{d.endMessage.slice(0, 30)}{d.endMessage.length > 30 ? '…' : ''}</div>}
      {d.summaryFlag && <div className="node-meta">📄 Summary on</div>}
    </div>
  );
}
