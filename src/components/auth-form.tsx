"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, KeyRound, Mail } from "lucide-react";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { syncAllLocalSessionsToAccount } from "@/lib/supabase/session-storage";

interface AuthFormProps {
  nextPath: string;
}

type AuthMode = "signin" | "signup" | "magic";

export function AuthForm({ nextPath }: AuthFormProps) {
  const router = useRouter();
  const [mode, setMode] = useState<AuthMode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [infoMessage, setInfoMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const safeNext =
    nextPath && nextPath.startsWith("/") && !nextPath.startsWith("//")
      ? nextPath
      : "/";

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setErrorMessage(null);
    setInfoMessage(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !trimmedEmail.includes("@")) {
      setErrorMessage("Enter a valid email address.");
      return;
    }

    if (mode !== "magic" && password.length < 8) {
      setErrorMessage("Use a password with at least 8 characters.");
      return;
    }

    setIsSubmitting(true);
    const supabase = getSupabaseBrowserClient();

    try {
      if (mode === "magic") {
        const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(
          safeNext
        )}`;
        const { error } = await supabase.auth.signInWithOtp({
          email: trimmedEmail,
          options: { emailRedirectTo: redirectTo },
        });

        if (error) {
          setErrorMessage(error.message);
        } else {
          setInfoMessage(
            "Check your email for a one-click sign-in link to Assemble."
          );
        }
        setIsSubmitting(false);
        return;
      }

      if (mode === "signup") {
        const redirectTo = `${window.location.origin}/auth/callback?next=${encodeURIComponent(
          safeNext
        )}`;
        const { data, error } = await supabase.auth.signUp({
          email: trimmedEmail,
          password,
          options: { emailRedirectTo: redirectTo },
        });

        if (error) {
          setErrorMessage(error.message);
          setIsSubmitting(false);
          return;
        }

        if (data.session) {
          await syncAllLocalSessionsToAccount();
          window.dispatchEvent(new Event("assemble-session-change"));
          router.push(safeNext);
          router.refresh();
          return;
        }

        setInfoMessage(
          "Account created! Check your email inbox and click the confirmation link to activate cross-device sync."
        );
        setIsSubmitting(false);
        return;
      }

      // Standard email + password sign-in
      const { error } = await supabase.auth.signInWithPassword({
        email: trimmedEmail,
        password,
      });

      if (error) {
        setErrorMessage(error.message);
        setIsSubmitting(false);
        return;
      }

      await syncAllLocalSessionsToAccount();
      window.dispatchEvent(new Event("assemble-session-change"));
      router.push(safeNext);
      router.refresh();
    } catch {
      setErrorMessage(
        "Connection error while signing in. Check your network and try again."
      );
      setIsSubmitting(false);
    }
  }

  return (
    <div className="mx-auto max-w-md px-4 py-12 sm:px-6 md:py-16">
      <div className="rounded-[var(--radius-card)] border border-hairline bg-surface p-6 sm:p-7">
        <h1 className="font-display text-2xl font-semibold text-ink sm:text-3xl">
          {mode === "signup"
            ? "Create your Assemble account"
            : mode === "magic"
              ? "Email me a sign-in link"
              : "Sign in to Assemble"}
        </h1>
        <p className="mt-1.5 text-sm text-ink-secondary">
          Keep tabs on every Assemble you host or join across your phone and
          laptop. Friends can still join your links without an account.
        </p>

        {/* Mode switcher */}
        <div
          role="tablist"
          aria-label="Sign-in method"
          className="mt-5 grid grid-cols-2 rounded-[var(--radius-control)] border border-hairline bg-subtle p-0.5"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === "signin"}
            onClick={() => {
              setMode("signin");
              setErrorMessage(null);
              setInfoMessage(null);
            }}
            className={`min-h-10 rounded-lg text-xs font-medium ${
              mode === "signin"
                ? "bg-surface text-ink shadow-xs"
                : "text-ink-secondary hover:text-ink"
            }`}
          >
            Sign in
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "signup"}
            onClick={() => {
              setMode("signup");
              setErrorMessage(null);
              setInfoMessage(null);
            }}
            className={`min-h-10 rounded-lg text-xs font-medium ${
              mode === "signup"
                ? "bg-surface text-ink shadow-xs"
                : "text-ink-secondary hover:text-ink"
            }`}
          >
            Create account
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          {errorMessage ? (
            <div
              role="alert"
              className="rounded-[var(--radius-control)] border border-danger-border bg-danger-bg p-3 text-xs font-medium text-danger"
            >
              {errorMessage}
            </div>
          ) : null}

          {infoMessage ? (
            <div
              role="status"
              className="rounded-[var(--radius-control)] border border-accent-border bg-accent-soft p-3 text-xs font-medium text-accent-ink"
            >
              {infoMessage}
            </div>
          ) : null}

          <div>
            <label
              htmlFor="auth-email"
              className="block text-sm font-medium text-ink"
            >
              Email address
            </label>
            <input
              id="auth-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1.5 block min-h-11 w-full rounded-[var(--radius-control)] border border-border-strong bg-canvas px-3.5 py-2 text-base text-ink placeholder:text-ink-muted"
            />
          </div>

          {mode !== "magic" ? (
            <div>
              <label
                htmlFor="auth-password"
                className="block text-sm font-medium text-ink"
              >
                Password
              </label>
              <div className="relative mt-1.5">
                <input
                  id="auth-password"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  required
                  minLength={8}
                  autoComplete={
                    mode === "signup" ? "new-password" : "current-password"
                  }
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  className="block min-h-11 w-full rounded-[var(--radius-control)] border border-border-strong bg-canvas pl-3.5 pr-11 py-2 text-base text-ink placeholder:text-ink-muted"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                  className="absolute top-1/2 right-1.5 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md text-ink-secondary hover:text-ink"
                >
                  {showPassword ? (
                    <EyeOff aria-hidden="true" className="h-4 w-4" />
                  ) : (
                    <Eye aria-hidden="true" className="h-4 w-4" />
                  )}
                </button>
              </div>
            </div>
          ) : null}

          <button
            type="submit"
            disabled={isSubmitting}
            className="btn-press flex min-h-11 w-full items-center justify-center gap-2 rounded-[var(--radius-control)] bg-ink px-4 text-sm font-medium text-ink-on-accent hover:opacity-90 disabled:opacity-50"
          >
            {mode === "magic" ? (
              <Mail aria-hidden="true" className="h-4 w-4" />
            ) : null}
            <span>
              {isSubmitting
                ? "Working..."
                : mode === "signup"
                  ? "Create account & sync rooms"
                  : mode === "magic"
                    ? "Send sign-in link"
                    : "Sign in & sync rooms"}
            </span>
          </button>
        </form>

        <div className="mt-4 border-t border-hairline pt-4 text-center">
          {mode !== "magic" ? (
            <button
              type="button"
              onClick={() => {
                setMode("magic");
                setErrorMessage(null);
                setInfoMessage(null);
              }}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-medium text-ink-secondary transition-colors hover:bg-subtle hover:text-ink"
            >
              <Mail aria-hidden="true" className="h-3.5 w-3.5 text-accent" />
              <span>Prefer no password? Email me a one-click sign-in link</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={() => {
                setMode("signin");
                setErrorMessage(null);
                setInfoMessage(null);
              }}
              className="inline-flex min-h-9 items-center gap-1.5 rounded-lg px-3 text-xs font-medium text-ink-secondary transition-colors hover:bg-subtle hover:text-ink"
            >
              <KeyRound
                aria-hidden="true"
                className="h-3.5 w-3.5 text-accent"
              />
              <span>Use email and password instead</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
