import { useState, useTransition, useId, useEffect } from "react";
import { useDebounce } from "@/hooks/use-debounce";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card } from "@/components/ui/card";
import { X } from "lucide-react";
import DatePicker from "@/components/ui/date-picker";

export interface BookingFiltersState {
  searchTerm: string;
  paymentStatus: string;
  bookingStatus: string;
  dateFrom: string;
  dateTo: string;
}

interface BookingFiltersProps {
  filters: BookingFiltersState;
  onFiltersChange: (filters: BookingFiltersState) => void;
  onReset: () => void;
}

export default function BookingFilters({
  filters,
  onFiltersChange,
  onReset,
}: BookingFiltersProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isPending, startTransition] = useTransition();

  // IDs únicos para acessibilidade
  const searchId = useId();
  const paymentStatusId = useId();
  const bookingStatusId = useId();
  const dateFromId = useId();
  const dateToId = useId();

  // Local state for immediate input feedback
  const [localSearchTerm, setLocalSearchTerm] = useState(filters.searchTerm);
  const debouncedSearchTerm = useDebounce(localSearchTerm, 500);

  // Sync local state when external filters change (reset)
  useEffect(() => {
    setLocalSearchTerm(filters.searchTerm);
  }, [filters.searchTerm]);

  // Update parent when debounced value changes
  useEffect(() => {
    if (debouncedSearchTerm !== filters.searchTerm) {
      startTransition(() => {
        onFiltersChange({ ...filters, searchTerm: debouncedSearchTerm });
      });
    }
  }, [
    debouncedSearchTerm,
    filters.searchTerm,
    filters.paymentStatus,
    filters.bookingStatus,
    filters.dateFrom,
    filters.dateTo,
    onFiltersChange,
  ]);

  const handleSearchChange = (value: string) => {
    setLocalSearchTerm(value);
  };

  const handlePaymentStatusChange = (value: string) => {
    startTransition(() => {
      onFiltersChange({ ...filters, paymentStatus: value });
    });
  };

  const handleBookingStatusChange = (value: string) => {
    startTransition(() => {
      onFiltersChange({ ...filters, bookingStatus: value });
    });
  };

  const handleDateFromChange = (value: string) => {
    startTransition(() => {
      onFiltersChange({ ...filters, dateFrom: value });
    });
  };

  const handleDateToChange = (value: string) => {
    startTransition(() => {
      onFiltersChange({ ...filters, dateTo: value });
    });
  };

  const hasActiveFilters =
    filters.searchTerm ||
    filters.paymentStatus ||
    filters.bookingStatus ||
    filters.dateFrom ||
    filters.dateTo;

  return (
    <Card className="p-4 mb-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-semibold text-slate-900 dark:text-white">
          Filtros
        </h3>
        <div className="flex gap-2">
          {hasActiveFilters && (
            <Button
              size="sm"
              variant="outline"
              onClick={onReset}
              className="text-red-600 hover:text-red-700"
            >
              <X className="w-4 h-4 mr-1" />
              Limpar Filtros
            </Button>
          )}
          <Button
            size="sm"
            variant="outline"
            onClick={() => setIsExpanded(!isExpanded)}
          >
            {isExpanded ? "Recolher" : "Expandir"}
          </Button>
        </div>
      </div>

      {/* Quick Filters */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-3 mb-4">
        <div>
          <Label htmlFor={searchId} className="text-sm mb-2 block">
            Buscar (Nome/Telefone)
          </Label>
          <Input
            id={searchId}
            placeholder="Maria Silva, 11999..."
            value={localSearchTerm}
            onChange={(e) => handleSearchChange(e.target.value)}
            className="h-9"
          />
        </div>

        <div>
          <Label htmlFor={paymentStatusId} className="text-sm mb-2 block">
            Status Pagamento
          </Label>
          <Select
            value={filters.paymentStatus}
            onValueChange={handlePaymentStatusChange}
          >
            <SelectTrigger id={paymentStatusId} className="h-9">
              <SelectValue placeholder="Todos" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="paid">✓ Pago</SelectItem>
              <SelectItem value="pending">⏳ Pendente</SelectItem>
              <SelectItem value="expired">✗ Expirado</SelectItem>
              <SelectItem value="failed">✗ Falhou</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor={bookingStatusId} className="text-sm mb-2 block">
            Status Agendamento
          </Label>
          <Select
            value={filters.bookingStatus}
            onValueChange={handleBookingStatusChange}
          >
            <SelectTrigger id={bookingStatusId} className="h-9">
              <SelectValue placeholder="Todos" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="pending">⏳ Pendente</SelectItem>
              <SelectItem value="confirmed">✓ Confirmado</SelectItem>
              <SelectItem value="completed">✓ Concluído</SelectItem>
              <SelectItem value="cancelled">✗ Cancelado</SelectItem>
              <SelectItem value="no-show">✗ Não Compareceu</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Advanced Filters */}
      {isExpanded && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-4 border-t border-slate-200">
          <div>
            <Label htmlFor={dateFromId} className="text-sm mb-2 block">
              Data De
            </Label>
            <DatePicker
              value={filters.dateFrom}
              onChange={handleDateFromChange}
              placeholder="Selecione a data inicial"
            />
          </div>

          <div>
            <Label htmlFor={dateToId} className="text-sm mb-2 block">
              Data Até
            </Label>
            <DatePicker
              value={filters.dateTo}
              onChange={handleDateToChange}
              placeholder="Selecione a data final"
            />
          </div>
        </div>
      )}

      {/* Active Filters Display */}
      {hasActiveFilters && (
        <div className="mt-4 pt-4 border-t border-slate-200 flex flex-wrap gap-2">
          {filters.searchTerm && (
            <div className="bg-blue-100 text-blue-900 px-3 py-1 rounded-full text-sm">
              Busca: {filters.searchTerm}
            </div>
          )}
          {filters.paymentStatus && (
            <div className="bg-purple-100 text-purple-900 px-3 py-1 rounded-full text-sm">
              Pagamento: {filters.paymentStatus}
            </div>
          )}
          {filters.bookingStatus && (
            <div className="bg-green-100 text-green-900 px-3 py-1 rounded-full text-sm">
              Status: {filters.bookingStatus}
            </div>
          )}
          {filters.dateFrom && (
            <div className="bg-orange-100 text-orange-900 px-3 py-1 rounded-full text-sm">
              De: {filters.dateFrom}
            </div>
          )}
          {filters.dateTo && (
            <div className="bg-orange-100 text-orange-900 px-3 py-1 rounded-full text-sm">
              Até: {filters.dateTo}
            </div>
          )}
        </div>
      )}
    </Card>
  );
}
