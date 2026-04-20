import { Play, Download, Upload, RotateCcw } from 'lucide-react';
import { useWorkflowStore } from '../../store/workflowStore';

interface Props { onRunSandbox: () => void; }

export function Toolbar({ onRunSandbox }: Props) {
  const nodes = useWorkflowStore(s => s.nodes);
  const edges = useWorkflowStore(s => s.edges);
  const clearWorkflow = useWorkflowStore(s => s.clearWorkflow);
  const importWorkflow = useWorkflowStore(s => s.importWorkflow);

  const exportWorkflow = () => {
    const data = JSON.stringify({ nodes, edges }, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'workflow.json'; a.click();
    URL.revokeObjectURL(url);
  };

  const importWorkflowFromFile = () => {
    const input = document.createElement('input');
    input.type = 'file'; input.accept = '.json';
    input.onchange = (e: Event) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const parsed = JSON.parse(ev.target?.result as string);
          if (parsed.nodes && parsed.edges) importWorkflow(parsed.nodes, parsed.edges);
          else alert('Invalid workflow JSON format.');
        } catch { alert('Could not parse JSON file.'); }
      };
      reader.readAsText(file);
    };
    input.click();
  };

  return (
    <div className="toolbar">
      <div className="toolbar-left">
        <div className="toolbar-title">⚡ HR Workflow Designer</div>
        <div className="toolbar-badge">{nodes.length} nodes · {edges.length} edges</div>
      </div>
      <div className="toolbar-actions">
        <button className="toolbar-btn" onClick={importWorkflowFromFile}><Upload size={14} /> Import</button>
        <button className="toolbar-btn" onClick={exportWorkflow} disabled={nodes.length === 0}><Download size={14} /> Export</button>
        <button className="toolbar-btn danger" onClick={() => { if (nodes.length === 0 || confirm('Clear entire workflow?')) clearWorkflow(); }}><RotateCcw size={14} /> Clear</button>
        <button className="toolbar-btn primary" onClick={onRunSandbox}><Play size={14} /> Test Workflow</button>
      </div>
    </div>
  );
}
