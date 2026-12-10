import { NewAnalysisForm } from "@/components/new-analysis/new-analysis-form";
import { Card } from "@/components/ui/card";
import { getServerI18n } from "@/lib/i18n/server";
import { currentProfileId } from "@/lib/current-profile";
import { getServices } from "@/lib/services";

export const dynamic = "force-dynamic";

export default async function NewAnalysisPage() {
  const [{ t }, { analyzer }, profileId] = await Promise.all([getServerI18n(), getServices(), currentProfileId()]);
  return (
    <div className="space-y-8">
      <div className="max-w-[64ch]">
        <h1 className="font-display text-[39px] font-semibold leading-none tracking-tight">{t.form.title}</h1>
        <p className="mt-3 text-pencil">{t.form.subtitle}</p>
      </div>
      {profileId ? (
        <NewAnalysisForm profileId={profileId} offline={analyzer.mode === "offline"} />
      ) : (
        <Card>{t.dashboard.noProfile}</Card>
      )}
    </div>
  );
}
