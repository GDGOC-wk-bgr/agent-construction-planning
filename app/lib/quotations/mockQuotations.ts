import type { QuotationFormValues, QuotationRecord } from "./types";

export const AI_EXTRACTION_PRESET: {
  fileName: string;
  confidence: number;
  uncertainFields: { shippingCost: number; validUntil: number };
  values: QuotationFormValues;
} = {
  fileName: "penawaran_karya_bangunan.pdf",
  confidence: 92,
  uncertainFields: {
    shippingCost: 78,
    validUntil: 75,
  },
  values: {
    supplierName: "PT Karya Bangunan",
    quotationNumber: "QT-2026-089",
    quotationDate: "2026-12-28",
    materialName: "Semen Tiga Roda PCC 50 kg",
    quantity: "200",
    unit: "sak",
    unitPrice: "59500",
    shippingCost: "500000",
    taxNote: "Termasuk PPN 11%",
    paymentTerms: "DP 30% · Pelunasan saat tiba",
    warranty: "Retur kemasan rusak 3 hari",
    deliveryEstimate: "2 hari kerja",
    validUntil: "2027-01-04",
  },
};

export const MOCK_QUOTATIONS: QuotationRecord[] = [
  {
    id: "qt-089",
    quotationNumber: "QT-2026-089",
    supplierName: "PT Karya Bangunan",
    quotationDate: "2026-12-28",
    materialName: "Semen Tiga Roda PCC 50 kg",
    quantity: 200,
    unit: "sak",
    unitPrice: 59500,
    shippingCost: 500000,
    totalLandedCost: 12400000,
    taxNote: "Termasuk PPN 11%",
    paymentTerms: "DP 30% · Pelunasan saat tiba",
    warranty: "Retur kemasan rusak 3 hari",
    deliveryEstimate: "2 hari kerja",
    validUntil: "2027-01-04",
    status: "confirmed",
    sourceMode: "ai_extraction",
    sourceFileName: "penawaran_karya_bangunan.pdf",
    extractionConfidence: 92,
    uncertainFields: {},
    updatedAt: "2026-12-29T10:15:00+07:00",
  },
  {
    id: "qt-091",
    quotationNumber: "QT-2026-091",
    supplierName: "TB Sumber Makmur",
    quotationDate: "2026-12-29",
    materialName: "Semen Gresik OPC 50 kg",
    quantity: 200,
    unit: "sak",
    unitPrice: 62000,
    shippingCost: 500000,
    totalLandedCost: 12900000,
    taxNote: "Termasuk PPN 11%",
    paymentTerms: "COD saat barang tiba",
    warranty: "Retur kemasan rusak 2 hari",
    deliveryEstimate: "1–2 hari kerja",
    validUntil: "2027-01-03",
    status: "needs_confirmation",
    sourceMode: "ai_extraction",
    sourceFileName: "penawaran_sumber_makmur.pdf",
    extractionConfidence: 84,
    uncertainFields: { shippingCost: 74, validUntil: 71 },
    updatedAt: "2026-12-29T15:40:00+07:00",
  },
];
