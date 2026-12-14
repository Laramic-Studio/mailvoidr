import {
  FlaskConical,
  Inbox,
  KeyRound,
  LayoutTemplate,
  LineChart,
  ListChecks,
  ScanEye,
  Send,
  Server,
  ShieldCheck,
  Users,
  Webhook,
  type LucideIcon,
} from "lucide-react";
import type { FeatureIcon } from "@/content/marketing/features";

export const FEATURE_ICONS: Record<FeatureIcon, LucideIcon> = {
  send: Send,
  "flask-conical": FlaskConical,
  inbox: Inbox,
  "shield-check": ShieldCheck,
  "line-chart": LineChart,
  webhook: Webhook,
  "key-round": KeyRound,
  server: Server,
  "layout-template": LayoutTemplate,
  "list-checks": ListChecks,
  users: Users,
  "scan-eye": ScanEye,
};
