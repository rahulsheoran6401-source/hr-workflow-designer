import type {
  WorkflowNode,
  WorkflowEdge,
  ValidationResult,
  ValidationError,
  TaskNodeData,
  AutomatedNodeData
} from '../types';

/**
 * PRODUCTION-READY WORKFLOW VALIDATOR
 * Performs structural analysis, graph traversal, and logical consistency checks.
 */
export function validateWorkflow(
  nodes: WorkflowNode[],
  edges: WorkflowEdge[]
): ValidationResult {
  const errors: ValidationError[] = [];
  
  // 1. Categorize nodes using strict type checking
  const startNodes = nodes.filter((n) => n.type === 'startNode');
  const endNodes = nodes.filter((n) => n.type === 'endNode');
  const stepNodes = nodes.filter((n) => 
    n.type === 'taskNode' || 
    n.type === 'approvalNode' || 
    n.type === 'automatedNode'
  );

  // 2. Fundamental Structural Checks
  if (startNodes.length === 0) {
    errors.push({ message: 'Workflow missing a Start node.', severity: 'error' });
  } else if (startNodes.length > 1) {
    startNodes.forEach(n => errors.push({ nodeId: n.id, message: 'Only one Start node allowed.', severity: 'error' }));
  }

  if (stepNodes.length === 0) {
    errors.push({ message: 'Workflow requires at least one processing step (Task, Approval, or Automated).', severity: 'error' });
  }

  if (endNodes.length === 0) {
    errors.push({ message: 'Workflow requires at least one End node.', severity: 'error' });
  }

  // 3. Adjacency List for Graph Traversal
  const adj = new Map<string, string[]>();
  const reverseAdj = new Map<string, string[]>();
  
  edges.forEach(edge => {
    if (!adj.has(edge.source)) adj.set(edge.source, []);
    adj.get(edge.source)!.push(edge.target);
    
    if (!reverseAdj.has(edge.target)) reverseAdj.set(edge.target, []);
    reverseAdj.get(edge.target)!.push(edge.source);
  });

  // 4. Reachability Analysis (Start -> End)
  if (startNodes.length === 1) {
    const startNode = startNodes[0];
    const reachableFromStart = new Set<string>();
    const stack = [startNode.id];

    // DFS to find all nodes reachable from Start
    while (stack.length > 0) {
      const current = stack.pop()!;
      if (reachableFromStart.has(current)) continue;
      reachableFromStart.add(current);
      (adj.get(current) || []).forEach(neighbor => stack.push(neighbor));
    }

    // Identify disconnected nodes (not reachable from Start)
    nodes.forEach(node => {
      if (!reachableFromStart.has(node.id)) {
        errors.push({ 
          nodeId: node.id, 
          message: `Node "${getNodeLabel(node)}" is disconnected from the main workflow path.`, 
          severity: 'error' 
        });
      }
    });

    // Check if at least one End node is reachable
    const canReachEnd = endNodes.some(end => reachableFromStart.has(end.id));
    if (!canReachEnd && endNodes.length > 0) {
      errors.push({ 
        message: 'The workflow path never reaches an End node.', 
        severity: 'error' 
      });
    }
  }

  // 5. Cycle Detection (Infinite Loop Check)
  const hasCycle = (nodeId: string, visited: Set<string>, recursionStack: Set<string>): boolean => {
    visited.add(nodeId);
    recursionStack.add(nodeId);

    for (const neighbor of (adj.get(nodeId) || [])) {
      if (!visited.has(neighbor)) {
        if (hasCycle(neighbor, visited, recursionStack)) return true;
      } else if (recursionStack.has(neighbor)) {
        return true;
      }
    }

    recursionStack.delete(nodeId);
    return false;
  };

  const visited = new Set<string>();
  const recursionStack = new Set<string>();
  let loopDetected = false;

  for (const node of nodes) {
    if (!visited.has(node.id)) {
      if (hasCycle(node.id, visited, recursionStack)) {
        loopDetected = true;
        break;
      }
    }
  }

  if (loopDetected) {
    errors.push({ message: 'Infinite loop detected in workflow configuration.', severity: 'error' });
  }

  // 6. Node-Specific Connectivity
  nodes.forEach(node => {
    const outgoing = adj.get(node.id) || [];
    const incoming = reverseAdj.get(node.id) || [];

    if (node.type === 'startNode' && incoming.length > 0) {
      errors.push({ nodeId: node.id, message: 'Start node cannot have incoming edges.', severity: 'error' });
    }
    if (node.type === 'endNode' && outgoing.length > 0) {
      errors.push({ nodeId: node.id, message: 'End node cannot have outgoing edges.', severity: 'error' });
    }
    
    // Step nodes must have both in/out
    if (stepNodes.some(s => s.id === node.id)) {
      if (incoming.length === 0) errors.push({ nodeId: node.id, message: 'Step node missing incoming connection.', severity: 'error' });
      if (outgoing.length === 0) errors.push({ nodeId: node.id, message: 'Step node missing outgoing connection.', severity: 'error' });
    }
  });

  // 7. Data Consistency Checks
  nodes.forEach(node => {
    if (node.type === 'taskNode') {
      const data = node.data as unknown as TaskNodeData;
      if (!data.title?.trim()) errors.push({ nodeId: node.id, message: 'Task title is required.', severity: 'warning' });
    } else if (node.type === 'automatedNode') {
      const data = node.data as unknown as AutomatedNodeData;
      if (!data.selectedActionId) errors.push({ nodeId: node.id, message: 'No automation action selected.', severity: 'warning' });
    }
  });

  return {
    valid: errors.filter(e => e.severity === 'error').length === 0,
    errors
  };
}

function getNodeLabel(node: WorkflowNode): string {
  const data = node.data as any;
  return data?.title || data?.endMessage || node.type || 'Node';
}
