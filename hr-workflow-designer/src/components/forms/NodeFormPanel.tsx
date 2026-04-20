import { useEffect, useState } from 'react';
import { Plus, Trash2, X } from 'lucide-react';
import type { StartNodeData, TaskNodeData, ApprovalNodeData, AutomatedNodeData, EndNodeData, KeyValue, AutomationAction } from '../../types';
import { getAutomations } from '../../api/mockApi';
import { useWorkflowStore } from '../../store/workflowStore';

function KVEditor({ pairs, onChange }: { pairs: KeyValue[]; onChange: (p: KeyValue[]) => void }) {
  const add = () => onChange([...pairs, { key: '', value: '' }]);
  const remove = (i: number) => onChange(pairs.filter((_, idx) => idx !== i));
  const update = (i: number, field: 'key' | 'value', val: string) =>
    onChange(pairs.map((p, idx) => idx === i ? { ...p, [field]: val } : p));
  return (
    <div className="kv-editor">
      {pairs.map((p, i) => (
        <div key={i} className="kv-row">
          <input className="form-input" placeholder="Key" value={p.key} onChange={e => update(i, 'key', e.target.value)} />
          <input className="form-input" placeholder="Value" value={p.value} onChange={e => update(i, 'value', e.target.value)} />
          <button className="icon-btn danger" onClick={() => remove(i)}><Trash2 size={13} /></button>
        </div>
      ))}
      <button className="btn-outline small" onClick={add}><Plus size={13} /> Add Field</button>
    </div>
  );
}

function StartForm({ nodeId, data }: { nodeId: string; data: StartNodeData }) {
  const update = useWorkflowStore(s => s.updateNodeData);
  return (
    <div className="form-section">
      <label className="form-label">Workflow Title *</label>
      <input className="form-input" value={data.label} placeholder="e.g. Employee Onboarding"
        onChange={e => update(nodeId, { label: e.target.value } as any)} />
      <label className="form-label" style={{ marginTop: 14 }}>Metadata</label>
      <KVEditor pairs={data.metadata || []} onChange={pairs => update(nodeId, { metadata: pairs } as any)} />
    </div>
  );
}

function TaskForm({ nodeId, data }: { nodeId: string; data: TaskNodeData }) {
  const update = useWorkflowStore(s => s.updateNodeData);
  return (
    <div className="form-section">
      <label className="form-label">Title *</label>
      <input className="form-input" value={data.label} placeholder="Task title"
        onChange={e => update(nodeId, { label: e.target.value } as any)} />
      <label className="form-label">Description</label>
      <textarea className="form-input" rows={3} value={data.description} placeholder="Describe what needs to be done..."
        onChange={e => update(nodeId, { description: e.target.value } as any)} />
      <label className="form-label">Assignee</label>
      <input className="form-input" value={data.assignee} placeholder="Name or role"
        onChange={e => update(nodeId, { assignee: e.target.value } as any)} />
      <label className="form-label">Due Date</label>
      <input className="form-input" type="date" value={data.dueDate}
        onChange={e => update(nodeId, { dueDate: e.target.value } as any)} />
      <label className="form-label" style={{ marginTop: 14 }}>Custom Fields</label>
      <KVEditor pairs={data.customFields || []} onChange={pairs => update(nodeId, { customFields: pairs } as any)} />
    </div>
  );
}

function ApprovalForm({ nodeId, data }: { nodeId: string; data: ApprovalNodeData }) {
  const update = useWorkflowStore(s => s.updateNodeData);
  const roles = ['Manager', 'HRBP', 'Director', 'VP', 'CEO', 'Legal'];
  return (
    <div className="form-section">
      <label className="form-label">Title *</label>
      <input className="form-input" value={data.label} placeholder="Approval step name"
        onChange={e => update(nodeId, { label: e.target.value } as any)} />
      <label className="form-label">Approver Role</label>
      <select className="form-input" value={data.approverRole}
        onChange={e => update(nodeId, { approverRole: e.target.value } as any)}>
        <option value="">Select role...</option>
        {roles.map(r => <option key={r} value={r}>{r}</option>)}
      </select>
      <label className="form-label">Auto-Approve Threshold (%)</label>
      <div className="threshold-row">
        <input type="range" min={0} max={100} value={data.autoApproveThreshold}
          onChange={e => update(nodeId, { autoApproveThreshold: Number(e.target.value) } as any)} />
        <span className="threshold-value">{data.autoApproveThreshold}%</span>
      </div>
      <div className="form-hint">
        {data.autoApproveThreshold === 0 ? 'Manual approval required.' : `Auto-approves when score ≥ ${data.autoApproveThreshold}%.`}
      </div>
    </div>
  );
}

