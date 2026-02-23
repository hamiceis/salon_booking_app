import { serviceRepository } from "./service.repository";
import { CreateServiceInput, UpdateServiceInput } from "./service.schema";

export class ServiceService {
  async getAllServices() {
    return serviceRepository.findAll();
  }

  async getServiceById(id: string) {
    return serviceRepository.findById(id);
  }

  async createService(data: CreateServiceInput) {
    return serviceRepository.create(data);
  }

  async updateService(id: string, data: UpdateServiceInput) {
    const service = await serviceRepository.findById(id);
    if (!service) {
      throw new Error("Service not found");
    }
    return serviceRepository.update(id, data);
  }

  async deleteService(id: string) {
    const service = await serviceRepository.findById(id);
    if (!service) {
      throw new Error("Service not found");
    }
    // TODO: Check for existing bookings prevents deletion?
    // Postgres will throw FK constraint error if bookings exist.
    // For now, we let it throw or the controller handle it.
    return serviceRepository.delete(id);
  }
}

export const serviceService = new ServiceService();
