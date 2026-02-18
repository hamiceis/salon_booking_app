import { useQuery } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Sparkles, Calendar, Clock, Shield } from "lucide-react";
import BookingModal from "@/components/BookingModal";
import { Service } from "../types";
import { useBookingStore } from "@/stores/useBookingStore";

export default function Home() {
  const { openModal } = useBookingStore();
  const { data: services, isLoading } = useQuery({
    queryKey: ["services"],
    queryFn: async () => {
      const response = await api.get<Service[]>("/bookings/services");
      return response.data;
    },
  });

  return (
    <div className="min-h-screen bg-linear-to-b from-slate-50 to-white dark:from-zinc-950 dark:to-zinc-900">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white/80 dark:bg-zinc-900/80 backdrop-blur-md border-b border-slate-200 dark:border-zinc-800">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-rose-500" />
            <h1 className="text-xl font-bold text-slate-900 dark:text-white">
              Salão Elegante
            </h1>
          </div>
          <Button
            onClick={() => openModal()}
            className="bg-rose-500 hover:bg-rose-600"
          >
            Agendar Agora
          </Button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-20">
        <div className="max-w-3xl mx-auto text-center">
          <h2 className="text-5xl font-bold text-slate-900 dark:text-white mb-6">
            Beleza e Elegância ao Seu Alcance
          </h2>
          <p className="text-xl text-slate-600 dark:text-slate-400 mb-8">
            Agende seus serviços de beleza com facilidade. Experiência premium,
            agendamento simples.
          </p>
          <Button
            size="lg"
            onClick={() => openModal()}
            className="bg-rose-500 hover:bg-rose-600 text-white px-8 py-6 text-lg"
          >
            Começar Agendamento
          </Button>
        </div>
      </section>

      {/* Features */}
      <section className="bg-slate-900 dark:bg-zinc-900 text-white py-16">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex flex-col items-center text-center">
              <Calendar className="w-12 h-12 mb-4 text-rose-400" />
              <h3 className="text-xl font-semibold mb-2">Agendamento Fácil</h3>
              <p className="text-slate-300">
                Escolha data e horário disponível em poucos cliques
              </p>
            </div>
            <div className="flex flex-col items-center text-center">
              <Clock className="w-12 h-12 mb-4 text-rose-400" />
              <h3 className="text-xl font-semibold mb-2">Horários Flexíveis</h3>
              <p className="text-slate-300">
                Diversos horários disponíveis para sua conveniência
              </p>
            </div>
            <div className="flex flex-col items-center text-center">
              <Shield className="w-12 h-12 mb-4 text-rose-400" />
              <h3 className="text-xl font-semibold mb-2">Pagamento Seguro</h3>
              <p className="text-slate-300">
                Múltiplas opções de pagamento com segurança garantida
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="container mx-auto px-4 py-20">
        <h2 className="text-4xl font-bold text-slate-900 dark:text-white mb-12 text-center">
          Nossos Serviços
        </h2>

        {isLoading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-500"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services?.map(service => (
              <Card
                key={service.id}
                className="hover:shadow-lg transition-shadow dark:bg-zinc-900 dark:border-zinc-800"
              >
                <CardHeader>
                  <CardTitle className="text-rose-600 dark:text-rose-500">
                    {service.name}
                  </CardTitle>
                  <CardDescription className="dark:text-slate-400">
                    {service.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-2xl font-bold text-slate-900 dark:text-white">
                        R$ {parseFloat(service.price.toString()).toFixed(2)}
                      </p>
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        {service.durationMinutes} minutos
                      </p>
                    </div>
                    <Button
                      onClick={() => openModal(service.id)}
                      variant="outline"
                      className="border-rose-500 text-rose-500 hover:bg-rose-50"
                    >
                      Agendar
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* CTA Section */}
      <section className="bg-linear-to-r from-rose-500 to-rose-600 text-white py-16">
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl font-bold mb-4">Pronto para se Embelezar?</h2>
          <p className="text-lg mb-8 text-rose-100">
            Agende agora e aproveite nossos serviços premium
          </p>
          <Button
            size="lg"
            onClick={() => openModal()}
            className="bg-white text-rose-600 hover:bg-slate-100"
          >
            Agendar Agora
          </Button>
        </div>
      </section>

      {/* Booking Modal */}
      {/* Booking Modal */}
      <BookingModal />
    </div>
  );
}
