"use client";

import { useRouter } from "next/navigation";
import { useCallback, useState } from "react";
import { useI18n } from "@/lib/i18n/provider";
import type { ProfileDraft } from "@/lib/profile-draft";
import { useToast } from "../ui/toast";

/** PATCHes the profile, then re-renders the dashboard with the saved data. */
export function useProfileSave(profileId: string, onSaved: () => void) {
  const router = useRouter();
  const toast = useToast();
  const { t } = useI18n();
  const [saving, setSaving] = useState(false);

  const save = useCallback(
    async (draft: ProfileDraft) => {
      setSaving(true);
      try {
        const res = await fetch(`/api/profiles/${profileId}`, {
          method: "PATCH",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(draft),
        });
        if (!res.ok) throw new Error(`PATCH failed with ${res.status}`);
        toast(t.profileEditor.saved);
        onSaved();
        router.refresh();
      } catch {
        toast(t.profileEditor.failed, "error");
      } finally {
        setSaving(false);
      }
    },
    [profileId, onSaved, router, t, toast],
  );

  return { save, saving };
}
