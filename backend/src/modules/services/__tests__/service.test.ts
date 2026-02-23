import { describe, it, expect, vi, beforeEach } from "vitest";
import { serviceService } from "../service.service";
import { serviceRepository } from "../service.repository";

vi.mock("../service.repository", () => ({
  serviceRepository: {
    findAll: vi.fn(),
    findById: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  },
}));

describe("ServiceService", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("getAllServices", () => {
    it("should return a list of services", async () => {
      vi.mocked(serviceRepository.findAll).mockResolvedValueOnce([
        { id: "1", name: "Haircut" },
      ] as any);

      const result = await serviceService.getAllServices();
      expect(result).toHaveLength(1);
      expect(result[0].name).toBe("Haircut");
    });
  });

  describe("createService", () => {
    it("should create a service", async () => {
      const mockService = { id: "2", name: "Coloring", price: "100" };
      vi.mocked(serviceRepository.create).mockResolvedValueOnce(
        mockService as any,
      );

      const result = await serviceService.createService({
        name: "Coloring",
        price: "100",
        bookingFee: "20",
        durationMinutes: 60,
        description: "Test",
        isActive: true,
      });

      expect(result).toEqual(mockService);
      expect(serviceRepository.create).toHaveBeenCalledTimes(1);
    });
  });

  describe("updateService", () => {
    it("should throw error if service to update does not exist", async () => {
      vi.mocked(serviceRepository.findById).mockResolvedValueOnce(undefined);

      await expect(
        serviceService.updateService("invalid-id", { name: "New Name" }),
      ).rejects.toThrow("Service not found");
    });

    it("should update existing service", async () => {
      vi.mocked(serviceRepository.findById).mockResolvedValueOnce({
        id: "1",
      } as any);
      vi.mocked(serviceRepository.update).mockResolvedValueOnce({
        id: "1",
        name: "New Name",
      } as any);

      const result = await serviceService.updateService("1", {
        name: "New Name",
      });
      expect(result.name).toBe("New Name");
      expect(serviceRepository.update).toHaveBeenCalledWith("1", {
        name: "New Name",
      });
    });
  });

  describe("deleteService", () => {
    it("should throw error if service to delete does not exist", async () => {
      vi.mocked(serviceRepository.findById).mockResolvedValueOnce(undefined);

      await expect(serviceService.deleteService("invalid-id")).rejects.toThrow(
        "Service not found",
      );
    });

    it("should delete existing service", async () => {
      vi.mocked(serviceRepository.findById).mockResolvedValueOnce({
        id: "1",
      } as any);
      vi.mocked(serviceRepository.delete).mockResolvedValueOnce([
        { id: "1" },
      ] as any);

      await serviceService.deleteService("1");
      expect(serviceRepository.delete).toHaveBeenCalledWith("1");
    });
  });
});
