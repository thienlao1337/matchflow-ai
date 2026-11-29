import { NewAnalysisForm } from "@/components/new-analysis/new-analysis-form";
import { Card } from "@/components/ui/card";
import { getServerI18n } from "@/lib/i18n/server";
import { getServices, resolveProfileId } from "@/lib/services";

export const dynamic = "force-dynamic";

export default async function NewAnalysisPage() {
  const [{ t }, { analyzer }, profileId] = await Promise.all([getServerI18n(), getServices(), resolveProfileId()]);
  return (
    <div className="space-y-6">
      <div className="max-w-[68ch]">
        <h1 className="text-[31px] font-semibold leading-tight tracking-tight">{t.form.title}</h1>
        <p className="mt-1 text-sm text-muted">{t.form.subtitle}</p>
      </div>
      {profileId ? (
        <NewAnalysisForm profileId={profileId} offline={analyzer.mode === "offline"} />
      ) : (
        <Card>{t.dashboard.noProfile}</Card>
      )}
    </div>
  );
}
