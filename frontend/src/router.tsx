import {
  createRouter,
  createRootRoute,
  createRoute,
  Outlet,
} from "@tanstack/react-router";
import { TanStackRouterDevtools } from "@tanstack/router-devtools";
import Home from "./pages/Home";
import Checkout from "./pages/Checkout";
import Confirmation from "./pages/Confirmation";
import Admin from "./pages/Admin";
import Login from "./pages/Login"; // Add import
import NotFound from "./pages/NotFound";
import { use } from "react";
import { ThemeContext } from "./contexts/ThemeContext";
import { Toaster } from "./components/ui/sonner";
import { TooltipProvider } from "./components/ui/tooltip";
import { useEffect } from "react";
import { useNotificationStore } from "./stores/useNotificationStore";

// Root Route
const rootRoute = createRootRoute({
  component: () => {
    const { theme } = use(ThemeContext)!;
    const { initializeSocket } = useNotificationStore();

    useEffect(() => {
      initializeSocket();
    }, [initializeSocket]);

    return (
      <div className={theme}>
        <TooltipProvider>
          <Outlet />
          <Toaster />
        </TooltipProvider>
        {process.env.NODE_ENV === "development" && <TanStackRouterDevtools />}
      </div>
    );
  },
  notFoundComponent: NotFound,
});

// Index Route
const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: Home,
});

// Checkout Route
const checkoutRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/checkout/$bookingCode",
  component: Checkout,
});

// Confirmation Route
const confirmationRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/confirmation/$bookingCode",
  component: Confirmation,
});

// Admin Route
const adminRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin",
  component: Admin,
});

// Login Route
const loginRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/login",
  component: Login,
});

// Rota 404 (Explícita)
// Não é estritamente necessária se o notFoundComponent estiver definido na raiz, mas é bom para roteamento explícito
const notFoundRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "*",
  component: NotFound,
});

// Route Tree
const routeTree = rootRoute.addChildren([
  indexRoute,
  checkoutRoute,
  confirmationRoute,
  adminRoute,
  loginRoute, // Add to tree
  notFoundRoute,
]);

// Router Instance
export const router = createRouter({ routeTree });

// Register Router for type safety
declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}
