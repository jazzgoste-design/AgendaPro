import { useState } from "react";
import Layout from "@/components/layout/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CreditCard, Users, Calendar as CalendarIcon, Download, TrendingUp, TrendingDown, Clock, CheckCircle, XCircle } from "lucide-react";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, Line, LineChart } from "recharts";
import { useDetailedMetrics, useDailyMetrics, useDailyBilling } from "@/lib/hooks";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Badge } from "@/components/ui/badge";

export default function Dashboard() {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [selectedBillingDate, setSelectedBillingDate] = useState<Date>(new Date());
  const { data: metrics, isLoading } = useDetailedMetrics();
  
  const billingDateString = format(selectedBillingDate, "yyyy-MM-dd");
  const { data: billing, isLoading: isBillingLoading } = useDailyBilling(billingDateString);
  
  const dateString = selectedDate ? format(selectedDate, "yyyy-MM-dd") : undefined;
  const { data: dailyMetrics, isLoading: isDailyLoading } = useDailyMetrics(dateString);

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

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge className="bg-green-500/20 text-green-500 hover:bg-green-500/30">Concluído</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-500/20 text-yellow-500 hover:bg-yellow-500/30">Pendente</Badge>;
      case 'cancelled':
        return <Badge className="bg-red-500/20 text-red-500 hover:bg-red-500/30">Cancelado</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const getPaymentBadge = (paymentStatus: string) => {
    switch (paymentStatus) {
      case 'paid':
        return <Badge className="bg-green-500/20 text-green-500 hover:bg-green-500/30">Pago</Badge>;
      case 'pending':
        return <Badge className="bg-yellow-500/20 text-yellow-500 hover:bg-yellow-500/30">Aguardando</Badge>;
      default:
        return <Badge variant="secondary">{paymentStatus}</Badge>;
    }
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

        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="overview">Visão Geral</TabsTrigger>
            <TabsTrigger value="daily-billing">Faturamento do Dia</TabsTrigger>
          </TabsList>

          <TabsContent value="daily-billing" className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card data-testid="card-daily-revenue">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Faturamento (Hoje)
                  </CardTitle>
                  <CreditCard className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-500" data-testid="text-daily-revenue">
                    {isBillingLoading ? "..." : `R$ ${((billing?.dailyRevenue || 0) / 100).toFixed(2)}`}
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    Soma de todas as vendas do dia
                  </p>
                </CardContent>
              </Card>

              <Card data-testid="card-monthly-revenue">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Faturamento (Mês)
                  </CardTitle>
                  <CreditCard className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-blue-500" data-testid="text-monthly-revenue">
                    {isBillingLoading ? "..." : `R$ ${((billing?.monthlyRevenue || 0) / 100).toFixed(2)}`}
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    Pagamentos confirmados do mês
                  </p>
                </CardContent>
              </Card>

              <Card data-testid="card-daily-clients">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Clientes (Hoje)
                  </CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-purple-500" data-testid="text-daily-clients">
                    {isBillingLoading ? "..." : billing?.totalClients || 0}
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    Clientes únicos hoje
                  </p>
                </CardContent>
              </Card>

              <Card data-testid="card-daily-appointments-count">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Total Agendamentos
                  </CardTitle>
                  <CalendarIcon className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold" data-testid="text-total-appointments">
                    {isBillingLoading ? "..." : (billing?.completedCount || 0) + (billing?.pendingCount || 0) + (billing?.cancelledCount || 0)}
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    Agendamentos de hoje
                  </p>
                </CardContent>
              </Card>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <Card data-testid="card-completed-count">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Concluídos</CardTitle>
                  <CheckCircle className="h-4 w-4 text-green-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-500" data-testid="text-completed-count">
                    {isBillingLoading ? "..." : billing?.completedCount || 0}
                  </div>
                </CardContent>
              </Card>

              <Card data-testid="card-pending-count">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Pendentes</CardTitle>
                  <Clock className="h-4 w-4 text-yellow-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-yellow-500" data-testid="text-pending-count">
                    {isBillingLoading ? "..." : billing?.pendingCount || 0}
                  </div>
                </CardContent>
              </Card>

              <Card data-testid="card-cancelled-count">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Cancelados</CardTitle>
                  <XCircle className="h-4 w-4 text-red-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-red-500" data-testid="text-cancelled-count">
                    {isBillingLoading ? "..." : billing?.cancelledCount || 0}
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card data-testid="card-daily-appointments-billing">
              <CardHeader>
                <CardTitle>Agenda - Agendamentos</CardTitle>
                <p className="text-sm text-muted-foreground mt-2">{format(selectedBillingDate, "EEEE, d 'de' MMMM", { locale: ptBR })}</p>
              </CardHeader>
              <CardContent>
                {isBillingLoading ? (
                  <p className="text-muted-foreground text-center py-4">Carregando...</p>
                ) : billing?.appointments && billing.appointments.length > 0 ? (
                  <div className="space-y-3">
                    {billing.appointments.map((apt: any) => (
                      <div 
                        key={apt.id} 
                        className="bg-card border rounded-lg p-4 space-y-2 hover:border-primary/50 transition-colors"
                        data-testid={`daily-billing-appointment-${apt.id}`}
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="font-medium text-sm">{apt.clientName}</p>
                            <p className="text-xs text-muted-foreground">{apt.serviceName}</p>
                          </div>
                          <span className="text-sm font-bold text-primary">{apt.time}</span>
                        </div>
                        <div className="flex justify-between items-center pt-2 border-t">
                          <div className="flex gap-2">
                            {apt.status === 'completed' && (
                              <Badge className="bg-green-500/20 text-green-500 hover:bg-green-500/30">Concluído</Badge>
                            )}
                            {apt.status === 'pending' && (
                              <Badge className="bg-yellow-500/20 text-yellow-500 hover:bg-yellow-500/30">Pendente</Badge>
                            )}
                            {apt.status === 'cancelled' && (
                              <Badge className="bg-red-500/20 text-red-500 hover:bg-red-500/30">Cancelado</Badge>
                            )}
                            
                            {apt.paymentStatus === 'paid' && (
                              <Badge className="bg-green-500/20 text-green-500 hover:bg-green-500/30">Pago</Badge>
                            )}
                            {apt.paymentStatus === 'pending' && (
                              <Badge className="bg-yellow-500/20 text-yellow-500 hover:bg-yellow-500/30">Aguardando</Badge>
                            )}
                          </div>
                          <span className="font-bold text-base">R$ {(apt.price / 100).toFixed(2)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground text-center py-8">
                    Nenhum agendamento para hoje
                  </p>
                )}
              </CardContent>
            </Card>

            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              <Card data-testid="card-billing-calendar" className="lg:col-span-2">
                <CardHeader>
                  <CardTitle className="text-sm">Selecione a Data</CardTitle>
                  <p className="text-xs text-muted-foreground mt-1">
                    {format(selectedBillingDate, "dd 'de' MMMM 'de' yyyy", { locale: ptBR })}
                  </p>
                </CardHeader>
                <CardContent className="p-3">
                  <Calendar
                    mode="single"
                    selected={selectedBillingDate}
                    onSelect={(date) => date && setSelectedBillingDate(date)}
                    locale={ptBR}
                    className="rounded-md justify-center scale-75 origin-top"
                    data-testid="calendar-billing-picker"
                  />
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="mt-2 w-full"
                    onClick={() => setSelectedBillingDate(new Date())}
                    data-testid="button-today-billing"
                  >
                    Hoje
                  </Button>
                </CardContent>
              </Card>

              <Card data-testid="card-date-summary">
                <CardHeader>
                  <CardTitle className="text-sm">Resumo da Data</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="text-center">
                    <p className="text-xs text-muted-foreground">Dia da Semana</p>
                    <p className="text-sm font-medium capitalize">{format(selectedBillingDate, "EEEE", { locale: ptBR })}</p>
                  </div>
                  <div className="border-t pt-3">
                    <p className="text-xs text-muted-foreground">Faturamento</p>
                    <p className="text-lg font-bold text-green-500">R$ {((billing?.dailyRevenue || 0) / 100).toFixed(2)}</p>
                  </div>
                  <div className="border-t pt-3">
                    <p className="text-xs text-muted-foreground">Clientes</p>
                    <p className="text-lg font-bold text-purple-500">{billing?.totalClients || 0}</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="overview" className="space-y-6">

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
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

          <div className="space-y-6">
            <Card data-testid="card-calendar">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CalendarIcon className="h-5 w-5" />
                  Métricas por Data
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={setSelectedDate}
                  locale={ptBR}
                  className="rounded-md border"
                  data-testid="calendar-date-picker"
                />
                {selectedDate && (
                  <Button 
                    variant="ghost" 
                    size="sm" 
                    className="mt-2 w-full"
                    onClick={() => setSelectedDate(undefined)}
                    data-testid="button-clear-date"
                  >
                    Limpar seleção
                  </Button>
                )}
              </CardContent>
            </Card>

            {selectedDate && (
              <Card data-testid="card-daily-metrics">
                <CardHeader>
                  <CardTitle>
                    {format(selectedDate, "dd 'de' MMMM, yyyy", { locale: ptBR })}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {isDailyLoading ? (
                    <p className="text-muted-foreground text-center py-4">Carregando...</p>
                  ) : dailyMetrics ? (
                    <>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="bg-green-500/10 rounded-lg p-3 text-center">
                          <p className="text-xs text-muted-foreground">Faturamento</p>
                          <p className="text-lg font-bold text-green-500">
                            R$ {(dailyMetrics.revenue / 100).toFixed(2)}
                          </p>
                        </div>
                        <div className="bg-yellow-500/10 rounded-lg p-3 text-center">
                          <p className="text-xs text-muted-foreground">Pendente</p>
                          <p className="text-lg font-bold text-yellow-500">
                            R$ {(dailyMetrics.pendingPayments / 100).toFixed(2)}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-2 text-center">
                        <div className="bg-card rounded-lg p-2 border">
                          <p className="text-lg font-bold">{dailyMetrics.totalAppointments}</p>
                          <p className="text-xs text-muted-foreground">Total</p>
                        </div>
                        <div className="bg-card rounded-lg p-2 border">
                          <p className="text-lg font-bold text-green-500">{dailyMetrics.completedAppointments}</p>
                          <p className="text-xs text-muted-foreground">Concluídos</p>
                        </div>
                        <div className="bg-card rounded-lg p-2 border">
                          <p className="text-lg font-bold text-yellow-500">{dailyMetrics.pendingAppointments}</p>
                          <p className="text-xs text-muted-foreground">Pendentes</p>
                        </div>
                      </div>

                      {dailyMetrics.appointments && dailyMetrics.appointments.length > 0 ? (
                        <div className="space-y-2 mt-4">
                          <h4 className="font-medium text-sm">Agendamentos do dia</h4>
                          <div className="space-y-2 max-h-[300px] overflow-y-auto">
                            {dailyMetrics.appointments.map((apt: any) => (
                              <div 
                                key={apt.id} 
                                className="bg-card border rounded-lg p-3 space-y-2"
                                data-testid={`daily-appointment-${apt.id}`}
                              >
                                <div className="flex justify-between items-start">
                                  <div>
                                    <p className="font-medium">{apt.clientName}</p>
                                    <p className="text-sm text-muted-foreground">{apt.serviceName}</p>
                                  </div>
                                  <span className="text-primary font-bold">{apt.time}</span>
                                </div>
                                <div className="flex justify-between items-center">
                                  <div className="flex gap-2">
                                    {getStatusBadge(apt.status)}
                                    {getPaymentBadge(apt.paymentStatus)}
                                  </div>
                                  <span className="text-sm font-medium">
                                    R$ {(apt.price / 100).toFixed(2)}
                                  </span>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <p className="text-muted-foreground text-center text-sm py-4">
                          Nenhum agendamento nesta data
                        </p>
                      )}
                    </>
                  ) : (
                    <p className="text-muted-foreground text-center py-4">
                      Selecione uma data para ver as métricas
                    </p>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
