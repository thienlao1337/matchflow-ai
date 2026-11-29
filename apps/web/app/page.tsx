import Link from "next/link";
import { AnalysesTable } from "@/components/analyses-table";
import { ProfileCard } from "@/components/profile-card";
import { Stats } from "@/components/stats";
import { buttonClass } from "@/components/ui/button";
import { Card, CardTitle } from "@/components/ui/card";
import { getServices, resolveProfileId } from "@/lib/services";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const { store } = await getServices();
  const profileId = await resolveProfileId();
  if (!profileId) {
    return (
      <Card className="text-center">
        <p>No candidate profile yet. Run <code>pnpm --filter @matchflow/db db:seed</code>.</p>
      </Card>
    );
  }
  const [profile, items] = await Promise.all([store.getProfile(profileId), store.listAnalyses(profileId)]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Applications dashboard</h1>
          <p className="text-sm text-muted">Every vacancy you analysed, scored against your profile.</p>
        </div>
        <Link href="/analyses/new" className={buttonClass("primary")}>
          Analyse a vacancy
        </Link>
      </div>
      <Stats items={items} />
      <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
        {/* min-w-0: let the table scroll inside its card instead of widening the grid */}
        <Card className="min-w-0">
          <CardTitle hint={`${items.length} total`}>Analyses</CardTitle>
          <AnalysesTable items={items} />
        </Card>
        {profile ? <ProfileCard profile={profile} /> : null}
      </div>
    </div>
  );
}
