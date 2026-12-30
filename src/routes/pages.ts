import { lazyPage } from "@/routes/lazy-page";

// Each page is its own file, so a visitor only downloads the page they open.
// Marketing
export const MarketingHome = lazyPage(() => import("@/pages/marketing/Home"));
export const Features = lazyPage(() => import("@/pages/marketing/Features"));
export const Pricing = lazyPage(() => import("@/pages/marketing/Pricing"));
export const Enterprise = lazyPage(() => import("@/pages/marketing/Enterprise"));
export const Blog = lazyPage(() => import("@/pages/marketing/Blog"));
export const BlogPost = lazyPage(() => import("@/pages/marketing/BlogPost"));
export const About = lazyPage(() => import("@/pages/marketing/About"));
export const Careers = lazyPage(() => import("@/pages/marketing/Careers"));
export const Changelog = lazyPage(() => import("@/pages/marketing/Changelog"));
export const Compare = lazyPage(() => import("@/pages/marketing/Compare"));
export const ComparePage = lazyPage(() => import("@/pages/marketing/ComparePage"));
export const Status = lazyPage(() => import("@/pages/marketing/Status"));
export const Contact = lazyPage(() => import("@/pages/marketing/Contact"));
export const Terms = lazyPage(() => import("@/pages/marketing/Terms"));
export const Privacy = lazyPage(() => import("@/pages/marketing/Privacy"));

// Docs
export const DocsLanding = lazyPage(() => import("@/pages/docs/DocsLanding"));
export const DocsArticle = lazyPage(() => import("@/pages/docs/DocsArticle"));

// Pages our customers' subscribers open
export const SubscribePage = lazyPage(() => import("@/pages/public/SubscribePage"));
export const ConfirmPage = lazyPage(() => import("@/pages/public/ConfirmPage"));
export const UnsubscribePage = lazyPage(() => import("@/pages/public/UnsubscribePage"));

// Signing in and setting up
export const Login = lazyPage(() => import("@/pages/auth/Login"));
export const Register = lazyPage(() => import("@/pages/auth/Register"));
export const ForgotPassword = lazyPage(() => import("@/pages/auth/ForgotPassword"));
export const VerifyResetCode = lazyPage(() => import("@/pages/auth/VerifyResetCode"));
export const ResetPassword = lazyPage(() => import("@/pages/auth/ResetPassword"));
export const VerifyEmail = lazyPage(() => import("@/pages/auth/VerifyEmail"));
export const TwoFA = lazyPage(() => import("@/pages/auth/TwoFA"));
export const OAuthCallback = lazyPage(() => import("@/pages/auth/OAuthCallback"));
export const ViewAs = lazyPage(() => import("@/pages/auth/ViewAs"));
export const WorkspaceSelect = lazyPage(() => import("@/pages/auth/WorkspaceSelect"));
export const InviteAccept = lazyPage(() => import("@/pages/auth/InviteAccept"));
export const Onboarding = lazyPage(() => import("@/pages/Onboarding"));
export const OnboardingComplete = lazyPage(() => import("@/pages/OnboardingComplete"));

// Dashboard
export const DashboardOverview = lazyPage(() => import("@/pages/dashboard/Overview"));
export const SendEmail = lazyPage(() => import("@/pages/dashboard/SendEmail"));
export const Inbox = lazyPage(() => import("@/pages/dashboard/Inbox"));
export const VirtualEmails = lazyPage(() => import("@/pages/dashboard/VirtualEmails"));
export const VirtualEmailDetail = lazyPage(() => import("@/pages/dashboard/VirtualEmailDetail"));
export const Domains = lazyPage(() => import("@/pages/dashboard/Domains"));
export const WhitelistedIps = lazyPage(() => import("@/pages/dashboard/WhitelistedIps"));
export const Analytics = lazyPage(() => import("@/pages/dashboard/Analytics"));
export const EmailLogs = lazyPage(() => import("@/pages/dashboard/EmailLogs"));
export const Templates = lazyPage(() => import("@/pages/dashboard/Templates"));
export const TemplateMarketplace = lazyPage(() => import("@/pages/dashboard/TemplateMarketplace"));
export const TemplateDetail = lazyPage(() => import("@/pages/dashboard/TemplateDetail"));
export const APIKeys = lazyPage(() => import("@/pages/dashboard/APIKeys"));
export const MCP = lazyPage(() => import("@/pages/dashboard/MCP"));
export const Connect = lazyPage(() => import("@/pages/connect/Connect"));
export const SMTP = lazyPage(() => import("@/pages/dashboard/SMTP"));
export const Webhooks = lazyPage(() => import("@/pages/dashboard/Webhooks"));
export const Teams = lazyPage(() => import("@/pages/dashboard/Teams"));
export const AuditLog = lazyPage(() => import("@/pages/dashboard/AuditLog"));
export const Billing = lazyPage(() => import("@/pages/dashboard/Billing"));
export const Settings = lazyPage(() => import("@/pages/dashboard/Settings"));
export const Support = lazyPage(() => import("@/pages/dashboard/Support"));
export const SupportTicket = lazyPage(() => import("@/pages/dashboard/SupportTicket"));
export const Audiences = lazyPage(() => import("@/pages/dashboard/Audiences"));
export const AudienceDetail = lazyPage(() => import("@/pages/dashboard/AudienceDetail"));
export const Forms = lazyPage(() => import("@/pages/dashboard/Forms"));
export const FormBuilder = lazyPage(() => import("@/pages/dashboard/FormBuilder"));
export const Campaigns = lazyPage(() => import("@/pages/dashboard/Campaigns"));
export const CampaignPage = lazyPage(() => import("@/pages/dashboard/CampaignPage"));
export const CampaignReport = lazyPage(() => import("@/pages/dashboard/CampaignReport"));
