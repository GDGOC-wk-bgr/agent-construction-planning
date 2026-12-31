import {
  apiRequest,
  toBeTrustLabel,
  toFeTrustState,
  type BackendTrustLabel,
} from "../api/client";
import type { SupplierProductOffer, SupplierRecord } from "./types";

export interface SupplierProductOut {
  id: string;
  supplier_id: string;
  material_id: string;
  sku: string | null;
  unit_price: number | string;
  currency: string;
  original_price: number | string | null;
  original_currency: string | null;
  unit: string;
  lead_time_days: number | null;
  warranty_terms: string | null;
  trust_label: BackendTrustLabel;
  source_ref: string | null;
  retrieved_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface SupplierOut {
  id: string;
  name: string;
  contact_name: string | null;
  contact_email: string | null;
  contact_phone: string | null;
  coverage_areas: string[];
  verification_status: string;
  trust_label: BackendTrustLabel;
  products: SupplierProductOut[];
  created_at: string;
  updated_at: string;
}

export interface CatalogMaterialOut {
  id: string;
  name: string;
  category: string;
  unit: string;
}

export function mapBeProductToOffer(p: SupplierProductOut): SupplierProductOffer {
  return {
    id: p.id,
    name: p.sku || `Material ${p.material_id.slice(0, 8)}`,
    unitPrice: Number(p.unit_price),
    unit: p.unit,
    evidence: p.source_ref || (p.warranty_terms ? `Garansi: ${p.warranty_terms}` : "Data katalog BE"),
    evidenceTrust: toFeTrustState(p.trust_label),
  };
}

export function mapBeSupplierToRecord(s: SupplierOut): SupplierRecord {
  const trustStatus = toFeTrustState(s.trust_label);
  const areas = s.coverage_areas ?? [];
  const isVerified = s.verification_status === "VERIFIED";

  return {
    id: s.id,
    name: s.name,
    tagline: isVerified
      ? "Pemasok terverifikasi pada database TenderMate"
      : `Status verifikasi: ${s.verification_status}`,
    serviceAreas: areas.length > 0 ? areas : ["Area belum diisi"],
    categories: ["Material Konstruksi"],
    trustStatus,
    shortlisted: false,
    archived: false,
    sourceLabel: isVerified ? "Terverifikasi Backend" : "Tercatat di Backend",
    updatedAt: s.updated_at,
    verifiedAt: isVerified ? s.updated_at : undefined,
    isStale: trustStatus === "stale",
    contactPerson: s.contact_name || "Data belum tersedia",
    phone: s.contact_phone || "Data belum tersedia",
    email: s.contact_email || "Data belum tersedia",
    address: "Data belum tersedia",
    deliveryCoverage: areas.length > 0 ? areas.join(", ") : "Data belum tersedia",
    deliveryTrust: areas.length > 0 ? trustStatus : "unknown",
    supportingDocs: isVerified ? ["Terverifikasi di Backend"] : ["Belum ada dokumen pendukung"],
    performanceSummary: `${s.products.length} penawaran produk tercatat di Backend`,
    products: (s.products ?? []).map(mapBeProductToOffer),
  };
}

export async function listSuppliersApi(): Promise<SupplierRecord[]> {
  const rows = await apiRequest<SupplierOut[]>("/suppliers");
  return rows.map(mapBeSupplierToRecord);
}

export async function createSupplierApi(payload: {
  name: string;
  contact_name?: string | null;
  contact_email?: string | null;
  contact_phone?: string | null;
  coverage_areas: string[];
}): Promise<SupplierRecord> {
  const created = await apiRequest<SupplierOut>("/suppliers", {
    method: "POST",
    body: {
      ...payload,
      trust_label: "USER_PROVIDED",
    },
  });
  return mapBeSupplierToRecord(created);
}

export async function updateSupplierApi(
  supplierId: string,
  payload: {
    name?: string;
    contact_name?: string | null;
    contact_email?: string | null;
    contact_phone?: string | null;
    coverage_areas?: string[];
  }
): Promise<SupplierRecord> {
  const updated = await apiRequest<SupplierOut>(`/suppliers/${supplierId}`, {
    method: "PATCH",
    body: payload,
  });
  return mapBeSupplierToRecord(updated);
}

export async function verifySupplierApi(supplierId: string): Promise<SupplierRecord> {
  const updated = await apiRequest<SupplierOut>(`/suppliers/${supplierId}/verify`, {
    method: "POST",
    body: {
      verification_status: "VERIFIED",
      trust_label: "VERIFIED",
    },
  });
  return mapBeSupplierToRecord(updated);
}

export async function listCatalogMaterialsApi(q?: string): Promise<CatalogMaterialOut[]> {
  const query = q ? `?q=${encodeURIComponent(q)}` : "";
  return apiRequest<CatalogMaterialOut[]>(`/materials/catalog${query}`);
}

export async function addSupplierProductApi(
  supplierId: string,
  payload: {
    material_id: string;
    sku?: string | null;
    unit_price: number;
    unit: string;
    source_ref?: string | null;
    trust_label: SupplierProductOffer["evidenceTrust"];
  }
): Promise<SupplierProductOffer> {
  const created = await apiRequest<SupplierProductOut>(`/suppliers/${supplierId}/products`, {
    method: "POST",
    body: {
      material_id: payload.material_id,
      sku: payload.sku ?? null,
      unit_price: payload.unit_price,
      currency: "IDR",
      unit: payload.unit,
      source_ref: payload.source_ref ?? null,
      trust_label: toBeTrustLabel(payload.trust_label),
    },
  });
  return mapBeProductToOffer(created);
}
