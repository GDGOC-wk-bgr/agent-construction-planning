"use client";

import { CardButton, CardHeader, FreshnessLabel, StatusBadge, TrustLabel } from "../../../components";
import type { SupplierRecord } from "../../../lib/suppliers/types";

export interface SupplierListProps {
  suppliers: SupplierRecord[];
  selectedId?: string;
  onSelect: (id: string) => void;
}

export function SupplierList({ suppliers, selectedId, onSelect }: SupplierListProps) {
  return (
    <div className="tm-two-col-left tm-scroll-pane" role="list" aria-label="Daftar supplier">
      {suppliers.map((supplier) => {
        const isSelected = selectedId === supplier.id;
        return (
          <div key={supplier.id} role="listitem">
            <CardButton
              selected={isSelected}
              onClick={() => onSelect(supplier.id)}
              style={{ display: "flex", flexDirection: "column", gap: 10 }}
            >
              <CardHeader
                title={supplier.name}
                subtitle={`${supplier.serviceAreas.join(", ")} · ${supplier.categories.join(", ")}`}
                rightSlot={
                  <>
                    {supplier.shortlisted && <StatusBadge label="Shortlist" tone="info" />}
                    <TrustLabel status={supplier.trustStatus} />
                  </>
                }
              />
              <FreshnessLabel
                source={supplier.sourceLabel}
                updatedAt={supplier.updatedAt}
                isStale={supplier.isStale}
              />
            </CardButton>
          </div>
        );
      })}
    </div>
  );
}
