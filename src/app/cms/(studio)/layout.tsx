import { Suspense } from "react";
import { redirect } from "next/navigation";
import { CmsShell } from "@/components/cms/CmsShell";
import { siteUrl } from "@/lib/site";
import { requireCmsOwner } from "@/lib/supabase/server";

function StudioSkeleton() {
  return (
    <div className="min-h-screen bg-ink text-white lg:pl-[248px]">
      <div className="h-16 border-b border-white/10 px-8" />
      <div className="max-w-[1160px] space-y-6 px-8 py-10">
        <div className="h-8 w-48 bg-white/5" />
        <div className="h-32 w-full border border-white/10 bg-surface" />
      </div>
    </div>
  );
}

async function AuthenticatedStudioShell({
  children,
}: {
  children: React.ReactNode;
}) {
  const auth = await requireCmsOwner();

  if (!auth.authenticated) {
    redirect("/login");
  }

  return (
    <CmsShell ownerEmail={auth.user.email ?? "Owner"} liveSiteUrl={siteUrl}>
      {children}
    </CmsShell>
  );
}

export default function CmsStudioLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<StudioSkeleton />}>
      <AuthenticatedStudioShell>{children}</AuthenticatedStudioShell>
    </Suspense>
  );
}
