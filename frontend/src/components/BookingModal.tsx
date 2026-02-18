import { useEffect, useId, useEffectEvent } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card } from "@/components/ui/card";
import { toast } from "sonner";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Calendar } from "@/components/ui/calendar";
import { ChevronRight, ChevronLeft, Edit2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useQuery, useMutation } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Service } from "../types";
import { z } from "zod";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "@tanstack/react-router";
import { PhoneInput } from "@/components/ui/phone-input";
import { useBookingStore } from "@/stores/useBookingStore";

// Esquemas de validação
const serviceSchema = z.object({
  serviceId: z
    .string({ message: "Selecione um serviço" })
    .min(1, "Selecione um serviço"),
});

const dateTimeSchema = z.object({
  date: z.string().min(1, { message: "Selecione uma data" }),
  time: z.string().min(1, { message: "Selecione um horário" }),
});

const customerSchema = z.object({
  customerName: z.string().min(3, "Nome deve ter pelo menos 3 caracteres"),
  customerPhone: z.string().min(10, "Telefone inválido"),
  customerEmail: z.email("Email inválido").optional().or(z.literal("")),
});

// Schema combinado para submissão final
const bookingSchema = z.object({
  ...serviceSchema.shape,
  ...dateTimeSchema.shape,
  ...customerSchema.shape,
});
type BookingFormValues = z.output<typeof bookingSchema>;

