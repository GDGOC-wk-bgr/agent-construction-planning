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
