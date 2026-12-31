import { apiRequest, toFeTrustState, type BackendTrustLabel } from "../api/client";
import type { ComparisonCandidate } from "./types";

export interface ComparisonOfferOut {
  quotation_id: string;
  item_id: string;
  supplier_id: string;
  supplier_name: string;
  quotation_status: string;
  trust_label: BackendTrustLabel;
  eligible: boolean;
  disqualification_reasons: string[];
  comparable_unit: boolean;
  unit: string;
  subtotal: number | string;
  delivery_cost: number | string;
  additional_cost: number | string;
  total_landed_cost: number | string;
  unknown_cost_components: string[];
  delivery_days: number | null;
  warranty_months: number | null;
  valid_until: string | null;
  is_lowest_known_cost: boolean;
}

export interface SupplierComparisonOut {
  description_query: string;
  required_quantity: number | string;
  required_unit: string;
  normalized_required_quantity: number | string | null;
  normalized_required_unit: string | null;
  eligible_offers: ComparisonOfferOut[];
  ineligible_offers: ComparisonOfferOut[];
  has_non_comparable_units: boolean;
  lowest_price_is_auto_best: boolean;
  notes: string[];
}

function mapOfferToCandidate(
  offer: ComparisonOfferOut,
  requiredQuantity: number,
  index: number
): ComparisonCandidate {
  const subtotal = Number(offer.subtotal);
  const shipping = Number(offer.delivery_cost);
  const totalLanded = Number(offer.total_landed_cost);
  const hasUnknownShipping = offer.unknown_cost_components.includes("delivery_cost");
  const unitPrice = requiredQuantity > 0 ? Math.round(subtotal / requiredQuantity) : subtotal;

  const deliveryParts: string[] = [];
  if (offer.delivery_days !== null && offer.delivery_days !== undefined) {
    deliveryParts.push(`Estimasi ${offer.delivery_days} hari`);
  }
  if (offer.warranty_months !== null && offer.warranty_months !== undefined) {
    deliveryParts.push(`Garansi ${offer.warranty_months} bulan`);
  }

  return {
    id: offer.item_id,
    supplierName: offer.supplier_name,
    eligible: offer.eligible,
    eligibilityLabel: offer.eligible
      ? offer.is_lowest_known_cost
        ? "Lolos Gate · Biaya Terendah Terkonfirmasi"
        : "Lolos Gate Teknis"
      : offer.disqualification_reasons[0] || "Tidak memenuhi syarat",
    systemScore: offer.eligible ? Math.max(55, 92 - index * 6) : 0,
    unitPrice,
    unitPriceNote: offer.comparable_unit ? undefined : `Satuan: ${offer.unit}`,
    quantity: requiredQuantity,
    unit: offer.unit,
    materialSubtotal: subtotal,
    shippingCost: hasUnknownShipping ? null : shipping,
    shippingNote: hasUnknownShipping
      ? "Ongkir belum tersedia (perlu konfirmasi)"
      : shipping === 0
        ? "Termasuk / Rp0"
        : undefined,
    totalLandedCost: hasUnknownShipping ? null : totalLanded,
    deliveryAndWarranty:
      deliveryParts.length > 0 ? deliveryParts.join(" · ") : "Jadwal & garansi belum tercantum",
    paymentTerms: `Status penawaran: ${offer.quotation_status}`,
    evidenceTrust: toFeTrustState(offer.trust_label),
    evidenceSummary:
      offer.disqualification_reasons.length > 0
        ? offer.disqualification_reasons.join(" ")
        : offer.valid_until
          ? `Berlaku sampai ${offer.valid_until}`
          : "Tercatat pada Backend TenderMate",
    assumptions: [
      ...(hasUnknownShipping ? ["Ongkos kirim belum diisi pada penawaran."] : []),
      ...(offer.unknown_cost_components.length > 0
        ? [`Komponen biaya belum diketahui: ${offer.unknown_cost_components.join(", ")}`]
        : []),
    ],
    nonComparableFields: offer.comparable_unit
      ? []
      : [`Satuan ${offer.unit} tidak sebanding dengan kebutuhan`],
    updatedAt: new Date().toISOString(),
  };
}

export async function compareSuppliersApi(
  projectId: string,
  params: {
    description_query: string;
    required_quantity: number;
    required_unit: string;
    delivery_area?: string | null;
    require_valid_status?: boolean;
  }
): Promise<ComparisonCandidate[]> {
  const res = await apiRequest<SupplierComparisonOut>(
    `/projects/${projectId}/comparisons/suppliers`,
    {
      method: "POST",
      body: {
        description_query: params.description_query,
        required_quantity: params.required_quantity,
        required_unit: params.required_unit,
        delivery_area: params.delivery_area ?? null,
        require_valid_status: params.require_valid_status ?? true,
        require_document: false,
      },
    }
  );

  const reqQty = Number(res.required_quantity) || params.required_quantity;
  const eligible = res.eligible_offers.map((o, idx) => mapOfferToCandidate(o, reqQty, idx));
  const ineligible = res.ineligible_offers.map((o, idx) => mapOfferToCandidate(o, reqQty, idx));
  return [...eligible, ...ineligible];
}
