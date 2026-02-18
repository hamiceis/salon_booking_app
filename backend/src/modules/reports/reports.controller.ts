import { FastifyReply, FastifyRequest } from "fastify";
import { reportsService } from "./reports.service";

export function ReportsController() {
  async function getStats(req: FastifyRequest, reply: FastifyReply) {
    try {
      const stats = await reportsService.getStats();
      return reply.send(stats);
    } catch (error) {
      req.log.error(error);
      return reply.status(500).send({ error: "Failed to fetch stats" });
    }
  }

  return {
    getStats,
  };
}

export const reportsController = ReportsController();
