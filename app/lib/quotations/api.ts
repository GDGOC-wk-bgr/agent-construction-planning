import { apiRequest, type BackendTrustLabel } from "../api/client";
import { listSuppliersApi } from "../suppliers/api";
import type { QuotationRecord, QuotationStatus } from "./types";

export interface QuotationItemOut {
  id: string;
  quotation_id: string;
  material_requirement_id: string | null;
  supplier_product_id: string | null;
  description: string;
  quantity: number | string;
  unit: string;
  unit_price: number | string;
  delivery_cost: number | string;
  total_landed_cost: number | string;
  original_quantity: number | string | null;
  original_unit: string | null;
  original_unit_price: number | string | null;
  original_currency: string | null;
  delivery_days: number | null;
  warranty_months: number | null;
  confidence: number | string | null;
  trust_label: BackendTrustLabel;
  needs_confirmation: boolean;
  created_at: string;
}

export interface QuotationOut {
  id: string;
  project_id: string;
  supplier_id: string;
  document_id: string | null;
  status: "RECEIVED" | "NEEDS_REVIEW" | "VALID" | "EXPIRED" | "REJECTED";
  currency: string;
  total_amount: number | string | null;
  valid_until: string | null;
  terms: Record<string, unknown>;
  trust_label: BackendTrustLabel;
  source_ref: string | null;
  user_confirmed_at: string | null;
  data_version: number;
  items: QuotationItemOut[];
  created_at: string;
  updated_at: string;
}

function mapBeStatus(status: QuotationOut["status"]): QuotationStatus {
  switch (status) {
    case "VALID":
      return "confirmed";
    case "REJECTED":
    case "EXPIRED":
      return "withdrawn";
    case "NEEDS_REVIEW":
    case "RECEIVED":
    default:
      return "needs_confirmation";
  }
}

export function mapBeQuotationToRecord(
  q: QuotationOut,
  supplierNameMap: Map<string, string>
): QuotationRecord {
  const firstItem = q.items[0];
  const terms = q.terms ?? {};
  const qty = firstItem ? Number(firstItem.quantity) : 0;
  const unitPrice = firstItem ? Number(firstItem.unit_price) : 0;
  const shippingCost = firstItem ? Number(firstItem.delivery_cost) : 0;
  const totalLanded =
    q.total_amount !== null && q.total_amount !== undefined
      ? Number(q.total_amount)
      : firstItem
        ? Number(firstItem.total_landed_cost)
        : 0;
  const confidencePct =
    firstItem?.confidence !== null && firstItem?.confidence !== undefined
      ? Math.round(Number(firstItem.confidence) * 100)
      : 100;

  const uncertainFields: QuotationRecord["uncertainFields"] = {};
  if (Array.isArray(terms.unknown_delivery_items) && terms.unknown_delivery_items.length > 0) {
    uncertainFields.shippingCost = confidencePct;
  }
  if (!q.valid_until) {
    uncertainFields.validUntil = confidencePct;
  }

  return {
    id: q.id,
    quotationNumber:
      typeof terms.quotation_number === "string" && terms.quotation_number
        ? terms.quotation_number
        : `QT-${q.id.slice(0, 8).toUpperCase()}`,
    supplierName:
      supplierNameMap.get(q.supplier_id) ?? `Supplier ${q.supplier_id.slice(0, 8)}`,
    quotationDate:
      typeof terms.quotation_date === "string" && terms.quotation_date
        ? terms.quotation_date
        : q.created_at.slice(0, 10),
    materialName: firstItem?.description ?? "Item Penawaran",
    quantity: qty,
    unit: firstItem?.unit ?? "unit",
    unitPrice,
    shippingCost,
    totalLandedCost: totalLanded,
    taxNote: typeof terms.tax_note === "string" ? terms.tax_note : "Belum dicantumkan",
    paymentTerms:
      typeof terms.payment_terms === "string" ? terms.payment_terms : "Belum dicantumkan",
    warranty:
      typeof terms.warranty_text === "string"
        ? terms.warranty_text
        : firstItem?.warranty_months
          ? `${firstItem.warranty_months} bulan`
          : "Belum dicantumkan",
    deliveryEstimate:
      typeof terms.delivery_estimate === "string"
        ? terms.delivery_estimate
        : firstItem?.delivery_days
          ? `${firstItem.delivery_days} hari`
          : "Belum dicantumkan",
    validUntil: q.valid_until ?? "Belum dicantumkan",
    status: mapBeStatus(q.status),
    sourceMode: terms.source_mode === "ai_extraction" ? "ai_extraction" : "manual",
    sourceFileName: q.source_ref ?? undefined,
    extractionConfidence: confidencePct,
    uncertainFields,
    withdrawnReason:
      typeof terms.rejection_reason === "string"
        ? terms.rejection_reason
        : q.status === "EXPIRED"
          ? "Masa berlaku penawaran telah berakhir"
          : undefined,
    updatedAt: q.updated_at,
  };
}

