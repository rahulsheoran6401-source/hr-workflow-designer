import { useEffect, useState } from 'react';
import { X, Plus, Trash2, Settings2 } from 'lucide-react';
import { useWorkflowStore } from '../store/workflowStore';
import { getAutomations } from '../api/automations';
import type { 
  AutomationAction, 
  KeyValuePair, 
  WorkflowNodeData,
  StartNodeData,
  TaskNodeData,
  ApprovalNodeData,
  AutomatedNodeData,
  EndNodeData
} from '../types';

// ─── Shared Components ───────────────────────────────────────────────────────

const KeyValueEditor = ({ 
  label, 
  pairs, 
  onChange 
}: { 
  label: string, 
  pairs: KeyValuePair[], 
  onChange: (pairs: KeyValuePair[]) => void 
}) => {
  const add = () => onChange([...pairs, { key: '', value: '' }]);
  const remove = (index: number) => onChange(pairs.filter((_, i) => i !== index));
  const update = (index: number, field: 'key' | 'value', val: string) => {
    const newPairs = [...pairs];
    newPairs[index] = { ...newPairs[index], [field]: val };
    onChange(newPairs);
  };

  return (
    <div className="space-y-2 mt-4">
      <div className="flex justify-between items-center">
        <label className="text-xs font-bold text-gray-500 uppercase tracking-wider">{label}</label>
        <button onClick={add} className="p-1 text-blue-600 hover:bg-blue-50 rounded">
          <Plus size={14} />
        </button>
      </div>
      {pairs.map((pair, i) => (
        <div key={i} className="flex gap-2">
          <input 
            className="flex-1 text-xs border border-gray-200 rounded p-1.5 focus:ring-1 focus:ring-blue-500 outline-none"
            placeholder="Key"
            value={pair.key}
            onChange={(e) => update(i, 'key', e.target.value)}
          />
          <input 
            className="flex-1 text-xs border border-gray-200 rounded p-1.5 focus:ring-1 focus:ring-blue-500 outline-none"
            placeholder="Value"
            value={pair.value}
            onChange={(e) => update(i, 'value', e.target.value)}
          />
          <button onClick={() => remove(i)} className="p-1 text-red-400 hover:text-red-600">
            <Trash2 size={14} />
          </button>
        </div>
      ))}
    </div>
  );
};

// ─── Node Forms ─────────────────────────────────────────────────────────────

const StartNodeForm = ({ data, onChange }: { data: StartNodeData, onChange: (d: Partial<StartNodeData>) => void }) => (
  <div className="space-y-4">
    <div>
      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Workflow Title</label>
      <input 
        className="w-full text-sm border border-gray-200 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none"
        value={data.title}
        onChange={(e) => onChange({ title: e.target.value })}
      />
    </div>
    <KeyValueEditor label="Metadata" pairs={data.metadata || []} onChange={(m) => onChange({ metadata: m })} />
  </div>
);

const TaskNodeForm = ({ data, onChange }: { data: TaskNodeData, onChange: (d: Partial<TaskNodeData>) => void }) => (
  <div className="space-y-4">
    <div>
      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Task Title</label>
      <input 
        className="w-full text-sm border border-gray-200 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none"
        value={data.title}
        onChange={(e) => onChange({ title: e.target.value })}
      />
    </div>
    <div>
      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Description</label>
      <textarea 
        className="w-full text-sm border border-gray-200 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none h-20"
        value={data.description}
        onChange={(e) => onChange({ description: e.target.value })}
      />
    </div>
    <div className="grid grid-cols-2 gap-4">
      <div>
        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Assignee</label>
        <input 
          className="w-full text-sm border border-gray-200 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none"
          value={data.assignee}
          onChange={(e) => onChange({ assignee: e.target.value })}
        />
      </div>
      <div>
        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Due Date</label>
        <input 
          type="date"
          className="w-full text-sm border border-gray-200 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none"
          value={data.dueDate}
          onChange={(e) => onChange({ dueDate: e.target.value })}
        />
      </div>
    </div>
    <KeyValueEditor label="Custom Fields" pairs={data.customFields || []} onChange={(f) => onChange({ customFields: f })} />
  </div>
);

