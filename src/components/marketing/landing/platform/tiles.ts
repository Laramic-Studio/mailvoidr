import { BarChart3, BellRing, Globe, Inbox, UserRoundPlus, type LucideIcon } from "lucide-react";
import type { ComponentType } from "react";
import { DomainArt } from "./DomainArt";
import { InboxesArt } from "./InboxesArt";
import { ReportArt } from "./ReportArt";
import { SignupArt } from "./SignupArt";
import { UpdatesArt } from "./UpdatesArt";

export type Tile = {
  title: string;
  body: string;
  icon: LucideIcon;
  /** Set when the free plan does not include it. */
  plan?: string;
  wide?: boolean;
  Art: ComponentType<{ on: boolean }>;
};

export const TILES: Tile[] = [
  { title: "Send from your own name", body: "Copy three records into your domain settings. From then on, people see your address and not ours.", icon: Globe, wide: true, Art: DomainArt },
  { title: "Sign-up forms", body: "Put a form on your site or share its link. New people confirm, then join your list.", icon: UserRoundPlus, wide: true, Art: SignupArt },
  { title: "Throwaway inboxes", body: "Test your own sign-ups and resets without using a real address.", icon: Inbox, Art: InboxesArt },
  { title: "Updates for your app", body: "We tell your app the moment something happens to an email.", icon: BellRing, plan: "Lite and up", Art: UpdatesArt },
  { title: "Clear reports", body: "How many emails arrived, were opened and were clicked, for each domain you send from.", icon: BarChart3, plan: "Lite and up", wide: true, Art: ReportArt },
];
