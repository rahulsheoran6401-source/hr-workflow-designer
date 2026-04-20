import { Play, UserCircle, CheckCircle2, Zap, Flag, GripVertical } from 'lucide-react';
import type { NodeType } from '../types';

interface DraggableItemProps {
  type: NodeType;
  label: string;
  icon: any;
  color: string;
  description: string;
}

const DraggableItem = ({ type, label, icon: Icon, color, description }: DraggableItemProps) => {
  const onDragStart = (event: React.DragEvent, nodeType: NodeType) => {
    event.dataTransfer.setData('application/reactflow', nodeType);
    event.dataTransfer.effectAllowed = 'move';
  };

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, type)}
      className="group flex items-start gap-3 p-3 bg-white border border-gray-200 rounded-xl cursor-grab active:cursor-grabbing hover:border-blue-300 hover:shadow-md transition-all mb-3"
    >
      <div className="mt-1 text-gray-400 group-hover:text-blue-400">
        <GripVertical size={16} />
      </div>
      <div className={`p-2 rounded-lg ${color} text-white shadow-sm`}>
        <Icon size={18} />
      </div>
      <div>
        <h4 className="text-sm font-semibold text-gray-800">{label}</h4>
        <p className="text-[11px] text-gray-500 leading-tight">{description}</p>
      </div>
    </div>
  );
};

export const Sidebar = () => {
  return (
    <aside className="w-72 bg-gray-50 border-r border-gray-200 flex flex-col h-full">
      <div className="p-6 border-b border-gray-200 bg-white">
        <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
          <span className="w-2 h-6 bg-blue-600 rounded-full"></span>
          Components
        </h2>
        <p className="text-xs text-gray-500 mt-1">Drag nodes onto the canvas to design your workflow</p>
      </div>
      
      <div className="flex-1 overflow-y-auto p-4">
        <div className="mb-6">
          <h3 className="text-[10px] uppercase font-bold text-gray-400 tracking-widest mb-4 px-2">Core Steps</h3>
          <DraggableItem 
            type="startNode" 
            label="Start Node" 
            icon={Play} 
            color="bg-green-500" 
            description="The entry point of your workflow."
          />
          <DraggableItem 
            type="endNode" 
            label="End Node" 
            icon={Flag} 
            color="bg-gray-800" 
            description="Terminates the workflow execution."
          />
        </div>

        <div>
          <h3 className="text-[10px] uppercase font-bold text-gray-400 tracking-widest mb-4 px-2">Interactions</h3>
          <DraggableItem 
            type="taskNode" 
            label="Task Node" 
            icon={UserCircle} 
            color="bg-blue-500" 
            description="Manual task assigned to a specific user."
          />
          <DraggableItem 
            type="approvalNode" 
            label="Approval Node" 
            icon={CheckCircle2} 
            color="bg-purple-500" 
            description="Decision point requiring human sign-off."
          />
          <DraggableItem 
            type="automatedNode" 
            label="Automated Step" 
            icon={Zap} 
            color="bg-amber-500" 
            description="System action triggered automatically."
          />
        </div>
      </div>

      <div className="p-4 border-t border-gray-200 bg-white">
        <div className="p-3 bg-blue-50 rounded-lg border border-blue-100">
          <p className="text-[11px] text-blue-700 font-bold">Pro Tip</p>
          <p className="text-[10px] text-blue-600 mt-1 leading-relaxed">Ensure every path leads to an End node to pass validation.</p>
        </div>
      </div>
    </aside>
  );
};
