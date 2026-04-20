import type { AutomationAction } from '../types';

// ─── Mock Automation Actions ──────────────────────────────────────────────────
const MOCK_AUTOMATIONS: AutomationAction[] = [
  {
    id: 'send_email',
    label: 'Send Email',
    params: [
      { name: 'to', label: 'Recipient Email', type: 'text' },
      { name: 'subject', label: 'Subject', type: 'text' },
      { name: 'priority', label: 'Priority', type: 'dropdown', options: ['low', 'normal', 'high'] },
      { name: 'sendImmediately', label: 'Send Immediately', type: 'boolean' },
    ],
  },
  {
    id: 'generate_doc',
    label: 'Generate Document',
    params: [
      { name: 'template', label: 'Document Template', type: 'dropdown', options: ['offer_letter', 'nda', 'onboarding_kit', 'appraisal_form'] },
      { name: 'recipient', label: 'Recipient Name', type: 'text' },
      { name: 'copies', label: 'Number of Copies', type: 'number' },
    ],
  },
  {
    id: 'notify_slack',
    label: 'Send Slack Notification',
    params: [
      { name: 'channel', label: 'Slack Channel', type: 'text' },
      { name: 'message', label: 'Message', type: 'text' },
      { name: 'mentionHere', label: 'Mention @here', type: 'boolean' },
    ],
  },
  {
    id: 'update_hris',
    label: 'Update HRIS Record',
    params: [
      { name: 'field', label: 'Field to Update', type: 'dropdown', options: ['status', 'department', 'role', 'salary_band'] },
      { name: 'value', label: 'New Value', type: 'text' },
    ],
  },
];

// Simulates async network call
export async function getAutomations(): Promise<AutomationAction[]> {
  await new Promise((r) => setTimeout(r, 300));
  return MOCK_AUTOMATIONS;
}

export function getAutomationById(id: string): AutomationAction | undefined {
  return MOCK_AUTOMATIONS.find((a) => a.id === id);
}
