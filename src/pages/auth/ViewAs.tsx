import { useEffect, useState } from "react";
import { AuthLayout } from "@/components/layouts/AuthLayout";
import { startViewingAs } from "@/lib/auth-storage";

/** Entry point for the admin portal's "Log in as user", and the end screen. */
export default function ViewAs() {
  const [token] = useState(() => new URLSearchParams(window.location.hash.slice(1)).get("token"));

  useEffect(() => {
    if (!token) return;
    startViewingAs(token);
    // A full load, so nothing from this browser's own account stays in memory.
    window.location.replace("/dashboard");
  }, [token]);

  return (
    <AuthLayout>
      {token ? (
        <p className="text-sm text-muted-foreground">Opening account…</p>
      ) : (
        <>
          <h1 className="text-2xl font-medium tracking-tight">View ended</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            You can close this tab. To look again, open the user in the admin portal.
          </p>
        </>
      )}
    </AuthLayout>
  );
}
