"use client";

import { useActionState } from "react";
import { AlertCircle, Lock } from "lucide-react";
import { loginAction, type ActionResult } from "@/app/cms/actions";

type CmsLoginFormProps = {
  supabaseReady: boolean;
  ownerReady: boolean;
};

export function CmsLoginForm({ supabaseReady, ownerReady }: CmsLoginFormProps) {
  const [state, formAction, pending] = useActionState<ActionResult | null, FormData>(
    loginAction,
    null,
  );

  const canSignIn = supabaseReady && ownerReady;

  return (
    <div className="flex min-h-screen items-center justify-center bg-ink px-5 py-12 text-white">
      <div className="w-full max-w-[420px] border border-white/15 bg-surface p-8 md:p-10">
        <div className="mb-8">
          <p className="font-mono text-xs text-white/50">Private Workspace</p>
          <h1 className="mt-2 font-display text-3xl font-bold tracking-tight text-white">
            Rushday Studio
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-white/60">
            Sign in with your owner credentials to edit portfolio content.
          </p>
        </div>

        {!canSignIn && (
          <div className="mb-6 border border-amber-500/30 bg-amber-500/10 p-4 text-xs leading-relaxed text-amber-200">
            <p className="font-medium text-amber-100">
              Environment setup incomplete
            </p>
            <ul className="mt-2 list-disc space-y-1 pl-4 text-amber-200/90">
              {!supabaseReady && (
                <li>
                  Set <code className="font-mono">NEXT_PUBLIC_SUPABASE_URL</code>{" "}
                  and{" "}
                  <code className="font-mono">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>.
                </li>
              )}
              {!ownerReady && (
                <li>
                  Set server-only <code className="font-mono">CMS_OWNER_USER_ID</code>{" "}
                  to your Supabase Auth user UUID.
                </li>
              )}
            </ul>
          </div>
        )}

        {state?.error && (
          <div
            role="alert"
            className="mb-6 flex items-start gap-2.5 border border-red-500/30 bg-red-500/10 p-3.5 text-xs leading-relaxed text-red-200"
          >
            <AlertCircle size={15} className="mt-0.5 shrink-0 text-red-400" />
            <span>{state.error}</span>
          </div>
        )}

        <form action={formAction} className="space-y-5">
          <div>
            <label
              htmlFor="cms-email"
              className="block text-xs font-medium text-white/80"
            >
              Email
            </label>
            <input
              id="cms-email"
              name="email"
              type="email"
              required
              autoComplete="email"
              disabled={!canSignIn || pending}
              placeholder="you@rushday.dev"
              className="mt-2 block w-full border border-white/15 bg-ink px-3.5 py-2.5 text-sm text-white placeholder:text-white/30 focus:border-accent focus:outline-none disabled:opacity-50"
            />
            {state?.fieldErrors?.email && (
              <p className="mt-1.5 text-xs text-red-400">
                {state.fieldErrors.email}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="cms-password"
              className="block text-xs font-medium text-white/80"
            >
              Password
            </label>
            <input
              id="cms-password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              disabled={!canSignIn || pending}
              placeholder="Enter password"
              className="mt-2 block w-full border border-white/15 bg-ink px-3.5 py-2.5 text-sm text-white placeholder:text-white/30 focus:border-accent focus:outline-none disabled:opacity-50"
            />
            {state?.fieldErrors?.password && (
              <p className="mt-1.5 text-xs text-red-400">
                {state.fieldErrors.password}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={!canSignIn || pending}
            className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center gap-2 bg-accent px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-accent-hover disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Lock size={15} aria-hidden="true" />
            <span>{pending ? "Signing in..." : "Sign in"}</span>
          </button>
        </form>
      </div>
    </div>
  );
}
