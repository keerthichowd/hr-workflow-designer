import type { NodeType } from '../../types';

const nodeTypes: { type: NodeType; label: string; icon: string; desc: string; color: string }[] = [
  { type: 'start', label: 'Start', icon: '▶', desc: 'Workflow entry point', color: '#22c55e' },
  { type: 'task', label: 'Task', icon: '📋', desc: 'Human task / action', color: '#6366f1' },
  { type: 'approval', label: 'Approval', icon: '✅', desc: 'Requires approval', color: '#f59e0b' },
  { type: 'automated', label: 'Automated', icon: '⚡', desc: 'System-triggered action', color: '#ec4899' },
  { type: 'end', label: 'End', icon: '🏁', desc: 'Workflow completion', color: '#ef4444' },
];

const templates = [
  {
    name: 'Employee Onboarding',
    icon: '👋',
    nodes: [
      { id: 'n1', type: 'start', data: { type: 'start', label: 'New Hire Onboarding', metadata: [{ key: 'department', value: 'Engineering' }] }, position: { x: 250, y: 50 } },
      { id: 'n2', type: 'task', data: { type: 'task', label: 'Collect Documents', description: 'Collect ID, offer letter, bank details', assignee: 'HR Team', dueDate: '', customFields: [] }, position: { x: 250, y: 190 } },
      { id: 'n3', type: 'approval', data: { type: 'approval', label: 'Manager Approval', approverRole: 'Manager', autoApproveThreshold: 0 }, position: { x: 250, y: 330 } },
      { id: 'n4', type: 'automated', data: { type: 'automated', label: 'Send Welcome Email', actionId: 'send_email', actionParams: { to: 'new_hire@company.com', subject: 'Welcome!', body: 'We are excited to have you.' } }, position: { x: 250, y: 470 } },
      { id: 'n5', type: 'end', data: { type: 'end', label: 'Onboarding Complete', endMessage: 'Employee successfully onboarded.', summaryFlag: true }, position: { x: 250, y: 610 } },
    ],
    edges: [
      { id: 'e1-2', source: 'n1', target: 'n2', animated: true, style: { stroke: '#6366f1' } },
      { id: 'e2-3', source: 'n2', target: 'n3', animated: true, style: { stroke: '#6366f1' } },
      { id: 'e3-4', source: 'n3', target: 'n4', animated: true, style: { stroke: '#6366f1' } },
      { id: 'e4-5', source: 'n4', target: 'n5', animated: true, style: { stroke: '#6366f1' } },
    ],
  },
  {
    name: 'Leave Approval',
    icon: '🏖️',
    nodes: [
      { id: 'n1', type: 'start', data: { type: 'start', label: 'Leave Request', metadata: [] }, position: { x: 250, y: 50 } },
      { id: 'n2', type: 'approval', data: { type: 'approval', label: 'Manager Review', approverRole: 'Manager', autoApproveThreshold: 50 }, position: { x: 250, y: 200 } },
      { id: 'n3', type: 'automated', data: { type: 'automated', label: 'Update HRMS', actionId: 'update_hrms', actionParams: { employeeId: '', field: 'leave_balance', value: '' } }, position: { x: 250, y: 350 } },
      { id: 'n4', type: 'end', data: { type: 'end', label: 'Leave Approved', endMessage: 'Leave has been approved and recorded.', summaryFlag: false }, position: { x: 250, y: 500 } },
    ],
    edges: [
      { id: 'e1-2', source: 'n1', target: 'n2', animated: true, style: { stroke: '#6366f1' } },
      { id: 'e2-3', source: 'n2', target: 'n3', animated: true, style: { stroke: '#6366f1' } },
      { id: 'e3-4', source: 'n3', target: 'n4', animated: true, style: { stroke: '#6366f1' } },
    ],
  },
];

interface SidebarProps {
  onLoadTemplate: (nodes: any[], edges: any[]) => void;
}

export function Sidebar({ onLoadTemplate }: SidebarProps) {
  const onDragStart = (e: React.DragEvent, nodeType: NodeType) => {
    e.dataTransfer.setData('nodeType', nodeType);
    e.dataTransfer.effectAllowed = 'move';
  };

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <div className="logo">
          <span className="logo-icon">⚡</span>
          <span className="logo-text">HR Flow</span>
        </div>
        <div className="logo-sub">Workflow Designer</div>
      </div>

      <div className="sidebar-section">
        <div className="sidebar-section-title">NODE PALETTE</div>
        <div className="sidebar-hint">Drag nodes onto the canvas</div>
        {nodeTypes.map(n => (
          <div
            key={n.type}
            className="node-palette-item"
            draggable
            onDragStart={e => onDragStart(e, n.type)}
            style={{ borderLeft: `3px solid ${n.color}` }}>
            <span className="palette-icon">{n.icon}</span>
            <div>
              <div className="palette-label">{n.label}</div>
              <div className="palette-desc">{n.desc}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="sidebar-section">
        <div className="sidebar-section-title">TEMPLATES</div>
        {templates.map(t => (
          <button key={t.name} className="template-btn" onClick={() => onLoadTemplate(t.nodes as any, t.edges as any)}>
            <span>{t.icon}</span>
            <span>{t.name}</span>
          </button>
        ))}
      </div>

      <div className="sidebar-footer">
        <div>Tredence Internship — 2025</div>
        <div style={{ fontSize: 10, marginTop: 2 }}>HR Workflow Designer</div>
      </div>
    </div>
  );
}
