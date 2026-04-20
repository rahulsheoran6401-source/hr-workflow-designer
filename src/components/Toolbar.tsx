import { 
  Download, 
  Upload, 
  Trash2, 
  Workflow, 
  Share2,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { useWorkflowStore } from '../store/workflowStore';
import { serializeWorkflow, exportWorkflowJSON, importWorkflowJSON, deserializeWorkflow } from '../utils/serializer';

export const Toolbar = () => {
  const { nodes, edges, clearWorkflow, setWorkflow, isValid } = useWorkflowStore();
  
  const handleExport = () => {
    const schema = serializeWorkflow(nodes, edges);
    exportWorkflowJSON(schema);
  };

  const handleImport = async () => {
    try {
      const schema = await importWorkflowJSON();
      const { nodes: importedNodes, edges: importedEdges } = deserializeWorkflow(schema);
      setWorkflow(importedNodes, importedEdges);
    } catch (err: any) {
      alert(`Import failed: ${err.message}`);
    }
  };

  return (
    <header className="h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 z-30">
      <div className="flex items-center gap-3">
        <div className="bg-blue-600 p-2 rounded-lg text-white shadow-lg shadow-blue-200">
          <Workflow size={20} />
        </div>
        <div>
          <h1 className="text-sm font-black text-gray-900 tracking-tight leading-none uppercase">
            Workflow <span className="text-blue-600">Designer</span>
          </h1>
          <p className="text-[10px] text-gray-500 font-bold mt-1 uppercase tracking-wider">
            HR Module v1.0 • Production Ready
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <div className={`
          flex items-center gap-2 px-3 py-1.5 rounded-full border text-[11px] font-bold uppercase transition-all duration-500
          ${isValid 
            ? 'bg-green-50 border-green-100 text-green-600' 
            : 'bg-red-50 border-red-100 text-red-600'}
        `}>
          {isValid ? <CheckCircle size={14} /> : <AlertCircle size={14} />}
          {isValid ? 'Workflow Valid' : 'Structural Issues'}
        </div>

        <div className="w-px h-6 bg-gray-200 mx-2"></div>

        <button 
          onClick={handleImport}
          className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <Upload size={16} />
          Import
        </button>

        <button 
          onClick={handleExport}
          className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition-colors"
        >
          <Download size={16} />
          Export JSON
        </button>

        <button 
          onClick={clearWorkflow}
          className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
          title="Clear Canvas"
        >
          <Trash2 size={18} />
        </button>
        
        <button className="bg-gray-900 text-white px-4 py-1.5 rounded-lg text-sm font-bold ml-2 hover:bg-black transition-all flex items-center gap-2 shadow-md hover:shadow-lg">
          <Share2 size={16} />
          Publish
        </button>
      </div>
    </header>
  );
};
