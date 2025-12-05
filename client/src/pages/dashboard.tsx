import Layout from "@/components/layout/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CreditCard, Users, Calendar as CalendarIcon, Download } from "lucide-react";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts";
import { useDashboardStats } from "@/lib/hooks";

const data = [
  { name: "Seg", total: 1200 },
  { name: "Ter", total: 1800 },
  { name: "Qua", total: 1400 },
  { name: "Qui", total: 2200 },
  { name: "Sex", total: 3500 },
  { name: "Sab", total: 4800 },
];

export default function Dashboard() {
  const { data: stats, isLoading } = useDashboardStats();

  const handleExport = () => {
    const csvContent = "data:text/csv;charset=utf-8," 
        + "Dia,Faturamento Total\n"
        + data.map(e => `${e.name},${e.total}`).join("\n");
    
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
            <h1 className="text-3xl font-black tracking-tight text-white mb-2">Painel do Gerente</h1>
            <p className="text-muted-foreground">Visão geral do desempenho da unidade.</p>
          </div>
          <div className="flex items-center gap-2">
             <Button variant="outline" onClick={handleExport} className="gap-2">
               <Download className="w-4 h-4" /> Exportar Relatório
             </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-1 gap-6">
          {/* Metrics Section - Takes up full width now */}
          <div className="space-y-6">
            {/* Stats Grid */}
            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Faturamento Total (Mês)
                  </CardTitle>
                  <CreditCard className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {isLoading ? "..." : `R$ ${((stats?.totalRevenue || 0) / 100).toFixed(2)}`}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Pagamentos confirmados este mês
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Pagamentos Pendentes
                  </CardTitle>
                  <CreditCard className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {isLoading ? "..." : `R$ ${((stats?.pendingPayments || 0) / 100).toFixed(2)}`}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Aguardando confirmação de pagamento
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total de Clientes</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {isLoading ? "..." : stats?.totalClients || 0}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Clientes cadastrados
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Agendamentos (Mês)
                  </CardTitle>
                  <CalendarIcon className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">
                    {isLoading ? "..." : stats?.totalAppointments || 0}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Total de agendamentos este mês
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Chart */}
            <Card className="h-[400px]">
              <CardHeader>
                <CardTitle>Visão Geral de Receita</CardTitle>
              </CardHeader>
              <CardContent className="pl-2 h-[320px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={data}>
                    <XAxis
                      dataKey="name"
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
                      tickFormatter={(value) => `R$${value}`}
                    />
                     <Tooltip 
                        contentStyle={{ backgroundColor: '#1f1f1f', borderColor: '#333', color: '#fff' }}
                        itemStyle={{ color: '#fff700' }}
                     />
                    <Bar
                      dataKey="total"
                      fill="hsl(58 100% 50%)" // Primary Yellow
                      radius={[4, 4, 0, 0]}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
}
