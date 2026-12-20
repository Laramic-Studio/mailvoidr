/** What each role may do, as the server enforces it. */
const ROLE_NOTES: Record<string, string> = {
  admin: 'Manages members, domains and billing, and edits everything.',
  developer: "Sends email and edits campaigns, templates and webhooks. Can't manage members, domains or billing.",
  billing_manager: 'Changes the plan and pays for it. Everything else is view only.',
  viewer: "View only. Can't send, edit or pay for anything.",
};

export const roleNote = (role: string): string | undefined => ROLE_NOTES[role];

const READ_ONLY = ['viewer', 'billing_manager'];

/** Whether a role may change things. Unknown until the workspace loads, so it starts as yes; the server has the last word. */
export const canEditAs = (role: string | null | undefined): boolean => !role || !READ_ONLY.includes(role);
