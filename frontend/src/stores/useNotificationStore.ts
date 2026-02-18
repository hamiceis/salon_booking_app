import { create } from "zustand";
import { io, Socket } from "socket.io-client";
import { toast } from "sonner";

export interface Notification {
  id: string;
  type:
    | "booking_created"
    | "booking_updated"
    | "booking_cancelled"
    | "payment_completed"
    | "payment_expired";
  bookingId: number;
  bookingCode: string;
  customerName: string;
  timestamp: Date;
  data?: Record<string, any>;
}

interface NotificationState {
  notifications: Notification[];
  unreadCount: number;
  isConnected: boolean;
  socket: Socket | null;

  initializeSocket: () => void;
  disconnectSocket: () => void;
  clearNotifications: () => void;
  markAsRead: () => void;
  addNotification: (notification: Notification) => void;
}

export const useNotificationStore = create<NotificationState>((set, get) => ({
  notifications: [],
  unreadCount: 0,
  isConnected: false,
  socket: null,

  initializeSocket: () => {
    if (get().socket) return;

    const newSocket = io(
      window.location.protocol + "//" + window.location.host,
      {
        transports: ["websocket", "polling"],
        reconnection: true,
        reconnectionDelay: 1000,
        reconnectionAttempts: 5,
      }
    );

    newSocket.on("connect", () => {
      console.log("[WebSocket] Connected");
      set({ isConnected: true });
      newSocket.emit("join_admin");
    });

    newSocket.on("disconnect", () => {
      console.log("[WebSocket] Disconnected");
      set({ isConnected: false });
    });

    newSocket.on("notification", (notification: Notification) => {
      get().addNotification(notification);
    });

    newSocket.on("booking_updated", data => {
      toast.info(
        `Agendamento ${data.bookingCode} atualizado para ${data.status}`
      );
    });

    set({ socket: newSocket });
  },

  disconnectSocket: () => {
    const { socket } = get();
    if (socket) {
      socket.disconnect();
      set({ socket: null, isConnected: false });
    }
  },

  addNotification: notification => {
    set(state => ({
      notifications: [notification, ...state.notifications].slice(0, 50),
      unreadCount: state.unreadCount + 1,
    }));

    // Toast logic
    let message = `Notification: ${notification.type}`;
    switch (notification.type) {
      case "booking_created":
        message = `✓ Novo agendamento: ${notification.customerName}`;
        break;
      case "booking_cancelled":
        message = `✗ Cancelado: ${notification.bookingCode}`;
        break;
      case "payment_completed":
        message = `💳 Pago: ${notification.customerName}`;
        break;
    }
    toast.info(message);
  },

  clearNotifications: () => set({ notifications: [], unreadCount: 0 }),
  markAsRead: () => set({ unreadCount: 0 }),
}));
