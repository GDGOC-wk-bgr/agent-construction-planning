import {
  createHashHistory,
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  RouterProvider,
} from "@tanstack/react-router";
import { ToastProvider } from "./components";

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
  component: () => <main>TenderMate</main>,
});

const router = createRouter({
  routeTree: root.addChildren([home]),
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
