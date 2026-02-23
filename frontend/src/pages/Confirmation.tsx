import { useParams, useRouter } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, Download, Share2 } from "lucide-react";
import { Booking, Service } from "../types";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { parseLocalDate } from "@/lib/utils";

export default function Confirmation() {
  const { bookingCode } = useParams({ from: "/confirmation/$bookingCode" });
  const router = useRouter();

  const { data: bookingData } = useQuery({
    queryKey: ["booking", bookingCode],
    queryFn: async () => {
      const response = await api.get<{
        booking: Booking;
        service: Service;
        qrCode?: string | null;
      }>(`/bookings/${bookingCode}`);
      return response.data;
    },
    enabled: !!bookingCode,
  });

  const { data: paymentData } = useQuery({
    queryKey: ["payment-status", bookingCode],
    queryFn: async () => {
      const response = await api.get(`/payments/status/${bookingCode}`);
      return response.data;
    },
    enabled: !!bookingCode,
  });

  if (!bookingData || !paymentData) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-b from-green-50 to-white dark:from-green-950/20 dark:to-zinc-950 py-12">
      <div className="container mx-auto px-4 max-w-2xl">
        {/* Success Header */}
        <div className="text-center mb-8">
          <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
          <h1 className="text-4xl font-bold text-slate-900 dark:text-white mb-2">
            Agendamento Confirmado!
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-400">
            Seu pagamento foi processado com sucesso
          </p>
        </div>

        {/* Booking Details */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
          {/* Main Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Booking ID */}
            <Card className="dark:bg-zinc-900 dark:border-zinc-800">
              <CardHeader>
                <CardTitle className="dark:text-white">
                  ID do Agendamento
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-slate-50 dark:bg-zinc-950 p-4 rounded-lg border-2 border-green-200 dark:border-green-900/30">
                  <p className="text-3xl font-bold text-slate-900 dark:text-white text-center">
                    {bookingCode}
                  </p>
                </div>
                <p className="text-sm text-slate-600 dark:text-slate-400 text-center mt-2">
                  Guarde este código para futuras referências
                </p>
              </CardContent>
            </Card>

            {/* Service Details */}
            <Card className="dark:bg-zinc-900 dark:border-zinc-800">
              <CardHeader>
                <CardTitle className="dark:text-white">
                  Detalhes do Serviço
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      Serviço
                    </p>
                    <p className="text-lg font-semibold text-slate-900 dark:text-white">
                      {bookingData.service?.name}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      Duração
                    </p>
                    <p className="text-lg font-semibold text-slate-900 dark:text-white">
                      {bookingData.service?.durationMinutes} minutos
                    </p>
                  </div>
                </div>

                <div className="border-t border-slate-200 dark:border-zinc-800 pt-4 grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      Data
                    </p>
                    <p className="text-lg font-semibold text-slate-900 dark:text-white">
                      {format(
                        parseLocalDate(bookingData.booking.bookingDate),
                        "EEEE, dd 'de' MMMM 'de' yyyy",
                        { locale: ptBR },
                      )}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      Horário
                    </p>
                    <p className="text-lg font-semibold text-slate-900 dark:text-white">
                      {bookingData.booking.bookingTime}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Customer Details */}
            <Card className="dark:bg-zinc-900 dark:border-zinc-800">
              <CardHeader>
                <CardTitle className="dark:text-white">
                  Dados do Cliente
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Nome
                  </p>
                  <p className="text-lg font-semibold text-slate-900 dark:text-white">
                    {bookingData.booking.customerName}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Telefone
                  </p>
                  <p className="text-lg font-semibold text-slate-900 dark:text-white">
                    {bookingData.booking.customerPhone}
                  </p>
                </div>
                {bookingData.booking.customerEmail && (
                  <div>
                    <p className="text-sm text-slate-600 dark:text-slate-400">
                      Email
                    </p>
                    <p className="text-lg font-semibold text-slate-900 dark:text-white">
                      {bookingData.booking.customerEmail}
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* QR Code & Payment */}
          <div className="space-y-6 w-xs">
            {/* QR Code */}
            <Card className="dark:bg-zinc-900 dark:border-zinc-800">
              <CardHeader>
                <CardTitle className="text-lg dark:text-white">
                  QR Code Check-in
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="bg-white p-6 rounded-lg flex items-center justify-center border-2 border-slate-100">
                  {bookingData.qrCode ? (
                    <img
                      src={bookingData.qrCode}
                      alt="QR Code de Check-in"
                      className="w-48 h-48"
                    />
                  ) : (
                    <div className="w-40 h-40 bg-slate-50 border-2 border-slate-300 border-dashed rounded-lg flex items-center justify-center">
                      <div className="text-center p-4">
                        <p className="text-xs text-slate-500 mb-2">
                          Seu código:
                        </p>
                        <p className="text-lg font-mono font-bold text-slate-900 tracking-wider">
                          {bookingCode}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
                <p className="text-xs text-slate-600 text-center mt-3">
                  Apresente este QR code no dia do agendamento
                </p>
              </CardContent>
            </Card>

            {/* Payment Summary */}
            <Card className="bg-green-50 w-full border-green-200 dark:bg-green-900/10 dark:border-green-800">
              <CardHeader>
                <CardTitle className="text-lg text-green-900 dark:text-green-500">
                  Resumo do Pagamento
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex justify-between text-sm text-slate-700 dark:text-slate-300">
                  <span>Valor do Serviço</span>
                  <span className="font-semibold">
                    R${" "}
                    {bookingData.service
                      ? parseFloat(
                          bookingData.service.price.toString(),
                        ).toFixed(2)
                      : "0.00"}
                  </span>
                </div>

                <div className="flex justify-between text-sm text-green-700 dark:text-green-400 bg-green-100 dark:bg-green-900/30 p-2 -mx-2 rounded-md">
                  <span className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4" /> Taxa de Reserva (Pago)
                  </span>
                  <span className="font-bold">
                    - R${" "}
                    {bookingData.service?.bookingFee
                      ? parseFloat(
                          bookingData.service.bookingFee.toString(),
                        ).toFixed(2)
                      : "10.00"}
                  </span>
                </div>

                <div className="border-t border-green-200 dark:border-green-800 pt-3 flex justify-between text-sm font-bold text-slate-900 dark:text-white mt-2">
                  <span>Restante a Pagar (no local)</span>
                  <span>
                    R${" "}
                    {bookingData.service
                      ? (
                          parseFloat(bookingData.service.price.toString()) -
                          parseFloat(
                            bookingData.service.bookingFee?.toString() || "10",
                          )
                        ).toFixed(2)
                      : "0.00"}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button
            variant="outline"
            className="flex items-center gap-2"
            onClick={() => window.print()}
          >
            <Download className="w-4 h-4" />
            Baixar Confirmação
          </Button>
          <Button variant="outline" className="flex items-center gap-2">
            <Share2 className="w-4 h-4" />
            Compartilhar
          </Button>
          <Button
            onClick={() => router.navigate({ to: "/" })}
            className="bg-green-500 hover:bg-green-600"
          >
            Voltar ao Início
          </Button>
        </div>

        {/* Info Box */}
        <div className="mt-8 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-900 rounded-lg p-4">
          <p className="text-sm text-blue-900 dark:text-blue-300">
            <span className="font-semibold">📧 Confirmação por email:</span> Um
            email com os detalhes do seu agendamento foi enviado para{" "}
            {bookingData.booking.customerEmail || "seu email"}.
          </p>
        </div>
      </div>
    </div>
  );
}
