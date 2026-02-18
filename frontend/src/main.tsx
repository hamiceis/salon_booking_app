import { QueryClientProvider } from "@tanstack/react-query";
import { createRoot } from "react-dom/client";
import { queryClient } from "./lib/queryClient";
import App from "./App";
import "./index.css";
import { getLoginUrl } from "@/lib/constants";
import { UNAUTHED_ERR_MSG } from "@shared/const";
import { NotificationProvider } from "@/contexts/NotificationContext";

const redirectToLoginIfUnauthorized = (error: unknown) => {
  // Simple check for now, can be improved with custom error classes
  const isUnauthorized =
    (error as any)?.message === UNAUTHED_ERR_MSG ||
    (error as any)?.response?.status === 401;
  const isWindowDefined = typeof window !== "undefined";

  if (isUnauthorized && isWindowDefined) {
    window.location.href = getLoginUrl();
  }
};

// Global error handling on cache
queryClient.getQueryCache().subscribe(event => {
  if (event.type === "updated" && event.action.type === "error") {
    const error = event.query.state.error;
    redirectToLoginIfUnauthorized(error);
    console.error("[API Query Error]", error);
  }
});

queryClient.getMutationCache().subscribe(event => {
  if (event.type === "updated" && event.action.type === "error") {
    const error = event.mutation.state.error;
    redirectToLoginIfUnauthorized(error);
    console.error("[API Mutation Error]", error);
  }
});

createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={queryClient}>
    <NotificationProvider>
      <App />
    </NotificationProvider>
  </QueryClientProvider>
);
