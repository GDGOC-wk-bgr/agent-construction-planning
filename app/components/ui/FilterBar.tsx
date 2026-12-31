"use client";

import type { ReactNode } from "react";
import { Search, X } from "lucide-react";

export interface FilterBarProps {
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  searchLabel?: string;
  searchPlaceholder?: string;
  children?: ReactNode;
}

/**
 * Reusable search & filter container with visible field labels (R-39) and 44px mobile touch targets (R-03).
 */
export function FilterBar({
  searchValue,
  onSearchChange,
  searchLabel = "Pencarian",
  searchPlaceholder = "Cari...",
  children,
}: FilterBarProps) {
  const value = searchValue ?? "";

  return (
    <section aria-label="Pencarian dan filter" className="tm-filter-bar">
      {onSearchChange !== undefined && (
        <div className="tm-field" style={{ flex: "1 1 240px", minWidth: 0, width: "100%" }}>
          <label htmlFor="tm-filter-search" className="tm-label">
            {searchLabel}
          </label>
          <div style={{ position: "relative" }}>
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
              id="tm-filter-search"
              type="search"
              className="tm-input"
              value={value}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={searchPlaceholder}
              style={{ paddingLeft: 36, paddingRight: value ? 42 : 12 }}
            />

            {value && (
              <button
                type="button"
                className="tm-btn tm-btn-ghost tm-btn-icon"
                onClick={() => onSearchChange("")}
                aria-label="Hapus pencarian"
                style={{
                  position: "absolute",
                  right: 2,
                  top: "50%",
                  transform: "translateY(-50%)",
                }}
              >
                <X size={15} aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      )}

      {children && <div className="tm-filter-controls">{children}</div>}
    </section>
  );
}
