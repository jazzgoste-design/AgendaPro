import Layout from "@/components/layout/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Activity, CreditCard, Users, Calendar as CalendarIcon } from "lucide-react";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts";
import { Calendar } from "@/components/ui/calendar";
import { useState } from "react";
import { ptBR } from "date-fns/locale";

const data = [
  { name: "Seg", total: 1200 },
  { name: "Ter", total: 1800 },
  { name: "Qua", total: 1400 },
  { name: "Qui", total: 2200 },
  { name: "Sex", total: 3500 },
  { name: "Sab", total: 4800 },
];

export default function Dashboard() {
  const [date, setDate] = useState<Date | undefined>(new Date());

  return (
    <Layout>
      <div className="space-y-8 animate-in fade-in duration-500">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-white mb-2">Painel do Gerente</h1>
            <p className="text-muted-foreground">Visão geral do desempenho da unidade.</p>
          </div>
          <div className="flex items-center gap-2">
             <Button variant="outline">Exportar Relatório</Button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Calendar Section - Takes up 1/3 on desktop */}
          <div className="md:col-span-1 space-y-6">
            <Card className="bg-card border-border h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CalendarIcon className="w-5 h-5 text-primary" /> Selecionar Data
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={setDate}
                  className="rounded-md border w-full flex justify-center"
                  locale={ptBR}
                />
                <div className="mt-4 p-4 bg-secondary/30 rounded-lg border border-border">
                  <p className="text-sm font-medium mb-1">Período Selecionado:</p>
                  <p className="text-lg font-bold text-primary">
                    {date ? date.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }) : "Selecione uma data"}
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Metrics Section - Takes up 2/3 on desktop */}
          <div className="md:col-span-2 space-y-6">
            {/* Stats Grid */}
            <div className="grid gap-4 md:grid-cols-2">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Faturamento Total
                  </CardTitle>
                  <CreditCard className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">R$ 45.231,89</div>
                  <p className="text-xs text-muted-foreground">
                    +20.1% em relação ao mês passado
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Novos Clientes
                  </CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">+2350</div>
                  <p className="text-xs text-muted-foreground">
                    +180.1% em relação ao mês passado
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Agendamentos</CardTitle>
                  <CalendarIcon className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">+12,234</div>
                  <p className="text-xs text-muted-foreground">
                    +19% em relação ao mês passado
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Taxa de Ocupação
                  </CardTitle>
                  <Activity className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">85%</div>
                  <p className="text-xs text-muted-foreground">
                    +2% desde a última hora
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
