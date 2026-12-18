import { Suspense } from "react";
import { redirect } from "next/navigation";
import { CmsLoginForm } from "@/components/cms/CmsLoginForm";
import { getCmsOwnerUserId, getSupabaseEnv } from "@/lib/supabase/config";
import { requireCmsOwner } from "@/lib/supabase/server";

async function LoginGate() {
  const { isConfigured } = getSupabaseEnv();
  const ownerReady = Boolean(getCmsOwnerUserId());

  if (isConfigured && ownerReady) {
    const auth = await requireCmsOwner();
    if (auth.authenticated) {
      redirect("/");
    }
  }

  return <CmsLoginForm supabaseReady={isConfigured} ownerReady={ownerReady} />;
}

export default function CmsLoginPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-ink text-xs font-mono text-white/40">
          Loading studio...
        </div>
      }
    >
      <LoginGate />
    </Suspense>
  );
}
