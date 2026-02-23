import { useState } from "react";
import { useTransition } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useRouter } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { LogOut, Settings, Calendar, Clock } from "lucide-react";
import BookingsTable from "@/components/BookingsTable";
import BusinessHoursSettings from "@/components/BusinessHoursSettings";
import ServicesManager from "@/components/ServicesManager";
import NotificationPanel from "@/components/NotificationPanel";
import AdminCharts from "@/components/AdminCharts";
import { useStats } from "@/hooks/useStats";
import { BarChart3, Scissors } from "lucide-react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { BookingStatus } from "@/types";

export default function Admin() {
  const { user, logout, loading } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("bookings");
  const [isPending, startTransition] = useTransition();
  // Só busca stats quando usuário está autenticado e é admin
  const { data: statsData, isLoading: isStatsLoading } = useStats(
    !!user && user.role === "admin",
  );

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-slate-900 dark:border-slate-50"></div>
      </div>
    );
  }

  // Check if user is admin
  if (!user || user.role !== "admin") {
    // Redirect handled by useAuth or effect
    if (!isStatsLoading && !user) {
      router.navigate({ to: "/login" });
      return null; // Don't render anything while redirecting
    }

    if (user && user.role !== "admin") {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
          <Card className="max-w-md">
            <CardHeader>
              <CardTitle>Acesso Negado</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-600 mb-4">
                Você não tem permissão para acessar esta página.
              </p>
              <Button
                onClick={() => router.navigate({ to: "/" })}
                className="w-full"
              >
                Voltar ao Início
              </Button>
            </CardContent>
          </Card>
        </div>
      );
    }
  }

  const handleLogout = async () => {
    await logout();
    router.navigate({ to: "/login" });
  };

  const getPaymentCount = (status: BookingStatus): number => {
    const result =
      statsData?.bookingsByStatus?.find((s) => s.status === status)?.count ?? 0;
    return result;
  };

  if (!user) return null; // Satisfy TS that user is present below

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-zinc-950">
      {/* Header */}
      <div className="bg-white dark:bg-zinc-900 border-b border-slate-200 dark:border-zinc-800 sticky top-0 z-40">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              Painel Administrativo
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Bem-vindo, {user.name ?? "Admin"}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <NotificationPanel />
            <Button
              variant="outline"
              onClick={handleLogout}
              className="flex items-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              Sair
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <Tabs
          value={activeTab}
          onValueChange={(value) => startTransition(() => setActiveTab(value))}
          className="space-y-6"
        >
          {/* Menu Mobile (Dropdown) */}
          <div className="md:hidden">
            <Select
              value={activeTab}
              onValueChange={(value) =>
                startTransition(() => setActiveTab(value))
              }
            >
              <SelectTrigger
                className={`w-full bg-slate-50 dark:bg-zinc-900 border-slate-200 dark:border-zinc-800 ${isPending ? "opacity-50" : ""}`}
              >
                <SelectValue placeholder="Selecione um painel" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="bookings">Agendamentos</SelectItem>
                <SelectItem value="services">Serviços</SelectItem>
                <SelectItem value="reports">Relatórios</SelectItem>
                <SelectItem value="settings">Configurações</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Menu Desktop (Tabs) */}
          <TabsList
            className={`hidden md:flex bg-slate-100/50 dark:bg-zinc-800/50 p-1 items-center gap-1 w-full md:w-auto ${isPending ? "opacity-50 pointer-events-none" : ""}`}
          >
            <TabsTrigger value="bookings" className="flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              Agendamentos
            </TabsTrigger>
            <TabsTrigger value="services" className="flex items-center gap-2">
              <Scissors className="w-4 h-4" />
              Serviços
            </TabsTrigger>
            <TabsTrigger value="reports" className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              Relatórios
            </TabsTrigger>
            <TabsTrigger value="settings" className="flex items-center gap-2">
              <Settings className="w-4 h-4" />
              Configurações
            </TabsTrigger>
          </TabsList>

          {/* Bookings Tab */}
          <TabsContent value="bookings" className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Card className="dark:bg-zinc-900 dark:border-zinc-800">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">
                    Total de Agendamentos
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-slate-900 dark:text-white">
                    {statsData?.totalBookings ?? 0}
                  </p>
                </CardContent>
              </Card>

              <Card className="dark:bg-zinc-900 dark:border-zinc-800">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">
                    Pagamentos Pendentes
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-yellow-600 dark:text-yellow-500">
                    {getPaymentCount("pending")}
                  </p>
                </CardContent>
              </Card>

              <Card className="dark:bg-zinc-900 dark:border-zinc-800">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">
                    Pagamentos Confirmados
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-green-600 dark:text-green-500">
                    {getPaymentCount("confirmed")}
                  </p>
                </CardContent>
              </Card>

              <Card className="dark:bg-zinc-900 dark:border-zinc-800">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-medium text-slate-600 dark:text-slate-400">
                    Pagamentos Expirados
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-3xl font-bold text-red-600 dark:text-red-500">
                    {getPaymentCount("cancelled")}
                  </p>
                </CardContent>
              </Card>
            </div>

            <Card className="dark:bg-zinc-900 dark:border-zinc-800">
              <CardHeader>
                <CardTitle className="dark:text-white">
                  Agendamentos Recentes
                </CardTitle>
              </CardHeader>
              <CardContent>
                <BookingsTable />
              </CardContent>
            </Card>
          </TabsContent>

          {/* Services Tab */}
          <TabsContent value="services" className="space-y-6">
            <Card className="dark:bg-zinc-900 dark:border-zinc-800">
              <CardHeader>
                <CardTitle className="dark:text-white">
                  Gerenciar Serviços
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ServicesManager />
              </CardContent>
            </Card>
          </TabsContent>

          {/* Reports Tab */}
          <TabsContent value="reports" className="space-y-6">
            <AdminCharts data={statsData} isLoading={isStatsLoading} />
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings" className="space-y-6">
            <Card className="dark:bg-zinc-900 dark:border-zinc-800">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 dark:text-white">
                  <Clock className="w-5 h-5" />
                  Horários de Funcionamento
                </CardTitle>
              </CardHeader>
              <CardContent>
                <BusinessHoursSettings />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
