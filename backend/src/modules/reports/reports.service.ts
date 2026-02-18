import { db } from "../../shared/database";
import { bookings, payments, services } from "../../shared/database/schema";
import { count, sum, eq, sql, desc } from "drizzle-orm";

export class ReportsService {
  async getStats() {
    // 1. Total de Agendamentos
    const [totalBookingsResult] = await db
      .select({ count: count() })
      .from(bookings);
    const totalBookings = totalBookingsResult?.count || 0;

    // 2. Receita Total (de pagamentos concluídos)
    const [totalRevenueResult] = await db
      .select({ total: sum(payments.amount) })
      .from(payments)
      .where(eq(payments.status, "completed"));
    const totalRevenue = Number(totalRevenueResult?.total || 0);

    // 3. Agendamentos por Status
    const bookingsByStatus = await db
      .select({
        status: bookings.status,
        count: count(),
      })
      .from(bookings)
      .groupBy(bookings.status);

    // 4. Receita por Mês (Últimos 6 meses)
    // Nota: A sintaxe SQLite/Postgres difere ligeiramente. Assumindo Postgres por enquanto com base em 'drizzle-orm/pg-core'.
    // Ajustado para truncamento de data padrão SQL
    const revenueByMonth = await db
      .select({
        month: sql<string>`TO_CHAR(${payments.createdAt}, 'YYYY-MM')`,
        revenue: sum(payments.amount),
      })
      .from(payments)
      .where(eq(payments.status, "completed"))
      .groupBy(sql`TO_CHAR(${payments.createdAt}, 'YYYY-MM')`)
      .orderBy(sql`TO_CHAR(${payments.createdAt}, 'YYYY-MM')`)
      .limit(6);

    // 5. Serviços Populares
    const popularServices = await db
      .select({
        name: services.name,
        count: count(bookings.id),
      })
      .from(bookings)
      .innerJoin(services, eq(bookings.serviceId, services.id))
      .groupBy(services.name)
      .orderBy(desc(count(bookings.id)))
      .limit(5);

    // 6. Pagamentos por Status (do agendamento, não da transação)
    const paymentsByStatus = await db
      .select({
        status: bookings.paymentStatus,
        count: count(),
      })
      .from(bookings)
      .groupBy(bookings.paymentStatus);

    // Preencher meses vazios com 0 nos últimos 6 meses
    const last6Months: string[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, "0");
      last6Months.push(`${year}-${month}`);
    }

    const filledRevenueByMonth = last6Months.map(month => {
      const found = revenueByMonth.find(item => item.month === month);
      return {
        month,
        revenue: found ? Number(found.revenue) : 0,
      };
    });

    return {
      totalBookings,
      totalRevenue,
      bookingsByStatus: bookingsByStatus.map(item => ({
        status: item.status,
        count: Number(item.count),
      })),
      paymentsByStatus: paymentsByStatus.map(item => ({
        status: item.status,
        count: Number(item.count),
      })),
      revenueByMonth: filledRevenueByMonth,
      popularServices: popularServices.map(item => ({
        name: item.name,
        count: Number(item.count),
      })),
    };
  }
}

export const reportsService = new ReportsService();
