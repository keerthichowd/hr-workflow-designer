import { useState } from 'react';
import { X, Play, CheckCircle, XCircle, Loader, AlertTriangle } from 'lucide-react';
import { simulateWorkflow } from '../../api/mockApi';
import { useWorkflowStore } from '../../store/workflowStore';
import type { SimulationStep, SimulationResult } from '../../types';

interface Props { onClose: () => void; }

const typeIcon: Record<string, string> = {
  start: '▶', task: '📋', approval: '✅', automated: '⚡', end: '🏁'
};

export function SandboxPanel({ onClose }: Props) {
  const nodes = useWorkflowStore(s => s.nodes);
  const edges = useWorkflowStore(s => s.edges);
  const [result, setResult] = useState<SimulationResult | null>(null);
  const [running, setRunning] = useState(false);
  const [activeStep, setActiveStep] = useState(-1);

  const run = async () => {
    setRunning(true);
    setResult(null);
    setActiveStep(-1);
    const res = await simulateWorkflow(nodes as any, edges);
    setResult(res);
    setRunning(false);
    if (res.success) {
      for (let i = 0; i < res.steps.length; i++) {
        setActiveStep(i);
        await new Promise(r => setTimeout(r, res.steps[i].duration));
      }
      setActiveStep(-1);
    }
  };

  const workflowJson = JSON.stringify({ nodes: nodes.map(n => ({ id: n.id, type: n.data.type, data: n.data })), edges }, null, 2);

  return (
    <div className="sandbox-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="sandbox-panel">
        <div className="sandbox-header">
          <div>
            <div className="sandbox-title">🧪 Workflow Sandbox</div>
            <div className="sandbox-subtitle">Simulate and validate your workflow</div>
          </div>
          <button className="icon-btn" onClick={onClose}><X size={16} /></button>
        </div>
        <div className="sandbox-body">
          <div className="sandbox-left">
            <div className="sandbox-section-label">WORKFLOW JSON</div>
            <pre className="json-preview">{workflowJson}</pre>
            <div className="sandbox-stats">
              <div className="stat-pill"><strong>{nodes.length}</strong> nodes</div>
              <div className="stat-pill"><strong>{edges.length}</strong> edges</div>
            </div>
            <button className="run-btn" onClick={run} disabled={running || nodes.length === 0}>
              {running ? <><Loader size={15} className="spin" /> Running...</> : <><Play size={15} /> Run Simulation</>}
            </button>
          </div>
          <div className="sandbox-right">
            <div className="sandbox-section-label">EXECUTION LOG</div>
            {!result && !running && (
              <div className="sandbox-empty">
                <div style={{ fontSize: 32 }}>🚀</div>
                <div>Click "Run Simulation" to test your workflow</div>
              </div>
            )}
            {running && (
              <div className="sandbox-empty">
                <Loader size={24} className="spin" style={{ color: '#6366f1' }} />
                <div style={{ marginTop: 8 }}>Simulating workflow...</div>
              </div>
            )}
            {result && (
              <>
                {result.errors.length > 0 && (
                  <div className="error-box">
                    <div className="error-box-title"><AlertTriangle size={14} /> Validation Errors</div>
                    {result.errors.map((e, i) => <div key={i} className="error-item">• {e}</div>)}
                  </div>
                )}
                {result.steps.map((step: SimulationStep, i: number) => (
                  <div key={step.nodeId} className={`log-step ${activeStep === i ? 'active' : ''} ${(activeStep > i || (activeStep === -1 && result.success)) ? 'done' : ''}`}>
                    <div className="log-step-icon">
                      {activeStep === i ? <Loader size={14} className="spin" /> :
                       (activeStep > i || (activeStep === -1 && result.success)) ? <CheckCircle size={14} color="#22c55e" /> :
                       <div className="step-num">{i + 1}</div>}
                    </div>
                    <div className="log-step-body">
                      <div className="log-step-header">
                        <span className="log-node-type">{typeIcon[step.nodeType]}</span>
                        <span className="log-node-label">{step.label}</span>
                        <span className="log-duration">{step.duration}ms</span>
                      </div>
                      <div className="log-step-msg">{step.message}</div>
                    </div>
                  </div>
                ))}
                {result.success && activeStep === -1 && (
                  <div className="success-banner"><CheckCircle size={16} /><span>Workflow simulation completed successfully!</span></div>
                )}
                {!result.success && (
                  <div className="error-banner"><XCircle size={16} /><span>Simulation failed — fix errors above and retry.</span></div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
