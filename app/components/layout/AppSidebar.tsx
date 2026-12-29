"use client";

import type { ReactNode } from "react";
import {
  Activity,
  Building2,
  CheckCircle2,
  FolderKanban,
  Home,
  ListChecks,
  Package,
  Settings,
  X,
} from "lucide-react";

export interface NavItem {
  id: string;
  label: string;
  href: string;
  icon: ReactNode;
  badgeCount?: number;
  badgeTone?: "warning" | "primary";
}

export interface AppSidebarProps {
  items: NavItem[];
  activeId: string;
  onNavigate?: (item: NavItem) => void;
  footerItems?: NavItem[];
  isOpen?: boolean;
  onClose?: () => void;
}

export const DEFAULT_SIDEBAR_ITEMS: NavItem[] = [
  { id: "home", label: "Beranda", href: "#/dashboard", icon: <Home size={16} strokeWidth={1.75} aria-hidden="true" /> },
  { id: "projects", label: "Proyek", href: "#/projects", icon: <FolderKanban size={16} strokeWidth={1.75} aria-hidden="true" /> },
  { id: "materials", label: "Material", href: "#/materials", icon: <Package size={16} strokeWidth={1.75} aria-hidden="true" /> },
  { id: "suppliers", label: "Supplier", href: "#/suppliers", icon: <Building2 size={16} strokeWidth={1.75} aria-hidden="true" /> },
  {
    id: "monitoring",
    label: "Monitoring",
    href: "#/monitoring",
    icon: <Activity size={16} strokeWidth={1.75} aria-hidden="true" />,
    badgeTone: "warning",
  },
  {
    id: "approvals",
    label: "Persetujuan",
    href: "#/approvals",
    icon: <CheckCircle2 size={16} strokeWidth={1.75} aria-hidden="true" />,
    badgeTone: "primary",
  },
  { id: "activity", label: "Aktivitas Agent", href: "#/activity", icon: <ListChecks size={16} strokeWidth={1.75} aria-hidden="true" /> },
];

export const DEFAULT_SIDEBAR_FOOTER_ITEMS: NavItem[] = [
  {
    id: "settings",
    label: "Pengaturan",
    href: "#/settings/workspace",
    icon: <Settings size={16} strokeWidth={1.75} aria-hidden="true" />,
  },
];

export function AppSidebar({
  items,
  activeId,
  onNavigate,
  footerItems = DEFAULT_SIDEBAR_FOOTER_ITEMS,
  isOpen = false,
  onClose,
}: AppSidebarProps) {
  const renderNavItem = (item: NavItem) => {
    const isActive = item.id === activeId;
    return (
      <a
        key={item.id}
        href={item.href}
        className="tm-nav-link"
        data-active={isActive ? "true" : "false"}
        aria-current={isActive ? "page" : undefined}
        onClick={(e) => {
          if (onNavigate) {
            e.preventDefault();
            onNavigate(item);
          }
          onClose?.();
        }}
      >
        <span style={{ display: "inline-flex", alignItems: "center", gap: 12 }}>
          {item.icon}
          <span>{item.label}</span>
        </span>
        {typeof item.badgeCount === "number" && item.badgeCount > 0 && (
          <span
            className="tm-tabular"
            style={{
              minWidth: 20,
              height: 20,
              padding: "0 6px",
              borderRadius: 9999,
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: 12,
              fontWeight: 500,
              backgroundColor:
                item.badgeTone === "primary" ? "var(--tm-primary-600)" : "var(--tm-warning-bg)",
              color: item.badgeTone === "primary" ? "#ffffff" : "var(--tm-warning-text)",
            }}
          >
            {item.badgeCount}
          </span>
        )}
      </a>
    );
  };

  return (
    <>
      <div
        className="tm-sidebar-backdrop"
        data-open={isOpen ? "true" : "false"}
        onClick={onClose}
        aria-hidden="true"
      />
      <aside className="tm-sidebar tm-scroll-pane" data-open={isOpen ? "true" : "false"} aria-label="Navigasi utama">
        <div style={{ padding: 16, display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "0 4px" }}>
            <a
              href="#/dashboard"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                textDecoration: "none",
              }}
            >
              <span
                style={{
                  width: 28,
                  height: 28,
                  borderRadius: 8,
                  backgroundColor: "var(--tm-brand-900)",
                  color: "#ffffff",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 700,
                  fontSize: 14,
                }}
                aria-hidden="true"
              >
                T
              </span>
              <span
                style={{
                  color: "var(--tm-brand-900)",
                  fontSize: 18,
                  fontWeight: 600,
                  letterSpacing: "-0.15px",
                  lineHeight: "24px",
                }}
              >
                TenderMate
              </span>
            </a>
            {onClose && (
              <button
                type="button"
                className="tm-btn tm-btn-ghost tm-btn-sm tm-mobile-menu-btn"
                onClick={onClose}
                aria-label="Tutup menu navigasi"
              >
                <X size={16} aria-hidden="true" />
              </button>
            )}
          </div>

          <nav style={{ display: "flex", flexDirection: "column", gap: 4 }}>
            {items.map(renderNavItem)}
          </nav>
        </div>

        {footerItems.length > 0 && (
          <div style={{ borderTop: "1px solid var(--tm-border)", padding: 16 }}>
            <nav style={{ display: "flex", flexDirection: "column", gap: 4 }}>
              {footerItems.map(renderNavItem)}
            </nav>
          </div>
        )}
      </aside>
    </>
  );
}
