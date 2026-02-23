import { relations } from "drizzle-orm";
import {
  pgTable,
  text,
  timestamp,
  varchar,
  numeric,
  boolean,
  integer,
  pgEnum,
  uuid,
  index,
} from "drizzle-orm/pg-core";

/**
 * Enums
 */
export const userRoleEnum = pgEnum("role", ["user", "admin"]);
export const bookingStatusEnum = pgEnum("status", [
  "pending",
  "confirmed",
  "completed",
  "cancelled",
  "no-show",
  "unknown",
]);
export const paymentStatusEnum = pgEnum("payment_status", [
  "pending",
  "paid",
  "expired",
  "failed",
]);
export const paymentMethodEnum = pgEnum("payment_method", ["pix", "card"]);
export const transactionStatusEnum = pgEnum("transaction_status", [
  "pending",
  "completed",
  "expired",
  "failed",
]);

/**
 * Tabelas do Better-Auth
 */
export const user = pgTable("user", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  email: varchar("email", { length: 320 }).notNull().unique(),
  emailVerified: boolean("emailVerified").notNull(),
  image: text("image"),
  createdAt: timestamp("createdAt").notNull(),
  updatedAt: timestamp("updatedAt").notNull(),
  // Custom fields
  phone: varchar("phone", { length: 20 }),
  role: userRoleEnum("role").default("user").notNull(),
});

export const session = pgTable("session", {
  id: text("id").primaryKey(),
  expiresAt: timestamp("expiresAt").notNull(),
  token: text("token").notNull().unique(),
  createdAt: timestamp("createdAt").notNull(),
  updatedAt: timestamp("updatedAt").notNull(),
  ipAddress: text("ipAddress"),
  userAgent: text("userAgent"),
  userId: text("userId")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
});

export const account = pgTable("account", {
  id: text("id").primaryKey(),
  accountId: text("accountId").notNull(),
  providerId: text("providerId").notNull(),
  userId: text("userId")
    .notNull()
    .references(() => user.id, { onDelete: "cascade" }),
  accessToken: text("accessToken"),
  refreshToken: text("refreshToken"),
  idToken: text("idToken"),
  accessTokenExpiresAt: timestamp("accessTokenExpiresAt"),
  refreshTokenExpiresAt: timestamp("refreshTokenExpiresAt"),
  scope: text("scope"),
  password: text("password"),
  createdAt: timestamp("createdAt").notNull(),
  updatedAt: timestamp("updatedAt").notNull(),
});

export const verification = pgTable("verification", {
  id: text("id").primaryKey(),
  identifier: text("identifier").notNull(),
  value: text("value").notNull(),
  expiresAt: timestamp("expiresAt").notNull(),
  createdAt: timestamp("createdAt"),
  updatedAt: timestamp("updatedAt"),
});

export type User = typeof user.$inferSelect;
export type InsertUser = typeof user.$inferInsert;
export type Session = typeof session.$inferSelect;
export type Account = typeof account.$inferSelect;
export type Verification = typeof verification.$inferSelect;