function AutomatedForm({ nodeId, data }: { nodeId: string; data: AutomatedNodeData }) {
  const update = useWorkflowStore(s => s.updateNodeData);
  const [actions, setActions] = useState<AutomationAction[]>([]);
  const [loading, setLoading] = useState(true);
  const selectedAction = actions.find(a => a.id === data.actionId);

  useEffect(() => {
    getAutomations().then(a => { setActions(a); setLoading(false); });
  }, []);

  const handleActionChange = (id: string) => {
    const action = actions.find(a => a.id === id);
    const params: Record<string, string> = {};
    action?.params.forEach(p => { params[p] = ''; });
    update(nodeId, { actionId: id, actionParams: params } as any);
  };

  return (
    <div className="form-section">
      <label className="form-label">Title *</label>
      <input className="form-input" value={data.label} placeholder="Step name"
        onChange={e => update(nodeId, { label: e.target.value } as any)} />
      <label className="form-label">Action</label>
      {loading ? <div className="loading-pill">Loading actions...</div> : (
        <select className="form-input" value={data.actionId} onChange={e => handleActionChange(e.target.value)}>
          <option value="">Select action...</option>
          {actions.map(a => <option key={a.id} value={a.id}>{a.label}</option>)}
        </select>
      )}
      {selectedAction && selectedAction.params.length > 0 && (
        <>
          <label className="form-label" style={{ marginTop: 14 }}>Action Parameters</label>
          {selectedAction.params.map(param => (
            <div key={param}>
              <label className="form-label small">{param}</label>
              <input className="form-input" placeholder={`Enter ${param}...`}
                value={data.actionParams?.[param] || ''}
                onChange={e => update(nodeId, { actionParams: { ...data.actionParams, [param]: e.target.value } } as any)} />
            </div>
          ))}
        </>
      )}
    </div>
  );
}

function EndForm({ nodeId, data }: { nodeId: string; data: EndNodeData }) {
  const update = useWorkflowStore(s => s.updateNodeData);
  return (
    <div className="form-section">
      <label className="form-label">Title *</label>
      <input className="form-input" value={data.label} placeholder="End node title"
        onChange={e => update(nodeId, { label: e.target.value } as any)} />
      <label className="form-label">End Message</label>
      <textarea className="form-input" rows={3} value={data.endMessage} placeholder="Message shown when workflow completes..."
        onChange={e => update(nodeId, { endMessage: e.target.value } as any)} />
      <label className="form-label">Generate Summary Report</label>
      <button className={`toggle-btn ${data.summaryFlag ? 'active' : ''}`}
        onClick={() => update(nodeId, { summaryFlag: !data.summaryFlag } as any)}>
        {data.summaryFlag ? '✅ Enabled' : '⬜ Disabled'}
      </button>
    </div>
  );
}

export function NodeFormPanel() {
  const nodes = useWorkflowStore(s => s.nodes);
  const selectedNodeId = useWorkflowStore(s => s.selectedNodeId);
  const setSelectedNode = useWorkflowStore(s => s.setSelectedNode);
  const deleteNode = useWorkflowStore(s => s.deleteNode);

  const node = nodes.find(n => n.id === selectedNodeId);

  if (!node) return (
    <div className="form-panel empty">
      <div className="empty-form-msg">
        <div className="empty-icon">🖱️</div>
        <div>Select a node to configure it</div>
        <div style={{ fontSize: '12px', opacity: 0.5, marginTop: 4 }}>Or drag nodes from the sidebar</div>
      </div>
    </div>
  );

  const typeLabels: Record<string, string> = {
    start: '▶ Start Node', task: '📋 Task Node',
    approval: '✅ Approval Node', automated: '⚡ Automated Step', end: '🏁 End Node',
  };

  return (
    <div className="form-panel">
      <div className="form-panel-header">
        <div>
          <div className="form-panel-type">{typeLabels[node.data.type as string]}</div>
          <div className="form-panel-id">ID: {node.id}</div>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <button className="icon-btn danger" title="Delete node" onClick={() => deleteNode(node.id)}>
            <Trash2 size={14} />
          </button>
          <button className="icon-btn" title="Close panel" onClick={() => setSelectedNode(null)}>
            <X size={14} />
          </button>
        </div>
      </div>
      <div className="form-body">
        {node.data.type === 'start' && <StartForm nodeId={node.id} data={node.data as unknown as StartNodeData} />}
        {node.data.type === 'task' && <TaskForm nodeId={node.id} data={node.data as unknown as TaskNodeData} />}
        {node.data.type === 'approval' && <ApprovalForm nodeId={node.id} data={node.data as unknown as ApprovalNodeData} />}
        {node.data.type === 'automated' && <AutomatedForm nodeId={node.id} data={node.data as unknown as AutomatedNodeData} />}
        {node.data.type === 'end' && <EndForm nodeId={node.id} data={node.data as unknown as EndNodeData} />}
      </div>
    </div>
  );
}
