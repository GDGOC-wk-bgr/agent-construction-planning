"use client";

import type { ReactNode } from "react";
import {
  Activity,
  Download,
  Wallet,
  Award,
  ClipboardCheck,
  Library,
  FileUp,
  MapPin,
  Building2,
  CheckCircle2,
  FileSpreadsheet,
  FolderKanban,
  Home,
  ListChecks,
  Package,
  PanelLeftClose,
  PanelLeftOpen,
  Scale,
  Settings,
  X,
} from "lucide-react";

export interface NavItem {
  id: string;
  label: string;
  href?: string;
  icon: ReactNode;
  badgeCount?: number;
  badgeTone?: "warning" | "primary";
  comingSoon?: boolean;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export interface AppSidebarProps {
  groups?: NavGroup[];
  activeId: string;
  onNavigate?: (item: NavItem) => void;
  footerItems?: NavItem[];
  isOpen?: boolean;
  onClose?: () => void;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
}

export const DEFAULT_SIDEBAR_GROUPS: NavGroup[] = [
  {
    label: "Pengadaan",
    items: [
      {
        id: "suppliers",
        label: "Direktori Supplier",
        href: "#/suppliers",
        icon: <Building2 size={16} strokeWidth={1.75} aria-hidden="true" />,
      },
      {
        id: "quotations",
        label: "Penawaran Masuk",
        href: "#/quotations",
        icon: <FileSpreadsheet size={16} strokeWidth={1.75} aria-hidden="true" />,
      },
      {
        id: "comparison",
        label: "Perbandingan",
        href: "#/comparison",
        icon: <Scale size={16} strokeWidth={1.75} aria-hidden="true" />,
      },
    ],
  },
  {
    label: "Ruang Kerja",
    items: [
      {
        id: "home",
        label: "Beranda",
        icon: <Home size={16} strokeWidth={1.75} aria-hidden="true" />,
        href: "#/",
      },
      {
        id: "projects",
        label: "Proyek",
        icon: <FolderKanban size={16} strokeWidth={1.75} aria-hidden="true" />,
        href: "#/projects",
      },
      {
        id: "materials",
        label: "Material",
        icon: <Package size={16} strokeWidth={1.75} aria-hidden="true" />,
        href: "#/materials",
      },
      {
        id: "geo",
        label: "Profil geografis",
        href: "#/geo",
        icon: <MapPin size={16} strokeWidth={1.75} aria-hidden="true" />,
      },
      {
        id: "rab",
        label: "Impor RAB",
        href: "#/rab",
        icon: <FileUp size={16} strokeWidth={1.75} aria-hidden="true" />,
      },
      {
        id: "catalog",
        label: "Katalog & bukti",
        href: "#/catalog",
        icon: <Library size={16} strokeWidth={1.75} aria-hidden="true" />,
      },
      {
        id: "eligibility",
        label: "Kelayakan teknis",
        href: "#/eligibility",
        icon: <ClipboardCheck size={16} strokeWidth={1.75} aria-hidden="true" />,
      },
      {
        id: "recommendations",
        label: "Rekomendasi",
        href: "#/recommendations",
        icon: <Award size={16} strokeWidth={1.75} aria-hidden="true" />,
      },
      {
        id: "budget",
        label: "Anggaran",
        href: "#/budget",
        icon: <Wallet size={16} strokeWidth={1.75} aria-hidden="true" />,
      },
      {
        id: "reports",
        label: "Laporan",
        href: "#/reports",
        icon: <Download size={16} strokeWidth={1.75} aria-hidden="true" />,
      },
    ],
  },
  {
    label: "Pemantauan & Agen",
    items: [
      {
        id: "monitoring",
        label: "Monitoring",
        href: "#/monitoring/settings",
        icon: <Activity size={16} strokeWidth={1.75} aria-hidden="true" />,
      },
      {
        id: "approvals",
        label: "Persetujuan",
        icon: <CheckCircle2 size={16} strokeWidth={1.75} aria-hidden="true" />,
        href: "#/approvals",
      },
      {
        id: "activity",
        label: "Aktivitas Agent",
        icon: <ListChecks size={16} strokeWidth={1.75} aria-hidden="true" />,
        href: "#/activity",
      },
    ],
  },
];

export const DEFAULT_SIDEBAR_FOOTER_ITEMS: NavItem[] = [
  {
    id: "settings",
    label: "Pengaturan",
    icon: <Settings size={16} strokeWidth={1.75} aria-hidden="true" />,
    comingSoon: true,
  },
];

export function AppSidebar({
  groups = DEFAULT_SIDEBAR_GROUPS,
  activeId,
  onNavigate,
  footerItems = DEFAULT_SIDEBAR_FOOTER_ITEMS,
  isOpen = false,
  onClose,
  collapsed = false,
  onToggleCollapse,
}: AppSidebarProps) {
  const renderNavItem = (item: NavItem) => {
    const isActive = item.id === activeId;

    if (item.comingSoon || !item.href) {
      return (
        <span
          key={item.id}
          className="tm-nav-link"
          aria-disabled="true"
          title={`${item.label} (Segera hadir)`}
          style={{ justifyContent: collapsed ? "center" : "space-between" }}
        >
          <span style={{ display: "inline-flex", alignItems: "center", gap: 12 }}>
            {item.icon}
            {!collapsed && <span>{item.label}</span>}
          </span>
          {!collapsed && <span className="tm-nav-soon-tag">Segera</span>}
        </span>
      );
    }

    return (
      <a
        key={item.id}
        href={item.href}
        className="tm-nav-link"
        data-active={isActive ? "true" : "false"}
        aria-current={isActive ? "page" : undefined}
        aria-label={collapsed ? item.label : undefined}
        title={collapsed ? item.label : undefined}
        style={{ justifyContent: collapsed ? "center" : "space-between" }}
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
          {!collapsed && <span>{item.label}</span>}
        </span>
        {!collapsed && typeof item.badgeCount === "number" && item.badgeCount > 0 && (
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
      <aside
        className="tm-sidebar tm-scroll-pane"
        data-open={isOpen ? "true" : "false"}
        data-collapsed={collapsed ? "true" : "false"}
        aria-label="Navigasi utama"
      >
        <div
          style={{
            padding: collapsed ? "16px 12px" : 16,
            display: "flex",
            flexDirection: "column",
            gap: 20,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: collapsed ? "center" : "space-between",
              gap: 8,
              padding: collapsed ? 0 : "0 4px",
            }}
          >
            <a
              href="#/"
              aria-label="TenderMate Beranda Pengadaan"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 8,
                textDecoration: "none",
              }}
            >
              <span
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: 8,
                  backgroundColor: "var(--tm-brand-900)",
                  color: "#ffffff",
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontWeight: 700,
                  fontSize: 14,
                  flexShrink: 0,
                }}
                aria-hidden="true"
              >
                T
              </span>
              {!collapsed && (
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
              )}
            </a>

            {onToggleCollapse && !collapsed && (
              <button
                type="button"
                className="tm-btn tm-btn-ghost tm-btn-icon tm-desktop-collapse-btn"
                onClick={onToggleCollapse}
                aria-expanded={!collapsed}
                aria-label="Ciutkan sidebar"
              >
                <PanelLeftClose size={16} aria-hidden="true" />
              </button>
            )}

            {onClose && (
              <button
                type="button"
                className="tm-btn tm-btn-ghost tm-btn-icon tm-mobile-menu-btn"
                onClick={onClose}
                aria-label="Tutup menu navigasi"
              >
                <X size={18} aria-hidden="true" />
              </button>
            )}
          </div>

          {onToggleCollapse && collapsed && (
            <div style={{ display: "flex", justifyContent: "center" }}>
              <button
                type="button"
                className="tm-btn tm-btn-ghost tm-btn-icon tm-desktop-collapse-btn"
                onClick={onToggleCollapse}
                aria-expanded={!collapsed}
                aria-label="Perluas sidebar"
              >
                <PanelLeftOpen size={16} aria-hidden="true" />
              </button>
            </div>
          )}

          <nav style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            {groups.map((group) => (
              <div key={group.label} className="tm-nav-group">
                {!collapsed && <div className="tm-nav-group-label">{group.label}</div>}
                {group.items.map(renderNavItem)}
              </div>
            ))}
          </nav>
        </div>

        {footerItems.length > 0 && (
          <div
            style={{ borderTop: "1px solid var(--tm-border)", padding: collapsed ? "12px" : 16 }}
          >
            <div className="tm-nav-group">{footerItems.map(renderNavItem)}</div>
          </div>
        )}
      </aside>
    </>
  );
}
