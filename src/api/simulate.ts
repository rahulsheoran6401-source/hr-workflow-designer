import { v4 as uuidv4 } from 'uuid';
import type {
  WorkflowNode,
  WorkflowEdge,
  SimulationResult,
  SimulationStep,
  NodeType,
} from '../types';
import { validateWorkflow } from '../utils/validators';
import { getNodeTitle } from '../utils/serializer';

function getActionDescription(node: WorkflowNode): string {
  const data = node.data as any;
  switch (node.type) {
    case 'startNode':
      return `Workflow initiated: "${data.title || 'Untitled'}"`;
    case 'taskNode':
      return `Action: Assign task "${data.title || 'Untitled'}" to ${data.assignee || 'unassigned'}`;
    case 'approvalNode':
      return `Action: Seek approval from ${data.approverRole || 'unassigned'}`;
    case 'automatedNode':
      return `Action: Trigger automated service "${data.selectedActionId || 'none'}"`;
    case 'endNode':
      return `Workflow completed: ${data.endMessage || 'Process finished'}`;
    default:
      return 'Processed node';
  }
}

function buildAdjacencyList(edges: WorkflowEdge[]): Map<string, string[]> {
  const adj = new Map<string, string[]>();
  for (const edge of edges) {
    if (!adj.has(edge.source)) adj.set(edge.source, []);
    adj.get(edge.source)!.push(edge.target);
  }
  return adj;
}

/**
 * PRODUCTION-READY SIMULATION ENGINE
 * Executes the workflow strictly from Start to End using iterative traversal.
 */
export async function simulateWorkflow(
  nodes: WorkflowNode[],
  edges: WorkflowEdge[]
): Promise<SimulationResult> {
  // 1. Initial Processing Delay
  await new Promise((r) => setTimeout(r, 800));

  // 2. Structural Validation Gate
  const validation = validateWorkflow(nodes, edges);
  if (!validation.valid) {
    return {
      success: false,
      steps: [],
      errors: validation.errors,
      summary: 'Simulation aborted: Fix structural errors before running.',
    };
  }

  const startNode = nodes.find((n) => n.type === 'startNode');
  if (!startNode) {
    return { success: false, steps: [], errors: [], summary: 'No start node found.' };
  }

  const adj = buildAdjacencyList(edges);
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  
  // 3. Execution Traversal
  const steps: SimulationStep[] = [];
  const visited = new Set<string>();
  let currentNodeId: string | null = startNode.id;
  let cycleDetected = false;

  while (currentNodeId) {
    if (visited.has(currentNodeId)) {
      cycleDetected = true;
      break;
    }

    const node = nodeMap.get(currentNodeId)!;
    visited.add(currentNodeId);
    
    // Add execution step
    steps.push({
      id: uuidv4(),
      nodeId: currentNodeId,
      nodeType: node.type as NodeType,
      nodeTitle: `Step ${steps.length + 1}: ${getNodeTitle(node)}`,
      action: getActionDescription(node),
      status: 'success',
      timestamp: new Date().toISOString(),
    });

    // Termination logic
    if (node.type === 'endNode') {
      break; 
    }

    // Move to next node (pick the first available connection)
    const currentNeighbors: string[] = adj.get(currentNodeId) || [];
    if (currentNeighbors.length > 0) {
      currentNodeId = currentNeighbors[0]; 
    } else {
      currentNodeId = null; // Stalled flow
    }
  }

  // 4. Result Finalization
  if (cycleDetected) {
    return {
      success: false,
      steps,
      errors: [{ message: 'Infinite loop detected during execution. Simulation halted.', severity: 'error' }],
      summary: 'Simulation failed: Infinite loop detected.',
    };
  }

  const endReached = steps.some(s => s.nodeType === 'endNode');

  if (!endReached) {
    return {
      success: false,
      steps,
      errors: [{ message: 'Workflow stalled: No connected path to an End node was found.', severity: 'error' }],
      summary: 'Simulation incomplete: Flow failed to reach an End node.',
    };
  }

  return {
    success: true,
    steps,
    errors: [],
    summary: `Workflow executed successfully from Start → End in ${steps.length} steps.`,
  };
}
