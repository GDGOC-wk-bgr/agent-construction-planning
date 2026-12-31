import type { TrustState } from "../../components";

export interface ComparisonCandidate {
  id: string;
  supplierName: string;
  eligible: boolean;
  eligibilityLabel: string;
  systemScore: number;
  unitPrice: number;
  unitPriceNote?: string;
  quantity: number;
  unit: string;
  materialSubtotal: number;
  shippingCost: number | null;
  shippingNote?: string;
  totalLandedCost: number | null;
  deliveryAndWarranty: string;
  paymentTerms: string;
  evidenceTrust: TrustState;
  evidenceSummary: string;
  assumptions: string[];
  nonComparableFields: string[];
  updatedAt: string;
}

export interface ComparisonProjectContext {
  materialTitle: string;
  quantity: number;
  unit: string;
  rabBaseline: number;
  weightsLabel: string;
}

export const DEFAULT_COMPARISON_CONTEXT: ComparisonProjectContext = {
  materialTitle: "Semen Portland PCC 50kg",
  quantity: 200,
  unit: "sak",
  rabBaseline: 12000000,
  weightsLabel: "Mutu 35% · Lokasi 25% · Biaya 20% · Ketersediaan 10% · Garansi 10%",
};
