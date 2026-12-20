import { FlaskConical, Server, Webhook, type LucideIcon } from "lucide-react";

/** Three ways in for developers. Each matches what the product does today. */
export const DEV_FACTS: { title: string; body: string; icon: LucideIcon }[] = [
  { title: "REST API", body: "One request per email. You get an id back to follow it in the logs.", icon: Webhook },
  { title: "SMTP", body: "Already sending with SMTP? Change the host and password. Nothing else.", icon: Server },
  { title: "Test keys", body: "Send with a test key and the email lands in your test inbox, never with a real person.", icon: FlaskConical },
];