export async function listQuotationsApi(projectId: string): Promise<QuotationRecord[]> {
  const [quotations, suppliers] = await Promise.all([
    apiRequest<QuotationOut[]>(`/projects/${projectId}/quotations`),
    listSuppliersApi(),
  ]);
  const supplierMap = new Map(suppliers.map((s) => [s.id, s.name]));
  return quotations.map((q) => mapBeQuotationToRecord(q, supplierMap));
}

export async function createAndConfirmQuotationApi(
  projectId: string,
  payload: {
    supplier_id: string;
    supplier_name: string;
    quotation_number: string;
    quotation_date: string;
    material_name: string;
    quantity: number;
    unit: string;
    unit_price: number;
    shipping_cost: number;
    tax_note: string;
    payment_terms: string;
    warranty: string;
    delivery_estimate: string;
    valid_until: string | null;
    source_mode: "ai_extraction" | "manual";
    source_ref: string;
    confidence: number;
  }
): Promise<QuotationRecord> {
  const created = await apiRequest<QuotationOut>(`/projects/${projectId}/quotations`, {
    method: "POST",
    body: {
      supplier_id: payload.supplier_id,
      currency: "IDR",
      valid_until: payload.valid_until || null,
      trust_label: "USER_PROVIDED",
      source_ref: payload.source_ref,
      terms: {
        quotation_number: payload.quotation_number,
        quotation_date: payload.quotation_date,
        tax_note: payload.tax_note,
        payment_terms: payload.payment_terms,
        warranty_text: payload.warranty,
        delivery_estimate: payload.delivery_estimate,
        source_mode: payload.source_mode,
      },
      items: [
        {
          description: payload.material_name,
          quantity: payload.quantity,
          unit: payload.unit,
          unit_price: payload.unit_price,
          delivery_cost: payload.shipping_cost,
          additional_cost: 0,
          currency: "IDR",
          confidence: Math.min(1, Math.max(0, payload.confidence / 100)),
          trust_label: "USER_PROVIDED",
        },
      ],
    },
  });

  const confirmed = await apiRequest<QuotationOut>(
    `/projects/${projectId}/quotations/${created.id}/confirm`,
    { method: "POST" }
  );

  const supplierMap = new Map([[payload.supplier_id, payload.supplier_name]]);
  return mapBeQuotationToRecord(confirmed, supplierMap);
}

export async function confirmQuotationApi(
  projectId: string,
  quotationId: string,
  supplierMap: Map<string, string>
): Promise<QuotationRecord> {
  const confirmed = await apiRequest<QuotationOut>(
    `/projects/${projectId}/quotations/${quotationId}/confirm`,
    { method: "POST" }
  );
  return mapBeQuotationToRecord(confirmed, supplierMap);
}

export async function rejectQuotationApi(
  projectId: string,
  quotationId: string,
  reason: string,
  supplierMap: Map<string, string>
): Promise<QuotationRecord> {
  const rejected = await apiRequest<QuotationOut>(
    `/projects/${projectId}/quotations/${quotationId}/reject`,
    {
      method: "POST",
      body: { reason },
    }
  );
  return mapBeQuotationToRecord(rejected, supplierMap);
}
