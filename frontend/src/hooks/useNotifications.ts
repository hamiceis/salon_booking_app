import { useContext } from "react";
import { NotificationContext } from "@/contexts/NotificationContext";

/**
 * Hook para acessar o contexto de notificações.
 * Permite disparar toasts/alertas em qualquer lugar da aplicação que esteja dentro do Provider.
 */
export function useNotifications() {
  const context = useContext(NotificationContext);

  if (!context) {
    throw new Error(
      "useNotifications must be used within NotificationProvider"
    );
  }

  return context;
}
