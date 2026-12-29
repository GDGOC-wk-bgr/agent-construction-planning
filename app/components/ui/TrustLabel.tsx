import { StatusBadge, type BadgeTone } from "./StatusBadge";

export type TrustState =
  | "verified"
  | "supplier_claim"
  | "user_provided"
  | "estimated"
  | "unknown"
  | "stale";

const TRUST_MAP: Record<TrustState, { label: string; tone: BadgeTone }> = {
  verified: { label: "Terverifikasi", tone: "success" },
  supplier_claim: { label: "Klaim Supplier", tone: "info" },
  user_provided: { label: "Data dari Pengguna", tone: "neutral" },
  estimated: { label: "Estimasi Sistem", tone: "info" },
  unknown: { label: "Belum Tersedia", tone: "warning" },
  stale: { label: "Data Lama", tone: "warning" },
};

export interface TrustLabelProps {
  status: TrustState;
}

/**
 * Distinguishes all 6 PRD §5.3 data source & trust states.
 */
export function TrustLabel({ status }: TrustLabelProps) {
  const config = TRUST_MAP[status];
  return <StatusBadge label={config.label} tone={config.tone} />;
}
