"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Database } from "lucide-react";

function ConnectContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const errorParam = searchParams.get("error");
  const msgs: Record<string, string> = {
    missing_code: "Authorization code was missing. Please try again.",
    state_mismatch: "Security check failed (state mismatch). Please try again.",
    missing_verifier: "PKCE verifier missing. Please clear cookies and try again.",
    token_exchange_failed: "Failed to exchange code. Check your OAuth app credentials.",
    server_error: "An unexpected server error occurred.",
  };
  const derivedError = errorParam ? msgs[errorParam] || `Authentication error: ${errorParam}` : "";

  const [checking, setChecking] = useState(!errorParam);

  useEffect(() => {
    if (errorParam) return;

    let mounted = true;
    fetch("/api/projects")
      .then((res) => {
        if (!mounted) return;
        if (res.ok) {
          router.push("/dashboard/projects");
        } else {
          setChecking(false);
        }
      })
      .catch(() => {
        if (mounted) setChecking(false);
      });

    return () => {
      mounted = false;
    };
  }, [router, errorParam]);

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-base">
        <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-base p-4">
      {/* Background grid pattern */}
      <div
        className="fixed inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage:
            "linear-gradient(#3ecf8e 1px, transparent 1px), linear-gradient(90deg, #3ecf8e 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      <main className="relative w-full max-w-md glass rounded-2xl p-8 flex flex-col items-center text-center">
        {/* Logo */}
        <div className="relative mb-6">
          <div className="absolute inset-0 bg-primary/20 blur-xl rounded-full scale-150" />
          <div className="relative bg-surface border border-border p-4 rounded-2xl">
            <Database className="w-10 h-10 text-primary" />
          </div>
        </div>

        <h1 className="text-3xl font-bold text-white mb-2">Table Viewer</h1>
        <p className="text-text-secondary mb-8 leading-relaxed">
          Connect your Supabase account to browse, create, update, and delete records from any of your project&apos;s tables.
        </p>

        {derivedError && (
          <div className="w-full mb-6 p-3 rounded-lg bg-danger/10 border border-danger/20 text-danger text-sm text-left">
            {derivedError}
          </div>
        )}

        {/* OAuth Button */}
        <a
          href="/api/auth/login"
          className="w-full btn-primary py-4 text-base font-semibold rounded-xl"
        >
          <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5" aria-hidden="true">
            <path d="M21.362 9.354H12V.396a.396.396 0 0 0-.716-.233L2.203 12.424l-.401.562a1.04 1.04 0 0 0 .836 1.659H12v8.959a.396.396 0 0 0 .716.233l9.081-12.261.401-.562a1.04 1.04 0 0 0-.836-1.66z" />
          </svg>
          Connect with Supabase
        </a>

        <p className="text-xs text-text-secondary mt-5">
          You&apos;ll be redirected to Supabase to authorize access. We never store your credentials.
        </p>
      </main>
    </div>
  );
}

export default function Home() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-base">
          <div className="w-8 h-8 border-2 border-primary border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <ConnectContent />
    </Suspense>
  );
}
