import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  XAxis,
  YAxis,
  Area,
  AreaChart,
} from "recharts";

// Mock data (será substituído pelos dados reais da API em breve)
// Definindo interfaces para garantir tipagem quando integrar
interface StatsData {
  totalBookings: number;
  totalRevenue: number;
  bookingsByStatus: { status: string; count: number }[];
  revenueByMonth: { month: string; revenue: number }[];
  popularServices: { name: string; count: number }[];
}

interface AdminChartsProps {
  data?: StatsData;
  isLoading: boolean;
}

export default function AdminCharts({ data, isLoading }: AdminChartsProps) {
  if (isLoading || !data) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-pulse">
        <div className="h-[300px] bg-slate-200 rounded-xl"></div>
        <div className="h-[300px] bg-slate-200 rounded-xl"></div>
      </div>
    );
  }

  // --- Mapeando dados para os gráfico ---

  // 1. Status de Agendamentos (Pie Chart)
  const statusChartData = data.bookingsByStatus.map(item => ({
    status: item.status,
    count: item.count,
    fill: `var(--color-${item.status})`,
  }));

  const statusChartConfig = {
    count: { label: "Agendamentos" },
    pending: { label: "Pendente", color: "var(--color-blue-400)" },
    confirmed: { label: "Confirmado", color: "var(--color-pink-500)" },
    completed: { label: "Concluído", color: "var(--color-emerald-500)" },
    cancelled: { label: "Cancelado", color: "var(--color-slate-400)" },
    "no-show": { label: "No-Show", color: "var(--color-red-500)" },
  } satisfies ChartConfig;

  // 2. Receita Mensal (Area Chart)
  const revenueChartData = data.revenueByMonth.map(item => ({
    month: item.month,
    revenue: item.revenue,
  }));

  const revenueChartConfig = {
    revenue: { label: "Receita (R$)", color: "var(--color-pink-500)" },
  } satisfies ChartConfig;

  // 3. Serviços Populares (Bar Chart)
  const servicesChartData = data.popularServices.map(item => ({
    name: item.name,
    count: item.count,
  }));

  const servicesChartConfig = {
    count: { label: "Reservas", color: "var(--color-blue-400)" },
  } satisfies ChartConfig;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
      {/* Gráfico de Receita */}
      <Card className="col-span-1 lg:col-span-2">
        <CardHeader>
          <CardTitle>Receita Mensal</CardTitle>
          <CardDescription>
            Crescimento financeiro nos últimos 6 meses
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer
            config={revenueChartConfig}
            className="h-[300px] w-full"
          >
            <AreaChart data={revenueChartData}>
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="month"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                tickFormatter={value => value.slice(0, 7)}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                tickFormatter={value => `R$${value}`}
              />
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent indicator="dot" />}
              />
              <Area
                dataKey="revenue"
                type="natural"
                fill="var(--color-revenue)"
                fillOpacity={0.4}
                stroke="var(--color-revenue)"
              />
            </AreaChart>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* Gráfico de Status */}
      <Card>
        <CardHeader>
          <CardTitle>Status dos Agendamentos</CardTitle>
          <CardDescription>Distribuição atual das reservas</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer
            config={statusChartConfig}
            className="mx-auto aspect-square max-h-[300px]"
          >
            <PieChart>
              <Pie
                data={statusChartData}
                dataKey="count"
                nameKey="status"
                innerRadius={60}
                strokeWidth={5}
              >
                {statusChartData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Pie>
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent hideLabel />}
              />
              <ChartLegend
                content={<ChartLegendContent nameKey="status" />}
                className="-translate-y-2 flex-wrap gap-2 [&>*]:basis-1/4 [&>*]:justify-center"
              />
            </PieChart>
          </ChartContainer>
        </CardContent>
      </Card>

      {/* Gráfico de Serviços */}
      <Card>
        <CardHeader>
          <CardTitle>Serviços Mais Populares</CardTitle>
          <CardDescription>Top 5 serviços mais agendados</CardDescription>
        </CardHeader>
        <CardContent>
          <ChartContainer
            config={servicesChartConfig}
            className="h-[300px] w-full"
          >
            <BarChart
              accessibilityLayer
              data={servicesChartData}
              layout="vertical"
              margin={{ left: 0 }}
            >
              <CartesianGrid horizontal={false} />
              <YAxis
                dataKey="name"
                type="category"
                tickLine={false}
                tickMargin={10}
                axisLine={false}
                hide // Escondendo labels longas no eixo Y para ficar mais limpo, tooltip mostra
                width={100}
              />
              <XAxis dataKey="count" type="number" hide />
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent indicator="line" />}
              />
              <Bar
                dataKey="count"
                layout="vertical"
                fill="var(--color-count)"
                radius={4}
              />
            </BarChart>
          </ChartContainer>
        </CardContent>
      </Card>
    </div>
  );
}
