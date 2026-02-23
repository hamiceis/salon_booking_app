import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Clock } from "lucide-react";

interface TimeSlotPickerProps {
  serviceId: number;
  selectedDate: string;
  onTimeSelect: (time: string) => void;
  selectedTime?: string;
}

export default function TimeSlotPicker({
  serviceId,
  selectedDate,
  onTimeSelect,
  selectedTime,
}: TimeSlotPickerProps) {
  const [timeSlots, setTimeSlots] = useState<string[]>([]);

  const { data: availableSlots } = useQuery({
    queryKey: ["booking", "slots", serviceId, selectedDate],
    queryFn: async () => {
      const response = await api.get<string[]>(`/bookings/slots`, {
        params: { serviceId, date: selectedDate },
      });
      return response.data;
    },
    enabled: !!serviceId && !!selectedDate,
  });

  useEffect(() => {
    if (availableSlots) {
      setTimeSlots(availableSlots);
    }
  }, [availableSlots]);

  if (!selectedDate) {
    return (
      <div className="text-center py-8 text-slate-600 dark:text-slate-400">
        <p>Selecione uma data para ver horários disponíveis</p>
      </div>
    );
  }

  if (timeSlots.length === 0) {
    return (
      <div className="text-center py-8 text-slate-600 dark:text-slate-400">
        <p>Nenhum horário disponível para esta data</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2 mb-4">
        <Clock className="w-5 h-5 text-rose-500" />
        <h3 className="font-semibold text-slate-900 dark:text-white">
          Horários Disponíveis
        </h3>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
        {timeSlots.map((time) => (
          <Button
            key={time}
            onClick={() => onTimeSelect(time)}
            variant={selectedTime === time ? "default" : "outline"}
            className={`
              ${
                selectedTime === time
                  ? "bg-rose-500 hover:bg-rose-600 text-white"
                  : "border-slate-300 dark:border-zinc-700 text-slate-900 dark:text-slate-100 hover:border-rose-500 dark:hover:border-rose-500"
              }
            `}
          >
            {time}
          </Button>
        ))}
      </div>

      {selectedTime && (
        <div className="mt-4 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
          <p className="text-sm text-green-900 dark:text-green-400">
            ✓ Horário selecionado:{" "}
            <span className="font-semibold">{selectedTime}</span>
          </p>
        </div>
      )}
    </div>
  );
}
