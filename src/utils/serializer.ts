import type { WorkflowNode, WorkflowEdge, WorkflowSchema } from '../types';

export function getNodeTitle(node: WorkflowNode): string {
  const data = node.data as any;
  if (data?.title) return data.title;
  if (data?.endMessage) return data.endMessage;
  return `${node.type} (untitled)`;
}

export function serializeWorkflow(
  nodes: WorkflowNode[],
  edges: WorkflowEdge[],
  name = 'My Workflow',
  description = ''
): WorkflowSchema {
  return {
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    metadata: { name, description },
    nodes,
    edges,
  };
}

export function deserializeWorkflow(schema: WorkflowSchema): {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
  metadata: WorkflowSchema['metadata'];
} {
  if (!schema.version || !schema.nodes || !schema.edges) {
    throw new Error('Invalid workflow schema: missing required fields.');
  }
  if (schema.version !== '1.0.0') {
    throw new Error(`Unsupported schema version: ${schema.version}`);
  }
  return {
    nodes: schema.nodes,
    edges: schema.edges,
    metadata: schema.metadata,
  };
}

export function exportWorkflowJSON(schema: WorkflowSchema): void {
  const json = JSON.stringify(schema, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `${schema.metadata.name.replace(/\s+/g, '_')}_workflow.json`;
  anchor.click();
  URL.revokeObjectURL(url);
}

export function importWorkflowJSON(): Promise<WorkflowSchema> {
  return new Promise((resolve, reject) => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = '.json';
    input.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return reject(new Error('No file selected'));
      const reader = new FileReader();
      reader.onload = (ev) => {
        try {
          const schema = JSON.parse(ev.target?.result as string) as WorkflowSchema;
          resolve(schema);
        } catch {
          reject(new Error('Invalid JSON file'));
        }
      };
      reader.readAsText(file);
    };
    input.click();
  });
}
