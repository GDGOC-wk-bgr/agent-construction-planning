export type QuotationStatus = "needs_confirmation" | "confirmed" | "withdrawn";

export type QuotationInputMode = "ai_extraction" | "manual";

export type QuotationUncertainField = "shippingCost" | "validUntil";

export interface QuotationFormValues {
  supplierName: string;
  quotationNumber: string;
  quotationDate: string;
  materialName: string;
  quantity: string;
  unit: string;
  unitPrice: string;
  shippingCost: string;
  taxNote: string;
  paymentTerms: string;
  warranty: string;
  deliveryEstimate: string;
  validUntil: string;
}

export interface QuotationRecord {
  id: string;
  quotationNumber: string;
  supplierName: string;
  quotationDate: string;
  materialName: string;
  quantity: number;
  unit: string;
  unitPrice: number;
  shippingCost: number;
  totalLandedCost: number;
  taxNote: string;
  paymentTerms: string;
  warranty: string;
  deliveryEstimate: string;
  validUntil: string;
  status: QuotationStatus;
  sourceMode: QuotationInputMode;
  sourceFileName?: string;
  extractionConfidence?: number;
  uncertainFields: Partial<Record<QuotationUncertainField, number>>;
  withdrawnReason?: string;
  updatedAt: string;
}

export function calculateLandedCost(
  quantity: number,
  unitPrice: number,
  shippingCost: number
): number {
  const safeQty = Number.isFinite(quantity) && quantity > 0 ? quantity : 0;
  const safePrice = Number.isFinite(unitPrice) && unitPrice > 0 ? unitPrice : 0;
  const safeShipping = Number.isFinite(shippingCost) && shippingCost >= 0 ? shippingCost : 0;
  return safeQty * safePrice + safeShipping;
}
