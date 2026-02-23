import { useAuth } from "@/hooks/useAuth";
import { Link, useRouter } from "@tanstack/react-router";
import { api } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import {
  ArrowLeft,
  Calendar,
  Clock,
  LogOut,
  User,
  Scissors,
  Sparkles,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Loader2,
} from "lucide-react";
import type { Booking, Service } from "@/types";

interface BookingWithService extends Booking {
  service?: Service;
}

const STATUS_CONFIG: Record<
  string,
  { label: string; icon: typeof CheckCircle2; className: string }
> = {
  pending: {
    label: "Pendente",
    icon: AlertCircle,
    className:
      "text-amber-600 bg-amber-50 dark:text-amber-400 dark:bg-amber-950/40",
  },
  confirmed: {
    label: "Confirmado",
    icon: CheckCircle2,
    className:
      "text-emerald-600 bg-emerald-50 dark:text-emerald-400 dark:bg-emerald-950/40",
  },
  completed: {
    label: "Concluído",
    icon: CheckCircle2,
    className:
      "text-blue-600 bg-blue-50 dark:text-blue-400 dark:bg-blue-950/40",
  },
  cancelled: {
    label: "Cancelado",
    icon: XCircle,
    className: "text-red-600 bg-red-50 dark:text-red-400 dark:bg-red-950/40",
  },
  "no-show": {
    label: "Não Compareceu",
    icon: XCircle,
    className:
      "text-slate-600 bg-slate-100 dark:text-slate-400 dark:bg-slate-800",
  },
};

const formatDate = (dateStr: string) => {
  const [year, month, day] = dateStr.split("-");
  return `${day}/${month}/${year}`;
};

export default function UserDashboard() {
  const {
    user,
    loading: authLoading,
    logout,
  } = useAuth({
    redirectOnUnauthenticated: true,
    redirectPath: "/login",
  });
  const router = useRouter();

  const bookingsQuery = useQuery({
    queryKey: ["user-bookings"],
    queryFn: async () => {
      const response = await api.get<{ bookings: BookingWithService[] }>(
        "/bookings/my",
      );
      return response.data.bookings;
    },
    enabled: Boolean(user),
  });

  const handleLogout = async () => {
    await logout();
    router.navigate({ to: "/" });
  };

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-zinc-950">
        <Loader2 className="w-8 h-8 animate-spin text-rose-500" />
      </div>
    );
  }

  const bookings = bookingsQuery.data ?? [];
  const upcomingBookings = bookings.filter(
    (b) => b.status === "pending" || b.status === "confirmed",
  );
  const pastBookings = bookings.filter(
    (b) =>
      b.status === "completed" ||
      b.status === "cancelled" ||
      b.status === "no-show",
  );

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-zinc-950 font-sans">
      {/* Header */}
      <header className="bg-white dark:bg-zinc-900 border-b border-slate-200 dark:border-zinc-800 sticky top-0 z-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              to="/"
              className="text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-white transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-rose-500 flex items-center justify-center">
                <Scissors className="w-4 h-4 text-white transform -rotate-45" />
              </div>
              <span className="font-bold text-slate-900 dark:text-white text-lg">
                Minha Conta
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden sm:flex items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
              <User className="w-4 h-4" />
              <span>{user?.name || user?.email}</span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              className="text-slate-500 hover:text-red-600 dark:text-slate-400 dark:hover:text-red-400 cursor-pointer"
            >
              <LogOut className="w-4 h-4 mr-2" />
              Sair
            </Button>
          </div>
        </div>
      </header>

      {/* Content */}
      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-8">
        {/* Welcome Card */}
        <div className="relative overflow-hidden rounded-2xl bg-linear-to-br from-rose-500 to-rose-700 p-6 sm:p-8 text-white">
          <div className="absolute top-4 right-4 opacity-10">
            <Sparkles className="w-32 h-32" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold mb-2">
            Olá, {user?.name || "Visitante"} 👋
          </h1>
          <p className="text-rose-100 text-lg">
            Acompanhe seus agendamentos e fique por dentro do status de cada
            serviço.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/">
              <Button
                variant="secondary"
                className="bg-white/20 hover:bg-white/30 text-white border-0 backdrop-blur-sm cursor-pointer"
              >
                <Calendar className="w-4 h-4 mr-2" />
                Agendar Novo Serviço
              </Button>
            </Link>
          </div>
        </div>

        {/* Upcoming Bookings */}
        <section>
          <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
            <Calendar className="w-5 h-5 text-rose-500" />
            Próximos Agendamentos
          </h2>

          {bookingsQuery.isLoading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="w-6 h-6 animate-spin text-rose-500" />
            </div>
          ) : upcomingBookings.length === 0 ? (
            <div className="text-center py-12 bg-white dark:bg-zinc-900 rounded-xl border border-slate-200 dark:border-zinc-800">
              <Calendar className="w-12 h-12 mx-auto text-slate-300 dark:text-zinc-600 mb-3" />
              <p className="text-slate-500 dark:text-slate-400 font-medium">
                Nenhum agendamento próximo
              </p>
              <p className="text-sm text-slate-400 dark:text-slate-500 mt-1">
                Seus agendamentos futuros aparecerão aqui
              </p>
            </div>
          ) : (
            <div className="grid gap-4">
              {upcomingBookings.map((booking) => (
                <BookingCard key={booking.id} booking={booking} />
              ))}
            </div>
          )}
        </section>

        {/* Past Bookings */}
        {pastBookings.length > 0 && (
          <section>
            <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5 text-slate-400" />
              Histórico
            </h2>
            <div className="grid gap-3">
              {pastBookings.map((booking) => (
                <BookingCard key={booking.id} booking={booking} />
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

const BookingCard = ({ booking }: { booking: BookingWithService }) => {
  const statusConfig = STATUS_CONFIG[booking.status] ?? {
    label: booking.status,
    icon: AlertCircle,
    className: "text-slate-500 bg-slate-100",
  };
  const StatusIcon = statusConfig.icon;

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-xl border border-slate-200 dark:border-zinc-800 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center gap-4 transition-all hover:shadow-md">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <Scissors className="w-4 h-4 text-rose-500 shrink-0" />
          <span className="font-semibold text-slate-900 dark:text-white truncate">
            {booking.service?.name ??
              `Serviço #${booking.serviceId.slice(0, 8)}`}
          </span>
        </div>
        <div className="flex flex-wrap gap-x-4 gap-y-1 text-sm text-slate-500 dark:text-slate-400">
          <span className="flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5" />
            {formatDate(booking.bookingDate)}
          </span>
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5" />
            {booking.bookingTime}
          </span>
          <span className="text-slate-400 dark:text-slate-500">
            Código: {booking.bookingCode}
          </span>
        </div>
      </div>

      <div
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap ${statusConfig.className}`}
      >
        <StatusIcon className="w-3.5 h-3.5" />
        {statusConfig.label}
      </div>
    </div>
  );
};
