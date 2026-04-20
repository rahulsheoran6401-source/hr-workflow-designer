import { create } from 'zustand';
import {
  type Connection,
  type EdgeChange,
  type NodeChange,
  addEdge,
  applyNodeChanges,
  applyEdgeChanges,
} from '@xyflow/react';
import { v4 as uuidv4 } from 'uuid';
import type {
  WorkflowNode,
  WorkflowEdge,
  NodeType,
  SimulationResult,
  ValidationError,
  WorkflowNodeData,
} from '../types';
import { validateWorkflow } from '../utils/validators';
import { simulateWorkflow } from '../api/simulate';

interface WorkflowState {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  selectedNodeId: string | null;
  validationErrors: ValidationError[];
  simulation: SimulationResult | null;
  isSimulating: boolean;
  isValid: boolean;

  // Actions
  onNodesChange: (changes: NodeChange[]) => void;
  onEdgesChange: (changes: EdgeChange[]) => void;
  onConnect: (connection: Connection) => void;
  addNode: (type: NodeType, position: { x: number; y: number }) => void;
  deleteNode: (id: string) => void;
  selectNode: (id: string | null) => void;
  updateNodeData: (id: string, data: Partial<WorkflowNodeData>) => void;
  clearWorkflow: () => void;
  setWorkflow: (nodes: WorkflowNode[], edges: WorkflowEdge[]) => void;
  
  // Simulation & Validation
  runSimulation: () => Promise<void>;
  validate: () => void;
  clearSimulation: () => void;
}

const initialNodes: WorkflowNode[] = [
  {
    id: 'start-1',
    type: 'startNode',
    position: { x: 250, y: 50 },
    data: { type: 'startNode', title: 'Start Workflow', metadata: [] },
  },
];

const areErrorsEqual = (a: ValidationError[], b: ValidationError[]) => {
  if (a.length !== b.length) return false;
  return a.every((err, i) => 
    err.nodeId === b[i].nodeId && 
    err.message === b[i].message && 
    err.severity === b[i].severity
  );
};

export const useWorkflowStore = create<WorkflowState>((set, get) => ({
  nodes: initialNodes,
  edges: [],
  selectedNodeId: null,
  validationErrors: [],
  simulation: null,
  isSimulating: false,
  isValid: false,

  onNodesChange: (changes) => {
    const nextNodes = applyNodeChanges(changes, get().nodes as any) as any;
    set({ nodes: nextNodes });
    get().validate();
  },

  onEdgesChange: (changes) => {
    const nextEdges = applyEdgeChanges(changes, get().edges as any) as any;
    set({ edges: nextEdges });
    get().validate();
  },

  onConnect: (connection) => {
    const nextEdges = addEdge(connection, get().edges as any) as any;
    set({ edges: nextEdges });
    get().validate();
  },

  addNode: (type, position) => {
    const id = `${type}-${uuidv4().slice(0, 8)}`;
    let data: WorkflowNodeData;

    switch (type) {
      case 'startNode':
        data = { type: 'startNode', title: 'Start Workflow', metadata: [] };
        break;
      case 'taskNode':
        data = { type: 'taskNode', title: 'New Task', description: '', assignee: '', dueDate: '', customFields: [] };
        break;
      case 'approvalNode':
        data = { type: 'approvalNode', title: 'Approval Step', approverRole: '', autoApproveThreshold: 0 };
        break;
      case 'automatedNode':
        data = { type: 'automatedNode', title: 'Automated Step', selectedActionId: '', paramValues: {} };
        break;
      case 'endNode':
        data = { type: 'endNode', endMessage: 'Workflow Finished', summaryFlag: true };
        break;
      default:
        throw new Error('Invalid node type');
    }

    const newNode: WorkflowNode = { id, type, position, data };
    set({ nodes: [...get().nodes, newNode] });
    get().validate();
  },

  deleteNode: (id) => {
    set({
      nodes: get().nodes.filter((n) => n.id !== id),
      edges: get().edges.filter((e) => e.source !== id && e.target !== id),
      selectedNodeId: get().selectedNodeId === id ? null : get().selectedNodeId,
    });
    get().validate();
  },

  selectNode: (id) => {
    if (get().selectedNodeId === id) return;
    set({ selectedNodeId: id });
  },

  updateNodeData: (id, newData) => {
    set({
      nodes: get().nodes.map((n) =>
        n.id === id ? { ...n, data: { ...n.data, ...newData } as WorkflowNodeData } : n
      ),
    });
    get().validate();
  },

  clearWorkflow: () => {
    set({ nodes: [], edges: [], selectedNodeId: null, validationErrors: [], simulation: null, isValid: false });
  },

  setWorkflow: (nodes, edges) => {
    set({ nodes, edges, selectedNodeId: null });
    get().validate();
  },

  validate: () => {
    const { nodes, edges, validationErrors } = get();
    const result = validateWorkflow(nodes, edges);
    
    // Check if valid state or errors actually changed to prevent render loops
    const hasStatusChanged = get().isValid !== result.valid;
    const haveErrorsChanged = !areErrorsEqual(validationErrors, result.errors);

    if (hasStatusChanged || haveErrorsChanged) {
      set({ 
        validationErrors: result.errors, 
        isValid: result.valid 
      });
    }
  },

  runSimulation: async () => {
    const { nodes, edges, isValid } = get();
    if (!isValid) return;

    set({ isSimulating: true, simulation: null });
    
    try {
      const result = await simulateWorkflow(nodes, edges);
      set({ simulation: result });
    } catch (error) {
      console.error('Simulation failed', error);
    } finally {
      set({ isSimulating: false });
    }
  },

  clearSimulation: () => {
    set({ simulation: null });
  },
}));
