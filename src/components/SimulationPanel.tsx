import { Play, RotateCcw, ChevronRight, Terminal, CheckCircle2, AlertTriangle, XCircle } from 'lucide-react';
import { useWorkflowStore } from '../store/workflowStore';

export const SimulationPanel = () => {
  const { 
    runSimulation, 
    simulation, 
    isSimulating, 
    clearSimulation, 
    validationErrors,
    isValid 
  } = useWorkflowStore();

  const errorCount = validationErrors.filter(e => e.severity === 'error').length;
  const warningCount = validationErrors.filter(e => e.severity === 'warning').length;

  return (
    <aside className="h-64 bg-gray-900 border-t border-gray-800 flex flex-col shadow-2xl z-20">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-3 border-b border-gray-800 bg-black/20">
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-2">
            <Terminal size={18} className="text-blue-400" />
            <h2 className="text-sm font-bold text-gray-200 uppercase tracking-widest">Execution Console</h2>
          </div>
          
          <div className="flex items-center gap-4">
            <div className={`flex items-center gap-2 px-2 py-1 rounded text-[10px] font-bold uppercase ${errorCount > 0 ? 'bg-red-500/10 text-red-400' : 'bg-green-500/10 text-green-400'}`}>
              {errorCount > 0 ? <XCircle size={12} /> : <CheckCircle2 size={12} />}
              {errorCount} Errors
            </div>
            <div className={`flex items-center gap-2 px-2 py-1 rounded text-[10px] font-bold uppercase ${warningCount > 0 ? 'bg-amber-500/10 text-amber-400' : 'bg-gray-800 text-gray-500'}`}>
              <AlertTriangle size={12} />
              {warningCount} Warnings
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {simulation && (
            <button 
              onClick={clearSimulation}
              className="flex items-center gap-2 px-3 py-1.5 text-xs font-bold text-gray-400 hover:text-white transition-colors"
            >
              <RotateCcw size={14} />
              Reset
            </button>
          )}
          
          <button 
            onClick={runSimulation}
            disabled={!isValid || isSimulating}
            className={`
              flex items-center gap-2 px-6 py-1.5 rounded-lg text-sm font-black transition-all
              ${!isValid || isSimulating 
                ? 'bg-gray-800 text-gray-500 cursor-not-allowed' 
                : 'bg-blue-600 text-white hover:bg-blue-500 shadow-lg shadow-blue-900/20 active:scale-95'}
            `}
          >
            {isSimulating ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                Executing...
              </>
            ) : (
              <>
                <Play size={16} fill="currentColor" />
                Run Workflow
              </>
            )}
          </button>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden flex">
        {/* Logs */}
        <div className="flex-1 overflow-y-auto p-4 font-mono text-xs">
          {!simulation && !isSimulating && (
            <div className="h-full flex flex-col items-center justify-center text-gray-600 gap-2">
              <div className="p-3 bg-gray-800/30 rounded-full">
                <Terminal size={32} />
              </div>
              <p className="italic">
                {isValid 
                  ? 'Ready for simulation. Click "Run Workflow" to begin traversal.' 
                  : 'Workflow contains structural errors. Resolve issues to enable simulation.'}
              </p>
            </div>
          )}

          {isSimulating && (
            <div className="space-y-2">
              <div className="text-blue-400 animate-pulse">[SYSTEM] Initializing HR Workflow Engine...</div>
              <div className="text-gray-500 italic">Analyzing graph topology...</div>
            </div>
          )}

          {simulation && (
            <div className="space-y-1">
              <div className="text-gray-500 mb-4 pb-2 border-b border-gray-800 flex items-center justify-between">
                <span>[SESSION STARTED: {new Date().toLocaleTimeString()}]</span>
                <span className={simulation.success ? 'text-green-500' : 'text-red-500 font-bold'}>
                  {simulation.summary}
                </span>
              </div>
              
              {simulation.steps.map((step) => (
                <div key={step.id} className="flex gap-4 py-1.5 border-b border-gray-800/50 group hover:bg-white/5 transition-colors">
                  <span className="text-gray-600 w-24 shrink-0">[{new Date(step.timestamp).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}]</span>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className="text-blue-400 font-bold uppercase tracking-tighter">{step.nodeTitle}</span>
                      <ChevronRight size={12} className="text-gray-700" />
                      <span className="text-gray-300">{step.action}</span>
                    </div>
                  </div>
                  <span className="text-green-500 font-bold">COMPLETED</span>
                </div>
              ))}

              {simulation.errors.map((err, idx) => (
                <div key={idx} className="flex gap-4 py-2 text-red-400 bg-red-500/5 px-2 rounded mt-2">
                  <span className="font-bold">[ERROR]</span>
                  <span>{err.message}</span>
                </div>
              ))}
              
              {simulation.success && (
                <div className="mt-4 p-3 bg-green-500/10 border border-green-500/20 rounded-lg flex items-center gap-3">
                  <CheckCircle2 className="text-green-500" size={20} />
                  <div>
                    <p className="text-green-400 font-bold">Workflow Trace Successful</p>
                    <p className="text-green-600 text-[10px]">Deterministic path verified from Start to End.</p>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Validation Quickview */}
        {validationErrors.length > 0 && (
          <div className="w-80 border-l border-gray-800 bg-black/40 overflow-y-auto p-4">
            <h3 className="text-[10px] font-black text-gray-500 uppercase tracking-widest mb-3 flex items-center gap-2">
              <AlertTriangle size={12} />
              Validation Diagnostics
            </h3>
            <div className="space-y-2">
              {validationErrors.map((err, i) => (
                <div 
                  key={i} 
                  className={`p-2 rounded text-[11px] leading-snug border ${
                    err.severity === 'error' 
                      ? 'bg-red-500/5 border-red-500/20 text-red-400' 
                      : 'bg-amber-500/5 border-amber-500/20 text-amber-400'
                  }`}
                >
                  <div className="font-bold uppercase text-[9px] mb-1 opacity-70">
                    {err.nodeId ? `Node: ${err.nodeId.split('-')[0]}` : 'Global'}
                  </div>
                  {err.message}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </aside>
  );
};