const ApprovalNodeForm = ({ data, onChange }: { data: ApprovalNodeData, onChange: (d: Partial<ApprovalNodeData>) => void }) => (
  <div className="space-y-4">
    <div>
      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Step Title</label>
      <input 
        className="w-full text-sm border border-gray-200 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none"
        value={data.title}
        onChange={(e) => onChange({ title: e.target.value })}
      />
    </div>
    <div>
      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Approver Role</label>
      <input 
        className="w-full text-sm border border-gray-200 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none"
        value={data.approverRole}
        onChange={(e) => onChange({ approverRole: e.target.value })}
        placeholder="e.g. HR Manager"
      />
    </div>
    <div>
      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Auto-Approve Threshold (Days)</label>
      <input 
        type="number"
        className="w-full text-sm border border-gray-200 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none"
        value={data.autoApproveThreshold}
        onChange={(e) => onChange({ autoApproveThreshold: parseInt(e.target.value) || 0 })}
      />
    </div>
  </div>
);

const AutomatedNodeForm = ({ data, onChange }: { data: AutomatedNodeData, onChange: (d: Partial<AutomatedNodeData>) => void }) => {
  const [actions, setActions] = useState<AutomationAction[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAutomations().then(res => {
      setActions(res);
      setLoading(false);
    });
  }, []);

  const selectedAction = actions.find(a => a.id === data.selectedActionId);

  const handleActionChange = (id: string) => {
    const action = actions.find(a => a.id === id);
    if (!action) return;
    
    // Reset param values when action changes
    const defaultParams: Record<string, any> = {};
    action.params.forEach(p => {
      if (p.type === 'boolean') defaultParams[p.name] = false;
      else if (p.type === 'number') defaultParams[p.name] = 0;
      else defaultParams[p.name] = '';
    });

    onChange({ selectedActionId: id, paramValues: defaultParams });
  };

  const updateParam = (name: string, value: any) => {
    onChange({
      paramValues: { ...data.paramValues, [name]: value }
    });
  };

  if (loading) return <div className="text-sm text-gray-500 italic">Loading actions...</div>;

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Step Title</label>
        <input 
          className="w-full text-sm border border-gray-200 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none"
          value={data.title}
          onChange={(e) => onChange({ title: e.target.value })}
        />
      </div>
      <div>
        <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">System Action</label>
        <select 
          className="w-full text-sm border border-gray-200 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none bg-white"
          value={data.selectedActionId}
          onChange={(e) => handleActionChange(e.target.value)}
        >
          <option value="">Select an action...</option>
          {actions.map(a => (
            <option key={a.id} value={a.id}>{a.label}</option>
          ))}
        </select>
      </div>

      {selectedAction && (
        <div className="p-3 bg-gray-50 rounded-lg border border-gray-200 space-y-3">
          <h4 className="text-[10px] font-bold text-gray-400 uppercase">Action Parameters</h4>
          {selectedAction.params.map(param => (
            <div key={param.name}>
              <label className="block text-xs font-medium text-gray-700 mb-1">{param.label}</label>
              
              {param.type === 'text' && (
                <input 
                  className="w-full text-sm border border-gray-300 rounded p-1.5 focus:ring-1 focus:ring-blue-500 outline-none bg-white"
                  value={data.paramValues[param.name] as string || ''}
                  onChange={(e) => updateParam(param.name, e.target.value)}
                />
              )}

              {param.type === 'number' && (
                <input 
                  type="number"
                  className="w-full text-sm border border-gray-300 rounded p-1.5 focus:ring-1 focus:ring-blue-500 outline-none bg-white"
                  value={data.paramValues[param.name] as number || 0}
                  onChange={(e) => updateParam(param.name, parseInt(e.target.value) || 0)}
                />
              )}

              {param.type === 'dropdown' && (
                <select 
                  className="w-full text-sm border border-gray-300 rounded p-1.5 focus:ring-1 focus:ring-blue-500 outline-none bg-white"
                  value={data.paramValues[param.name] as string || ''}
                  onChange={(e) => updateParam(param.name, e.target.value)}
                >
                  <option value="">Choose...</option>
                  {param.options?.map(opt => (
                    <option key={opt} value={opt}>{opt}</option>
                  ))}
                </select>
              )}

              {param.type === 'boolean' && (
                <label className="flex items-center gap-2 cursor-pointer">
                  <input 
                    type="checkbox"
                    className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-gray-300"
                    checked={data.paramValues[param.name] as boolean || false}
                    onChange={(e) => updateParam(param.name, e.target.checked)}
                  />
                  <span className="text-xs text-gray-600">Enabled</span>
                </label>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

const EndNodeForm = ({ data, onChange }: { data: EndNodeData, onChange: (d: Partial<EndNodeData>) => void }) => (
  <div className="space-y-4">
    <div>
      <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-1">Completion Message</label>
      <textarea 
        className="w-full text-sm border border-gray-200 rounded-lg p-2 focus:ring-2 focus:ring-blue-500 outline-none h-20"
        value={data.endMessage}
        onChange={(e) => onChange({ endMessage: e.target.value })}
      />
    </div>
    <div className="flex items-center gap-2">
      <input 
        type="checkbox"
        id="summary-flag"
        className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500 border-gray-300"
        checked={data.summaryFlag}
        onChange={(e) => onChange({ summaryFlag: e.target.checked })}
      />
      <label htmlFor="summary-flag" className="text-sm text-gray-700">Generate execution summary</label>
    </div>
  </div>
);

// ─── Main Panel ─────────────────────────────────────────────────────────────

export const ConfigPanel = () => {
  const selectedNodeId = useWorkflowStore((state) => state.selectedNodeId);
  const node = useWorkflowStore((state) => 
    state.nodes.find((n) => n.id === selectedNodeId)
  );
  const updateNodeData = useWorkflowStore((state) => state.updateNodeData);
  const deleteNode = useWorkflowStore((state) => state.deleteNode);
  const selectNode = useWorkflowStore((state) => state.selectNode);

  if (!node) {
    return (
      <aside className="w-80 bg-white border-l border-gray-200 flex items-center justify-center p-8 text-center">
        <div className="space-y-3">
          <div className="inline-flex p-3 bg-gray-50 text-gray-400 rounded-full">
            <Settings2 size={24} />
          </div>
          <p className="text-sm text-gray-500 italic">Select a node on the canvas to configure its properties.</p>
        </div>
      </aside>
    );
  }

  const handleDataChange = (newData: Partial<WorkflowNodeData>) => {
    updateNodeData(node.id, newData);
  };

  return (
    <aside className="w-80 bg-white border-l border-gray-200 flex flex-col h-full shadow-2xl z-10">
      <div className="p-4 border-b border-gray-100 flex items-center justify-between bg-gray-50/50">
        <h2 className="font-bold text-gray-900 flex items-center gap-2">
          Node Properties
        </h2>
        <button 
          onClick={() => selectNode(null)}
          className="p-1.5 hover:bg-white rounded-lg border border-transparent hover:border-gray-200 text-gray-400 hover:text-gray-600 transition-all"
        >
          <X size={18} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-5">
        {node.type === 'startNode' && <StartNodeForm data={node.data as StartNodeData} onChange={handleDataChange} />}
        {node.type === 'taskNode' && <TaskNodeForm data={node.data as TaskNodeData} onChange={handleDataChange} />}
        {node.type === 'approvalNode' && <ApprovalNodeForm data={node.data as ApprovalNodeData} onChange={handleDataChange} />}
        {node.type === 'automatedNode' && <AutomatedNodeForm data={node.data as AutomatedNodeData} onChange={handleDataChange} />}
        {node.type === 'endNode' && <EndNodeForm data={node.data as EndNodeData} onChange={handleDataChange} />}
      </div>

      <div className="p-4 border-t border-gray-100">
        <button 
          onClick={() => deleteNode(node.id)}
          className="w-full flex items-center justify-center gap-2 py-2 text-sm font-medium text-red-600 hover:bg-red-50 rounded-lg transition-colors border border-transparent hover:border-red-100"
        >
          <Trash2 size={16} />
          Delete Node
        </button>
      </div>
    </aside>
  );
};
