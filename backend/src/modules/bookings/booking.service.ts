import { nanoid } from "nanoid";
import { parseISO, getDay } from "date-fns";
import { bookingRepository } from "./booking.repository";
import { CreateBookingInput, GetBookingsInput } from "./booking.schema";
import { emitNotification } from "../../shared/socket";
import { Booking } from "../../shared/database";

export class BookingService {
  async getActiveServices() {
    return bookingRepository.getActiveServices();
  }

  async getAvailableSlots(serviceId: string, date: string) {
    const service = await bookingRepository.getServiceById(serviceId);
    if (!service) return [];

    // Usar date-fns para garantir parsing correto sem problemas de timezone
    const parsedDate = parseISO(date); // YYYY-MM-DD -> Date
    const dayOfWeek = getDay(parsedDate); // 0 = Domingo, 6 = Sábado

    // Verificar dias fechados
    const isClosed = await bookingRepository.isDateClosed(date);
    if (isClosed) return [];

    // Obter horários de funcionamento
    const businessHour =
      await bookingRepository.getBusinessHoursByDay(dayOfWeek);
    if (!businessHour || !businessHour.isOpen) return [];

    const [openHour, openMin] = businessHour.openTime.split(":").map(Number);
    const [closeHour, closeMin] = businessHour.closeTime.split(":").map(Number);

    // Obter agendamentos existentes
    const existingBookings = await bookingRepository.getBookingsByDate(date);

    // Gerar slots
    const slots: string[] = [];
    let currentHour = openHour;
    let currentMin = openMin;

    while (
      currentHour < closeHour ||
      (currentHour === closeHour && currentMin < closeMin)
    ) {
      const timeStr = `${String(currentHour).padStart(2, "0")}:${String(currentMin).padStart(2, "0")}`;

      // Verificar disponibilidade
      const isAvailable = !existingBookings.some((booking) => {
        const bookingStartMin =
          parseInt(booking.bookingTime.split(":")[0]) * 60 +
          parseInt(booking.bookingTime.split(":")[1]);

        const slotStartMin = currentHour * 60 + currentMin;
        const slotEndMin = slotStartMin + service.durationMinutes;
        const bookingEndMin = bookingStartMin + service.durationMinutes;

        // Verificar sobreposição
        // O slot se sobrepõe se: InicioSlot < FimAgendamento E FimSlot > InicioAgendamento
        return slotStartMin < bookingEndMin && slotEndMin > bookingStartMin;
      });

      if (isAvailable) {
        slots.push(timeStr);
      }

      currentMin += 30;
      if (currentMin >= 60) {
        currentHour += 1;
        currentMin = 0;
      }
    }

    return slots;
  }

  async createBooking(input: CreateBookingInput) {
    const service = await bookingRepository.getServiceById(input.serviceId);
    if (!service) {
      throw new Error("Service not found");
    }

    const bookingCode = "BK" + nanoid(8).toUpperCase();

    const booking = await bookingRepository.createBooking({
      bookingCode,
      serviceId: input.serviceId,
      customerName: input.customerName,
      customerPhone: input.customerPhone,
      customerEmail: input.customerEmail,
      bookingDate: input.date,
      bookingTime: input.time,
    });

    // Emitir notificação em tempo real
    emitNotification({
      type: "booking_created",
      bookingCode,
      customerName: input.customerName,
      timestamp: new Date().toISOString(),
    });

    return { bookingCode, service, booking };
  }

  async getBookingByCode(bookingCode: string) {
    const booking = await bookingRepository.getBookingByCode(bookingCode);

    if (!booking) return null;

    // O repositório já retorna o serviço e o pagamento aninhados graças ao 'with'
    const { service, payment, ...bookingData } = booking;

    return {
      booking: bookingData,
      service,
      payment,
      qrCode: payment?.checkInQrCode || null,
    };
  }

  async getBookings(filters: GetBookingsInput) {
    const page = filters.page || 1;
    const limit = filters.limit || 10;
    const offset = (page - 1) * limit;

    const { data, total } = await bookingRepository.findAll({
      ...filters,
      limit,
      offset,
    });

    const totalPages = Math.ceil(total / limit);

    return {
      data,
      meta: {
        page,
        limit,
        total,
        totalPages,
      },
    };
  }

  async updateStatus(id: string, status: Booking["status"]) {
    return bookingRepository.updateStatus(id, status);
  }

  async getMyBookings(userId: string) {
    return bookingRepository.findByUserId(userId);
  }

  async cancelBooking(id: string) {
    return bookingRepository.updateStatus(id, "cancelled");
  }
}

export const bookingService = new BookingService();
