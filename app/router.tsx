import {
  createHashHistory,
  createRootRoute,
  createRoute,
  createRouter,
  RouterProvider,
} from "@tanstack/react-router";

const root = createRootRoute();

const home = createRoute({
  getParentRoute: () => root,
  path: "/",
  component: () => <main>Construction Planning</main>,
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
