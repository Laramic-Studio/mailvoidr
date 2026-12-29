import "@/App.css";
import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes, useParams } from "react-router-dom";
import { RouteMeta } from "@/components/RouteMeta";
import { ScrollToTop } from "@/components/ScrollToTop";

import { GuestLayout, OnboardingLayout, ProtectedLayout } from "@/routes/guards";

import Onboarding from "@/pages/Onboarding";
import OnboardingComplete from "@/pages/OnboardingComplete";

import Login from "@/pages/auth/Login";
import Register from "@/pages/auth/Register";
import ForgotPassword from "@/pages/auth/ForgotPassword";
import VerifyResetCode from "@/pages/auth/VerifyResetCode";
import ResetPassword from "@/pages/auth/ResetPassword";
import VerifyEmail from "@/pages/auth/VerifyEmail";
import TwoFA from "@/pages/auth/TwoFA";
import OAuthCallback from "@/pages/auth/OAuthCallback";
import ViewAs from "@/pages/auth/ViewAs";
import WorkspaceSelect from "@/pages/auth/WorkspaceSelect";
import InviteAccept from "@/pages/auth/InviteAccept";

import DashboardOverview from "@/pages/dashboard/Overview";
import SendEmail from "@/pages/dashboard/SendEmail";
import Inbox from "@/pages/dashboard/Inbox";
import VirtualEmails from "@/pages/dashboard/VirtualEmails";
import VirtualEmailDetail from "@/pages/dashboard/VirtualEmailDetail";
import Domains from "@/pages/dashboard/Domains";
import WhitelistedIps from "@/pages/dashboard/WhitelistedIps";
import Analytics from "@/pages/dashboard/Analytics";
import EmailLogs from "@/pages/dashboard/EmailLogs";
import Templates from "@/pages/dashboard/Templates";
import TemplateMarketplace from "@/pages/dashboard/TemplateMarketplace";
import TemplateDetail from "@/pages/dashboard/TemplateDetail";
import APIKeys from "@/pages/dashboard/APIKeys";
import MCP from "@/pages/dashboard/MCP";
import Connect from "@/pages/connect/Connect";
import { MCP_ENABLED } from "@/lib/mcp";
import SMTP from "@/pages/dashboard/SMTP";
import Webhooks from "@/pages/dashboard/Webhooks";
import Teams from "@/pages/dashboard/Teams";
import AuditLog from "@/pages/dashboard/AuditLog";
import Billing from "@/pages/dashboard/Billing";
import Settings from "@/pages/dashboard/Settings";
import Support from "@/pages/dashboard/Support";
import SupportTicket from "@/pages/dashboard/SupportTicket";
import Audiences from "@/pages/dashboard/Audiences";
import AudienceDetail from "@/pages/dashboard/AudienceDetail";
import Forms from "@/pages/dashboard/Forms";
import FormBuilder from "@/pages/dashboard/FormBuilder";
import Campaigns from "@/pages/dashboard/Campaigns";
import CampaignPage from "@/pages/dashboard/CampaignPage";
import CampaignReport from "@/pages/dashboard/CampaignReport";
import SubscribePage from "@/pages/public/SubscribePage";
import ConfirmPage from "@/pages/public/ConfirmPage";
import UnsubscribePage from "@/pages/public/UnsubscribePage";

import DocsLanding from "@/pages/docs/DocsLanding";
import DocsArticle from "@/pages/docs/DocsArticle";

import MarketingHome from "@/pages/marketing/Home";
import Features from "@/pages/marketing/Features";
import Pricing from "@/pages/marketing/Pricing";
import Enterprise from "@/pages/marketing/Enterprise";
import Blog from "@/pages/marketing/Blog";
import BlogPost from "@/pages/marketing/BlogPost";
import About from "@/pages/marketing/About";
import Careers from "@/pages/marketing/Careers";
import Changelog from "@/pages/marketing/Changelog";
import Compare from "@/pages/marketing/Compare";
import ComparePage from "@/pages/marketing/ComparePage";
import Status from "@/pages/marketing/Status";
import Contact from "@/pages/marketing/Contact";
import Terms from "@/pages/marketing/Terms";
import Privacy from "@/pages/marketing/Privacy";

// v3 marketing redesign. Off in production until VITE_V3_PREVIEW=true.
const V3_PREVIEW = import.meta.env.DEV || import.meta.env.VITE_V3_PREVIEW === "true";
const V3Site = lazy(() => import("@/v3/V3Site"));

function LegacyVirtualEmailDetailRedirect() {
  const { id } = useParams();
  return <Navigate to={`/dashboard/virtual-emails/${id ?? ""}`} replace />;
}

