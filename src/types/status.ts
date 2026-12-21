export type ServiceHealth = 'operational' | 'degraded' | 'down' | 'unknown';

export type IncidentStatus = 'investigating' | 'identified' | 'monitoring' | 'resolved';

export interface StatusDay {
  date: string;
  status: ServiceHealth;
  /** Share of checks that passed that day, or null when nothing was checked. */
  uptime: number | null;
}

export interface StatusComponent {
  id: string;
  name: string;
  description: string;
  status: ServiceHealth;
  uptime: number | null;
  days: StatusDay[];
}

export interface StatusIncident {
  id: string;
  title: string;
  status: IncidentStatus;
  impact: 'minor' | 'major';
  components: string[];
  started_at: string;
  resolved_at: string | null;
  updates: { status: IncidentStatus; message: string; created_at: string }[];
}

export interface StatusReport {
  status: ServiceHealth;
  checked_at: string | null;
  components: StatusComponent[];
  active_incidents: StatusIncident[];
  past_incidents: StatusIncident[];
}
