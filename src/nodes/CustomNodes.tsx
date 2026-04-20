import { memo, useMemo } from 'react';
import { Handle, Position, type NodeProps } from '@xyflow/react';
import { AlertCircle, Play, CheckCircle2, UserCircle, Zap, Flag, Check } from 'lucide-react';
import { useWorkflowStore } from '../store/workflowStore';
import { useShallow } from 'zustand/react/shallow';
import type { 
  WorkflowNodeData, 
  StartNodeData, 
  TaskNodeData, 
  ApprovalNodeData, 
  AutomatedNodeData, 
  EndNodeData 
} from '../types';

// ─── Base Node Component ─────────────────────────────────────────────────────

const BaseNode = ({ 
  id, 
  selected, 
  data, 
  icon: Icon, 
  color, 
  children,
  type
}: { 
  id: string; 
  selected?: boolean; 
  data: WorkflowNodeData; 
  icon: any; 
  color: string;
  children?: React.ReactNode;
  type: string;
}) => {
  const nodeErrors = useWorkflowStore(
    useShallow((state) => state.validationErrors.filter((e) => e.nodeId === id))
  );
  
  const { hasError, hasWarning } = useMemo(() => ({
    hasError: nodeErrors.some(e => e.severity === 'error'),
    hasWarning: nodeErrors.some(e => e.severity === 'warning')
  }), [nodeErrors]);

  const nodeData = data as any;

  // Production Quality: Define border colors based on validation status
  const borderColor = useMemo(() => {
    if (selected) return 'border-blue-500 ring-2 ring-blue-100';
    if (hasError) return 'border-red-500 bg-red-50/30';
    if (hasWarning) return 'border-amber-400 bg-amber-50/30';
    return 'border-green-500 bg-green-50/10'; // Valid state
  }, [selected, hasError, hasWarning]);

  return (
    <div className={`
      relative px-4 py-3 min-w-[180px] bg-white border-2 rounded-xl shadow-sm transition-all duration-300
      ${borderColor}
    `}>
      <div className="flex items-center gap-3 mb-1">
        <div className={`p-1.5 rounded-lg ${color} text-white shadow-sm`}>
          <Icon size={16} />
        </div>
        <div className="flex-1">
          <p className="text-[10px] uppercase font-bold text-gray-400 tracking-wider">
            {type.replace('Node', '')}
          </p>
          <h3 className="text-sm font-semibold text-gray-800 truncate max-w-[120px]">
            {nodeData.title || nodeData.endMessage || 'Untitled'}
          </h3>
        </div>
        
        {hasError || hasWarning ? (
          <div className={`${hasError ? 'text-red-500' : 'text-amber-500'} animate-pulse`}>
            <AlertCircle size={16} />
          </div>
        ) : (
          <div className="text-green-500 opacity-60">
            <Check size={14} />
          </div>
        )}
      </div>

      {children}

      {/* Handles */}
      {type !== 'startNode' && (
        <Handle 
          type="target" 
          position={Position.Top} 
          className="!w-2 !h-2 !bg-gray-400 !border-2 !border-white" 
        />
      )}
      {type !== 'endNode' && (
        <Handle 
          type="source" 
          position={Position.Bottom} 
          className="!w-2 !h-2 !bg-gray-400 !border-2 !border-white" 
        />
      )}
    </div>
  );
};

// ─── Custom Node Components ─────────────────────────────────────────────────

export const StartNode = memo((props: NodeProps) => (
  <BaseNode {...props} data={props.data as unknown as StartNodeData} icon={Play} color="bg-green-500" type="startNode" />
));

export const TaskNode = memo((props: NodeProps) => (
  <BaseNode {...props} data={props.data as unknown as TaskNodeData} icon={UserCircle} color="bg-blue-500" type="taskNode">
    <div className="text-[10px] text-gray-500 truncate mt-1">
      Assignee: {(props.data as unknown as TaskNodeData).assignee || 'Unassigned'}
    </div>
  </BaseNode>
));

export const ApprovalNode = memo((props: NodeProps) => (
  <BaseNode {...props} data={props.data as unknown as ApprovalNodeData} icon={CheckCircle2} color="bg-purple-500" type="approvalNode">
    <div className="text-[10px] text-gray-500 truncate mt-1">
      Role: {(props.data as unknown as ApprovalNodeData).approverRole || 'Not set'}
    </div>
  </BaseNode>
));

export const AutomatedNode = memo((props: NodeProps) => (
  <BaseNode {...props} data={props.data as unknown as AutomatedNodeData} icon={Zap} color="bg-amber-500" type="automatedNode">
    <div className="text-[10px] text-gray-500 truncate mt-1 uppercase font-medium">
      Action: {(props.data as unknown as AutomatedNodeData).selectedActionId || 'None'}
    </div>
  </BaseNode>
));

export const EndNode = memo((props: NodeProps) => (
  <BaseNode {...props} data={props.data as unknown as EndNodeData} icon={Flag} color="bg-gray-800" type="endNode" />
));
