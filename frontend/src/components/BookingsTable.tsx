import { useState, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Badge } from "@/components/ui/badge";
import BookingFilters, { BookingFiltersState } from "./BookingFilters";
import BookingActions from "./BookingActions";
import { Booking } from "../types";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { parseLocalDate } from "@/lib/utils";
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
  PaginationEllipsis,
} from "@/components/ui/pagination";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";

interface BookingResponse {
  data: Booking[];
  meta: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export default function BookingsTable() {
  const [currentPage, setCurrentPage] = useState(1);
  const [filters, setFilters] = useState<BookingFiltersState>({
    searchTerm: "",
    paymentStatus: "",
    bookingStatus: "",
    dateFrom: "",
    dateTo: "",
  });

  const {
    data: response, // response agora é { data, meta }
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["bookings", filters, currentPage], // Adiciona currentPage à key
    queryFn: async () => {
      // Build query params
      const params: any = {
        page: currentPage,
        limit: 10,
      };
      if (filters.searchTerm) params.search = filters.searchTerm;
      if (filters.paymentStatus) params.paymentStatus = filters.paymentStatus;
      if (filters.bookingStatus) params.status = filters.bookingStatus;
      if (filters.dateFrom) params.dateFrom = filters.dateFrom;
      if (filters.dateTo) params.dateTo = filters.dateTo;

      const response = await api.get<BookingResponse>("/bookings", { params });
      return response.data;
    },
  });

  const bookings = response?.data;
  const meta = response?.meta;

  const handleResetFilters = useCallback(() => {
    setFilters({
      searchTerm: "",
      paymentStatus: "",
      bookingStatus: "",
      dateFrom: "",
      dateTo: "",
    });
    setCurrentPage(1); // Resetar página ao limpar filtros
  }, []);

  const handleFilterChange = useCallback((newFilters: BookingFiltersState) => {
    setFilters(newFilters);
    setCurrentPage(1); // Resetar página ao filtrar
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "confirmed":
        return "bg-green-100 text-green-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "completed":
        return "bg-blue-100 text-blue-800";
      case "cancelled":
        return "bg-red-100 text-red-800";
      case "no-show":
        return "bg-orange-100 text-orange-800";
      default:
        return "bg-slate-100 text-slate-800";
    }
  };

  const getPaymentStatusColor = (status: string) => {
    switch (status) {
      case "paid":
        return "bg-green-100 text-green-800";
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "expired":
        return "bg-red-100 text-red-800";
      case "failed":
        return "bg-red-100 text-red-800";
      default:
        return "bg-slate-100 text-slate-800";
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "confirmed":
        return "Confirmado";
      case "pending":
        return "Pendente";
      case "completed":
        return "Concluído";
      case "cancelled":
        return "Cancelado";
      case "no-show":
        return "Não Compareceu";
      default:
        return status;
    }
  };

  const getPaymentStatusLabel = (status: string) => {
    switch (status) {
      case "paid":
        return "Pago";
      case "pending":
        return "Pendente";
      case "expired":
        return "Expirado";
      case "failed":
        return "Falhou";
      default:
        return status;
    }
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-rose-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <BookingFilters
        filters={filters}
        onFiltersChange={handleFilterChange}
        onReset={handleResetFilters}
      />

      {bookings?.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-slate-600">
            {bookings && bookings.length === 0
              ? "Nenhum agendamento encontrado"
              : "Nenhum agendamento corresponde aos filtros"}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          <ScrollArea className="w-full whitespace-nowrap rounded-md border border-slate-200 dark:border-zinc-800">
            <table className="w-full">
              <thead>
                <tr className="border-b border-slate-200 dark:border-zinc-800">
                  <th className="text-left py-3 px-4 font-semibold text-slate-900 dark:text-slate-200">
                    Código
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-slate-900 dark:text-slate-200">
                    Cliente
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-slate-900 dark:text-slate-200">
                    Data/Hora
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-slate-90 dark:text-slate-200">
                    Status
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-slate-900 dark:text-slate-200">
                    Pagamento
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-slate-900 dark:text-slate-200">
                    Ações
                  </th>
                </tr>
              </thead>
              <tbody>
                {bookings?.map((booking) => (
                  <tr
                    key={booking.id}
                    className="border-b border-slate-100 dark:border-zinc-800 hover:bg-slate-50 dark:hover:bg-zinc-800/50 transition-colors"
                  >
                    <td className="py-3 px-4">
                      <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                        {booking.bookingCode}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <div>
                        <p className="font-medium text-slate-900 dark:text-slate-200">
                          {booking.customerName}
                        </p>
                        <p className="text-sm text-slate-600 dark:text-slate-400">
                          {booking.customerPhone}
                        </p>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div>
                        <p className="font-medium text-slate-900 dark:text-slate-200">
                          {format(
                            parseLocalDate(booking.bookingDate),
                            "dd/MM/yyyy",
                            {
                              locale: ptBR,
                            },
                          )}
                        </p>
                        <p className="text-sm text-slate-600 dark:text-slate-400">
                          {booking.bookingTime}
                        </p>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <Badge className={getStatusColor(booking.status)}>
                        {getStatusLabel(booking.status)}
                      </Badge>
                    </td>
                    <td className="py-3 px-4">
                      <Badge
                        className={getPaymentStatusColor(booking.paymentStatus)}
                      >
                        {getPaymentStatusLabel(booking.paymentStatus)}
                      </Badge>
                    </td>
                    <td className="py-3 px-4">
                      <BookingActions
                        bookingId={booking.id}
                        currentStatus={booking.status}
                        onActionComplete={() => refetch()}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            <ScrollBar orientation="horizontal" />
          </ScrollArea>

          {/* Pagination Controls */}
          {meta && meta.totalPages > 1 && (
            <div className="mt-4">
              <Pagination>
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious
                      onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                      className={
                        meta.page === 1
                          ? "pointer-events-none opacity-50"
                          : "cursor-pointer"
                      }
                    />
                  </PaginationItem>

                  {/* Lógica simples de paginação: mostrar todas páginas para < 7, ou lógica simplificada */}
                  {Array.from({ length: meta.totalPages }, (_, i) => i + 1)
                    .slice(
                      Math.max(0, meta.page - 3),
                      Math.min(meta.totalPages, meta.page + 2),
                    )
                    .map((page) => (
                      <PaginationItem key={page}>
                        <PaginationLink
                          isActive={page === meta.page}
                          onClick={() => setCurrentPage(page)}
                          className="cursor-pointer"
                        >
                          {page}
                        </PaginationLink>
                      </PaginationItem>
                    ))}

                  {meta.totalPages > 5 && meta.page < meta.totalPages - 2 && (
                    <PaginationItem>
                      <PaginationEllipsis />
                    </PaginationItem>
                  )}

                  <PaginationItem>
                    <PaginationNext
                      onClick={() =>
                        setCurrentPage((p) => Math.min(meta.totalPages, p + 1))
                      }
                      className={
                        meta.page === meta.totalPages
                          ? "pointer-events-none opacity-50"
                          : "cursor-pointer"
                      }
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
              <div className="text-center text-sm text-slate-500 mt-2">
                Página {meta.page} de {meta.totalPages} (Total: {meta.total})
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
