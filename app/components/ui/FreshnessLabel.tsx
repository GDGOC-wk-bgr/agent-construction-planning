import { formatDate } from "../../lib/format";

export interface FreshnessLabelProps {
  updatedAt?: string | Date | null;
  source?: string;
  isStale?: boolean;
}

/**
 * Displays data provenance and update timestamp so freshness is always explicit.
 */
export function FreshnessLabel({ updatedAt, source, isStale = false }: FreshnessLabelProps) {
  const formattedDate = updatedAt ? formatDate(updatedAt) : "Belum ada pembaruan";

  return (
    <span
      className="tm-tabular"
      style={{
        display: "inline-flex",
        flexWrap: "wrap",
        alignItems: "center",
        gap: 6,
        fontSize: 12,
        color: isStale ? "var(--tm-warning-text)" : "var(--tm-text-secondary)",
      }}
    >
      {source && <span>Sumber: {source}</span>}
      {source && <span aria-hidden="true">·</span>}
      <span>Diperbarui {formattedDate}</span>
      {isStale && <span className="tm-badge tm-badge-warning">Data lama</span>}
    </span>
  );
}