// Tabela de Serviços
export const services = pgTable("services", {
  id: uuid("id").primaryKey().defaultRandom(),
  name: varchar("name", { length: 255 }).notNull(),
  description: text("description"),
  price: numeric("price", { precision: 10, scale: 2 }).notNull(),
  durationMinutes: integer("durationMinutes").notNull(),
  bookingFee: numeric("bookingFee", { precision: 10, scale: 2 })
    .default("10.00")
    .notNull(),
  isActive: boolean("isActive").default(true).notNull(),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type Service = typeof services.$inferSelect;
export type InsertService = typeof services.$inferInsert;

// Tabela de Horários de Funcionamento
export const businessHours = pgTable("businessHours", {
  id: uuid("id").primaryKey().defaultRandom(),
  dayOfWeek: integer("dayOfWeek").notNull(), // 0 = Domingo, 1 = Segunda, ..., 6 = Sábado
  isOpen: boolean("isOpen").default(true).notNull(),
  openTime: varchar("openTime", { length: 5 }).notNull(), // Formato HH:MM
  closeTime: varchar("closeTime", { length: 5 }).notNull(), // Formato HH:MM
  createdAt: timestamp("createdAt").defaultNow().notNull(),
  updatedAt: timestamp("updatedAt").defaultNow().notNull(),
});

export type BusinessHour = typeof businessHours.$inferSelect;
export type InsertBusinessHour = typeof businessHours.$inferInsert;

// Tabela de Dias Fechados
export const closedDays = pgTable("closedDays", {
  id: uuid("id").primaryKey().defaultRandom(),
  date: varchar("date", { length: 10 }).notNull(), // Formato YYYY-MM-DD
  reason: text("reason"),
  createdAt: timestamp("createdAt").defaultNow().notNull(),
});

export type ClosedDay = typeof closedDays.$inferSelect;
export type InsertClosedDay = typeof closedDays.$inferInsert;

// Tabela de Agendamentos
export const bookings = pgTable(
  "bookings",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    bookingCode: varchar("bookingCode", { length: 20 }).notNull().unique(),
    userId: text("userId").references(() => user.id, { onDelete: "set null" }), // Vincula-se ao User ID opcional
    serviceId: uuid("serviceId").notNull(),
    customerName: varchar("customerName", { length: 255 }).notNull(),
    customerPhone: varchar("customerPhone", { length: 20 }).notNull(),
    customerEmail: varchar("customerEmail", { length: 320 }),
    bookingDate: varchar("bookingDate", { length: 10 }).notNull(), // YYYY-MM-DD
    bookingTime: varchar("bookingTime", { length: 5 }).notNull(), // HH:MM
    status: bookingStatusEnum("status").default("pending").notNull(),
    paymentStatus: paymentStatusEnum("paymentStatus")
      .default("pending")
      .notNull(),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().notNull(),
  },
  (t) => [
    index("service_id_idx").on(t.serviceId),
    index("booking_date_idx").on(t.bookingDate),
    index("status_idx").on(t.status),
    index("payment_status_idx").on(t.paymentStatus),
    index("booking_code_idx").on(t.bookingCode),
  ],
);

export type Booking = typeof bookings.$inferSelect;
export type InsertBooking = typeof bookings.$inferInsert;

// Tabela de Pagamentos
export const payments = pgTable(
  "payments",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    bookingId: uuid("bookingId").notNull(),
    stripeSessionId: varchar("stripeSessionId", { length: 255 })
      .notNull()
      .unique(),
    amount: numeric("amount", { precision: 10, scale: 2 }).notNull(),
    bookingFee: numeric("bookingFee", { precision: 10, scale: 2 }).notNull(),
    remainingAmount: numeric("remainingAmount", {
      precision: 10,
      scale: 2,
    }).notNull(),
    paymentMethod: paymentMethodEnum("paymentMethod").notNull(),
    status: transactionStatusEnum("status").default("pending").notNull(),
    expiresAt: timestamp("expiresAt").notNull(),
    completedAt: timestamp("completedAt"),
    checkInQrCode: text("checkInQrCode"),
    createdAt: timestamp("createdAt").defaultNow().notNull(),
    updatedAt: timestamp("updatedAt").defaultNow().notNull(),
  },
  (t) => [
    index("booking_id_idx").on(t.bookingId),
    index("stripe_session_id_idx").on(t.stripeSessionId),
    index("payment_transaction_status_idx").on(t.status),
  ],
);

export type Payment = typeof payments.$inferSelect;
export type InsertPayment = typeof payments.$inferInsert;

/**
 * RELATIONS
 */

export const userRelations = relations(user, ({ many }) => ({
  bookings: many(bookings),
}));

export const servicesRelations = relations(services, ({ many }) => ({
  bookings: many(bookings),
}));

export const bookingsRelations = relations(bookings, ({ one }) => ({
  service: one(services, {
    fields: [bookings.serviceId],
    references: [services.id],
  }),
  payment: one(payments), // Relacionamento 1:1 com Payment
  user: one(user, {
    fields: [bookings.userId],
    references: [user.id],
  }),
}));

export const paymentsRelations = relations(payments, ({ one }) => ({
  booking: one(bookings, {
    fields: [payments.bookingId],
    references: [bookings.id],
  }),
}));
