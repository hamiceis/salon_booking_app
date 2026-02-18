import { eq, asc, desc } from "drizzle-orm";
import { db } from "../../shared/database";
import {
  businessHours,
  closedDays,
  InsertClosedDay,
} from "../../shared/database/schema";
import { UpdateBusinessHourInput } from "./admin.schema";

export function AdminRepository() {
  // --- Business Hours ---

  async function getBusinessHours() {
    return db.query.businessHours.findMany({
      orderBy: asc(businessHours.dayOfWeek),
    });
  }

  async function updateBusinessHour(data: UpdateBusinessHourInput) {
    // Tenta atualizar. Se não existir (edge case), deveria criar, mas o seed garante que existem 0-6.
    // Vamos assumir update baseada no dayOfWeek.
    const result = await db
      .update(businessHours)
      .set({
        isOpen: data.isOpen,
        openTime: data.openTime,
        closeTime: data.closeTime,
        updatedAt: new Date(),
      })
      .where(eq(businessHours.dayOfWeek, data.dayOfWeek))
      .returning();

    return result[0];
  }

  // --- Closed Days ---

  async function getClosedDays() {
    return db.query.closedDays.findMany({
      orderBy: desc(closedDays.date),
    });
  }

  async function addClosedDay(data: InsertClosedDay) {
    // Verifica se já existe para evitar erro de chave/duplicidade se não houver constraint
    // Mas schema não tem unique na data, então vamos apenas inserir.
    // Melhor verificar antes para evitar duplicados lógicos.
    const existing = await db.query.closedDays.findFirst({
      where: eq(closedDays.date, data.date),
    });

    if (existing) {
      return existing; // Ou lançar erro, mas idempotência é bom.
    }

    const result = await db.insert(closedDays).values(data).returning();
    return result[0];
  }

  async function removeClosedDay(date: string) {
    const result = await db
      .delete(closedDays)
      .where(eq(closedDays.date, date))
      .returning();
    return result[0];
  }

  return {
    getBusinessHours,
    updateBusinessHour,
    getClosedDays,
    addClosedDay,
    removeClosedDay,
  };
}

export const adminRepository = AdminRepository();
