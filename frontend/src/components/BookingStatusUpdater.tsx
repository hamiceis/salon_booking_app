import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { CheckCircle, XCircle, Clock } from "lucide-react";

interface BookingStatusUpdaterProps {
  bookingId: number;
  currentStatus: string;
  onStatusUpdated?: () => void;
}

export default function BookingStatusUpdater({
  bookingId,
  currentStatus,
  onStatusUpdated,
}: BookingStatusUpdaterProps) {
  const [selectedStatus, setSelectedStatus] = useState(currentStatus);
  const [isOpen, setIsOpen] = useState(false);
  const queryClient = useQueryClient();

  const updateMutation = useMutation({
    mutationFn: async (data: { bookingId: number; status: string }) => {
      const response = await api.patch(
        `/admin/bookings/${data.bookingId}/status`,
        { status: data.status }
      );
      return response.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "bookings"] });
      toast.success("Status atualizado com sucesso");
      onStatusUpdated?.();
      setIsOpen(false);
    },
    onError: () => {
      toast.error("Erro ao atualizar status");
    },
  });

  const statusOptions = [
    { value: "pending", label: "⏳ Pendente", color: "text-yellow-600" },
    { value: "confirmed", label: "✓ Confirmado", color: "text-blue-600" },
    { value: "completed", label: "✓ Concluído", color: "text-green-600" },
    { value: "cancelled", label: "✗ Cancelado", color: "text-red-600" },
    { value: "no-show", label: "✗ Não Compareceu", color: "text-orange-600" },
  ];

  const handleStatusChange = async (newStatus: string) => {
    if (newStatus === currentStatus) {
      setIsOpen(false);
      return;
    }

    updateMutation.mutate({
      bookingId,
      status: newStatus,
    });
    // Optimistic update for local state
    setSelectedStatus(newStatus);
  };

  
  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="w-4 h-4" />;
      case "cancelled":
      case "no-show":
        return <XCircle className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  return (
    <div className="flex items-center gap-2">
      <Select value={selectedStatus} onOpenChange={setIsOpen} open={isOpen}>
        <SelectTrigger className="w-40 h-8 text-sm">
          <div className="flex items-center gap-2">
            {getStatusIcon(selectedStatus)}
            <SelectValue />
          </div>
        </SelectTrigger>
        <SelectContent>
          {statusOptions.map(option => (
            <SelectItem key={option.value} value={option.value}>
              <span className={option.color}>{option.label}</span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {selectedStatus !== currentStatus && (
        <Button
          size="sm"
          onClick={() => handleStatusChange(selectedStatus)}
          disabled={updateMutation.isPending}
          className="bg-green-500 hover:bg-green-600 h-8"
        >
          {updateMutation.isPending ? "..." : "Salvar"}
        </Button>
      )}
    </div>
  );
}
