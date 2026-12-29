import {
  createHashHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from "@tanstack/react-router";
import { ToastProvider } from "./components";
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

const router = createRouter({
  routeTree: root.addChildren([home, suppliers]),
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
