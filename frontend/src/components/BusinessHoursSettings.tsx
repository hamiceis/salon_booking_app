import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import DatePicker from "@/components/ui/date-picker";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { parseLocalDate } from "@/lib/utils";

const DAYS = [
  { value: 0, label: "Domingo" },
  { value: 1, label: "Segunda" },
  { value: 2, label: "Terça" },
  { value: 3, label: "Quarta" },
  { value: 4, label: "Quinta" },
  { value: 5, label: "Sexta" },
  { value: 6, label: "Sábado" },
];

interface DaySettings {
  dayOfWeek: number;
  isOpen: boolean;
  openTime: string;
  closeTime: string;
}

export default function BusinessHoursSettings() {
  const {
    data: businessHours,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["admin", "business-hours"],
    queryFn: async () => {
      const response = await api.get<
        {
          id: number;
          dayOfWeek: number;
          isOpen: boolean;
          openTime: string;
          closeTime: string;
        }[]
      >("/admin/business-hours");
      return response.data;
    },
  });

  const updateMutation = useMutation({
    mutationFn: async (data: {
      dayOfWeek: number;
      isOpen: boolean;
      openTime: string;
      closeTime: string;
    }) => {
      await api.put("/admin/business-hours", data);
    },
  });

  const [settings, setSettings] = useState<DaySettings[]>([]);

  useEffect(() => {
    if (businessHours) {
      const settingsMap = new Map();
      businessHours.forEach((bh) => {
        settingsMap.set(bh.dayOfWeek, bh);
      });

      const newSettings = DAYS.map((day) => {
        const existing = settingsMap.get(day.value);
        return {
          dayOfWeek: day.value,
          isOpen: existing?.isOpen ?? true,
          openTime: existing?.openTime ?? "09:00",
          closeTime: existing?.closeTime ?? "18:00",
        };
      });

      setSettings(newSettings);
    }
  }, [businessHours]);

  const handleUpdate = async (dayOfWeek: number) => {
    const setting = settings.find((s) => s.dayOfWeek === dayOfWeek);
    if (!setting) return;

    try {
      await updateMutation.mutateAsync({
        dayOfWeek,
        isOpen: setting.isOpen,
        openTime: setting.openTime,
        closeTime: setting.closeTime,
      });
      toast.success("Horário atualizado com sucesso");
      refetch();
    } catch (error) {
      toast.error("Erro ao atualizar horário");
    }
  };

  const handleSettingChange = (
    dayOfWeek: number,
    field: string,
    value: any,
  ) => {
    setSettings((prev) =>
      prev.map((s) =>
        s.dayOfWeek === dayOfWeek ? { ...s, [field]: value } : s,
      ),
    );
  };

  if (isLoading) {
    return (
      <div className="flex justify-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-rose-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {settings.map((setting, index) => (
        <Card key={setting.dayOfWeek} className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
            <div>
              <Label className="font-semibold text-slate-900 dark:text-slate-100">
                {DAYS[index]?.label}
              </Label>
            </div>

            <div className="flex items-center gap-2">
              <Switch
                checked={setting.isOpen}
                onCheckedChange={(checked) =>
                  handleSettingChange(setting.dayOfWeek, "isOpen", checked)
                }
              />
              <span className="text-sm text-slate-600">
                {setting.isOpen ? "Aberto" : "Fechado"}
              </span>
            </div>

            {setting.isOpen && (
              <>
                <div>
                  <Label
                    htmlFor={`open-${setting.dayOfWeek}`}
                    className="text-sm"
                  >
                    Abertura
                  </Label>
                  <Input
                    id={`open-${setting.dayOfWeek}`}
                    type="time"
                    value={setting.openTime}
                    onChange={(e) =>
                      handleSettingChange(
                        setting.dayOfWeek,
                        "openTime",
                        e.target.value,
                      )
                    }
                    className="mt-1"
                  />
                </div>

                <div>
                  <Label
                    htmlFor={`close-${setting.dayOfWeek}`}
                    className="text-sm"
                  >
                    Fechamento
                  </Label>
                  <Input
                    id={`close-${setting.dayOfWeek}`}
                    type="time"
                    value={setting.closeTime}
                    onChange={(e) =>
                      handleSettingChange(
                        setting.dayOfWeek,
                        "closeTime",
                        e.target.value,
                      )
                    }
                    className="mt-1"
                  />
                </div>
              </>
            )}

            <Button
              onClick={() => handleUpdate(setting.dayOfWeek)}
              disabled={updateMutation.isPending}
              className="bg-rose-500 hover:bg-rose-600"
            >
              Salvar
            </Button>
          </div>
        </Card>
      ))}

      {/* Closed Days Section */}
      <div className="mt-8 pt-8 border-t border-slate-200">
        <h3 className="text-lg font-semibold text-slate-900 dark:text-slate-50 mb-4">
          Dias Fechados
        </h3>
        <ClosedDaysManager />
      </div>
    </div>
  );
}

