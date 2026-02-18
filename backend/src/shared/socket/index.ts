import { Server } from "socket.io";
import { FastifyInstance } from "fastify";

let io: Server | null = null;

export function initializeSocket(fastify: FastifyInstance) {
  io = new Server(fastify.server, {
    cors: {
      origin: "*", // Ajustar para produção
      methods: ["GET", "POST"],
    },
  });

  io.on("connection", socket => {
    fastify.log.info(`Socket connected: ${socket.id}`);

    // Join admin room automaticamente
    socket.on("join:admin", () => {
      socket.join("admin");
      fastify.log.info(`Socket ${socket.id} joined admin room`);
    });

    socket.on("disconnect", () => {
      fastify.log.info(`Socket disconnected: ${socket.id}`);
    });
  });

  fastify.log.info("Socket.IO initialized");
  return io;
}

export function getSocketIO(): Server {
  if (!io) {
    throw new Error("Socket.IO not initialized");
  }
  return io;
}

// Tipos de notificação
export interface NotificationPayload {
  type:
    | "booking_created"
    | "booking_updated"
    | "booking_cancelled"
    | "payment_completed"
    | "payment_expired";
  bookingCode: string;
  customerName: string;
  timestamp: string;
}

export function emitNotification(notification: NotificationPayload) {
  if (!io) {
    console.warn("Socket.IO not initialized, skipping notification");
    return;
  }

  io.to("admin").emit("notification", notification);
}
