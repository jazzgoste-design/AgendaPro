import Layout from "@/components/layout/layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Activity, CreditCard, Users, Calendar, Plus, Trash2 } from "lucide-react";
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis, Tooltip } from "recharts";
import { useServices } from "@/context/ServiceContext";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

const data = [
  { name: "Seg", total: 1200 },
  { name: "Ter", total: 1800 },
  { name: "Qua", total: 1400 },
  { name: "Qui", total: 2200 },
  { name: "Sex", total: 3500 },
  { name: "Sab", total: 4800 },
];

export default function Dashboard() {
  const { services, addService, removeService } = useServices();
  const { toast } = useToast();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  
  // New Service State
  const [newService, setNewService] = useState({
    name: "",
    description: "",
    price: "",
    duration: ""
  });

  const handleAddService = () => {
    if (!newService.name || !newService.price || !newService.duration) {
       toast({ title: "Erro", description: "Preencha todos os campos obrigatórios.", variant: "destructive" });
       return;
    }

    addService({
      id: Math.random().toString(36).substr(2, 9),
      name: newService.name,
      description: newService.description,
      price: parseFloat(newService.price),
      duration: parseInt(newService.duration),
      image: "https://images.unsplash.com/photo-1560179707-f14e90ef3dab?w=500&auto=format&fit=crop&q=60" // Generic placeholder
    });

    setIsDialogOpen(false);
    setNewService({ name: "", description: "", price: "", duration: "" });
    toast({ title: "Sucesso", description: "Serviço adicionado com sucesso!" });
  };

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-white mb-2">Painel do Gerente</h1>
            <p className="text-muted-foreground">Visão geral do desempenho da unidade.</p>
          </div>
          <div className="flex items-center gap-2">
             <Button variant="outline">Exportar Relatório</Button>
          </div>
        </div>

        {/* Services Management Section - PROMINENT as requested */}
        <Card className="border-primary/20 bg-card/50">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-xl">Gerenciar Serviços</CardTitle>
              <CardDescription>Adicione e remova os serviços oferecidos pelo seu negócio.</CardDescription>
            </div>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-primary text-black font-bold hover:bg-primary/90 gap-2">
                  <Plus className="w-4 h-4" /> Adicionar Serviço
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-card border-border text-foreground">
                <DialogHeader>
                  <DialogTitle>Novo Serviço</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label>Nome do Serviço</Label>
                    <Input 
                      placeholder="Ex: Consultoria, Aula de Yoga..." 
                      value={newService.name}
                      onChange={(e) => setNewService({...newService, name: e.target.value})}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Descrição</Label>
                    <Textarea 
                      placeholder="Detalhes sobre o serviço..." 
                      value={newService.description}
                      onChange={(e) => setNewService({...newService, description: e.target.value})}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Preço (R$)</Label>
                      <Input 
                        type="number" 
                        placeholder="0.00" 
                        value={newService.price}
                        onChange={(e) => setNewService({...newService, price: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Duração (min)</Label>
                      <Input 
                        type="number" 
                        placeholder="30" 
                        value={newService.duration}
                        onChange={(e) => setNewService({...newService, duration: e.target.value})}
                      />
                    </div>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancelar</Button>
                  <Button onClick={handleAddService} className="bg-primary text-black font-bold">Salvar Serviço</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </CardHeader>
          <CardContent>
            {services.length === 0 ? (
              <div className="text-center py-8 border border-dashed border-border rounded-lg">
                <p className="text-muted-foreground">Nenhum serviço cadastrado. Adicione o primeiro acima.</p>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {services.map(service => (
                  <div key={service.id} className="flex items-center justify-between p-4 border border-border rounded-lg bg-card hover:border-primary/50 transition-colors">
                    <div>
                      <h4 className="font-bold">{service.name}</h4>
                      <p className="text-sm text-muted-foreground">R$ {service.price.toFixed(2)} • {service.duration} min</p>
                    </div>
                    <Button variant="ghost" size="icon" onClick={() => removeService(service.id)} className="text-destructive hover:text-destructive hover:bg-destructive/10">
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Stats Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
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
              <Calendar className="h-4 w-4 text-muted-foreground" />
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
        <div className="grid gap-4 md:grid-cols-1">
          <Card>
            <CardHeader>
              <CardTitle>Visão Geral de Receita</CardTitle>
            </CardHeader>
            <CardContent className="pl-2">
              <ResponsiveContainer width="100%" height={350}>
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
    </Layout>
  );
}
