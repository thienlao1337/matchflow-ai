import { getServices } from "@/lib/services";
import { json, preflight } from "@/lib/http";

export async function GET() {
  const { storage, analyzer } = await getServices();
  return json({ status: "ok", storage, analyzer: analyzer.mode });
}

export const OPTIONS = preflight;
