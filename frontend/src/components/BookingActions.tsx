
import { useMutation } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  MoreHorizontal,
  Edit,
  Trash2,
  CheckCircle,
  XCircle,
  Clock,
} from "lucide-react";
import { toast } from "sonner";

interface BookingActionsProps {
  bookingId: number;
  currentStatus: string;
  onActionComplete: () => void;
}

export default function BookingActions({
  bookingId,
  currentStatus,
  onActionComplete,
}: BookingActionsProps) {
  const updateStatusMutation = useMutation({
    mutationFn: async ({ status }: { status: string }) => {
      await api.patch(`/bookings/${bookingId}/status`, { status });
    },
    onSuccess: () => {
      toast.success("Status atualizado com sucesso");
      onActionComplete();
    },
    onError: () => {
      toast.error("Erro ao atualizar status");
    },
  });

  const cancelBookingMutation = useMutation({
    mutationFn: async () => {
      await api.post(`/bookings/${bookingId}/cancel`);
    },
    onSuccess: () => {
      toast.success("Agendamento cancelado");
      onActionComplete();
    },
    onError: () => {
      toast.error("Erro ao cancelar agendamento");
    },
  });

  const handleStatusChange = async (newStatus: string) => {
    if (newStatus === currentStatus) return;
    updateStatusMutation.mutate({ status: newStatus });
  };

  const handleCancel = async () => {
    cancelBookingMutation.mutate();
  };

  const statusOptions = [
    { value: "pending", label: "Pendente", icon: Clock },
    { value: "confirmed", label: "Confirmar", icon: CheckCircle },
    { value: "completed", label: "Concluir", icon: CheckCircle },
    { value: "no-show", label: "Não Compareceu", icon: XCircle },
  ];

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" className="h-8 w-8 p-0">
          <span className="sr-only">Abrir menu</span>
          <MoreHorizontal className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Ações</DropdownMenuLabel>
        <DropdownMenuItem onClick={() => toast.info("Edição em breve")}>
          <Edit className="mr-2 h-4 w-4" />
          Editar
        </DropdownMenuItem>

        <DropdownMenuSub>
          <DropdownMenuSubTrigger>
            <Clock className="mr-2 h-4 w-4" />
            Alterar Status
          </DropdownMenuSubTrigger>
          <DropdownMenuSubContent>
            {statusOptions.map(option => (
              <DropdownMenuItem
                key={option.value}
                onClick={() => handleStatusChange(option.value)}
                disabled={currentStatus === option.value}
              >
                <option.icon className="mr-2 h-4 w-4" />
                {option.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuSubContent>
        </DropdownMenuSub>

        <DropdownMenuSeparator />

        <DropdownMenuItem onClick={handleCancel} className="text-red-600">
          <Trash2 className="mr-2 h-4 w-4" />
          Cancelar Agendamento
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
