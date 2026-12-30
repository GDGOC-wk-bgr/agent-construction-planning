import {
  createHashHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from "@tanstack/react-router";
import { ToastProvider } from "./components";
import { QuotationUploadPage } from "./features/quotations/QuotationUploadPage";
import { SupplierDirectoryPage } from "./features/suppliers/SupplierDirectoryPage";

const root = createRootRoute({
  component: () => (
    <ToastProvider>
      <Outlet />
    </ToastProvider>
  ),
});

const home = createRoute({
  getParentRoute: () => root,
  path: "/",
  component: SupplierDirectoryPage,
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

const router = createRouter({
  routeTree: root.addChildren([home, suppliers, quotations]),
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
