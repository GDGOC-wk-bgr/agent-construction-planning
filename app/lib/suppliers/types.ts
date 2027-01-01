import type { TrustState } from "../../components";

export type UserRole =
  | "homeowner"
  | "contractor_admin"
  | "project_manager"
  | "procurement_staff"
  | "viewer";

export function canManageSuppliers(role: UserRole): boolean {
  return role !== "viewer";
}

export interface SupplierProductOffer {
  id: string;
  name: string;
  unitPrice: number;
  unit: string;
  evidence: string;
  evidenceTrust: TrustState;
}

export interface SupplierRecord {
  id: string;
  name: string;
  tagline: string;
  serviceAreas: string[];
  categories: string[];
  trustStatus: TrustState;
  shortlisted: boolean;
  archived: boolean;
  sourceLabel: string;
  updatedAt: string;
  contributorName?: string;
  verifiedAt?: string;
  isStale?: boolean;
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
  deliveryCoverage: string;
  deliveryTrust: TrustState;
  supportingDocs: string[];
  performanceSummary: string;
  products: SupplierProductOffer[];
}
