import Layout from "@/components/layout/layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import { useState } from "react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Clock, Plus, Trash2, Ban, CalendarOff, Pencil } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogDescription
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export default function Availability() {
  const { toast } = useToast();
  const [date, setDate] = useState<Date | undefined>(new Date());
  
  // Weekly Schedule State
  const [schedule, setSchedule] = useState([
    { day: "Segunda-feira", active: true, start: "09:00", end: "18:00" },
    { day: "Terça-feira", active: true, start: "09:00", end: "18:00" },
    { day: "Quarta-feira", active: true, start: "09:00", end: "18:00" },
    { day: "Quinta-feira", active: true, start: "09:00", end: "18:00" },
    { day: "Sexta-feira", active: true, start: "09:00", end: "18:00" },
    { day: "Sábado", active: true, start: "09:00", end: "14:00" },
    { day: "Domingo", active: false, start: "09:00", end: "12:00" },
  ]);

  // Breaks State
  const [breaks, setBreaks] = useState([
    { id: 1, name: "Almoço", start: "12:00", end: "13:00" }
  ]);
  const [newBreak, setNewBreak] = useState({ name: "", start: "", end: "" });

  // Blocked Dates State
  const [blockedDates, setBlockedDates] = useState<Date[]>([]);

  // Daily Slots State
  const [dailySlots, setDailySlots] = useState([
    { time: '09:00', status: 'Livre' },
    { time: '09:30', status: 'Livre' },
    { time: '10:00', status: 'Ocupado' },
    { time: '10:30', status: 'Livre' },
    { time: '11:00', status: 'Livre' },
    { time: '11:30', status: 'Ocupado' },
    { time: '12:00', status: 'Intervalo' },
    { time: '13:00', status: 'Livre' },
    { time: '13:30', status: 'Livre' },
    { time: '14:00', status: 'Livre' },
    { time: '14:30', status: 'Livre' },
    { time: '15:00', status: 'Livre' },
  ]);

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingSlotIndex, setEditingSlotIndex] = useState<number | null>(null);
  const [slotForm, setSlotForm] = useState({ time: "", status: "Livre" });

  const openAddDialog = () => {
    setEditingSlotIndex(null);
    // Default time suggestion
    const lastSlot = dailySlots[dailySlots.length - 1];
    let defaultTime = "09:00";
    if (lastSlot) {
        const [hours, mins] = lastSlot.time.split(':').map(Number);
        const d = new Date();
        d.setHours(hours, mins + 30);
        defaultTime = d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    }
    setSlotForm({ time: defaultTime, status: "Livre" });
    setIsDialogOpen(true);
  };

  const openEditDialog = (index: number, slot: { time: string, status: string }) => {
    setEditingSlotIndex(index);
    setSlotForm(slot);
    setIsDialogOpen(true);
  };

  const handleSaveSlot = () => {
    if (!slotForm.time) {
        toast({ title: "Erro", description: "Informe o horário.", variant: "destructive" });
        return;
    }

    if (editingSlotIndex !== null) {
        // Edit existing
        const newSlots = [...dailySlots];
        newSlots[editingSlotIndex] = slotForm;
        setDailySlots(newSlots);
        toast({ title: "Horário atualizado", description: "As alterações foram salvas." });
    } else {
        // Add new
        setDailySlots([...dailySlots, slotForm].sort((a, b) => a.time.localeCompare(b.time)));
        toast({ title: "Horário adicionado", description: "Novo horário adicionado à agenda." });
    }
    setIsDialogOpen(false);
  };

  const removeSlot = (index: number) => {
    const newSlots = dailySlots.filter((_, i) => i !== index);
    setDailySlots(newSlots);
    toast({ title: "Horário removido", description: "O horário foi excluído da lista." });
  };

  const handleScheduleChange = (index: number, field: string, value: any) => {
    const newSchedule = [...schedule];
    newSchedule[index] = { ...newSchedule[index], [field]: value };
    setSchedule(newSchedule);
  };

  const addBreak = () => {
    if (!newBreak.name || !newBreak.start || !newBreak.end) {
      toast({ title: "Erro", description: "Preencha todos os campos da pausa.", variant: "destructive" });
      return;
    }
    setBreaks([...breaks, { id: Math.random(), ...newBreak }]);
    setNewBreak({ name: "", start: "", end: "" });
    toast({ title: "Pausa adicionada", description: "Horário de pausa configurado com sucesso." });
  };

  const removeBreak = (id: number) => {
    setBreaks(breaks.filter(b => b.id !== id));
  };

  const toggleBlockDate = () => {
    if (!date) return;
    
    const isBlocked = blockedDates.some(d => d.toDateString() === date.toDateString());
    
    if (isBlocked) {
      setBlockedDates(blockedDates.filter(d => d.toDateString() !== date.toDateString()));
      toast({ title: "Data desbloqueada", description: `${date.toLocaleDateString()} está disponível novamente.` });
    } else {
      setBlockedDates([...blockedDates, date]);
      toast({ title: "Data bloqueada", description: `Nenhum agendamento será permitido em ${date.toLocaleDateString()}.` });
    }
  };

  return (
    <Layout>
      <div className="space-y-6 animate-in fade-in duration-500">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-white mb-2">Configurar Disponibilidade</h1>
          <p className="text-muted-foreground">Defina seus horários de atendimento, pausas e dias de folga.</p>
        </div>

        <Tabs defaultValue="daily" className="space-y-4">
          <TabsList className="bg-card border border-border">
            <TabsTrigger value="daily" className="data-[state=active]:bg-primary data-[state=active]:text-black">Visão do Dia</TabsTrigger>
            <TabsTrigger value="weekly" className="data-[state=active]:bg-primary data-[state=active]:text-black">Horário Semanal</TabsTrigger>
            <TabsTrigger value="breaks" className="data-[state=active]:bg-primary data-[state=active]:text-black">Pausas & Intervalos</TabsTrigger>
            <TabsTrigger value="blocks" className="data-[state=active]:bg-primary data-[state=active]:text-black">Bloqueios</TabsTrigger>
          </TabsList>

          {/* Tab: Daily View (New Requirement) */}
          <TabsContent value="daily" className="space-y-4">
            <Card className="bg-card border-border">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                    <CardTitle>Horários Disponíveis Hoje</CardTitle>
                    <CardDescription>Visualização em tempo real da sua agenda diária.</CardDescription>
                </div>
                <Button onClick={openAddDialog} className="bg-primary text-black font-bold hover:bg-primary/90 gap-2">
                    <Plus className="w-4 h-4" /> Adicionar Horário Livre
                </Button>
              </CardHeader>
              <CardContent>
                 <div className="space-y-2">
                    {dailySlots.map((slot, idx) => (
                      <div 
                        key={idx} 
                        className={`flex items-center justify-between p-3 rounded-lg border border-border ${
                          slot.status === 'Ocupado' ? 'opacity-50 bg-secondary/20' : 
                          slot.status === 'Intervalo' ? 'bg-secondary/50 border-dashed' : 
                          'bg-secondary/10 hover:bg-secondary/30'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                           <span className="font-bold text-lg font-mono">{slot.time}</span>
                           <span className={`text-sm px-2 py-1 rounded-full ${
                              slot.status === 'Livre' ? 'bg-green-500/20 text-green-500' :
                              slot.status === 'Ocupado' ? 'bg-red-500/20 text-red-500' :
                              'bg-yellow-500/20 text-yellow-500'
                           }`}>
                             {slot.status}
                           </span>
                        </div>
                        <div className="flex items-center gap-2">
                           <Button variant="ghost" size="icon" onClick={() => openEditDialog(idx, slot)} className="hover:bg-secondary hover:text-primary">
                              <Pencil className="w-4 h-4" />
                           </Button>
                           <Button variant="ghost" size="icon" onClick={() => removeSlot(idx)} className="hover:bg-destructive/20 hover:text-destructive text-muted-foreground">
                              <Trash2 className="w-4 h-4" />
                           </Button>
                        </div>
                      </div>
                    ))}
                 </div>
                 
                 <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
                    <DialogContent className="bg-card border-border text-foreground">
                        <DialogHeader>
                            <DialogTitle>{editingSlotIndex !== null ? 'Editar Horário' : 'Adicionar Novo Horário'}</DialogTitle>
                            <DialogDescription>Defina o horário e o status da disponibilidade.</DialogDescription>
                        </DialogHeader>
                        <div className="space-y-4 py-4">
                            <div className="space-y-2">
                                <Label>Horário</Label>
                                <Input 
                                    type="time" 
                                    value={slotForm.time} 
                                    onChange={(e) => setSlotForm({...slotForm, time: e.target.value})}
                                    className="bg-secondary border-border"
                                />
                            </div>
                            <div className="space-y-2">
                                <Label>Status</Label>
                                <Select value={slotForm.status} onValueChange={(val) => setSlotForm({...slotForm, status: val})}>
                                    <SelectTrigger className="bg-secondary border-border">
                                        <SelectValue placeholder="Selecione o status" />
                                    </SelectTrigger>
                                    <SelectContent className="bg-popover border-border text-foreground">
                                        <SelectItem value="Livre">Livre</SelectItem>
                                        <SelectItem value="Ocupado">Ocupado</SelectItem>
                                        <SelectItem value="Intervalo">Intervalo</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>
                        <DialogFooter>
                            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancelar</Button>
                            <Button onClick={handleSaveSlot} className="bg-primary text-black font-bold">Salvar</Button>
                        </DialogFooter>
                    </DialogContent>
                 </Dialog>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tab: Weekly Schedule */}
          <TabsContent value="weekly" className="space-y-4">
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-primary" /> Horário de Funcionamento
                </CardTitle>
                <CardDescription>Ative os dias da semana e defina o horário de entrada e saída.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {schedule.map((day, index) => (
                  <div key={day.day} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-lg border border-border bg-secondary/20">
                    <div className="flex items-center gap-4 min-w-[150px]">
                      <Switch 
                        checked={day.active} 
                        onCheckedChange={(checked) => handleScheduleChange(index, 'active', checked)} 
                      />
                      <Label className={day.active ? "font-bold" : "text-muted-foreground"}>{day.day}</Label>
                    </div>
                    
                    {day.active && (
                      <div className="flex items-center gap-2 flex-1">
                        <Input 
                          type="time" 
                          value={day.start} 
                          onChange={(e) => handleScheduleChange(index, 'start', e.target.value)}
                          className="bg-background border-border w-32" 
                        />
                        <span className="text-muted-foreground">até</span>
                        <Input 
                          type="time" 
                          value={day.end} 
                          onChange={(e) => handleScheduleChange(index, 'end', e.target.value)}
                          className="bg-background border-border w-32" 
                        />
                      </div>
                    )}
                    
                    {!day.active && (
                      <div className="flex-1 text-sm text-muted-foreground italic">
                        Fechado
                      </div>
                    )}
                  </div>
                ))}
                <div className="flex justify-end">
                   <Button className="bg-primary text-black font-bold hover:bg-primary/90">Salvar Alterações</Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tab: Breaks */}
          <TabsContent value="breaks" className="space-y-4">
            <div className="grid md:grid-cols-2 gap-6">
               {/* Add Break Form */}
               <Card className="bg-card border-border">
                 <CardHeader>
                   <CardTitle>Adicionar Pausa</CardTitle>
                   <CardDescription>Configure intervalos de almoço ou descanso recorrentes.</CardDescription>
                 </CardHeader>
                 <CardContent className="space-y-4">
                   <div className="space-y-2">
                     <Label>Nome da Pausa</Label>
                     <Input 
                       placeholder="Ex: Almoço" 
                       value={newBreak.name}
                       onChange={(e) => setNewBreak({...newBreak, name: e.target.value})}
                       className="bg-secondary border-border"
                     />
                   </div>
                   <div className="grid grid-cols-2 gap-4">
                     <div className="space-y-2">
                       <Label>Início</Label>
                       <Input 
                         type="time" 
                         value={newBreak.start}
                         onChange={(e) => setNewBreak({...newBreak, start: e.target.value})}
                         className="bg-secondary border-border"
                       />
                     </div>
                     <div className="space-y-2">
                       <Label>Fim</Label>
                       <Input 
                         type="time" 
                         value={newBreak.end}
                         onChange={(e) => setNewBreak({...newBreak, end: e.target.value})}
                         className="bg-secondary border-border"
                       />
                     </div>
                   </div>
                   <Button onClick={addBreak} className="w-full bg-primary text-black font-bold hover:bg-primary/90">
                     <Plus className="w-4 h-4 mr-2" /> Adicionar Pausa
                   </Button>
                 </CardContent>
               </Card>

               {/* Breaks List */}
               <Card className="bg-card border-border">
                 <CardHeader>
                   <CardTitle>Pausas Configuradas</CardTitle>
                 </CardHeader>
                 <CardContent>
                   {breaks.length === 0 ? (
                     <div className="text-center py-8 text-muted-foreground border border-dashed border-border rounded-lg">
                       Nenhuma pausa configurada.
                     </div>
                   ) : (
                     <div className="space-y-3">
                       {breaks.map(item => (
                         <div key={item.id} className="flex items-center justify-between p-3 rounded-lg border border-border bg-secondary/30">
                           <div>
                             <p className="font-bold">{item.name}</p>
                             <p className="text-sm text-muted-foreground">{item.start} - {item.end}</p>
                           </div>
                           <Button variant="ghost" size="icon" onClick={() => removeBreak(item.id)} className="text-destructive hover:bg-destructive/10">
                             <Trash2 className="w-4 h-4" />
                           </Button>
                         </div>
                       ))}
                     </div>
                   )}
                 </CardContent>
               </Card>
            </div>
          </TabsContent>

          {/* Tab: Blocks */}
          <TabsContent value="blocks" className="space-y-4">
            <div className="grid md:grid-cols-2 gap-6">
              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle>Bloquear Data</CardTitle>
                  <CardDescription>Selecione um dia no calendário para fechar a agenda.</CardDescription>
                </CardHeader>
                <CardContent>
                  <Calendar
                    mode="single"
                    selected={date}
                    onSelect={setDate}
                    className="rounded-md border w-full flex justify-center mb-4"
                    modifiers={{
                      blocked: blockedDates
                    }}
                    modifiersStyles={{
                      blocked: { color: 'red', textDecoration: 'line-through', opacity: 0.5 }
                    }}
                  />
                  <div className="bg-secondary/50 p-4 rounded-lg border border-border text-center">
                    <p className="mb-2 font-medium">
                      {date ? date.toLocaleDateString() : "Selecione uma data"}
                    </p>
                    <Button 
                      onClick={toggleBlockDate} 
                      disabled={!date}
                      variant={date && blockedDates.some(d => d.toDateString() === date.toDateString()) ? "outline" : "destructive"}
                      className="w-full"
                    >
                      {date && blockedDates.some(d => d.toDateString() === date.toDateString()) ? (
                        <>Desbloquear Data</>
                      ) : (
                        <><Ban className="w-4 h-4 mr-2" /> Bloquear Dia Inteiro</>
                      )}
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-card border-border">
                <CardHeader>
                  <CardTitle>Datas Bloqueadas</CardTitle>
                </CardHeader>
                <CardContent>
                   {blockedDates.length === 0 ? (
                     <div className="text-center py-12 text-muted-foreground border border-dashed border-border rounded-lg">
                       <CalendarOff className="w-8 h-8 mx-auto mb-2 opacity-50" />
                       Nenhuma data bloqueada.
                     </div>
                   ) : (
                     <div className="space-y-2">
                       {blockedDates.map((d, i) => (
                         <div key={i} className="flex items-center justify-between p-3 rounded-lg border border-destructive/30 bg-destructive/10">
                           <span className="font-medium text-destructive-foreground">{d.toLocaleDateString()}</span>
                           <span className="text-xs bg-destructive text-white px-2 py-1 rounded-full">Bloqueado</span>
                         </div>
                       ))}
                     </div>
                   )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </Layout>
  );
}
