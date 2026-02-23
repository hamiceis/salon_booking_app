import { eq, and, gte, lte, ilike, or, count, desc, asc } from "drizzle-orm";
import { db } from "../../shared/database";

import {
  bookings,
  businessHours,
  closedDays,
  services,
  InsertBooking,
  Booking,
} from "../../shared/database/schema";

// Repository responsible for booking-related database operations
export function BookingRepository() {
  // Retorna todos os serviços ativos
  async function getActiveServices() {
    return db.query.services.findMany({
      where: eq(services.isActive, true),
    });
  }

  // Busca um serviço pelo ID
  async function getServiceById(serviceId: string) {
    return db.query.services.findFirst({
      where: eq(services.id, serviceId),
    });
  }

  // Retorna o horário de funcionamento para um dia específico da semana (0 = Domingo)
  async function getBusinessHoursByDay(dayOfWeek: number) {
    return db.query.businessHours.findFirst({
      where: eq(businessHours.dayOfWeek, dayOfWeek),
    });
  }

  // Verifica se uma data específica está fechada (feriado ou folga)
  async function isDateClosed(date: string) {
    const day = await db.query.closedDays.findFirst({
      where: eq(closedDays.date, date),
    });
    return !!day; // Retorna true se encontrou
  }

  // Retorna todos os agendamentos de uma data específica
  async function getBookingsByDate(date: string) {
    return db.query.bookings.findMany({
      where: eq(bookings.bookingDate, date),
    });
  }

  // Cria um novo agendamento no banco de dados
  async function createBooking(data: InsertBooking) {
    const result = await db.insert(bookings).values(data).returning();
    return result[0];
  }

  // Busca um agendamento pelo código único (ex: BK123456)
  // Agora traz também o serviço e o pagamento associados de forma automática
  async function getBookingByCode(bookingCode: string) {
    return db.query.bookings.findFirst({
      where: eq(bookings.bookingCode, bookingCode),
      with: {
        service: true,
        payment: true,
      },
    });
  }

  // Busca agendamentos com filtros e paginação
  async function findAll(filters: {
    dateFrom?: string;
    dateTo?: string;
    status?: string;
    paymentStatus?: string;
    search?: string;
    limit?: number;
    offset?: number;
  }) {
    const conditions = [];

    // Filtro por data inicial
    if (filters.dateFrom) {
      conditions.push(gte(bookings.bookingDate, filters.dateFrom));
    }
    // Filtro por data final
    if (filters.dateTo) {
      conditions.push(lte(bookings.bookingDate, filters.dateTo));
    }
    // Filtro por status do agendamento
    if (filters.status) {
      conditions.push(eq(bookings.status, filters.status as any));
    }
    // Filtro por status do pagamento
    if (filters.paymentStatus) {
      conditions.push(eq(bookings.paymentStatus, filters.paymentStatus as any));
    }
    // Filtro de busca (nome, telefone ou código)
    if (filters.search) {
      const searchStr = `%${filters.search}%`;
      conditions.push(
        or(
          ilike(bookings.customerName, searchStr),
          ilike(bookings.customerPhone, searchStr),
          ilike(bookings.bookingCode, searchStr),
        ),
      );
    }

    const limit = filters.limit || 10;
    const offset = filters.offset || 0;

    // Busca os dados paginados com as condições acima
    // Podemos usar 'with' aqui se quisermos retornar o nome do serviço na lista, por exemplo
    const data = await db.query.bookings.findMany({
      where: and(...conditions),
      limit: limit,
      offset: offset,
      orderBy: desc(bookings.bookingDate),
      with: {
        service: true, // Já traz o serviço populado se o front precisar
      },
    });

    // Conta o total de registros para a paginação de forma eficiente
    const [totalResult] = await db
      .select({ count: count() })
      .from(bookings)
      .where(and(...conditions));

    return {
      data,
      total: totalResult?.count || 0,
    };
  }

  // Atualiza o status de um agendamento
  async function updateStatus(id: string, status: Booking["status"]) {
    const result = await db
      .update(bookings)
      .set({ status: status, updatedAt: new Date() })
      .where(eq(bookings.id, id))
      .returning();
    return result[0];
  }

  //Atualiza o status do pagamento do agendamento
  async function updatedStatusPayment(
    id: string,
    status: Booking["paymentStatus"],
  ) {
    const result = await db
      .update(bookings)
      .set({ paymentStatus: status, updatedAt: new Date() })
      .where(eq(bookings.id, id))
      .returning();
    return result[0];
  }

  // Busca agendamentos vinculados a um userId
  async function findByUserId(userId: string) {
    return db.query.bookings.findMany({
      where: eq(bookings.userId, userId),
      orderBy: desc(bookings.bookingDate),
      with: {
        service: true,
      },
    });
  }

  return {
    getActiveServices,
    getServiceById,
    getBusinessHoursByDay,
    isDateClosed,
    getBookingsByDate,
    createBooking,
    getBookingByCode,
    findAll,
    findByUserId,
    updateStatus,
    updatedStatusPayment,
  };
}

export const bookingRepository = BookingRepository();
