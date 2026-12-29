"use client";

import type { ReactNode } from "react";
import { Search, X } from "lucide-react";

export interface FilterBarProps {
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  searchPlaceholder?: string;
  searchAriaLabel?: string;
  children?: ReactNode;
}

/**
 * Reusable search & filter container.
 */
export function FilterBar({
  searchValue,
  onSearchChange,
  searchPlaceholder = "Cari...",
  searchAriaLabel = "Pencarian",
  children,
}: FilterBarProps) {
  const value = searchValue ?? "";

  return (
    <section
      aria-label="Pencarian dan filter"
      style={{
        backgroundColor: "var(--tm-surface)",
        border: "1px solid var(--tm-border)",
        borderRadius: "var(--tm-radius-lg)",
        padding: 16,
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        gap: 10,
        width: "100%",
      }}
    >
      {onSearchChange !== undefined && (
        <div style={{ position: "relative", flex: "1 1 240px", minWidth: 200 }}>
          <Search
            size={16}
            aria-hidden="true"
            style={{
              position: "absolute",
              left: 12,
              top: "50%",
              transform: "translateY(-50%)",
              color: "var(--tm-text-secondary)",
              pointerEvents: "none",
            }}
          />

          <input
            type="search"
            className="tm-input"
            value={value}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchAriaLabel}
            style={{ paddingLeft: 36, paddingRight: value ? 32 : 12, minHeight: 36 }}
          />

          {value && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Hapus pencarian"
              style={{
                position: "absolute",
                right: 8,
                top: "50%",
                transform: "translateY(-50%)",
                background: "transparent",
                border: "none",
                color: "var(--tm-text-secondary)",
                cursor: "pointer",
                padding: 4,
                display: "inline-flex",
                alignItems: "center",
              }}
            >
              <X size={14} aria-hidden="true" />
            </button>
          )}
        </div>
      )}

      {children && (
        <div style={{ display: "flex", flexWrap: "wrap", alignItems: "center", gap: 8 }}>
          {children}
        </div>
      )}
    </section>
  );
}
