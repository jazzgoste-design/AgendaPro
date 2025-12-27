import { useState, useEffect } from "react";
import Layout from "@/components/layout/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CreditCard, Users, Calendar as CalendarIcon, Download, TrendingUp, TrendingDown, Clock, CheckCircle, XCircle } from "lucide-react";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip, Line, LineChart } from "recharts";
import { useDetailedMetrics, useDailyMetrics, useDailyBilling, useMonthlyMetrics, useMonthlyWeeklyAppointments } from "@/lib/hooks";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { Badge } from "@/components/ui/badge";

export default function Dashboard() {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [selectedBillingDate, setSelectedBillingDate] = useState<Date>(new Date());
  const [selectedMonthDate, setSelectedMonthDate] = useState<Date>(new Date());
  const [lastResetDate, setLastResetDate] = useState<string>(format(new Date(), "yyyy-MM-dd"));
  const [activeTab, setActiveTab] = useState<"overview" | "daily-billing">("overview");
  const { data: metrics, isLoading } = useDetailedMetrics();
  
  const billingDateString = format(selectedBillingDate, "yyyy-MM-dd");
  const { data: billing, isLoading: isBillingLoading } = useDailyBilling(billingDateString);
  
  const dateString = selectedDate ? format(selectedDate, "yyyy-MM-dd") : undefined;
  const { data: dailyMetrics, isLoading: isDailyLoading } = useDailyMetrics(dateString);
  
  const { data: monthlyMetrics, isLoading: isMonthlyLoading } = useMonthlyMetrics(selectedMonthDate.getFullYear(), selectedMonthDate.getMonth());
  const { data: monthlyWeeklyAppointments, isLoading: isMonthlyWeeklyLoading } = useMonthlyWeeklyAppointments(selectedMonthDate.getFullYear(), selectedMonthDate.getMonth());

  // Reset calendar to today when day changes (midnight)
  useEffect(() => {
    const checkDayChange = () => {
      const todayString = format(new Date(), "yyyy-MM-dd");
      if (todayString !== lastResetDate) {
        setSelectedBillingDate(new Date());
        setLastResetDate(todayString);
      }
    };

    // Check immediately and then every minute
    checkDayChange();
    const interval = setInterval(checkDayChange, 60000);
    
    return () => clearInterval(interval);
  }, [lastResetDate]);

  // Reset month calendar to current month when month changes
  useEffect(() => {
    const currentDate = new Date();
    const currentYearMonth = format(currentDate, "yyyy-MM");
    const selectedYearMonth = format(selectedMonthDate, "yyyy-MM");
    
    if (currentYearMonth !== selectedYearMonth) {
      setSelectedMonthDate(currentDate);
    }
  }, []);

  const revenueChange = metrics?.previousMonth?.revenue 
    ? ((metrics.currentMonth.revenue - metrics.previousMonth.revenue) / metrics.previousMonth.revenue * 100).toFixed(1)
    : null;

  const appointmentsChange = metrics?.previousMonth?.totalAppointments
    ? ((metrics.currentMonth.totalAppointments - metrics.previousMonth.totalAppointments) / metrics.previousMonth.totalAppointments * 100).toFixed(1)
    : null;

  const handleExport = () => {
    let htmlContent = `
    <!DOCTYPE html>
    <html lang="pt-BR">
    <head>
      <meta charset="UTF-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>Relatório AgendaPro</title>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; margin: 20px; }
        .header { text-align: center; margin-bottom: 30px; border-bottom: 2px solid #000; padding-bottom: 10px; }
        h1 { margin: 0; color: #000; }
        .subtitle { color: #666; font-size: 14px; margin-top: 5px; }
        .section { margin-bottom: 25px; }
        .section-title { font-size: 16px; font-weight: bold; border-bottom: 1px solid #ddd; padding-bottom: 5px; margin-bottom: 15px; }
        .metrics-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 15px; margin-bottom: 15px; }
        .metric-card { background-color: #f5f5f5; padding: 15px; border-radius: 5px; border-left: 3px solid #ffd700; }
        .metric-label { font-size: 12px; color: #666; }
        .metric-value { font-size: 24px; font-weight: bold; color: #000; margin-top: 5px; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 15px; }
        th { background-color: #f5f5f5; padding: 10px; text-align: left; font-weight: bold; border-bottom: 1px solid #ddd; }
        td { padding: 10px; border-bottom: 1px solid #eee; }
        tr:nth-child(even) { background-color: #fafafa; }
        .badge { display: inline-block; padding: 3px 8px; border-radius: 3px; font-size: 11px; font-weight: bold; }
        .badge-completed { background-color: #d4edda; color: #155724; }
        .badge-pending { background-color: #fff3cd; color: #856404; }
        .badge-cancelled { background-color: #f8d7da; color: #721c24; }
        .badge-paid { background-color: #d4edda; color: #155724; }
        .badge-awaiting { background-color: #fff3cd; color: #856404; }
        .footer { margin-top: 30px; padding-top: 15px; border-top: 1px solid #ddd; font-size: 12px; color: #666; text-align: center; }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>Relatório AgendaPro</h1>
        <p class="subtitle">Gerado em ${format(new Date(), "dd 'de' MMMM 'de' yyyy 'às' HH:mm", { locale: ptBR })}</p>
      </div>
    `;

    if (activeTab === "daily-billing") {
      // Relatório de Faturamento do Dia
      const dateFormatted = format(selectedBillingDate, "dd 'de' MMMM 'de' yyyy", { locale: ptBR });
      const dayName = format(selectedBillingDate, "EEEE", { locale: ptBR });
      
      htmlContent += `
        <div class="section">
          <div class="section-title">Faturamento do Dia</div>
          <p><strong>${dayName.charAt(0).toUpperCase() + dayName.slice(1)}, ${dateFormatted}</strong></p>
        </div>

        <div class="section">
          <div class="metrics-grid">
            <div class="metric-card">
              <div class="metric-label">Faturamento (Hoje)</div>
              <div class="metric-value">R$ ${((billing?.dailyRevenue || 0) / 100).toFixed(2)}</div>
            </div>
            <div class="metric-card">
              <div class="metric-label">Faturamento (Mês)</div>
              <div class="metric-value">R$ ${((billing?.monthlyRevenue || 0) / 100).toFixed(2)}</div>
            </div>
            <div class="metric-card">
              <div class="metric-label">Clientes (Hoje)</div>
              <div class="metric-value">${billing?.totalClients || 0}</div>
            </div>
            <div class="metric-card">
              <div class="metric-label">Total de Agendamentos</div>
              <div class="metric-value">${(billing?.completedCount || 0) + (billing?.pendingCount || 0) + (billing?.cancelledCount || 0)}</div>
            </div>
          </div>
        </div>

        <div class="section">
          <div class="section-title">Status dos Agendamentos</div>
          <div class="metrics-grid">
            <div class="metric-card">
              <div class="metric-label">Concluídos</div>
              <div class="metric-value" style="color: #28a745;">${billing?.completedCount || 0}</div>
            </div>
            <div class="metric-card">
              <div class="metric-label">Pendentes</div>
              <div class="metric-value" style="color: #ffc107;">${billing?.pendingCount || 0}</div>
            </div>
            <div class="metric-card">
              <div class="metric-label">Cancelados</div>
              <div class="metric-value" style="color: #dc3545;">${billing?.cancelledCount || 0}</div>
            </div>
          </div>
        </div>

        ${billing?.appointments && billing.appointments.length > 0 ? `
        <div class="section">
          <div class="section-title">Detalhes dos Agendamentos</div>
          <table>
            <thead>
              <tr>
                <th>Cliente</th>
                <th>Serviço</th>
                <th>Horário</th>
                <th>Valor</th>
                <th>Status</th>
                <th>Pagamento</th>
              </tr>
            </thead>
            <tbody>
              ${billing.appointments.map((apt: any) => `
              <tr>
                <td>${apt.clientName}</td>
                <td>${apt.serviceName}</td>
                <td>${apt.time}</td>
                <td>R$ ${(apt.price / 100).toFixed(2)}</td>
                <td><span class="badge badge-${apt.status}">${apt.status === 'completed' ? 'Concluído' : apt.status === 'pending' ? 'Pendente' : 'Cancelado'}</span></td>
                <td><span class="badge badge-${apt.paymentStatus === 'paid' ? 'paid' : 'awaiting'}">${apt.paymentStatus === 'paid' ? 'Pago' : 'Aguardando'}</span></td>
              </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
        ` : ''}
      `;
    } else {
      // Relatório de Visão Geral (por mês)
      const monthFormatted = format(selectedMonthDate, "MMMM 'de' yyyy", { locale: ptBR });
      
      htmlContent += `
        <div class="section">
          <div class="section-title">Visão Geral - ${monthFormatted.charAt(0).toUpperCase() + monthFormatted.slice(1)}</div>
        </div>

        <div class="section">
          <div class="metrics-grid">
            <div class="metric-card">
              <div class="metric-label">Faturamento (Mês)</div>
              <div class="metric-value">R$ ${((metrics?.currentMonth?.revenue || 0) / 100).toFixed(2)}</div>
            </div>
            <div class="metric-card">
              <div class="metric-label">Pagamentos Pendentes</div>
              <div class="metric-value">R$ ${((metrics?.currentMonth?.pendingPayments || 0) / 100).toFixed(2)}</div>
            </div>
            <div class="metric-card">
              <div class="metric-label">Total de Clientes</div>
              <div class="metric-value">${metrics?.totalClients || 0}</div>
            </div>
            <div class="metric-card">
              <div class="metric-label">Agendamentos (Mês)</div>
              <div class="metric-value">${metrics?.currentMonth?.totalAppointments || 0}</div>
            </div>
          </div>
        </div>

        <div class="section">
          <div class="section-title">Status dos Agendamentos</div>
          <div class="metrics-grid">
            <div class="metric-card">
              <div class="metric-label">Concluídos</div>
              <div class="metric-value" style="color: #28a745;">${metrics?.currentMonth?.completedAppointments || 0}</div>
            </div>
            <div class="metric-card">
              <div class="metric-label">Pendentes</div>
              <div class="metric-value" style="color: #ffc107;">${metrics?.currentMonth?.pendingAppointments || 0}</div>
            </div>
            <div class="metric-card">
              <div class="metric-label">Cancelados</div>
              <div class="metric-value" style="color: #dc3545;">${metrics?.currentMonth?.cancelledAppointments || 0}</div>
            </div>
          </div>
        </div>

        ${monthlyMetrics ? `
        <div class="section">
          <div class="section-title">Resumo Mensal</div>
          <div class="metrics-grid">
            <div class="metric-card">
              <div class="metric-label">Faturamento</div>
              <div class="metric-value">R$ ${(monthlyMetrics.revenue / 100).toFixed(2)}</div>
            </div>
            <div class="metric-card">
              <div class="metric-label">Pendente</div>
              <div class="metric-value">R$ ${(monthlyMetrics.pendingPayments / 100).toFixed(2)}</div>
            </div>
          </div>
        </div>
        ` : ''}

        ${metrics?.popularServices && metrics.popularServices.length > 0 ? `
        <div class="section">
          <div class="section-title">Serviços Mais Populares</div>
          <table>
            <thead>
              <tr>
                <th>Ranking</th>
                <th>Serviço</th>
                <th>Agendamentos</th>
                <th>Receita</th>
              </tr>
            </thead>
            <tbody>
              ${metrics.popularServices.map((service: any, index: number) => `
              <tr>
                <td>#${index + 1}</td>
                <td>${service.name}</td>
                <td>${service.count}</td>
                <td>R$ ${(service.revenue / 100).toFixed(2)}</td>
              </tr>
              `).join('')}
            </tbody>
          </table>
        </div>
        ` : ''}
      `;
    }

    htmlContent += `
      <div class="footer">
        <p>Este relatório foi gerado automaticamente pelo sistema AgendaPro</p>
      </div>
    </body>
    </html>
    `;

    // Abre em nova aba para impressão/download
    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const timestamp = format(new Date(), 'yyyy-MM-dd_HH-mm-ss');
    link.download = `relatorio_agendapro_${activeTab}_${timestamp}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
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
            <h1 className="text-3xl font-black tracking-tight text-foreground mb-2" data-testid="text-dashboard-title">Painel do Gerente</h1>
            <p className="text-muted-foreground">Visão geral do desempenho da unidade.</p>
          </div>
          <div className="flex items-center gap-2">
             <Button variant="outline" onClick={handleExport} className="gap-2" data-testid="button-export">
               <Download className="w-4 h-4" /> Exportar Relatório
             </Button>
          </div>
        </div>

        <Tabs className="w-full" value={activeTab} onValueChange={(value) => setActiveTab(value as "overview" | "daily-billing")}>
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="overview">Visão Geral</TabsTrigger>
            <TabsTrigger value="daily-billing">Faturamento do Dia</TabsTrigger>
          </TabsList>

          <TabsContent value="daily-billing" className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Card data-testid="card-daily-revenue" className="border-t-4 border-t-green-600 bg-gradient-to-br from-green-50 to-white dark:bg-gray-800 dark:border-t-green-500">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium dark:text-white">
                    Faturamento (Hoje)
                  </CardTitle>
                  <CreditCard className="h-4 w-4 text-green-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-700 dark:text-white" data-testid="text-daily-revenue">
                    {isBillingLoading ? "..." : `R$ ${((billing?.dailyRevenue || 0) / 100).toFixed(2)}`}
                  </div>
                  <p className="text-xs text-green-600 dark:text-gray-400 font-medium mt-2">
                    Soma de todas as vendas do dia
                  </p>
                </CardContent>
              </Card>

              <Card data-testid="card-monthly-revenue" className="border-t-4 border-t-blue-600 bg-gradient-to-br from-blue-50 to-white dark:bg-gray-800 dark:border-t-blue-500">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium dark:text-white">
                    Faturamento (Mês)
                  </CardTitle>
                  <CreditCard className="h-4 w-4 text-blue-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-blue-700 dark:text-white" data-testid="text-monthly-revenue">
                    {isBillingLoading ? "..." : `R$ ${((billing?.monthlyRevenue || 0) / 100).toFixed(2)}`}
                  </div>
                  <p className="text-xs text-blue-600 dark:text-gray-400 font-medium mt-2">
                    Pagamentos confirmados do mês
                  </p>
                </CardContent>
              </Card>

              <Card data-testid="card-daily-clients" className="border-t-4 border-t-purple-600 bg-gradient-to-br from-purple-50 to-white dark:bg-gray-800 dark:border-t-purple-500">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium dark:text-white">
                    Clientes (Hoje)
                  </CardTitle>
                  <Users className="h-4 w-4 text-purple-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-purple-700 dark:text-white" data-testid="text-daily-clients">
                    {isBillingLoading ? "..." : billing?.totalClients || 0}
                  </div>
                  <p className="text-xs text-purple-600 dark:text-gray-400 font-medium mt-2">
                    Clientes únicos hoje
                  </p>
                </CardContent>
              </Card>

              <Card data-testid="card-daily-appointments-count" className="border-t-4 border-t-blue-700 bg-gradient-to-br from-blue-50 to-white dark:bg-gray-800 dark:border-t-blue-500">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium dark:text-white">
                    Total Agendamentos
                  </CardTitle>
                  <CalendarIcon className="h-4 w-4 text-blue-700" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-blue-800 dark:text-white" data-testid="text-total-appointments">
                    {isBillingLoading ? "..." : (billing?.completedCount || 0) + (billing?.pendingCount || 0) + (billing?.cancelledCount || 0)}
                  </div>
                  <p className="text-xs text-blue-700 dark:text-gray-400 font-medium mt-2">
                    Agendamentos de hoje
                  </p>
                </CardContent>
              </Card>

              <Card data-testid="card-pending-payments" className="border-t-4 border-t-orange-600 bg-gradient-to-br from-orange-50 to-white dark:bg-gray-800 dark:border-t-orange-500">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium dark:text-white">
                    Pagamentos Pendentes
                  </CardTitle>
                  <CreditCard className="h-4 w-4 text-orange-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-orange-700 dark:text-white" data-testid="text-pending-payments">
                    {isBillingLoading ? "..." : `R$ ${((billing?.pendingPaymentsValue || 0) / 100).toFixed(2)}`}
                  </div>
                  <p className="text-xs text-orange-600 dark:text-gray-400 font-medium mt-2">
                    Valor aguardando pagamento
                  </p>
                </CardContent>
              </Card>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <Card data-testid="card-completed-count" className="border-l-4 border-l-green-600 dark:bg-gray-800">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium dark:text-white">Concluídos</CardTitle>
                  <CheckCircle className="h-4 w-4 text-green-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-700 dark:text-white" data-testid="text-completed-count">
                    {isBillingLoading ? "..." : billing?.completedCount || 0}
                  </div>
                </CardContent>
              </Card>

              <Card data-testid="card-pending-count" className="border-l-4 border-l-orange-600 dark:bg-gray-800">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium dark:text-white">Pendentes</CardTitle>
                  <Clock className="h-4 w-4 text-orange-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-orange-700 dark:text-white" data-testid="text-pending-count">
                    {isBillingLoading ? "..." : billing?.pendingCount || 0}
                  </div>
                </CardContent>
              </Card>

              <Card data-testid="card-cancelled-count" className="border-l-4 border-l-red-600 dark:bg-gray-800">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium dark:text-white">Cancelados</CardTitle>
                  <XCircle className="h-4 w-4 text-red-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-red-700 dark:text-white" data-testid="text-cancelled-count">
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
                            {apt.status === 'cancelled' && (
                              <Badge className="bg-red-500/20 text-red-500 hover:bg-red-500/30">❌ Cancelado</Badge>
                            )}
                            {apt.status !== 'cancelled' && apt.paymentStatus === 'paid' && (
                              <Badge className="bg-green-500/20 text-green-500 hover:bg-green-500/30">✓ Pago</Badge>
                            )}
                            {apt.status !== 'cancelled' && apt.paymentStatus === 'pending' && (
                              <Badge className="bg-yellow-500/20 text-yellow-500 hover:bg-yellow-500/30">⏳ Pendente</Badge>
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
                <CardContent className="p-6 flex flex-col items-center">
                  <Calendar
                    mode="single"
                    selected={selectedBillingDate}
                    onSelect={(date) => date && setSelectedBillingDate(date)}
                    locale={ptBR}
                    className="rounded-xl border shadow-md p-2 bg-background"
                    classNames={{
                      day_selected: "bg-[#0055ff] text-white hover:bg-[#0055ff] hover:text-white focus:bg-[#0055ff] focus:text-white rounded-md font-bold shadow-md",
                      today: "text-[#0055ff] font-bold ring-1 ring-[#0055ff]/30",
                    }}
                    data-testid="calendar-billing-picker"
                  />
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="mt-4 w-full max-w-[200px]"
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
              <Card data-testid="card-revenue" className="border-t-4 border-t-green-600 bg-gradient-to-br from-green-50 to-white dark:bg-gray-800 dark:border-t-green-500">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium dark:text-white">
                    Faturamento (Mês)
                  </CardTitle>
                  <CreditCard className="h-4 w-4 text-green-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-700 dark:text-white" data-testid="text-revenue">
                    {isMonthlyLoading ? "..." : `R$ ${((monthlyMetrics?.revenue || 0) / 100).toFixed(2)}`}
                  </div>
                  <p className="text-xs text-muted-foreground dark:text-gray-400 flex items-center gap-1">
                    {revenueChange !== null ? (
                      <>
                        {Number(revenueChange) >= 0 ? (
                          <TrendingUp className="h-3 w-3 text-green-600" />
                        ) : (
                          <TrendingDown className="h-3 w-3 text-red-600" />
                        )}
                        <span className={Number(revenueChange) >= 0 ? "text-green-600" : "text-red-600"} data-testid="text-revenue-change">
                          {revenueChange}%
                        </span>
                      </>
                    ) : (
                      <span className="text-muted-foreground dark:text-gray-400" data-testid="text-revenue-change">-</span>
                    )}
                    vs mês anterior
                  </p>
                </CardContent>
              </Card>

              <Card data-testid="card-pending" className="border-t-4 border-t-orange-600 bg-gradient-to-br from-orange-50 to-white dark:bg-gray-800 dark:border-t-orange-500">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium dark:text-white">
                    Pagamentos Pendentes
                  </CardTitle>
                  <Clock className="h-4 w-4 text-orange-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-orange-700 dark:text-white" data-testid="text-pending">
                    {isMonthlyLoading ? "..." : `R$ ${((monthlyMetrics?.pendingPayments || 0) / 100).toFixed(2)}`}
                  </div>
                  <p className="text-xs text-orange-600 dark:text-gray-400 font-medium">
                    Aguardando confirmação
                  </p>
                </CardContent>
              </Card>

              <Card data-testid="card-clients" className="border-t-4 border-t-blue-600 bg-gradient-to-br from-blue-50 to-white dark:bg-gray-800 dark:border-t-blue-500">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium dark:text-white">Total de Clientes</CardTitle>
                  <Users className="h-4 w-4 text-blue-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-blue-700 dark:text-white" data-testid="text-clients">
                    {isMonthlyLoading ? "..." : monthlyMetrics?.totalClients || 0}
                  </div>
                  <p className="text-xs text-blue-600 dark:text-gray-400 font-medium">
                    {monthlyMetrics?.totalClients || 0} clientes neste mês
                  </p>
                </CardContent>
              </Card>

              <Card data-testid="card-appointments" className="border-t-4 border-t-purple-600 bg-gradient-to-br from-purple-50 to-white dark:bg-gray-800 dark:border-t-purple-500">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium dark:text-white">
                    Agendamentos (Mês)
                  </CardTitle>
                  <CalendarIcon className="h-4 w-4 text-purple-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-purple-700 dark:text-white" data-testid="text-appointments">
                    {isMonthlyLoading ? "..." : monthlyMetrics?.totalAppointments || 0}
                  </div>
                  <p className="text-xs text-muted-foreground dark:text-gray-400 flex items-center gap-1">
                    {appointmentsChange !== null ? (
                      <>
                        {Number(appointmentsChange) >= 0 ? (
                          <TrendingUp className="h-3 w-3 text-green-600" />
                        ) : (
                          <TrendingDown className="h-3 w-3 text-red-600" />
                        )}
                        <span className={Number(appointmentsChange) >= 0 ? "text-green-600" : "text-red-600"} data-testid="text-appointments-change">
                          {appointmentsChange}%
                        </span>
                      </>
                    ) : (
                      <span className="text-muted-foreground dark:text-gray-400" data-testid="text-appointments-change">-</span>
                    )}
                    vs mês anterior
                  </p>
                </CardContent>
              </Card>
            </div>

            <div className="grid gap-4 md:grid-cols-3">
              <Card data-testid="card-completed" className="border-l-4 border-l-green-600 dark:bg-gray-800">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium dark:text-white">Concluídos</CardTitle>
                  <CheckCircle className="h-4 w-4 text-green-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-700 dark:text-white" data-testid="text-completed">
                    {isMonthlyLoading ? "..." : monthlyMetrics?.completedAppointments || 0}
                  </div>
                </CardContent>
              </Card>

              <Card data-testid="card-pending-appointments" className="border-l-4 border-l-orange-600 dark:bg-gray-800">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium dark:text-white">Pendentes</CardTitle>
                  <Clock className="h-4 w-4 text-orange-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-orange-700 dark:text-white" data-testid="text-pending-appointments">
                    {isMonthlyLoading ? "..." : monthlyMetrics?.pendingAppointments || 0}
                  </div>
                </CardContent>
              </Card>

              <Card data-testid="card-cancelled" className="border-l-4 border-l-red-600 dark:bg-gray-800">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium dark:text-white">Cancelados</CardTitle>
                  <XCircle className="h-4 w-4 text-red-600" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-red-700 dark:text-white" data-testid="text-cancelled">
                    {isMonthlyLoading ? "..." : monthlyMetrics?.cancelledAppointments || 0}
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
                          contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e5e5e5', color: '#171717' }}
                          formatter={(value: number) => [`R$ ${(value / 100).toFixed(2)}`, 'Receita']}
                        />
                        <Line
                          type="monotone"
                          dataKey="revenue"
                          stroke="hsl(217 100% 43%)"
                          strokeWidth={3}
                          dot={{ fill: 'hsl(217 100% 43%)', strokeWidth: 2 }}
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
                      <BarChart data={monthlyWeeklyAppointments || []}>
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
                          contentStyle={{ backgroundColor: '#ffffff', borderColor: '#e5e5e5', color: '#171717' }}
                          itemStyle={{ color: '#0052CC' }}
                        />
                        <Bar
                          dataKey="count"
                          name="Agendamentos"
                          fill="hsl(217 100% 43%)"
                          radius={[4, 4, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </div>

            {format(selectedMonthDate, "yyyy-MM") === format(new Date(), "yyyy-MM") && metrics?.popularServices && metrics.popularServices.length > 0 && (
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
              <CardContent className="pt-6">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setSelectedMonthDate(new Date(selectedMonthDate.getFullYear(), selectedMonthDate.getMonth() - 1))}
                    data-testid="button-prev-month"
                  >
                    ←
                  </Button>
                  <p className="text-sm font-medium capitalize flex-1 text-center">
                    {format(selectedMonthDate, "MMMM yyyy", { locale: ptBR })}
                  </p>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setSelectedMonthDate(new Date(selectedMonthDate.getFullYear(), selectedMonthDate.getMonth() + 1))}
                    data-testid="button-next-month"
                  >
                    →
                  </Button>
                </div>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="w-full"
                  onClick={() => setSelectedMonthDate(new Date())}
                  data-testid="button-current-month"
                >
                  Mês Atual
                </Button>
              </CardContent>
            </Card>

            {monthlyMetrics && (
              <Card data-testid="card-monthly-metrics">
                <CardHeader>
                  <CardTitle className="capitalize">
                    {monthlyMetrics.month}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {isMonthlyLoading ? (
                    <p className="text-muted-foreground text-center py-4">Carregando...</p>
                  ) : (
                    <>
                      <div className="grid grid-cols-2 gap-3">
                        <div className="bg-green-100 border-l-4 border-l-green-600 rounded-lg p-3 text-center">
                          <p className="text-xs text-green-700 font-medium">Faturamento</p>
                          <p className="text-lg font-bold text-green-700">
                            R$ {(monthlyMetrics.revenue / 100).toFixed(2)}
                          </p>
                        </div>
                        <div className="bg-orange-100 border-l-4 border-l-orange-600 rounded-lg p-3 text-center">
                          <p className="text-xs text-orange-700 font-medium">Pendente</p>
                          <p className="text-lg font-bold text-orange-700">
                            R$ {(monthlyMetrics.pendingPayments / 100).toFixed(2)}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div className="bg-blue-100 border-l-4 border-l-blue-700 rounded-lg p-3 text-center">
                          <p className="text-xs text-blue-700 font-medium">Clientes</p>
                          <p className="text-lg font-bold text-blue-800">
                            {monthlyMetrics.totalClients}
                          </p>
                        </div>
                        <div className="bg-purple-100 border-l-4 border-l-purple-700 rounded-lg p-3 text-center">
                          <p className="text-xs text-purple-700 font-medium">Agendamentos</p>
                          <p className="text-lg font-bold text-purple-800">
                            {monthlyMetrics.totalAppointments}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-3 gap-2 text-center">
                        <div className="bg-green-100 rounded-lg p-2 border border-green-200">
                          <p className="text-lg font-bold text-green-700">{monthlyMetrics.completedAppointments}</p>
                          <p className="text-xs text-green-600 font-medium">Concluídos</p>
                        </div>
                        <div className="bg-orange-100 rounded-lg p-2 border border-orange-200">
                          <p className="text-lg font-bold text-orange-700">{monthlyMetrics.pendingAppointments}</p>
                          <p className="text-xs text-orange-600 font-medium">Pendentes</p>
                        </div>
                        <div className="bg-red-100 rounded-lg p-2 border border-red-200">
                          <p className="text-lg font-bold text-red-700">{monthlyMetrics.cancelledAppointments}</p>
                          <p className="text-xs text-red-600 font-medium">Cancelados</p>
                        </div>
                      </div>
                    </>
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
