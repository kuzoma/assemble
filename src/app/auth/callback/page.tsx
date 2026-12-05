"use client";

import { Suspense, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { syncAllLocalSessionsToAccount } from "@/lib/supabase/session-storage";

function AuthCallbackHandler() {
  const router = useRouter();
  const searchParams = useSearchParams();

  useEffect(() => {
    let cancelled = false;

    async function completeAuth() {
      const code = searchParams.get("code");
      const rawNext = searchParams.get("next") ?? "/";
      const safeNext =
        rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/";

      const supabase = getSupabaseBrowserClient();

      if (code) {
        await supabase.auth.exchangeCodeForSession(code);
      } else {
        await supabase.auth.getSession();
      }

      if (!cancelled) {
        await syncAllLocalSessionsToAccount();
        window.dispatchEvent(new Event("assemble-session-change"));
        router.replace(safeNext);
      }
    }

    void completeAuth();
    return () => {
      cancelled = true;
    };
  }, [router, searchParams]);

  return (
    <div className="mx-auto max-w-md px-4 py-20 text-center">
      <p className="text-sm font-medium text-ink-secondary">
        Completing sign-in and syncing your Assemble rooms...
      </p>
    </div>
  );
}

export default function AuthCallbackPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-md px-4 py-20 text-center">
          <p className="text-sm text-ink-secondary">Signing in...</p>
        </div>
      }
    >
      <AuthCallbackHandler />
    </Suspense>
  );
}
