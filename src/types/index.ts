import type { Node } from '@xyflow/react';

// ─── Node Type Identifiers ───────────────────────────────────────────────────
export type NodeType =
  | 'startNode'
  | 'taskNode'
  | 'approvalNode'
  | 'automatedNode'
  | 'endNode';

// ─── Per-Node Data Shapes ────────────────────────────────────────────────────
export interface KeyValuePair {
  key: string;
  value: string;
}

export type StartNodeData = {
  type: 'startNode';
  title: string;
  metadata: KeyValuePair[];
};

export type TaskNodeData = {
  type: 'taskNode';
  title: string;
  description: string;
  assignee: string;
  dueDate: string;
  customFields: KeyValuePair[];
};

export type ApprovalNodeData = {
  type: 'approvalNode';
  title: string;
  approverRole: string;
  autoApproveThreshold: number;
};

export type AutomationParamType = 'text' | 'number' | 'dropdown' | 'boolean';

export interface AutomationParam {
  name: string;
  label: string;
  type: AutomationParamType;
  options?: string[]; // for dropdown
}

export interface AutomationAction {
  id: string;
  label: string;
  params: AutomationParam[];
}

export type AutomatedNodeData = {
  type: 'automatedNode';
  title: string;
  selectedActionId: string;
  paramValues: Record<string, string | number | boolean>;
};

export type EndNodeData = {
  type: 'endNode';
  endMessage: string;
  summaryFlag: boolean;
};

export type WorkflowNodeData = (
  | StartNodeData
  | TaskNodeData
  | ApprovalNodeData
  | AutomatedNodeData
  | EndNodeData
) & Record<string, unknown>;

// ─── React Flow Node ─────────────────────────────────────────────────────────
export type WorkflowNode = Node<WorkflowNodeData>;

// ─── React Flow Edge ─────────────────────────────────────────────────────────
export interface WorkflowEdge {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string | null;
  targetHandle?: string | null;
  animated?: boolean;
}

// ─── Validation ──────────────────────────────────────────────────────────────
export type ValidationSeverity = 'error' | 'warning';

export interface ValidationError {
  nodeId?: string;
  message: string;
  severity: ValidationSeverity;
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
}

// ─── Simulation ──────────────────────────────────────────────────────────────
export type SimulationStepStatus = 'success' | 'error' | 'warning';

export interface SimulationStep {
  id: string;
  nodeId: string;
  nodeType: NodeType;
  nodeTitle: string;
  action: string;
  status: SimulationStepStatus;
  timestamp: string;
}

export interface SimulationResult {
  success: boolean;
  steps: SimulationStep[];
  errors: ValidationError[];
  summary: string;
}

// ─── Serialization ───────────────────────────────────────────────────────────
export interface WorkflowSchema {
  version: string;
  timestamp: string;
  metadata: {
    name: string;
    description: string;
  };
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
}

// ─── Node Palette Item ───────────────────────────────────────────────────────
export interface NodePaletteItem {
  type: NodeType;
  label: string;
  description: string;
  color: string;
  icon: string;
}
