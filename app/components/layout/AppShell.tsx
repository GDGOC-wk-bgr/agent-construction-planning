"use client";

import { SessionControls } from "../../lib/api/BackendSessionContext";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
  type RefCallback,
} from "react";
import {
  AppSidebar,
  DEFAULT_SIDEBAR_GROUPS,
  type NavGroup,
  type NavItem,
} from "./AppSidebar";
import { AppTopbar, type BreadcrumbItem } from "./AppTopbar";

interface SidebarState {
  attachSidebar: RefCallback<HTMLElement>;
  collapsed: boolean;
  toggleCollapse: () => void;
}

const SidebarContext = createContext<SidebarState | null>(null);

export function SidebarProvider({ children }: { children: ReactNode }) {
  const [collapsed, setCollapsed] = useState(false);
  const scrollTop = useRef(0);

  // Each route mounts its own shell. React detaches the old ref before attaching
  // the next one, so we can restore the scroll position before the browser paints.
  const attachSidebar = useCallback<RefCallback<HTMLElement>>((node) => {
    if (!node) return;
    node.scrollTop = scrollTop.current;
    return () => {
      scrollTop.current = node.scrollTop;
    };
  }, []);

  useEffect(() => {
    const mobile = window.matchMedia("(max-width: 1023px)");
    const expandOnMobile = () => {
      if (mobile.matches) setCollapsed(false);
    };
    mobile.addEventListener("change", expandOnMobile);
    return () => mobile.removeEventListener("change", expandOnMobile);
  }, []);

  return (
    <SidebarContext.Provider
      value={{ attachSidebar, collapsed, toggleCollapse: () => setCollapsed((c) => !c) }}
    >
      {children}
    </SidebarContext.Provider>
  );
}

export interface AppShellProps {
  activeNavId: string;
  topbarTitle: string;
  breadcrumbs?: BreadcrumbItem[];
  navGroups?: NavGroup[];
  onNavigate?: (item: NavItem) => void;
  unreadNotifications?: number;
  onNotificationsClick?: () => void;
  topbarRightSlot?: ReactNode;
  children: ReactNode;
}

/**
 * Main application shell combining responsive collapsible sidebar, topbar,
 * keyboard Escape handling, skip link, and independent scrollable content.
 */
export function AppShell({
  activeNavId,
  topbarTitle,
  breadcrumbs,
  navGroups = DEFAULT_SIDEBAR_GROUPS,
  onNavigate,
  unreadNotifications = 0,
  onNotificationsClick,
  topbarRightSlot,
  children,
}: AppShellProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const sidebar = useContext(SidebarContext);
  const menuTriggerRef = useRef<HTMLButtonElement | null>(null);

  const closeMobileMenu = useCallback(() => {
    if (!mobileMenuOpen) return;
    setMobileMenuOpen(false);
    requestAnimationFrame(() => {
      menuTriggerRef.current?.focus({ preventScroll: true });
    });
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeMobileMenu();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileMenuOpen, closeMobileMenu]);

  if (!sidebar) throw new Error("AppShell requires SidebarProvider");

  return (
    <div className="tm-shell">
      <a href="#tm-main-content" className="tm-skip-link">
        Loncat ke konten utama
      </a>

      <AppSidebar
        groups={navGroups}
        activeId={activeNavId}
        onNavigate={onNavigate}
        isOpen={mobileMenuOpen}
        onClose={closeMobileMenu}
        onAttach={sidebar.attachSidebar}
        collapsed={sidebar.collapsed}
        onToggleCollapse={sidebar.toggleCollapse}
      />

      <div className="tm-shell-main">
        <AppTopbar
          title={topbarTitle}
          breadcrumbs={breadcrumbs}
          unreadNotifications={unreadNotifications}
          onNotificationsClick={onNotificationsClick}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          mobileMenuOpen={mobileMenuOpen}
          menuTriggerRef={menuTriggerRef}
          rightSlot={<>{topbarRightSlot}<SessionControls /></>}
        />

        <div className="tm-content-scroll tm-scroll-pane">
          <main id="tm-main-content" className="tm-content">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
