import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import {
  user,
  account,
  services,
  businessHours,
  bookings,
  payments,
  closedDays,
  session,
  verification,
  // Relations are available in schema but not needed for raw insertion
} from "./src/shared/database/schema";
import { hashPassword } from "./src/shared/utils/password";
import { nanoid } from "nanoid";

const { Pool } = pg;

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  throw new Error("DATABASE_URL environment variable is not set");
}

async function seed() {
  console.log("🌱 Iniciando seed do banco de dados...\n");

  // Create connection
  const pool = new Pool({
    connectionString: DATABASE_URL,
  });

  const db = drizzle(pool);

  try {
    // Clear existing data
    console.log("🗑️  Limpando dados existentes...");
    // Order matters due to potential foreign key constraints (though not strictly enforced in basic schema, good practice)
    await db.delete(payments);
    await db.delete(bookings);
    await db.delete(closedDays);
    await db.delete(businessHours);
    await db.delete(services);
    await db.delete(session);
    await db.delete(account);
    await db.delete(verification);
    await db.delete(user);

    // Seed Admin User
    console.log("👤 Criando usuário administrador...");
    const adminPassword = await hashPassword("admin123");
    const adminId = nanoid();
    const now = new Date();

    await db.insert(user).values({
      id: adminId,
      name: "Administrador",
      email: "admin@salao.com",
      emailVerified: true,
      role: "admin",
      createdAt: now,
      updatedAt: now,
    });

    await db.insert(account).values({
      id: nanoid(),
      accountId: adminId,
      providerId: "credential",
      userId: adminId,
      password: adminPassword,
      createdAt: now,
      updatedAt: now,
    });
    console.log("✅ Admin criado: admin@salao.com / admin123\n");

    // Seed Services
    console.log("📝 Adicionando serviços...");
    const servicesData = [
      {
        name: "Corte Feminino",
        description: "Corte moderno com acabamento perfeito",
        price: "85.00",
        durationMinutes: 45,
        isActive: true,
      },
      {
        name: "Corte Masculino",
        description: "Corte clássico ou moderno",
        price: "55.00",
        durationMinutes: 30,
        isActive: true,
      },
      {
        name: "Coloração",
        description: "Coloração profissional com produtos premium",
        price: "150.00",
        durationMinutes: 90,
        isActive: true,
      },
      {
        name: "Tratamento Capilar",
        description: "Hidratação e reconstrução dos fios",
        price: "120.00",
        durationMinutes: 60,
        isActive: true,
      },
      {
        name: "Manicure",
        description: "Manicure completa com esmaltação",
        price: "45.00",
        durationMinutes: 45,
        isActive: true,
      },
      {
        name: "Pedicure",
        description: "Pedicure completa com esmaltação",
        price: "50.00",
        durationMinutes: 50,
        isActive: true,
      },
      {
        name: "Sobrancelha",
        description: "Design e coloração de sobrancelha",
        price: "35.00",
        durationMinutes: 30,
        isActive: true,
      },
    ];

    await db.insert(services).values(servicesData);
    console.log(`✅ ${servicesData.length} serviços adicionados\n`);

    // Buscar os serviços criados para pegar seus UUIDs
    const createdServices = await db.select().from(services);
    console.log(`📋 ${createdServices.length} serviços carregados com UUIDs\n`);

    // Seed Business Hours
    console.log("⏰ Configurando horários de funcionamento...");
    const businessHoursData = [
      { dayOfWeek: 0, isOpen: false, openTime: "00:00", closeTime: "00:00" }, // Domingo
      { dayOfWeek: 1, isOpen: true, openTime: "09:00", closeTime: "19:00" }, // Segunda
      { dayOfWeek: 2, isOpen: true, openTime: "09:00", closeTime: "19:00" }, // Terça
      { dayOfWeek: 3, isOpen: true, openTime: "09:00", closeTime: "19:00" }, // Quarta
      { dayOfWeek: 4, isOpen: true, openTime: "09:00", closeTime: "19:00" }, // Quinta
      { dayOfWeek: 5, isOpen: true, openTime: "09:00", closeTime: "20:00" }, // Sexta
      { dayOfWeek: 6, isOpen: true, openTime: "10:00", closeTime: "18:00" }, // Sábado
    ];

    await db.insert(businessHours).values(businessHoursData);
    console.log(`✅ Horários configurados\n`);

    // Seed Closed Days
    console.log("🚫 Adicionando dias fechados...");
    const today = new Date();
    const closedDaysData = [
      {
        date: new Date(today.getFullYear(), today.getMonth(), 1)
          .toISOString()
          .split("T")[0],
        reason: "Feriado Nacional",
      },
      {
        date: new Date(today.getFullYear(), today.getMonth(), 25)
          .toISOString()
          .split("T")[0],
        reason: "Manutenção",
      },
    ];

    await db.insert(closedDays).values(closedDaysData);
    console.log(`✅ ${closedDaysData.length} dias fechados adicionados\n`);

    // Seed Bookings and Payments
    console.log("📅 Adicionando agendamentos e pagamentos...");
    const names = [
      "Maria Silva",
      "João Santos",
      "Ana Costa",
      "Carlos Oliveira",
      "Fernanda Martins",
      "Pedro Alves",
      "Juliana Rocha",
      "Ricardo Gomes",
    ];

    const phones = [
      "11999999999",
      "11988888888",
      "11977777777",
      "11966666666",
      "11955555555",
      "11944444444",
      "11933333333",
      "11922222222",
    ];

    const emails = [
      "maria@email.com",
      "joao@email.com",
      "ana@email.com",
      "carlos@email.com",
      "fernanda@email.com",
      "pedro@email.com",
      "juliana@email.com",
      "ricardo@email.com",
    ];

    let bookingCount = 0;
    const bookingsToInsert = [];
    const paymentsToInsert = [];

    // Create bookings for next 30 days
    for (let i = 1; i <= 30; i++) {
      const bookingDate = new Date(today);
      bookingDate.setDate(bookingDate.getDate() + i);
      const dateStr = bookingDate.toISOString().split("T")[0];

      // Skip Sundays
      if (bookingDate.getDay() === 0) continue;

      // 3-5 bookings per day
      const bookingsPerDay = Math.floor(Math.random() * 3) + 3;

      for (let j = 0; j < bookingsPerDay; j++) {
        const serviceIndex = Math.floor(Math.random() * createdServices.length);
        const customerIndex = Math.floor(Math.random() * names.length);
        const hours = Math.floor(Math.random() * 10) + 9; // 9-18
        const minutes = Math.random() > 0.5 ? "00" : "30";
        const timeStr = `${String(hours).padStart(2, "0")}:${minutes}`;

        // Ensure bookingCode length <= 20
        const bookingCode = `BK${Math.random()
          .toString(36)
          .substring(2, 10)
          .toUpperCase()}`;

        // Define explicit literal types for status to match schema enums
        const paymentStatusOptions = ["paid", "pending", "expired"] as const;
        const randomPaymentStatus =
          paymentStatusOptions[
            Math.floor(Math.random() * paymentStatusOptions.length)
          ];

        // Map payment status to booking status
        let bookingStatus:
          | "pending"
          | "confirmed"
          | "cancelled"
          | "completed"
          | "no-show" = "pending";
        if (randomPaymentStatus === "paid") {
          bookingStatus = "confirmed";
        } else if (randomPaymentStatus === "expired") {
          bookingStatus = "cancelled";
        }

        bookingsToInsert.push({
          bookingCode,
          serviceId: createdServices[serviceIndex].id, // Usar UUID do serviço
          customerName: names[customerIndex],
          customerPhone: phones[customerIndex],
          customerEmail: emails[customerIndex],
          bookingDate: dateStr,
          bookingTime: timeStr,
          status: bookingStatus,
          paymentStatus: randomPaymentStatus, // randomPaymentStatus is already typed as "paid" | "pending" | "expired"
        });

        bookingCount++;
      }
    }

    // Insert bookings in batches and collect their IDs
    const createdBookings = [];
    for (let i = 0; i < bookingsToInsert.length; i += 100) {
      const batch = bookingsToInsert.slice(i, i + 100);
      const inserted = await db.insert(bookings).values(batch).returning();
      createdBookings.push(...inserted);
    }
    console.log(`✅ ${bookingsToInsert.length} agendamentos adicionados`);

    // Now create payments using the created booking UUIDs
    for (let i = 0; i < createdBookings.length; i++) {
      const booking = createdBookings[i];
      const serviceIndex = createdServices.findIndex(
        (s) => s.id === booking.serviceId,
      );
      const servicePrice = parseFloat(createdServices[serviceIndex].price);
      const bookingFee = 5.0;
      const remainingAmount = servicePrice - bookingFee;
      const expiresAt = new Date(today.getTime() + 5 * 60 * 1000);

      // Map payment status to payment status (they have different enums)
      let paymentStatusForPayments:
        | "pending"
        | "completed"
        | "expired"
        | "failed" = "pending";
      if (booking.paymentStatus === "paid") {
        paymentStatusForPayments = "completed";
      } else if (booking.paymentStatus === "expired") {
        paymentStatusForPayments = "expired";
      }

      // Generate Stripe Session ID (simulated)
      const stripeSessionId = `sess_${Math.random()
        .toString(36)
        .substring(2, 20)}`;

      const paymentMethod = Math.random() > 0.5 ? "pix" : "card";

      paymentsToInsert.push({
        bookingId: booking.id, // Usar UUID do booking
        stripeSessionId,
        amount: servicePrice.toString(),
        bookingFee: bookingFee.toString(),
        remainingAmount: remainingAmount.toString(),
        paymentMethod: paymentMethod as "pix" | "card",
        status: paymentStatusForPayments,
        expiresAt: expiresAt,
        completedAt: booking.paymentStatus === "paid" ? new Date() : null,
        checkInQrCode: `QR_${booking.bookingCode}`,
      });
    }

    // Insert payments in batches
    for (let i = 0; i < paymentsToInsert.length; i += 100) {
      const batch = paymentsToInsert.slice(i, i + 100);
      await db.insert(payments).values(batch);
    }
    console.log(`✅ ${paymentsToInsert.length} pagamentos adicionados\n`);

    console.log("🎉 Seed concluído com sucesso!");
    console.log(`\n📊 Resumo dos dados adicionados:`);
    console.log(`   • Usuários: 1 (admin)`);
    console.log(`   • Serviços: ${servicesData.length}`);
    console.log(`   • Agendamentos: ${bookingsToInsert.length}`);
    console.log(`   • Pagamentos: ${paymentsToInsert.length}`);
    console.log(`   • Dias fechados: ${closedDaysData.length}\n`);
  } catch (error) {
    console.error("❌ Erro durante seed:", error);
    throw error;
  } finally {
    await pool.end();
  }
}

seed().catch(console.error);
