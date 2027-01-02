import { AccountSettings } from "./features/planning/AccountSettings";
import { Reports } from "./features/planning/Reports";
import { ActivityLog } from "./features/planning/ActivityLog";
import { Approvals } from "./features/planning/Approvals";
import { Budget } from "./features/planning/Budget";
import { Recommendations } from "./features/planning/Recommendations";
import { Eligibility } from "./features/planning/Eligibility";
import { Catalog } from "./features/planning/Catalog";
import { ImportRab } from "./features/planning/ImportRab";
import { Materials } from "./features/planning/Materials";
import { Geography } from "./features/planning/Geography";
import { Overview } from "./features/planning/Projects";
import { Projects } from "./features/planning/Projects";
import { Dashboard } from "./features/planning/Projects";
import {
  createHashHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from "@tanstack/react-router";
import { SidebarProvider } from "./components/layout/AppShell";
import { ToastProvider } from "./components";
import { BackendSessionProvider } from "./lib/api/BackendSessionContext";
import { SupplierComparisonPage } from "./features/comparison/SupplierComparisonPage";
import { MonitoringAlertsPage } from "./features/monitoring/MonitoringAlertsPage";
import { MonitoringEventsPage } from "./features/monitoring/MonitoringEventsPage";
import { MonitoringInvestigationsPage } from "./features/monitoring/MonitoringInvestigationsPage";
import { MonitoringNotificationsPage } from "./features/monitoring/MonitoringNotificationsPage";
import { MonitoringRfqPage } from "./features/monitoring/MonitoringRfqPage";
import { MonitoringSettingsPage } from "./features/monitoring/MonitoringSettingsPage";
import { MonitoringToolsPage } from "./features/monitoring/MonitoringToolsPage";
import { MonitoringVerificationPage } from "./features/monitoring/MonitoringVerificationPage";
import { QuotationUploadPage } from "./features/quotations/QuotationUploadPage";
import { SupplierDirectoryPage } from "./features/suppliers/SupplierDirectoryPage";

const root = createRootRoute({
  component: () => (
    <ToastProvider>
      <BackendSessionProvider>
        <SidebarProvider>
          <Outlet />
        </SidebarProvider>
      </BackendSessionProvider>
    </ToastProvider>
  ),
});

const home = createRoute({
  getParentRoute: () => root,
  path: "/",
  component: Dashboard,
});

const suppliers = createRoute({
  getParentRoute: () => root,
  path: "/suppliers",
  component: SupplierDirectoryPage,
});

const quotations = createRoute({
  getParentRoute: () => root,
  path: "/quotations",
  component: QuotationUploadPage,
});

const comparison = createRoute({
  getParentRoute: () => root,
  path: "/comparison",
  component: SupplierComparisonPage,
});

const monitoring = createRoute({
  getParentRoute: () => root,
  path: "/monitoring",
  component: MonitoringEventsPage,
});

const monitoringEvents = createRoute({
  getParentRoute: () => root,
  path: "/monitoring/events",
  component: MonitoringEventsPage,
});

const monitoringAlerts = createRoute({
  getParentRoute: () => root,
  path: "/monitoring/alerts",
  component: MonitoringAlertsPage,
});

const monitoringSettings = createRoute({
  getParentRoute: () => root,
  path: "/monitoring/settings",
  component: MonitoringSettingsPage,
});

const monitoringInvestigations = createRoute({
  getParentRoute: () => root,
  path: "/monitoring/investigations",
  component: MonitoringInvestigationsPage,
});

const monitoringTools = createRoute({
  getParentRoute: () => root,
  path: "/monitoring/tools",
  component: MonitoringToolsPage,
});

const monitoringVerification = createRoute({
  getParentRoute: () => root,
  path: "/monitoring/verification",
  component: MonitoringVerificationPage,
});

const monitoringNotifications = createRoute({
  getParentRoute: () => root,
  path: "/monitoring/notifications",
  component: MonitoringNotificationsPage,
});

const monitoringRfq = createRoute({
  getParentRoute: () => root,
  path: "/monitoring/rfq",
  component: MonitoringRfqPage,
});

const routeProjects = createRoute({
  getParentRoute: () => root,
  path: "/projects",
  component: Projects,
});
const routeOverview = createRoute({
  getParentRoute: () => root,
  path: "/project",
  component: Overview,
});

const routeGeography = createRoute({
  getParentRoute: () => root,
  path: "/geo",
  component: Geography,
});

const routeMaterials = createRoute({
  getParentRoute: () => root,
  path: "/materials",
  component: Materials,
});

const routeImportRab = createRoute({
  getParentRoute: () => root,
  path: "/rab",
  component: ImportRab,
});

const routeCatalog = createRoute({
  getParentRoute: () => root,
  path: "/catalog",
  component: Catalog,
});

const routeEligibility = createRoute({
  getParentRoute: () => root,
  path: "/eligibility",
  component: Eligibility,
});

const routeRecommendations = createRoute({
  getParentRoute: () => root,
  path: "/recommendations",
  component: Recommendations,
});

const routeBudget = createRoute({ getParentRoute: () => root, path: "/budget", component: Budget });

const routeApprovals = createRoute({
  getParentRoute: () => root,
  path: "/approvals",
  component: Approvals,
});

const routeActivityLog = createRoute({
  getParentRoute: () => root,
  path: "/activity",
  component: ActivityLog,
});

const routeReports = createRoute({
  getParentRoute: () => root,
  path: "/reports",
  component: Reports,
});

const routeSettings = createRoute({
  getParentRoute: () => root,
  path: "/settings",
  component: AccountSettings,
});

const router = createRouter({
  routeTree: root.addChildren([
    home,
    routeSettings,
    routeReports,
    routeActivityLog,
    routeApprovals,
    routeBudget,
    routeRecommendations,
    routeEligibility,
    routeCatalog,
    routeImportRab,
    routeMaterials,
    routeGeography,
    routeProjects,
    routeOverview,
    suppliers,
    quotations,
    comparison,
    monitoring,
    monitoringSettings,
    monitoringEvents,
    monitoringAlerts,
    monitoringInvestigations,
    monitoringTools,
    monitoringVerification,
    monitoringNotifications,
    monitoringRfq,
  ]),
  history: createHashHistory(),
});

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function ClientRouter() {
  return <RouterProvider router={router} />;
}
