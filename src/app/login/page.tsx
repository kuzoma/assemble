import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthForm } from "@/components/auth-form";

export const metadata: Metadata = {
  title: "Sign in | Assemble",
  description: "Sign in to sync your Assemble rooms across devices.",
};

interface LoginPageProps {
  searchParams: Promise<{ next?: string }>;
}

async function LoginContent({ searchParams }: LoginPageProps) {
  const query = await searchParams;
  return <AuthForm nextPath={query.next ?? "/"} />;
}

export default function LoginPage(props: LoginPageProps) {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-md px-4 py-16">
          <div className="h-80 animate-pulse rounded-[var(--radius-card)] border border-hairline bg-surface" />
        </div>
      }
    >
      <LoginContent {...props} />
    </Suspense>
  );
}
