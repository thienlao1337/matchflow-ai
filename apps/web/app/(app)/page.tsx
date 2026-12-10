import { Card } from "@/components/ui/card";
import { DashboardView } from "@/components/dashboard/dashboard-view";
import { getServerI18n } from "@/lib/i18n/server";
import { currentProfileId } from "@/lib/current-profile";
import { getServices } from "@/lib/services";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const [{ store }, { t }, profileId] = await Promise.all([getServices(), getServerI18n(), currentProfileId()]);
  const profile = profileId ? await store.getProfile(profileId) : null;
  if (!profile) return <Card className="text-center">{t.dashboard.noProfile}</Card>;
  const analyses = await store.listStoredAnalyses(profile.id);
  return <DashboardView profile={profile} analyses={analyses} />;
}
