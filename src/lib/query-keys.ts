import type { DashboardDates, WebhookDeliveryFilters } from '@/types';

export const queryKeys = {
  health: ["health"] as const,
  status: ["status"] as const,
  sdks: ["sdks"] as const,
  reviews: ["reviews"] as const,
  blog: {
    all: ["blog"] as const,
    post: (slug: string) => ["blog", slug] as const,
  },
  me: ["auth", "me"] as const,
  onboarding: {
    status: ["onboarding", "status"] as const,
  },
  workspaces: {
    all: ["workspaces"] as const,
    invitation: (workspaceId: string) => ["invitations", workspaceId] as const,
  },
  invitationToken: (token: string) => ["invitations", "token", token] as const,
  invitations: {
    pending: ["invitations", "pending"] as const,
  },
  virtualEmails: {
    all: (search?: string) => ["virtual-emails", search ?? ""] as const,
    detail: (id: string) => ["virtual-emails", id] as const,
    messages: (inboxId: string, search?: string) =>
      ["virtual-emails", inboxId, "messages", "list", search ?? ""] as const,
    message: (inboxId: string, messageId: string) =>
      ["virtual-emails", inboxId, "messages", "detail", messageId] as const,
    messageRaw: (inboxId: string, messageId: string) =>
      ["virtual-emails", inboxId, "messages", "detail", messageId, "raw"] as const,
  },
  sandbox: {
    all: ['sandbox'] as const,
    messages: (search?: string, readFilter: 'all' | 'unread' | 'read' = 'all') =>
      ['sandbox', 'messages', search ?? '', readFilter] as const,
    message: (messageId: string) => ['sandbox', 'message', messageId] as const,
    messageRaw: (messageId: string) => ['sandbox', 'message', messageId, 'raw'] as const,
  },
  domains: {
    all: ['domains'] as const,
  },
  whitelistedIps: {
    all: ['whitelisted-ips'] as const,
  },
  apiKeys: {
    all: ['api-keys'] as const,
    list: (environment: 'live' | 'test') => ['api-keys', environment] as const,
  },
  smtpCredentials: {
    all: ['smtp-credentials'] as const,
    workspace: (workspaceId: string | null) => ['smtp-credentials', workspaceId] as const,
  },
  send: {
    history: ['send', 'history'] as const,
  },
  credits: {
    summary: ['credits', 'summary'] as const,
    transactions: ['credits', 'transactions'] as const,
  },
  settings: {
    all: (workspaceId?: string) => ['settings', workspaceId ?? ''] as const,
    twoFactor: ['settings', 'two-factor'] as const,
  },
  sends: {
    list: (filters: {
      status?: string | string[];
      search?: string;
      domain?: string;
      period?: string;
      from?: string;
      to?: string;
      page?: number;
    }) =>
      [
        'sends',
        'list',
        Array.isArray(filters.status)
          ? [...filters.status].sort().join(',')
          : (filters.status ?? 'all'),
        filters.search ?? '',
        filters.domain ?? 'all',
        filters.period ?? '',
        filters.page ?? 1,
      ] as const,
    detail: (id: string) => ['sends', 'detail', id] as const,
  },
  team: {
    members: (workspaceId: string) => ['team', workspaceId, 'members'] as const,
    invitations: (workspaceId: string) => ['team', workspaceId, 'invitations'] as const,
    activity: (workspaceId: string) => ['team', workspaceId, 'activity'] as const,
    auditLog: (workspaceId: string, category: string, page: number) =>
      ['team', workspaceId, 'audit-log', category, page] as const,
  },
  templates: {
    list: (search?: string) => ['templates', 'list', search ?? ''] as const,
    detail: (id: string) => ['templates', 'detail', id] as const,
  },
  templateMarketplace: {
    list: (search?: string, category?: string, page = 1) =>
      ['template-marketplace', 'list', search ?? '', category ?? '', page] as const,
    detail: (id: string) => ['template-marketplace', 'detail', id] as const,
  },
  webhooks: {
    all: ['webhooks'] as const,
    deliveries: (filters: WebhookDeliveryFilters) => ['webhooks', 'deliveries', filters] as const,
  },
  dashboard: {
    overviews: ['dashboard', 'overview'] as const,
    overview: (dates: DashboardDates) => ['dashboard', 'overview', dates] as const,
    activity: ['dashboard', 'activity'] as const,
  },
  analytics: {
    report: (name: string, dates: DashboardDates) => ['analytics', name, dates] as const,
  },
  notifications: {
    list: ['notifications', 'list'] as const,
    unreadCount: ['notifications', 'unread-count'] as const,
  },
  support: {
    lists: ['support', 'list'] as const,
    list: (page: number) => ['support', 'list', page] as const,
    ticket: (id: string) => ['support', 'ticket', id] as const,
  },
  search: {
    global: (query: string) => ['search', query] as const,
  },
  plans: {
    list: (currency: string, volume: number) =>
      ['plans', currency, volume] as const,
  },
  billing: {
    context: (workspaceId?: string) => ['billing', workspaceId ?? ''] as const,
  },
  newsletter: {
    settings: ['newsletter', 'settings'] as const,
    audiences: (search?: string) => ['newsletter', 'audiences', 'list', search ?? ''] as const,
    audience: (id: string) => ['newsletter', 'audiences', 'detail', id] as const,
    subscribers: (audienceId: string, filterKey: string) =>
      ['newsletter', 'audiences', audienceId, 'subscribers', filterKey] as const,
    subscriber: (audienceId: string, subscriberId: string) =>
      ['newsletter', 'subscribers', audienceId, subscriberId] as const,
    importJob: (id: string) => ['newsletter', 'imports', id] as const,
    forms: (audienceId?: string) => ['newsletter', 'forms', 'list', audienceId ?? ''] as const,
    form: (id: string) => ['newsletter', 'forms', 'detail', id] as const,
    campaigns: ['newsletter', 'campaigns', 'list'] as const,
    campaign: (id: string) => ['newsletter', 'campaigns', 'detail', id] as const,
    report: (id: string) => ['newsletter', 'campaigns', id, 'report'] as const,
    recipients: (id: string, status: string, page: number) =>
      ['newsletter', 'campaigns', id, 'recipients', status, page] as const,
  },
} as const;
