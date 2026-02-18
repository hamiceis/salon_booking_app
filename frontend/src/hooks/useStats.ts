import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";

export interface StatsData {
  totalBookings: number;
  totalRevenue: number;
  bookingsByStatus: { status: string; count: number }[];
  paymentsByStatus: { status: string; count: number }[];
  revenueByMonth: { month: string; revenue: number }[];
  popularServices: { name: string; count: number }[];
}

/**
 * Hook para buscar estatísticas administrativas do dashboard.
 * Consome o endpoint /reports/stats e faz cache dos dados por 5 minutos via React Query.
 */
export function useStats(enabled = true) {
  return useQuery({
    queryKey: ["admin-stats"],
    queryFn: async () => {
      const { data } = await api.get<StatsData>("/reports/stats");
      return data;
    },
    enabled, // Só faz a query se enabled for true
    staleTime: 5 * 60 * 1000, // 5 minutes
  });
}
