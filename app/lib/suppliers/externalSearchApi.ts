import { apiRequest, toFeTrustState, type BackendTrustLabel } from "../api/client";
import type { TrustState } from "../../components";

export interface ExternalSupplierResultItem {
  id?: string;
  name: string;
  area?: string | null;
  coverage_areas?: string[];
  source_type: "internal" | "external";
  source_name?: string;
  reference_url?: string;
  trust_label: BackendTrustLabel | string;
  retrieved_at: string;
}

export interface ExternalSupplierSearchOut {
  query: string;
  external_available: boolean;
  fallback_used: boolean;
  warning: string | null;
  results: ExternalSupplierResultItem[];
  retrieved_at: string;
}

export interface MappedExternalResult {
  key: string;
  name: string;
  sourceType: "internal" | "external";
  sourceName: string;
  referenceUrl?: string;
  areaLabel: string;
  trustState: TrustState;
  retrievedAt: string;
}

export async function searchExternalSuppliersApi(payload: {
  query: string;
  area?: string | null;
  provider_id?: string | null;
  simulate_provider_down?: boolean;
}): Promise<{
  externalAvailable: boolean;
  fallbackUsed: boolean;
  warning: string | null;
  retrievedAt: string;
  results: MappedExternalResult[];
}> {
  const res = await apiRequest<ExternalSupplierSearchOut>("/integrations/suppliers/search", {
    method: "POST",
    body: {
      query: payload.query.trim(),
      area: payload.area?.trim() || null,
      provider_id: payload.provider_id || null,
      simulate_provider_down: Boolean(payload.simulate_provider_down),
    },
  });

  return {
    externalAvailable: res.external_available,
    fallbackUsed: res.fallback_used,
    warning: res.warning,
    retrievedAt: res.retrieved_at,
    results: res.results.map((item, idx) => ({
      key: `${item.source_type}-${item.id ?? item.name}-${idx}`,
      name: item.name,
      sourceType: item.source_type,
      sourceName:
        item.source_name ??
        (item.source_type === "internal" ? "Direktori Internal TenderMate" : "Sumber Eksternal"),
      referenceUrl: item.reference_url,
      areaLabel:
        item.area ||
        (item.coverage_areas && item.coverage_areas.length > 0
          ? item.coverage_areas.join(", ")
          : "Area belum dicantumkan"),
      trustState: toFeTrustState(item.trust_label),
      retrievedAt: item.retrieved_at,
    })),
  };
}
