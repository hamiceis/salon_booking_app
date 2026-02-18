import { useParams, useRouter } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { QrCode, Clock } from "lucide-react";
import { Booking, Service } from "../types";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { parseLocalDate } from "@/lib/utils";

export default function Checkout() {
  const { bookingCode } = useParams({ from: "/checkout/$bookingCode" });
  const router = useRouter();
  const [timeLeft, setTimeLeft] = useState(5 * 60);
  const [paymentMethod, setPaymentMethod] = useState<"pix" | "card">("pix");

  const { data: bookingData } = useQuery({
    queryKey: ["booking", bookingCode],
    queryFn: async () => {
      const response = await api.get<{ booking: Booking; service: Service }>(
        `/bookings/${bookingCode}`
      );
      console.log(response.data);
      return response.data;
    },
    enabled: !!bookingCode,
  });

  const createCheckoutMutation = useMutation({
    mutationFn: async (data: { bookingCode: string; bookingFee: number }) => {
      const response = await api.post(
        "/payments/create-checkout-session",
        data
      );
      return response.data;
    },
    onSuccess: (data) => {
      // Redirect to Stripe Checkout
      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
      } else {
        toast.error("Erro ao obter URL de pagamento");
      }
    },
    onError: () => {
      toast.error("Erro ao processar pagamento");
    },
  });

  // Timer for payment expiration
  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          toast.error("Tempo de pagamento expirado");
          router.navigate({ to: "/" });
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [router]);

  const handlePayment = async () => {
    if (!bookingCode) return;

    createCheckoutMutation.mutate({
      bookingCode,
      bookingFee,
    });
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  if (!bookingData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-500"></div>
      </div>
    );
  }

  const servicePrice = bookingData.service
    ? parseFloat(bookingData.service.price.toString())
    : 0;
  // Apenas a taxa de reserva é cobrada agora (R$ 10,00)
  const bookingFee = 10.0;
  const amountDueNow = bookingFee;
  const amountDueAtSalon = Math.max(0, servicePrice - bookingFee); // Valor restante (Serviço - Taxa)

  return (
    <div className="min-h-screen bg-linear-to-b from-slate-50 to-white dark:from-zinc-950 dark:to-zinc-900 py-12">
      <div className="container mx-auto px-4 max-w-2xl">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-2">
            Finalizar Pagamento
          </h1>
          <div className="flex items-center justify-center gap-2 text-lg font-semibold text-rose-600">
            <Clock className="w-5 h-5" />
            Tempo restante: {formatTime(timeLeft)}
          </div>
        </div>

        {/* <div className="grid grid-cols-1 lg:grid-cols-3 gap-6"> */}
        {/* Payment Methods - COMMENTED OUT AS REQUESTED (Stripe handles this) */}
        {/* <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Método de Pagamento</CardTitle>
              </CardHeader>
              <CardContent>
                <Tabs
                  value={paymentMethod}
                  onValueChange={v => setPaymentMethod(v as "pix" | "card")}
                >
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="pix">PIX</TabsTrigger>
                    <TabsTrigger value="card">Cartão</TabsTrigger>
                  </TabsList>

                  <TabsContent value="pix" className="space-y-4 mt-6">
                    <div className="bg-slate-50 p-8 rounded-lg text-center">
                      <QrCode className="w-32 h-32 mx-auto mb-4 text-slate-400" />
                      <p className="text-slate-600 mb-4">
                        Escaneie o QR code com seu celular
                      </p>
                      <p className="text-2xl font-bold text-slate-900">
                        R$ {amountDueNow.toFixed(2)}
                      </p>
                    </div>
                  </TabsContent>

                  <TabsContent value="card" className="space-y-4 mt-6">
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-slate-900 mb-2">
                          Número do Cartão
                        </label>
                        <input
                          type="text"
                          placeholder="1234 5678 9012 3456"
                          className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-slate-900 mb-2">
                            Validade
                          </label>
                          <input
                            type="text"
                            placeholder="MM/AA"
                            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-slate-900 mb-2">
                            CVV
                          </label>
                          <input
                            type="text"
                            placeholder="123"
                            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-rose-500 focus:border-transparent"
                          />
                        </div>
                      </div>
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </div> */}

        {/* Order Summary */}
        <div className="max-w-md mx-auto">
          <Card className="dark:bg-zinc-900 dark:border-zinc-800">
            <CardHeader>
              <CardTitle className="text-lg dark:text-white">
                Resumo do Pedido
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="font-semibold text-slate-900 dark:text-white">
                  {bookingData.service?.name}
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400">
                  {format(
                    parseLocalDate(bookingData.booking.bookingDate),
                    "dd 'de' MMMM 'de' yyyy",
                    { locale: ptBR }
                  )}{" "}
                  às {bookingData.booking.bookingTime}
                </p>
              </div>

              <div className="border-t border-slate-200 dark:border-slate-800 pt-4 space-y-2">
                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                  <span>Serviço</span>
                  <span>R$ {servicePrice.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                  <span>Taxa de Reserva (pagar agora)</span>
                  <span className="text-rose-600 dark:text-rose-400 font-semibold">
                    R$ {bookingFee.toFixed(2)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-500 dark:text-slate-500 text-sm">
                  <span>Valor restante (pagar no local)</span>
                  <span>R$ {amountDueAtSalon.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-bold text-rose-600 text-lg border-t border-slate-200 pt-2">
                  <span>Total a pagar agora</span>
                  <span>R$ {amountDueNow.toFixed(2)}</span>
                </div>
              </div>

              <Button
                onClick={handlePayment}
                disabled={createCheckoutMutation.isPending}
                className="w-full bg-rose-500 hover:bg-rose-600 mt-6"
                size="lg"
              >
                {createCheckoutMutation.isPending
                  ? "Processando..."
                  : "Confirmar Pagamento"}
              </Button>

              <p className="text-xs text-slate-500 dark:text-slate-400 text-center">
                Seu pagamento é seguro e criptografado
              </p>
            </CardContent>
          </Card>
        </div>
        {/* </div> */}
      </div>
    </div>
  );
}
