import { useNotifications } from "@/hooks/useNotifications";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { Bell, Trash2, CheckCircle } from "lucide-react";
import { useState } from "react";

export default function NotificationPanel() {
  const {
    notifications,
    unreadCount,
    isConnected,
    clearNotifications,
    markAsRead,
  } = useNotifications();
  const [isOpen, setIsOpen] = useState(false);

  const getNotificationColor = (type: string) => {
    switch (type) {
      case "booking_created":
        return "bg-green-50 border-green-200";
      case "booking_cancelled":
        return "bg-red-50 border-red-200";
      case "payment_completed":
        return "bg-blue-50 border-blue-200";
      case "payment_expired":
        return "bg-yellow-50 border-yellow-200";
      default:
        return "bg-slate-50 border-slate-200";
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "booking_created":
        return "✓";
      case "booking_cancelled":
        return "✗";
      case "payment_completed":
        return "💳";
      case "payment_expired":
        return "⏰";
      default:
        return "📢";
    }
  };

  const getNotificationTitle = (type: string) => {
    switch (type) {
      case "booking_created":
        return "Novo Agendamento";
      case "booking_updated":
        return "Agendamento Atualizado";
      case "booking_cancelled":
        return "Agendamento Cancelado";
      case "payment_completed":
        return "Pagamento Concluído";
      case "payment_expired":
        return "Pagamento Expirado";
      default:
        return "Notificação";
    }
  };

  return (
    <div className="relative">
      {/* Notification Bell Button */}
      <button
        onClick={() => {
          setIsOpen(!isOpen);
          if (!isOpen && unreadCount > 0) {
            markAsRead();
          }
        }}
        className="relative p-2 hover:bg-slate-100 dark:hover:bg-zinc-800 rounded-lg transition-colors"
      >
        <Bell className="w-5 h-5 text-slate-600" />
        {unreadCount > 0 && (
          <Badge className="absolute -top-1 -right-1 bg-rose-500 text-white text-xs">
            {unreadCount > 9 ? "9+" : unreadCount}
          </Badge>
        )}
        {isConnected && (
          <div className="absolute bottom-1 right-1 w-2 h-2 bg-green-500 rounded-full"></div>
        )}
      </button>

      {/* Notification Dropdown */}
      {isOpen && (
        <Card className="absolute right-0 top-12 w-96 max-h-96 overflow-y-auto shadow-lg z-50 dark:bg-zinc-900 dark:border-zinc-800">
          <div className="p-4 border-b border-slate-200 dark:border-zinc-800 flex items-center justify-between">
            <h3 className="font-semibold text-slate-900 dark:text-white">
              Notificações
            </h3>
            <div className="flex gap-2">
              {unreadCount > 0 && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={markAsRead}
                  className="text-xs"
                >
                  <CheckCircle className="w-4 h-4 mr-1" />
                  Marcar como lido
                </Button>
              )}
              {notifications.length > 0 && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={clearNotifications}
                  className="text-xs text-red-600 hover:text-red-700"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              )}
            </div>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-zinc-800">
            {notifications.length === 0 ? (
              <div className="p-8 text-center text-slate-600 dark:text-slate-400">
                <Bell className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p>Nenhuma notificação</p>
              </div>
            ) : (
              notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`p-4 border-l-4 ${getNotificationColor(notification.type)} cursor-pointer hover:bg-opacity-75 transition-colors`}
                >
                  <div className="flex items-start gap-3">
                    <span className="text-xl">
                      {getNotificationIcon(notification.type)}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm text-slate-900 dark:text-slate-100">
                        {getNotificationTitle(notification.type)}
                      </p>
                      <p className="text-sm text-slate-700 dark:text-slate-300 mt-1">
                        {notification.customerName}
                      </p>
                      <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
                        {notification.bookingCode}
                      </p>
                      <p className="text-xs text-slate-500 mt-2">
                        {new Date(notification.timestamp).toLocaleTimeString(
                          "pt-BR",
                        )}
                      </p>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Connection Status */}
          <div className="p-3 border-t border-slate-200 dark:border-zinc-800 text-xs text-slate-600 dark:text-slate-400 flex items-center gap-2">
            <div
              className={`w-2 h-2 rounded-full ${isConnected ? "bg-green-500" : "bg-red-500"}`}
            ></div>
            {isConnected ? "Conectado" : "Desconectado"}
          </div>
        </Card>
      )}
    </div>
  );
}