export default function BookingModal() {
  const router = useRouter();
  const {
    isOpen,
    step,
    bookingData,
    closeModal,
    setStep,
    updateBookingData,
    reset: resetStore,
  } = useBookingStore();

  const nameId = useId();
  const phoneId = useId();
  const emailId = useId();

  const form = useForm<BookingFormValues>({
    resolver: zodResolver(bookingSchema),
    mode: "onChange",
    defaultValues: {
      serviceId: bookingData.serviceId,
      date: bookingData.date,
      time: bookingData.time,
      customerName: bookingData.customerName || "",
      customerPhone: bookingData.customerPhone || "",
      customerEmail: bookingData.customerEmail || "",
    },
  });

  const {
    control,
    handleSubmit,
    watch,
    trigger,
    reset,
    formState: { errors },
  } = form;

  // Cria um evento de efeito estável para resetar o form
  const onOpen = useEffectEvent(() => {
    reset({
      serviceId: bookingData.serviceId,
      date: bookingData.date,
      time: bookingData.time,
      customerName: bookingData.customerName,
      customerPhone: bookingData.customerPhone,
      customerEmail: bookingData.customerEmail,
    });
  });

  // Sincroniza a store com o formulário APENAS quando o modal abre
  useEffect(() => {
    if (isOpen) {
      onOpen();
    }
  }, [isOpen]); // Dependência limpa: 'onOpen' é estável e 'isOpen' dispara o efeito

  const selectedServiceId = watch("serviceId");
  const selectedDate = watch("date");
  const selectedTime = watch("time");

  // Atualiza a store quando os valores do formulário mudam (para persistir se fechar)
  useEffect(() => {
    if (isOpen) {
      const subscription = watch(value => {
        updateBookingData({
          serviceId: value.serviceId,
          date: value.date,
          time: value.time,
          customerName: value.customerName,
          customerPhone: value.customerPhone,
          customerEmail: value.customerEmail,
        });
      });
      return () => subscription.unsubscribe();
    }
  }, [watch, isOpen, updateBookingData]);

  // Buscar Serviços
  const { data: services } = useQuery({
    queryKey: ["services"],
    queryFn: async () => {
      const response = await api.get<Service[]>("/bookings/services");
      return response.data;
    },
    enabled: isOpen,
  });

  // Buscar Horários Disponíveis
  const { data: availableSlots, isLoading: slotsLoading } = useQuery({
    queryKey: ["slots", selectedServiceId, selectedDate],
    queryFn: async () => {
      const response = await api.get<string[]>("/bookings/slots", {
        params: { serviceId: selectedServiceId, date: selectedDate },
      });
      return response.data;
    },
    enabled: !!selectedServiceId && !!selectedDate,
  });

  // Mutation para Criar Agendamento
  const createBookingMutation = useMutation({
    mutationFn: async (data: BookingFormValues) => {
      // serviceId já é uma string (UUID), nenhuma conversão necessária
      const response = await api.post("/bookings", data);
      return response.data;
    },
    onSuccess: data => {
      updateBookingData({ bookingCode: data.bookingCode }); // Salva o código na store
      setStep("confirmation");
    },
    onError: () => {
      toast.error("Erro ao criar agendamento");
    },
  });

  const onSubmit = (data: BookingFormValues) => {
    createBookingMutation.mutate(data);
  };

  const handleNextStep = async () => {
    let isValid = false;

    if (step === "service") {
      isValid = await trigger("serviceId");
      if (isValid) setStep("datetime");
    } else if (step === "datetime") {
      isValid = await trigger(["date", "time"]);
      if (isValid) setStep("customer");
    } else if (step === "customer") {
      isValid = await trigger([
        "customerName",
        "customerPhone",
        "customerEmail",
      ]);
      if (isValid) {
        const formValues = form.getValues();
        console.log("=== Form Submission Debug ===");
        console.log(
          "serviceId:",
          formValues.serviceId,
          typeof formValues.serviceId
        );
        console.log("date:", formValues.date);
        console.log("time:", formValues.time);
        console.log("customerName:", formValues.customerName);
        console.log("Full form values:", formValues);
        handleSubmit(onSubmit, errors => {
          console.error("Form validation errors:", errors);
          toast.error("Por favor, verifique os campos obrigatórios.");
          // Auxiliar de desenvolvimento
          if (errors.serviceId) toast.error("Erro: Serviço não selecionado");
          if (errors.date) toast.error("Erro: Data não selecionada");
          if (errors.time) toast.error("Erro: Horário não selecionado");
        })();
      }
    }
  };

  const selectedService = services?.find(s => s.id === selectedServiceId);

  // Permite "navegação simulada" resetando para o passo de serviço
  const handleChangeService = () => {
    setStep("service");
  };

  return (
    <Dialog open={isOpen} onOpenChange={closeModal}>
      <DialogContent className="max-w-2xl max-h-[85vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {step === "service" && "Selecione um Serviço"}
            {step === "datetime" && "Escolha Data e Horário"}
            {step === "customer" && "Seus Dados"}
            {step === "confirmation" && "Agendamento Confirmado"}
          </DialogTitle>
        </DialogHeader>

        <div className="min-h-96">
          {/* Passo 1: Seleção de Serviço */}
          {step === "service" && (
            <div className="space-y-4">
              {errors.serviceId && (
                <p className="text-red-500 text-sm font-medium">
                  {errors.serviceId.message}
                </p>
              )}
              <Controller
                control={control}
                name="serviceId"
                render={({ field }) => (
                  <>
                    {services?.map(service => (
                      <Card
                        key={service.id}
                        className={cn(
                          "p-4 cursor-pointer hover:border-rose-500 hover:shadow-md transition-all",
                          field.value === service.id
                            ? "border-rose-500 bg-rose-50 dark:bg-rose-900/10"
                            : "dark:bg-zinc-900 dark:border-zinc-800"
                        )}
                        onClick={() => {
                          field.onChange(service.id);
                          setStep("datetime");
                        }}
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <h3 className="font-semibold text-slate-900 dark:text-white">
                              {service.name}
                            </h3>
                            <p className="text-sm text-slate-600 dark:text-slate-400">
                              {service.description}
                            </p>
                            <p className="text-sm text-slate-500 dark:text-slate-500 mt-2">
                              {service.durationMinutes} minutos
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-2xl font-bold text-rose-600">
                              R${" "}
                              {parseFloat(service.price.toString()).toFixed(2)}
                            </p>
                          </div>
                        </div>
                      </Card>
                    ))}
                  </>
                )}
              />
            </div>
          )}

          {/* Passo 2: Seleção de Data e Horário */}
          {step === "datetime" && (
            <div className="space-y-6">
              {/* Resumo do Serviço / Botão de Alterar */}
              {selectedService && (
                <div className="flex justify-between items-center bg-slate-50 dark:bg-zinc-950 p-3 rounded-lg border border-slate-100">
                  <span className="font-medium text-slate-900 dark:text-white">
                    {selectedService.name}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleChangeService}
                    className="text-rose-500 hover:text-rose-600 hover:bg-rose-50 h-8"
                  >
                    <Edit2 className="w-4 h-4 mr-2" />
                    Trocar Serviço
                  </Button>
                </div>
              )}

              <div>
                <Label className="text-slate-900 dark:text-zinc-100 font-semibold mb-2 block">
                  Selecione a Data
                </Label>
                {errors.date && (
                  <p className="text-red-500 text-sm font-medium text-center mb-2">
                    {errors.date.message}
                  </p>
                )}
                <div className="flex justify-center">
                  <div className="border rounded-md p-4 bg-white dark:bg-zinc-900">
                    <Controller
                      control={control}
                      name="date"
                      render={({ field }) => (
                        <Calendar
                          mode="single"
                          selected={
                            field.value
                              ? new Date(field.value + "T12:00:00")
                              : undefined
                          }
                          onSelect={date => {
                            if (date) {
                              // Usa formato date-fns para evitar problemas de fuso horário
                              const formattedDate = format(date, "yyyy-MM-dd");
                              field.onChange(formattedDate);
                            }
                          }}
                          className="rounded-md border shadow-sm"
                          locale={ptBR}
                          disabled={date => {
                            const today = new Date();
                            today.setHours(0, 0, 0, 0);
                            return date < today;
                          }}
                        />
                      )}
                    />
                  </div>
                </div>
                {selectedDate && (
                  <p className="text-center text-sm text-slate-600 dark:text-slate-400 mt-2">
                    Data selecionada:{" "}
                    <span className="font-medium text-slate-900 dark:text-white">
                      {format(new Date(selectedDate + "T12:00:00"), "PPPP", {
                        locale: ptBR,
                      })}
                    </span>
                  </p>
                )}
              </div>

              {selectedDate && (
                <div>
                  <Label className="text-slate-900 dark:text-slate-100 font-semibold">
                    Selecione o Horário
                  </Label>
                  {errors.time && (
                    <p className="text-red-500 text-sm font-medium">
                      {errors.time.message}
                    </p>
                  )}
                  {slotsLoading ? (
                    <div className="flex justify-center py-8">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-rose-500"></div>
                    </div>
                  ) : availableSlots && availableSlots.length > 0 ? (
                    <Controller
                      control={control}
                      name="time"
                      render={({ field }) => (
                        <div className="grid grid-cols-4 gap-2 mt-4">
                          {availableSlots.map(time => (
                            <button
                              key={time}
                              type="button"
                              onClick={() => field.onChange(time)}
                              className={cn(
                                "p-2 text-center rounded-lg text-sm font-medium transition-all",
                                field.value === time
                                  ? "bg-rose-500 text-white shadow-md transform scale-105"
                                  : "bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-slate-900 dark:text-white hover:border-rose-300 hover:bg-rose-50 dark:hover:bg-rose-900/20"
                              )}
                            >
                              {time}
                            </button>
                          ))}
                        </div>
                      )}
                    />
                  ) : (
                    <p className="text-slate-600 dark:text-slate-400 mt-4 text-center bg-slate-100 dark:bg-zinc-900 p-4 rounded-lg">
                      Nenhum horário disponível para esta data.
                    </p>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Passo 3: Informações do Cliente */}
          {step === "customer" && (
            <div className="space-y-4">
              <div>
                <Label
                  htmlFor={nameId}
                  className="text-slate-900 dark:text-white font-semibold"
                >
                  Nome Completo *
                </Label>
                <Controller
                  control={control}
                  name="customerName"
                  render={({ field }) => (
                    <Input
                      {...field}
                      id={nameId}
                      placeholder="Seu nome"
                      className="mt-2"
                    />
                  )}
                />
                {errors.customerName && (
                  <p className="text-red-500 text-sm font-medium">
                    {errors.customerName.message}
                  </p>
                )}
              </div>

              <div>
                <Label
                  htmlFor={phoneId}
                  className="text-slate-900 dark:text-white font-semibold"
                >
                  Telefone *
                </Label>
                <Controller
                  control={control}
                  name="customerPhone"
                  render={({ field }) => (
                    <PhoneInput
                      {...field}
                      id={phoneId}
                      placeholder="(11) 99999-9999"
                      className="mt-2 text-slate-900 dark:text-white"
                    />
                  )}
                />
                {errors.customerPhone && (
                  <p className="text-red-500 text-sm font-medium">
                    {errors.customerPhone.message}
                  </p>
                )}
              </div>

              <div>
                <Label
                  htmlFor={emailId}
                  className="text-slate-900 dark:text-white font-semibold"
                >
                  Email (opcional)
                </Label>
                <Controller
                  control={control}
                  name="customerEmail"
                  render={({ field }) => (
                    <Input
                      {...field}
                      id={emailId}
                      type="email"
                      placeholder="seu@email.com"
                      className="mt-2"
                    />
                  )}
                />
                {errors.customerEmail && (
                  <p className="text-red-500 text-sm font-medium">
                    {errors.customerEmail.message}
                  </p>
                )}
              </div>

              <div className="bg-slate-50 dark:bg-zinc-900/50 p-4 rounded-lg mt-6">
                <h4 className="font-semibold text-slate-900 dark:text-white mb-2">
                  Resumo do Agendamento
                </h4>
                <div className="space-y-1 text-sm text-slate-600 dark:text-slate-400">
                  <p>
                    <span className="font-medium">Serviço:</span>{" "}
                    {selectedService?.name}
                  </p>
                  <p>
                    <span className="font-medium">Data:</span>{" "}
                    {selectedDate &&
                      format(
                        new Date(selectedDate + "T12:00:00"),
                        "dd/MM/yyyy",
                        {
                          locale: ptBR,
                        }
                      )}
                  </p>
                  <p>
                    <span className="font-medium">Horário:</span> {selectedTime}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Passo 4: Confirmação */}
          {step === "confirmation" && bookingData.bookingCode && (
            <div className="space-y-4 text-center">
              <div className="bg-green-50 dark:bg-green-900/20 p-6 rounded-lg">
                <h3 className="text-2xl font-bold text-green-600 dark:text-green-500 mb-2">
                  Agendamento Criado!
                </h3>
                <p className="text-slate-600 dark:text-slate-300 mb-4">
                  Seu código de agendamento é:
                </p>
                <p className="text-3xl font-bold text-slate-900 dark:text-white bg-white dark:bg-zinc-900 p-4 rounded-lg border-2 border-green-200 dark:border-green-800">
                  {bookingData.bookingCode}
                </p>
              </div>
              <p className="text-slate-600 dark:text-slate-400">
                Próximo passo: Realize o pagamento para confirmar seu
                agendamento.
              </p>
              <Button
                onClick={() => {
                  router.navigate({
                    to: `/checkout/${bookingData.bookingCode}`,
                  });
                  resetStore(); // Reseta a store após navegação bem-sucedida
                }}
                className="w-full bg-rose-500 hover:bg-rose-600"
              >
                Ir para Pagamento
              </Button>
            </div>
          )}
        </div>

        {/* Botões de Navegação */}
        {step !== "confirmation" && (
          <div className="flex justify-between gap-4 mt-6">
            <Button
              variant="outline"
              onClick={() => {
                // Determina comportamento de voltar baseado no passo atual
                if (step === "datetime") {
                  // Se vieram da seleção direta de serviço, "Voltar" simples pode não fazer sentido se quiserem fechar.
                  // Mas "Trocar Serviço" é tratado acima.
                  // Comportamento padrão de voltar:
                  setStep("service");
                } else if (step === "customer") {
                  setStep("datetime");
                } else {
                  closeModal();
                }
              }}
              className="flex items-center gap-2"
            >
              <ChevronLeft className="w-4 h-4" />
              {step === "service" ? "Fechar" : "Voltar"}
            </Button>

            <Button
              onClick={handleNextStep}
              disabled={createBookingMutation.isPending}
              className="flex items-center gap-2 bg-rose-500 hover:bg-rose-600"
            >
              {createBookingMutation.isPending ? "Processando..." : "Próximo"}
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>
        )}

        {step === "confirmation" && (
          <Button
            onClick={() => {
              closeModal();
              resetStore();
            }}
            className="w-full bg-rose-500 hover:bg-rose-600"
          >
            Fechar
          </Button>
        )}
      </DialogContent>
    </Dialog>
  );
}
