import Layout from "@/components/layout/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CreditCard, Users, Calendar as CalendarIcon, Download, TrendingUp, TrendingDown, Clock, CheckCircle, XCircle } from "lucide-react";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, Line, LineChart } from "recharts";
import { useDetailedMetrics } from "@/lib/hooks";

export default function Dashboard() {
  const { data: metrics, isLoading } = useDetailedMetrics();

  const revenueChange = metrics?.previousMonth?.revenue 
    ? ((metrics.currentMonth.revenue - metrics.previousMonth.revenue) / metrics.previousMonth.revenue * 100).toFixed(1)
    : 0;

  const appointmentsChange = metrics?.previousMonth?.totalAppointments
    ? ((metrics.currentMonth.totalAppointments - metrics.previousMonth.totalAppointments) / metrics.previousMonth.totalAppointments * 100).toFixed(1)
    : 0;

  const handleExport = () => {
    if (!metrics) return;
    
    const csvContent = "data:text/csv;charset=utf-8," 
        + "Mês,Faturamento\n"
        + (metrics.revenueByMonth || []).map((e: { month: string; revenue: number }) => `${e.month},${(e.revenue / 100).toFixed(2)}`).join("\n");
    
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "relatorio_faturamento.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Layout>
      <div className="space-y-8 animate-in fade-in duration-500">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-white mb-2" data-testid="text-dashboard-title">Painel do Gerente</h1>
            <p className="text-muted-foreground">Visão geral do desempenho da unidade.</p>
          </div>
          <div className="flex items-center gap-2">
             <Button variant="outline" onClick={handleExport} className="gap-2" data-testid="button-export">
               <Download className="w-4 h-4" /> Exportar Relatório
             </Button>
          </div>
        </div>

        <div className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card data-testid="card-revenue">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Faturamento (Mês)
                </CardTitle>
                <CreditCard className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="text-revenue">
                  {isLoading ? "..." : `R$ ${((metrics?.currentMonth?.revenue || 0) / 100).toFixed(2)}`}
                </div>
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  {Number(revenueChange) >= 0 ? (
                    <TrendingUp className="h-3 w-3 text-green-500" />
                  ) : (
                    <TrendingDown className="h-3 w-3 text-red-500" />
                  )}
                  <span className={Number(revenueChange) >= 0 ? "text-green-500" : "text-red-500"}>
                    {revenueChange}%
                  </span>
                  vs mês anterior
                </p>
              </CardContent>
            </Card>

            <Card data-testid="card-pending">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Pagamentos Pendentes
                </CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="text-pending">
                  {isLoading ? "..." : `R$ ${((metrics?.currentMonth?.pendingPayments || 0) / 100).toFixed(2)}`}
                </div>
                <p className="text-xs text-muted-foreground">
                  Aguardando confirmação
                </p>
              </CardContent>
            </Card>

            <Card data-testid="card-clients">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total de Clientes</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="text-clients">
                  {isLoading ? "..." : metrics?.totalClients || 0}
                </div>
                <p className="text-xs text-muted-foreground">
                  +{metrics?.newClientsThisMonth || 0} novos este mês
                </p>
              </CardContent>
            </Card>

            <Card data-testid="card-appointments">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  Agendamentos (Mês)
                </CardTitle>
                <CalendarIcon className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold" data-testid="text-appointments">
                  {isLoading ? "..." : metrics?.currentMonth?.totalAppointments || 0}
                </div>
                <p className="text-xs text-muted-foreground flex items-center gap-1">
                  {Number(appointmentsChange) >= 0 ? (
                    <TrendingUp className="h-3 w-3 text-green-500" />
                  ) : (
                    <TrendingDown className="h-3 w-3 text-red-500" />
                  )}
                  <span className={Number(appointmentsChange) >= 0 ? "text-green-500" : "text-red-500"}>
                    {appointmentsChange}%
                  </span>
                  vs mês anterior
                </p>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-4 md:grid-cols-3">
            <Card data-testid="card-completed">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Concluídos</CardTitle>
                <CheckCircle className="h-4 w-4 text-green-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-500" data-testid="text-completed">
                  {isLoading ? "..." : metrics?.currentMonth?.completedAppointments || 0}
                </div>
              </CardContent>
            </Card>

            <Card data-testid="card-pending-appointments">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pendentes</CardTitle>
                <Clock className="h-4 w-4 text-yellow-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-yellow-500" data-testid="text-pending-appointments">
                  {isLoading ? "..." : metrics?.currentMonth?.pendingAppointments || 0}
                </div>
              </CardContent>
            </Card>

            <Card data-testid="card-cancelled">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Cancelados</CardTitle>
                <XCircle className="h-4 w-4 text-red-500" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-500" data-testid="text-cancelled">
                  {isLoading ? "..." : metrics?.currentMonth?.cancelledAppointments || 0}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            <Card className="h-[400px]" data-testid="card-revenue-chart">
              <CardHeader>
                <CardTitle>Evolução de Receita (6 meses)</CardTitle>
              </CardHeader>
              <CardContent className="pl-2 h-[320px]">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={metrics?.revenueByMonth || []}>
                    <XAxis
                      dataKey="month"
                      stroke="#888888"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      stroke="#888888"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(value) => `R$${(value / 100).toFixed(0)}`}
                    />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#1f1f1f', borderColor: '#333', color: '#fff' }}
                      formatter={(value: number) => [`R$ ${(value / 100).toFixed(2)}`, 'Receita']}
                    />
                    <Line
                      type="monotone"
                      dataKey="revenue"
                      stroke="hsl(58 100% 50%)"
                      strokeWidth={3}
                      dot={{ fill: 'hsl(58 100% 50%)', strokeWidth: 2 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            <Card className="h-[400px]" data-testid="card-weekly-chart">
              <CardHeader>
                <CardTitle>Agendamentos por Dia da Semana</CardTitle>
              </CardHeader>
              <CardContent className="pl-2 h-[320px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={metrics?.weeklyAppointments || []}>
                    <XAxis
                      dataKey="day"
                      stroke="#888888"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      stroke="#888888"
                      fontSize={12}
                      tickLine={false}
                      axisLine={false}
                    />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#1f1f1f', borderColor: '#333', color: '#fff' }}
                      itemStyle={{ color: '#fff700' }}
                    />
                    <Bar
                      dataKey="count"
                      name="Agendamentos"
                      fill="hsl(58 100% 50%)"
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>

          {metrics?.popularServices && metrics.popularServices.length > 0 && (
            <Card data-testid="card-popular-services">
              <CardHeader>
                <CardTitle>Serviços Mais Populares</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {metrics.popularServices.map((service: { name: string; count: number; revenue: number }, index: number) => (
                    <div key={index} className="flex items-center justify-between" data-testid={`service-row-${index}`}>
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-primary/20 flex items-center justify-center text-primary font-bold">
                          {index + 1}
                        </div>
                        <div>
                          <p className="font-medium">{service.name}</p>
                          <p className="text-sm text-muted-foreground">{service.count} agendamentos</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-primary">R$ {(service.revenue / 100).toFixed(2)}</p>
                        <p className="text-xs text-muted-foreground">receita</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </Layout>
  );
}
