import type { ComponentType } from 'react';
import { BrokenArt, InboxArt, SearchArt, SendArt, WebhookArt } from './mail';
import { ActivityArt, ChartArt, DomainArt, DoorArt, PagesArt, TeamArt } from './workspace';

export type EmptyArtName =
  | 'send' | 'inbox' | 'search' | 'webhook' | 'broken'
  | 'door' | 'domain' | 'team' | 'chart' | 'pages' | 'activity';

/** The line drawings shown in empty states. They follow the theme's colours. */
export const EMPTY_ART: Record<EmptyArtName, ComponentType> = {
  send: SendArt,
  inbox: InboxArt,
  search: SearchArt,
  webhook: WebhookArt,
  broken: BrokenArt,
  door: DoorArt,
  domain: DomainArt,
  team: TeamArt,
  chart: ChartArt,
  pages: PagesArt,
  activity: ActivityArt,
};
