"use client";

import { revealActiveTab } from "../../../components/ui/revealActiveTab";

export interface SubNavTab {
  id: string;
  label: string;
  href?: string;
  comingSoon?: boolean;
}

const PROJECT_TABS: SubNavTab[] = [
  { id: "suppliers", label: "Direktori Supplier", href: "#/suppliers" },
  { id: "quotations", label: "Penawaran Masuk", href: "#/quotations" },
  { id: "comparison", label: "Perbandingan Penawaran", href: "#/comparison" },
  { id: "overview", label: "Ringkasan Proyek", href: "#/project" },
  { id: "materials", label: "Kebutuhan & RAB", href: "#/materials" },
  { id: "procurement", label: "Pengadaan & Anggaran", href: "#/budget" },
];

export function ProjectSubNav({ activeId }: { activeId: string }) {
  return (
    <nav className="tm-subnav tm-scroll-pane" aria-label="Navigasi alur pengadaan">
      {PROJECT_TABS.map((tab) => {
        const isActive = tab.id === activeId;
        if (tab.comingSoon || !tab.href) {
          return (
            <span
              key={tab.id}
              className="tm-subnav-link"
              aria-disabled="true"
              style={{ opacity: 0.65 }}
            >
              <span>{tab.label}</span>
              <span className="tm-nav-soon-tag">Segera</span>
            </span>
          );
        }

        return (
          <a
            key={tab.id}
            ref={isActive ? revealActiveTab : undefined}
            href={tab.href}
            className="tm-subnav-link"
            data-active={isActive ? "true" : "false"}
            aria-current={isActive ? "page" : undefined}
          >
            {tab.label}
          </a>
        );
      })}
    </nav>
  );
}
