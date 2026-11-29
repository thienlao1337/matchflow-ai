import { NewAnalysisForm } from "@/components/new-analysis-form";
import { Card } from "@/components/ui/card";
import { resolveProfileId } from "@/lib/services";

export const dynamic = "force-dynamic";

export default async function NewAnalysisPage() {
  const profileId = await resolveProfileId();
  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">New analysis</h1>
        <p className="text-sm text-muted">
          Requirements are extracted into a typed schema, scored against your profile, and — for a
          viable match — turned into a German Anschreiben.
        </p>
      </div>
      <Card>{profileId ? <NewAnalysisForm profileId={profileId} /> : <p>No profile found.</p>}</Card>
    </div>
  );
}
