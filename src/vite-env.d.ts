/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_API_URL: string;
  readonly VITE_BYPASS_AUTH?: string;
  readonly VITE_WS_URL?: string;
  /** Google reCAPTCHA v2 site key (login/register). */
  readonly VITE_RECAPTCHA_SITE_KEY?: string;
  readonly VITE_SIDEBAR_LOCKED_FEATURES?: string;
  readonly VITE_MCP_ENABLED?: string;
  readonly VITE_MCP_OAUTH_ENABLED?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