function App() {
  return (
    <div className="App">
      <BrowserRouter>
        <ScrollToTop />
        <RouteMeta />
        <Routes>
          {/* Public — no auth required */}
          <Route path="/" element={<MarketingHome />} />
          <Route path="/features" element={<Features />} />
          <Route path="/pricing" element={<Pricing />} />
          <Route path="/enterprise" element={<Enterprise />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:slug" element={<BlogPost />} />
          <Route path="/about" element={<About />} />
          <Route path="/careers" element={<Careers />} />
          <Route path="/changelog" element={<Changelog />} />
          <Route path="/compare" element={<Compare />} />
          <Route path="/compare/:slug" element={<ComparePage />} />
          <Route path="/status" element={<Status />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/docs" element={<DocsLanding />} />
          <Route path="/docs/:slug" element={<DocsArticle />} />
          <Route path="/subscribe/:slug" element={<SubscribePage />} />
          <Route path="/confirm/invalid" element={<ConfirmPage />} />
          <Route path="/confirm/:token" element={<ConfirmPage />} />
          <Route path="/unsubscribe/:token" element={<UnsubscribePage />} />
          <Route path="/unsubscribed/:token" element={<UnsubscribePage />} />
          <Route path="/preferences/:token" element={<UnsubscribePage preference />} />

          {V3_PREVIEW ? (
            <Route
              path="/v3/*"
              element={
                <Suspense fallback={<div className="min-h-screen bg-night" />}>
                  <V3Site />
                </Suspense>
              }
            />
          ) : null}

          {/* Guest-only — signed-in users are redirected */}
          <Route element={<GuestLayout />}>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/verify-reset-code" element={<VerifyResetCode />} />
            <Route path="/reset-password" element={<ResetPassword />} />
          </Route>

          {/* Mid-login 2FA — no session yet */}
          <Route path="/2fa" element={<TwoFA />} />
          <Route path="/auth/oauth/callback" element={<OAuthCallback />} />
          <Route path="/auth/view-as" element={<ViewAs />} />

          <Route path="/invite" element={<InviteAccept />} />

          {/* Authenticated app */}
          <Route element={<ProtectedLayout />}>
            <Route element={<OnboardingLayout />}>
              <Route path="/verify-email" element={<VerifyEmail />} />
              <Route path="/onboarding" element={<Onboarding />} />
              <Route path="/onboarding/complete" element={<OnboardingComplete />} />
              <Route path="/workspaces" element={<WorkspaceSelect />} />
              {MCP_ENABLED && <Route path="/connect" element={<Connect />} />}

              <Route path="/dashboard" element={<DashboardOverview />} />
              <Route path="/dashboard/send" element={<SendEmail />} />
              <Route path="/dashboard/inbox" element={<Inbox />} />
              <Route path="/dashboard/virtual-emails" element={<VirtualEmails />} />
              <Route path="/dashboard/virtual-emails/:id" element={<VirtualEmailDetail />} />

              {/* Legacy routes */}
              <Route path="/dashboard/testing" element={<Navigate to="/dashboard/inbox" replace />} />
              <Route path="/dashboard/inboxes" element={<Navigate to="/dashboard/virtual-emails" replace />} />
              <Route path="/dashboard/inboxes/:id" element={<LegacyVirtualEmailDetailRedirect />} />

              <Route path="/dashboard/domains" element={<Domains />} />
              <Route path="/dashboard/ip-whitelist" element={<WhitelistedIps />} />
              <Route path="/dashboard/analytics" element={<Analytics />} />
              <Route path="/dashboard/logs" element={<EmailLogs />} />
              <Route path="/dashboard/templates/marketplace" element={<TemplateMarketplace />} />
              <Route path="/dashboard/templates" element={<Templates />} />
              <Route path="/dashboard/templates/:id" element={<TemplateDetail />} />
              <Route path="/dashboard/api-keys" element={<APIKeys />} />
              {MCP_ENABLED && <Route path="/dashboard/mcp" element={<MCP />} />}
              <Route path="/dashboard/smtp" element={<SMTP />} />
              <Route path="/dashboard/webhooks" element={<Webhooks />} />
              <Route path="/dashboard/teams" element={<Teams />} />
              <Route path="/dashboard/audit-log" element={<AuditLog />} />
              <Route path="/dashboard/billing" element={<Billing />} />
              <Route path="/dashboard/settings" element={<Settings />} />
              <Route path="/dashboard/support" element={<Support />} />
              <Route path="/dashboard/support/:id" element={<SupportTicket />} />
              <Route path="/dashboard/audiences" element={<Audiences />} />
              <Route path="/dashboard/audiences/:id" element={<AudienceDetail />} />
              <Route path="/dashboard/forms" element={<Forms />} />
              <Route path="/dashboard/forms/:id" element={<FormBuilder />} />
              <Route path="/dashboard/campaigns" element={<Campaigns />} />
              <Route path="/dashboard/campaigns/:id/report" element={<CampaignReport />} />
              <Route path="/dashboard/campaigns/:id" element={<CampaignPage />} />
            </Route>
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;
