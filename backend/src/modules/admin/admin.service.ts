import { adminRepository } from "./admin.repository";
import { UpdateBusinessHourInput, AddClosedDayInput } from "./admin.schema";

export class AdminService {
  // --- Business Hours ---

  async getBusinessHours() {
    return adminRepository.getBusinessHours();
  }

  async updateBusinessHours(data: UpdateBusinessHourInput) {
    if (data.dayOfWeek < 0 || data.dayOfWeek > 6) {
      throw new Error("Invalid day of week");
    }
    // Poderia validar openTime < closeTime aqui, mas vamos deixar simples por enquanto

    return adminRepository.updateBusinessHour(data);
  }

  // --- Closed Days ---

  async getClosedDays() {
    return adminRepository.getClosedDays();
  }

  async addClosedDay(data: AddClosedDayInput) {
    // Validar se data é futura? Opcional.

    // Transformar AddClosedDayInput em InsertClosedDay se necessário
    // No schema do banco, 'reason' pode ser null, no input é optional.
    return adminRepository.addClosedDay({
      date: data.date,
      reason: data.reason || null,
    });
  }

  async removeClosedDay(date: string) {
    return adminRepository.removeClosedDay(date);
  }
}

export const adminService = new AdminService();
