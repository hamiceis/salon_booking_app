import { eq, desc } from "drizzle-orm";
import { db } from "../../shared/database";
import { services } from "../../shared/database/schema";
import { CreateServiceInput, UpdateServiceInput } from "./service.schema";

export function ServiceRepository() {
  async function findAll() {
    // Admin needs to see all services, active or not
    return db.query.services.findMany({
      orderBy: desc(services.createdAt),
    });
  }

  async function findById(id: string) {
    return db.query.services.findFirst({
      where: eq(services.id, id),
    });
  }

  async function create(data: CreateServiceInput) {
    const result = await db.insert(services).values(data).returning();
    return result[0];
  }

  async function update(id: string, data: UpdateServiceInput) {
    const result = await db
      .update(services)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(services.id, id))
      .returning();
    return result[0];
  }

  async function deleteService(id: string) {
    const result = await db
      .delete(services)
      .where(eq(services.id, id))
      .returning();
    return result[0];
  }

  return {
    findAll,
    findById,
    create,
    update,
    delete: deleteService,
  };
}

export const serviceRepository = ServiceRepository();
