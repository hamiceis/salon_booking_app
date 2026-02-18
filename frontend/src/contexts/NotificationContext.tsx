import { createContext, ReactNode, useEffect, useState } from "react";
import { io, Socket } from "socket.io-client";
import { env } from "@/config/env";
import { useQueryClient } from "@tanstack/react-query";

interface Notification {
  id: string;
  type:
    | "booking_created"
    | "booking_updated"
    | "booking_cancelled"
    | "payment_completed"
    | "payment_expired";
  bookingCode: string;
  customerName: string;
  timestamp: string;
  read: boolean;
}

interface NotificationContextValue {
  notifications: Notification[];
  unreadCount: number;
  isConnected: boolean;
  clearNotifications: () => void;
  markAsRead: () => void;
}

export const NotificationContext = createContext<
  NotificationContextValue | undefined
>(undefined);

interface NotificationProviderProps {
  children: ReactNode;
}

const SOCKET_URL = env.VITE_API_URL;

export function NotificationProvider({ children }: NotificationProviderProps) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const queryClient = useQueryClient();

  useEffect(() => {
    // Conectar ao Socket.IO
    const newSocket = io(SOCKET_URL, {
      transports: ["websocket", "polling"],
    });

    newSocket.on("connect", () => {
      console.log("✅ Socket.IO connected");
      setIsConnected(true);
      // Entrar na sala de admin
      newSocket.emit("join:admin");
    });

    newSocket.on("disconnect", () => {
      console.log("❌ Socket.IO disconnected");
      setIsConnected(false);
    });

    // Escutar notificações
    newSocket.on("notification", (data: Omit<Notification, "id" | "read">) => {
      const notification: Notification = {
        ...data,
        id: Math.random().toString(36).substring(7),
        read: false,
      };

      setNotifications((prev) => [notification, ...prev]);

      // Invalidate bookings query to refresh table data
      queryClient.invalidateQueries({ queryKey: ["bookings"] });
      queryClient.invalidateQueries({ queryKey: ["admin-stats"] });

      // Audio feedback opcional
      if (typeof Audio !== "undefined") {
        try {
          const audio = new Audio("/notification.mp3");
          audio.volume = 0.3;
          audio.play().catch(() => {}); // Silently fail if audio doesn't play
        } catch (e) {}
      }
    });

    setSocket(newSocket);

    return () => {
      newSocket.close();
    };
  }, []);

  const clearNotifications = () => {
    setNotifications([]);
  };

  const markAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <NotificationContext.Provider
      value={{
        notifications,
        unreadCount,
        isConnected,
        clearNotifications,
        markAsRead,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
}
