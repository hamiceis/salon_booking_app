import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Sparkles,
  Calendar,
  Clock,
  Shield,
  Scissors,
  Mail,
  Phone,
  MapPin,
  Instagram,
  Facebook,
  Twitter,
  CreditCard,
  Banknote,
  Component,
} from "lucide-react";
import BookingModal from "@/components/BookingModal";
import { Service } from "../types";
import { useBookingStore } from "@/stores/useBookingStore";

// Beautiful SVG Logo Component for "Salão Elegante"
const Logo = () => (
  <div className="flex items-center gap-3">
    <div className="relative flex items-center justify-center w-12 h-12 bg-gradient-to-br from-rose-400 to-rose-600 rounded-xl shadow-lg shadow-rose-500/30 transform transition-transform hover:scale-105">
      <Scissors className="w-6 h-6 text-white absolute transform -rotate-45" />
      <Sparkles className="w-4 h-4 text-rose-200 absolute top-1 right-1" />
    </div>
    <div className="flex flex-col">
      <span className="text-2xl font-black bg-gradient-to-r from-slate-900 to-slate-700 dark:from-white dark:to-slate-300 bg-clip-text text-transparent tracking-tight leading-none">
        Salão Elegante
      </span>
      <span className="text-[10px] font-semibold text-rose-500 tracking-widest uppercase mt-1">
        Hair & Beauty
      </span>
    </div>
  </div>
);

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
    <div className="min-h-screen bg-slate-50 dark:bg-zinc-950 font-sans selection:bg-rose-200 selection:text-rose-900">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-xl border-b border-slate-200/50 dark:border-zinc-800/50 transition-all duration-300">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <Logo />
          <div className="flex items-center gap-3">
            <Link to="/login">
              <Button
                variant="outline"
                className="bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-zinc-800 hover:text-slate-900 dark:hover:text-white rounded-full px-6 transition-all"
              >
                Entrar
              </Button>
            </Link>
            <Button
              onClick={() => openModal()}
              className="bg-rose-500 hover:bg-rose-600 text-white rounded-full px-6 shadow-md hover:shadow-lg transition-all"
            >
              Agendar Agora
            </Button>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-white dark:bg-zinc-950 pt-24 pb-32">
        {/* Background Decorative Elements */}
        <div className="absolute inset-x-0 -top-40 -z-10 transform-gpu overflow-hidden blur-3xl sm:-top-80">
          <div
            className="relative left-[calc(50%-11rem)] aspect-[1155/678] w-[36.125rem] -translate-x-1/2 rotate-[30deg] bg-gradient-to-tr from-rose-200 to-rose-400 opacity-30 sm:left-[calc(50%-30rem)] sm:w-[72.1875rem]"
            style={{
              clipPath:
                "polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)",
            }}
          ></div>
        </div>

        <div className="container mx-auto px-4 relative z-10">
          <div className="max-w-4xl mx-auto text-center">
            <div className="inline-flex items-center rounded-full px-3 py-1 text-sm font-medium text-rose-600 ring-1 ring-inset ring-rose-600/20 bg-rose-50 dark:bg-rose-500/10 dark:text-rose-400 dark:ring-rose-500/20 mb-8">
              <Sparkles className="w-4 h-4 mr-2" /> Experiência Premium
            </div>
            <h2 className="text-5xl md:text-7xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-8">
              Beleza e Elegância <br /> ao{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-rose-500 to-pink-600">
                Seu Alcance
              </span>
            </h2>
            <p className="text-xl md:text-2xl text-slate-600 dark:text-slate-400 mb-10 max-w-2xl mx-auto leading-relaxed">
              Realce sua beleza natural com nossos especialistas. Agendamento
              simples, atendimento exclusivo e resultados impecáveis.
            </p>
            <Button
              size="lg"
              onClick={() => openModal()}
              className="bg-rose-500 hover:bg-rose-600 text-white rounded-full px-8 py-6 text-lg shadow-[0_8px_30px_rgb(244,63,94,0.3)] hover:shadow-[0_8px_30px_rgb(244,63,94,0.5)] hover:-translate-y-1 transition-all duration-300"
            >
              Começar Agendamento
            </Button>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="bg-slate-50 dark:bg-zinc-900/50 py-24 border-y border-slate-200/50 dark:border-zinc-800/50">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 max-w-5xl mx-auto">
            <div className="flex flex-col items-center text-center group">
              <div className="w-16 h-16 rounded-2xl bg-white dark:bg-zinc-800 shadow-sm border border-slate-100 dark:border-zinc-700 flex items-center justify-center mb-6 group-hover:scale-110 group-hover:shadow-md transition-all duration-300">
                <Calendar className="w-8 h-8 text-rose-500" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3">
                Agendamento Fácil
              </h3>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                Escolha a data e o horário perfeito para você em poucos cliques,
                sem complicações.
              </p>
            </div>
            <div className="flex flex-col items-center text-center group">
              <div className="w-16 h-16 rounded-2xl bg-white dark:bg-zinc-800 shadow-sm border border-slate-100 dark:border-zinc-700 flex items-center justify-center mb-6 group-hover:scale-110 group-hover:shadow-md transition-all duration-300">
                <Clock className="w-8 h-8 text-rose-500" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3">
                Horários Flexíveis
              </h3>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                Nossa agenda se adapta a você. Diversos horários disponíveis
                para sua total conveniência.
              </p>
            </div>
            <div className="flex flex-col items-center text-center group">
              <div className="w-16 h-16 rounded-2xl bg-white dark:bg-zinc-800 shadow-sm border border-slate-100 dark:border-zinc-700 flex items-center justify-center mb-6 group-hover:scale-110 group-hover:shadow-md transition-all duration-300">
                <Shield className="w-8 h-8 text-rose-500" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white mb-3">
                Pagamento Seguro
              </h3>
              <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
                Transações protegidas de ponta a ponta. Pague via PIX, crédito
                ou débito com tranquilidade.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section className="container mx-auto px-4 py-24">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-extrabold text-slate-900 dark:text-white mb-4">
            Nossos Serviços
          </h2>
          <p className="text-lg text-slate-600 dark:text-slate-400 max-w-2xl mx-auto">
            Tratamentos exclusivos realizados por profissionais altamente
            qualificados para garantir o melhor resultado.
          </p>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-rose-500"></div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
            {services?.map((service) => (
              <Card
                key={service.id}
                className="group hover:shadow-xl hover:-translate-y-1 transition-all duration-300 dark:bg-zinc-900/80 dark:border-zinc-800 backdrop-blur-sm overflow-hidden border-slate-200/60"
              >
                <div className="h-2 w-full bg-gradient-to-r from-rose-400 to-rose-600 transform origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300 ease-out"></div>
                <CardHeader className="pb-4">
                  <div className="flex justify-between items-start mb-2">
                    <CardTitle className="text-xl font-bold text-slate-900 dark:text-white leading-tight">
                      {service.name}
                    </CardTitle>
                    <span className="inline-flex items-center rounded-full bg-slate-100 dark:bg-zinc-800 px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-zinc-700 whitespace-nowrap">
                      <Clock className="w-3 h-3 mr-1" />
                      {service.durationMinutes} min
                    </span>
                  </div>
                  <CardDescription className="text-slate-600 dark:text-slate-400 line-clamp-2 min-h-[40px]">
                    {service.description ||
                      "Transforme seu visual com nossos especialistas."}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="flex justify-between items-center pt-4 border-t border-slate-100 dark:border-zinc-800">
                    <div className="flex flex-col">
                      <span className="text-xs text-slate-500 uppercase tracking-wider font-semibold mb-1">
                        Valor
                      </span>
                      <p className="text-2xl font-black text-rose-600 dark:text-rose-500">
                        R$ {parseFloat(service.price.toString()).toFixed(2)}
                      </p>
                    </div>
                    <Button
                      onClick={() => openModal(service.id)}
                      className="bg-slate-900 hover:bg-slate-800 text-white dark:bg-white dark:text-slate-900 dark:hover:bg-slate-200 rounded-full px-6 transition-transform active:scale-95"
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
      <section className="relative py-24 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-rose-500 to-pink-600"></div>
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-10"></div>
        <div className="container mx-auto px-4 relative z-10 text-center">
          <h2 className="text-4xl md:text-5xl font-extrabold text-white mb-6">
            Pronto para se Embelezar?
          </h2>
          <p className="text-xl text-rose-100 mb-10 max-w-2xl mx-auto font-medium">
            Junte-se a centenas de clientes satisfeitos e transforme sua
            autoestima hoje mesmo.
          </p>
          <Button
            size="lg"
            onClick={() => openModal()}
            className="bg-white text-rose-600 hover:bg-rose-50 rounded-full px-10 py-7 text-xl font-bold shadow-xl hover:scale-105 transition-all duration-300"
          >
            Agendar Novo Visual
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-950 text-slate-300 py-16">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-12">
            {/* Brand Column */}
            <div className="space-y-4">
              <div className="flex items-center gap-2 mb-6">
                <div className="bg-rose-500 p-2 rounded-lg text-white">
                  <Scissors className="w-5 h-5" />
                </div>
                <span className="text-2xl font-bold text-white tracking-tight">
                  Salão Elegante
                </span>
              </div>
              <p className="text-slate-400 text-sm leading-relaxed max-w-xs">
                Sua beleza é nossa obra de arte. Oferecemos uma experiência
                premium e personalizada para elevar sua autoestima ao mais alto
                nível.
              </p>
              <div className="flex gap-4 pt-4">
                <a
                  href="#"
                  className="w-10 h-10 rounded-full bg-slate-900 flex items-center justify-center hover:bg-rose-500 hover:text-white transition-colors"
                >
                  <Instagram className="w-5 h-5" />
                </a>
                <a
                  href="#"
                  className="w-10 h-10 rounded-full bg-slate-900 flex items-center justify-center hover:bg-rose-500 hover:text-white transition-colors"
                >
                  <Facebook className="w-5 h-5" />
                </a>
                <a
                  href="#"
                  className="w-10 h-10 rounded-full bg-slate-900 flex items-center justify-center hover:bg-rose-500 hover:text-white transition-colors"
                >
                  <Twitter className="w-5 h-5" />
                </a>
              </div>
            </div>

            {/* Contact Information */}
            <div>
              <h4 className="text-white font-semibold text-lg mb-6">Contato</h4>
              <ul className="space-y-4">
                <li className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 text-rose-500 mt-1 shrink-0" />
                  <span className="text-sm">
                    Av. Paulista, 1000 - Bela Vista
                    <br />
                    São Paulo, SP - 01310-100
                  </span>
                </li>
                <li className="flex items-center gap-3">
                  <Phone className="w-5 h-5 text-rose-500 shrink-0" />
                  <span className="text-sm">
                    (11) 99999-0000{" "}
                    <span className="text-xs text-slate-500 ml-1">
                      (WhatsApp)
                    </span>
                  </span>
                </li>
                <li className="flex items-center gap-3">
                  <Mail className="w-5 h-5 text-rose-500 shrink-0" />
                  <span className="text-sm">contato@salaoelegante.com.br</span>
                </li>
              </ul>
            </div>

            {/* Quick Links */}
            <div>
              <h4 className="text-white font-semibold text-lg mb-6">
                Links Rápidos
              </h4>
              <ul className="space-y-3 text-sm">
                <li>
                  <a href="#" className="hover:text-rose-400 transition-colors">
                    Nossos Serviços
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-rose-400 transition-colors">
                    Nossa Equipe
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-rose-400 transition-colors">
                    Política de Cancelamento
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-rose-400 transition-colors">
                    Termos de Uso
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-rose-400 transition-colors">
                    Política de Privacidade
                  </a>
                </li>
              </ul>
            </div>

            {/* Payment Methods */}
            <div>
              <h4 className="text-white font-semibold text-lg mb-6">
                Formas de Pagamento
              </h4>
              <p className="text-sm text-slate-400 mb-4">
                Aceitamos diversas formas de pagamento para sua comodidade, com
                selo de segurança SSL.
              </p>
              <div className="grid grid-cols-2 gap-3">
                <div className="flex items-center gap-2 bg-slate-900 py-2 px-3 rounded-md border border-slate-800">
                  <Component className="w-4 h-4 text-emerald-400" />
                  <span className="text-xs font-medium">PIX</span>
                </div>
                <div className="flex items-center gap-2 bg-slate-900 py-2 px-3 rounded-md border border-slate-800">
                  <CreditCard className="w-4 h-4 text-blue-400" />
                  <span className="text-xs font-medium">Crédito</span>
                </div>
                <div className="flex items-center gap-2 bg-slate-900 py-2 px-3 rounded-md border border-slate-800">
                  <CreditCard className="w-4 h-4 text-indigo-400" />
                  <span className="text-xs font-medium">Débito</span>
                </div>
                <div className="flex items-center gap-2 bg-slate-900 py-2 px-3 rounded-md border border-slate-800">
                  <Banknote className="w-4 h-4 text-emerald-500" />
                  <span className="text-xs font-medium">Dinheiro</span>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-8 border-t border-slate-800 text-center text-sm text-slate-500 flex flex-col md:flex-row justify-between items-center gap-4">
            <p>
              &copy; {new Date().getFullYear()} Salão Elegante. Todos os
              direitos reservados.
            </p>
            <p>Desenvolvido com excelência.</p>
          </div>
        </div>
      </footer>

      {/* Booking Modal */}
      <BookingModal />
    </div>
  );
}
