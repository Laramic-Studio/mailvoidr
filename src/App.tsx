import "@/App.css";
import { lazy, Suspense } from "react";
import { BrowserRouter, Navigate, Route, Routes, useParams } from "react-router-dom";
import { RouteMeta } from "@/components/RouteMeta";
import { ScrollToTop } from "@/components/ScrollToTop";
import { GuestLayout, OnboardingLayout, ProtectedLayout } from "@/routes/guards";
import { MCP_ENABLED } from "@/lib/mcp";
import { PageLoading } from "@/routes/PageLoading";
import * as Page from "@/routes/pages";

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
        <Suspense fallback={<PageLoading />}>
          <Routes>
            {/* Public — no auth required */}
            <Route path="/" element={<Page.MarketingHome />} />
            <Route path="/features" element={<Page.Features />} />
            <Route path="/pricing" element={<Page.Pricing />} />
            <Route path="/enterprise" element={<Page.Enterprise />} />
            <Route path="/blog" element={<Page.Blog />} />
            <Route path="/blog/:slug" element={<Page.BlogPost />} />
            <Route path="/about" element={<Page.About />} />
            <Route path="/careers" element={<Page.Careers />} />
            <Route path="/changelog" element={<Page.Changelog />} />
            <Route path="/compare" element={<Page.Compare />} />
            <Route path="/compare/:slug" element={<Page.ComparePage />} />
            <Route path="/status" element={<Page.Status />} />
            <Route path="/contact" element={<Page.Contact />} />
            <Route path="/terms" element={<Page.Terms />} />
            <Route path="/privacy" element={<Page.Privacy />} />
            <Route path="/docs" element={<Page.DocsLanding />} />
            <Route path="/docs/:slug" element={<Page.DocsArticle />} />
            <Route path="/subscribe/:slug" element={<Page.SubscribePage />} />
            <Route path="/confirm/invalid" element={<Page.ConfirmPage />} />
            <Route path="/confirm/:token" element={<Page.ConfirmPage />} />
            <Route path="/unsubscribe/:token" element={<Page.UnsubscribePage />} />
            <Route path="/unsubscribed/:token" element={<Page.UnsubscribePage />} />
            <Route path="/preferences/:token" element={<Page.UnsubscribePage preference />} />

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
              <Route path="/login" element={<Page.Login />} />
              <Route path="/register" element={<Page.Register />} />
              <Route path="/forgot-password" element={<Page.ForgotPassword />} />
              <Route path="/verify-reset-code" element={<Page.VerifyResetCode />} />
              <Route path="/reset-password" element={<Page.ResetPassword />} />
            </Route>

            {/* Mid-login 2FA — no session yet */}
            <Route path="/2fa" element={<Page.TwoFA />} />
            <Route path="/auth/oauth/callback" element={<Page.OAuthCallback />} />
            <Route path="/auth/view-as" element={<Page.ViewAs />} />

            <Route path="/invite" element={<Page.InviteAccept />} />

            {/* Authenticated app */}
            <Route element={<ProtectedLayout />}>
              <Route element={<OnboardingLayout />}>
                <Route path="/verify-email" element={<Page.VerifyEmail />} />
                <Route path="/onboarding" element={<Page.Onboarding />} />
                <Route path="/onboarding/complete" element={<Page.OnboardingComplete />} />
                <Route path="/workspaces" element={<Page.WorkspaceSelect />} />
                {MCP_ENABLED && <Route path="/connect" element={<Page.Connect />} />}

                <Route path="/dashboard" element={<Page.DashboardOverview />} />
                <Route path="/dashboard/send" element={<Page.SendEmail />} />
                <Route path="/dashboard/inbox" element={<Page.Inbox />} />
                <Route path="/dashboard/virtual-emails" element={<Page.VirtualEmails />} />
                <Route path="/dashboard/virtual-emails/:id" element={<Page.VirtualEmailDetail />} />

                {/* Legacy routes */}
                <Route path="/dashboard/testing" element={<Navigate to="/dashboard/inbox" replace />} />
                <Route path="/dashboard/inboxes" element={<Navigate to="/dashboard/virtual-emails" replace />} />
                <Route path="/dashboard/inboxes/:id" element={<LegacyVirtualEmailDetailRedirect />} />

                <Route path="/dashboard/domains" element={<Page.Domains />} />
                <Route path="/dashboard/ip-whitelist" element={<Page.WhitelistedIps />} />
                <Route path="/dashboard/analytics" element={<Page.Analytics />} />
                <Route path="/dashboard/logs" element={<Page.EmailLogs />} />
                <Route path="/dashboard/templates/marketplace" element={<Page.TemplateMarketplace />} />
                <Route path="/dashboard/templates" element={<Page.Templates />} />
                <Route path="/dashboard/templates/:id" element={<Page.TemplateDetail />} />
                <Route path="/dashboard/api-keys" element={<Page.APIKeys />} />
                {MCP_ENABLED && <Route path="/dashboard/mcp" element={<Page.MCP />} />}
                <Route path="/dashboard/smtp" element={<Page.SMTP />} />
                <Route path="/dashboard/webhooks" element={<Page.Webhooks />} />
                <Route path="/dashboard/teams" element={<Page.Teams />} />
                <Route path="/dashboard/audit-log" element={<Page.AuditLog />} />
                <Route path="/dashboard/billing" element={<Page.Billing />} />
                <Route path="/dashboard/settings" element={<Page.Settings />} />
                <Route path="/dashboard/support" element={<Page.Support />} />
                <Route path="/dashboard/support/:id" element={<Page.SupportTicket />} />
                <Route path="/dashboard/audiences" element={<Page.Audiences />} />
                <Route path="/dashboard/audiences/:id" element={<Page.AudienceDetail />} />
                <Route path="/dashboard/forms" element={<Page.Forms />} />
                <Route path="/dashboard/forms/:id" element={<Page.FormBuilder />} />
                <Route path="/dashboard/campaigns" element={<Page.Campaigns />} />
                <Route path="/dashboard/campaigns/:id/report" element={<Page.CampaignReport />} />
                <Route path="/dashboard/campaigns/:id" element={<Page.CampaignPage />} />
              </Route>
            </Route>

            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </Suspense>
      </BrowserRouter>
    </div>
  );
}

export default App;