function ClosedDaysManager() {
  const queryClient = useQueryClient();
  const { data: closedDays, refetch } = useQuery({
    queryKey: ["admin", "closed-days"],
    queryFn: async () => {
      const response =
        await api.get<{ date: string; reason?: string }[]>(
          "/admin/closed-days",
        );
      return response.data;
    },
  });

  const addMutation = useMutation({
    mutationFn: async (data: { date: string; reason?: string }) => {
      await api.post("/admin/closed-days", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "closed-days"] });
    },
  });

  const removeMutation = useMutation({
    mutationFn: async (data: { date: string }) => {
      await api.delete(`/admin/closed-days/${data.date}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["admin", "closed-days"] });
    },
  });

  const [newDate, setNewDate] = useState("");
  const [reason, setReason] = useState("");

  const handleAdd = async () => {
    if (!newDate) {
      toast.error("Selecione uma data");
      return;
    }

    try {
      await addMutation.mutateAsync({ date: newDate, reason });
      toast.success("Dia fechado adicionado");
      setNewDate("");
      setReason("");
      refetch();
    } catch (error) {
      toast.error("Erro ao adicionar dia fechado");
    }
  };

  const handleRemove = async (date: string) => {
    try {
      await removeMutation.mutateAsync({ date });
      toast.success("Dia fechado removido");
      refetch();
    } catch (error) {
      toast.error("Erro ao remover dia fechado");
    }
  };

  return (
    <div className="space-y-4">
      <Card className="p-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
          <div>
            <Label htmlFor="date" className="text-sm font-semibold">
              Data
            </Label>
            <DatePicker
              value={newDate}
              onChange={setNewDate}
              placeholder="Selecione a data"
            />
          </div>

          <div>
            <Label htmlFor="reason" className="text-sm font-semibold">
              Motivo (opcional)
            </Label>
            <Input
              id="reason"
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Ex: Feriado"
              className="mt-1"
            />
          </div>

          <Button
            onClick={handleAdd}
            disabled={addMutation.isPending}
            className="bg-rose-500 hover:bg-rose-600"
          >
            Adicionar
          </Button>
        </div>
      </Card>

      {closedDays && closedDays.length > 0 && (
        <div className="space-y-2">
          <h4 className="font-semibold text-slate-900 dark:text-slate-100">
            Dias Fechados Registrados
          </h4>
          {closedDays.map((day) => (
            <Card
              key={day.date}
              className="p-3 flex justify-between items-center"
            >
              <div>
                <p className="font-medium text-slate-900 dark:text-slate-100">
                  {format(parseLocalDate(day.date), "dd/MM/yyyy", {
                    locale: ptBR,
                  })}
                </p>
                {day.reason && (
                  <p className="text-sm text-slate-600">{day.reason}</p>
                )}
              </div>
              <Button
                size="sm"
                variant="outline"
                className="text-red-600 hover:text-red-700"
                onClick={() => handleRemove(day.date)}
                disabled={removeMutation.isPending}
              >
                Remover
              </Button>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
