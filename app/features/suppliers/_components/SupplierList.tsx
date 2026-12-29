"use client";

import { Card, CardHeader, FreshnessLabel, StatusBadge, TrustLabel } from "../../../components";
import type { SupplierRecord } from "../../../lib/suppliers/types";

export interface SupplierListProps {
  suppliers: SupplierRecord[];
  selectedId?: string;
  onSelect: (id: string) => void;
}

export function SupplierList({ suppliers, selectedId, onSelect }: SupplierListProps) {
  return (
    <div className="tm-two-col-left tm-scroll-pane" aria-label="Daftar supplier">
      {suppliers.map((supplier) => {
        const isSelected = selectedId === supplier.id;
        return (
          <Card
            key={supplier.id}
            interactive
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
          </Card>
        );
      })}
    </div>
  );
}
