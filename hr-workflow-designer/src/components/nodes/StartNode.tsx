import { Handle, Position, type NodeProps } from '@xyflow/react';
import type { StartNodeData } from '../../types';
import { Play } from 'lucide-react';

export function StartNode({ data, selected }: NodeProps) {
  const d = data as unknown as StartNodeData;
  return (
    <div className={`workflow-node start-node ${selected ? 'selected' : ''}`}>
      <div className="node-header">
        <Play size={14} />
        <span className="node-type-label">START</span>
      </div>
      <div className="node-title">{d.label || 'Start'}</div>
      {d.metadata?.length > 0 && (
        <div className="node-meta">{d.metadata.length} metadata field{d.metadata.length !== 1 ? 's' : ''}</div>
      )}
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
}
