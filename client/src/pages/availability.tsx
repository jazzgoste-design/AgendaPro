import Layout from "@/components/layout/layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import { useState, useEffect } from "react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Clock, Plus, Trash2, Ban, CalendarOff, Pencil, Loader2 } from "lucide-react";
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

const dayNames = ["Domingo", "Segunda-feira", "Terça-feira", "Quarta-feira", "Quinta-feira", "Sexta-feira", "Sábado"];

export default function Availability() {
  const { toast } = useToast();
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [isLoading, setIsLoading] = useState(true);
  const [isSavingSchedule, setIsSavingSchedule] = useState(false);
  
  // Weekly Schedule State
  const [schedule, setSchedule] = useState([
    { id: null as string | null, dayOfWeek: 1, day: "Segunda-feira", active: true, start: "09:00", end: "18:00" },
    { id: null as string | null, dayOfWeek: 2, day: "Terça-feira", active: true, start: "09:00", end: "18:00" },
    { id: null as string | null, dayOfWeek: 3, day: "Quarta-feira", active: true, start: "09:00", end: "18:00" },
    { id: null as string | null, dayOfWeek: 4, day: "Quinta-feira", active: true, start: "09:00", end: "18:00" },
    { id: null as string | null, dayOfWeek: 5, day: "Sexta-feira", active: true, start: "09:00", end: "18:00" },
    { id: null as string | null, dayOfWeek: 6, day: "Sábado", active: true, start: "09:00", end: "14:00" },
    { id: null as string | null, dayOfWeek: 0, day: "Domingo", active: false, start: "09:00", end: "12:00" },
  ]);

  // Breaks State
  const [breaks, setBreaks] = useState<Array<{ id: string; name: string; start: string; end: string }>>([]);
  const [newBreak, setNewBreak] = useState({ name: "", start: "", end: "" });

  // Blocked Dates State  
  const [blockedDates, setBlockedDates] = useState<Date[]>([]);
  const [blockedDateIds, setBlockedDateIds] = useState<Record<string, string>>({});

  // Load data from API
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [availRes, breaksRes, blockedRes] = await Promise.all([
        fetch('/api/availability', { credentials: 'include' }),
        fetch('/api/breaks', { credentials: 'include' }),
        fetch('/api/blocked-dates', { credentials: 'include' })
      ]);

      if (availRes.ok) {
        const availData = await availRes.json();
        if (availData.length > 0) {
          const newSchedule = schedule.map(s => {
            const found = availData.find((a: any) => a.dayOfWeek === s.dayOfWeek);
            if (found) {
              return {
                ...s,
                id: found.id,
                active: found.isActive,
                start: found.startTime,
                end: found.endTime
              };
            }
            return s;
          });
          setSchedule(newSchedule);
        }
      }

      if (breaksRes.ok) {
        const breaksData = await breaksRes.json();
        setBreaks(breaksData.map((b: any) => ({
          id: b.id,
          name: b.name,
          start: b.startTime,
          end: b.endTime
        })));
      }

      if (blockedRes.ok) {
        const blockedData = await blockedRes.json();
        const dates: Date[] = [];
        const ids: Record<string, string> = {};
        blockedData.forEach((b: any) => {
          const d = new Date(b.date);
          dates.push(d);
          ids[d.toDateString()] = b.id;
        });
        setBlockedDates(dates);
        setBlockedDateIds(ids);
      }
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const saveSchedule = async () => {
    setIsSavingSchedule(true);
    try {
      for (const day of schedule) {
        if (day.id) {
          await fetch(`/api/availability/${day.id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({
              dayOfWeek: day.dayOfWeek,
              startTime: day.start,
              endTime: day.end,
              isActive: day.active
            })
          });
        } else {
          const res = await fetch('/api/availability', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include',
            body: JSON.stringify({
              dayOfWeek: day.dayOfWeek,
              startTime: day.start,
              endTime: day.end,
              isActive: day.active
            })
          });
          if (res.ok) {
            const newAvail = await res.json();
            setSchedule(prev => prev.map(s => 
              s.dayOfWeek === day.dayOfWeek ? { ...s, id: newAvail.id } : s
            ));
          }
        }
      }
      toast({ title: "Sucesso", description: "Horários salvos com sucesso!" });
    } catch (error) {
      toast({ title: "Erro", description: "Falha ao salvar horários.", variant: "destructive" });
    } finally {
      setIsSavingSchedule(false);
    }
  };

  // Daily Slots State - fetched from API
  const [dailySlots, setDailySlots] = useState<Array<{ time: string; status: string }>>([]);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [isLoadingSlots, setIsLoadingSlots] = useState(false);

  // Fetch daily slots when date changes
  useEffect(() => {
    loadDailySlots();
  }, [selectedDate]);

  const loadDailySlots = async () => {
    setIsLoadingSlots(true);
    try {
      const dateStr = selectedDate.toISOString().split('T')[0];
      const res = await fetch(`/api/availability/daily?date=${dateStr}`, { credentials: 'include' });
      if (res.ok) {
        const slots = await res.json();
        setDailySlots(slots);
      }
    } catch (error) {
      console.error('Erro ao carregar horários:', error);
    } finally {
      setIsLoadingSlots(false);
    }
  };

  const handleScheduleChange = (index: number, field: string, value: any) => {
    const newSchedule = [...schedule];
    newSchedule[index] = { ...newSchedule[index], [field]: value };
    setSchedule(newSchedule);
  };

  const addBreak = async () => {
    if (!newBreak.name || !newBreak.start || !newBreak.end) {
      toast({ title: "Erro", description: "Preencha todos os campos da pausa.", variant: "destructive" });
      return;
    }
    try {
      const res = await fetch('/api/breaks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          name: newBreak.name,
          startTime: newBreak.start,
          endTime: newBreak.end
        })
      });
      if (res.ok) {
        const newBreakData = await res.json();
        setBreaks([...breaks, { 
          id: newBreakData.id, 
          name: newBreakData.name,
          start: newBreakData.startTime,
          end: newBreakData.endTime
        }]);
        setNewBreak({ name: "", start: "", end: "" });
        toast({ title: "Pausa adicionada", description: "Horário de pausa configurado com sucesso." });
      }
    } catch (error) {
      toast({ title: "Erro", description: "Falha ao adicionar pausa.", variant: "destructive" });
    }
  };

  const removeBreak = async (id: string) => {
    try {
      await fetch(`/api/breaks/${id}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      setBreaks(breaks.filter(b => b.id !== id));
      toast({ title: "Pausa removida", description: "A pausa foi excluída." });
    } catch (error) {
      toast({ title: "Erro", description: "Falha ao remover pausa.", variant: "destructive" });
    }
  };

  const toggleBlockDate = async () => {
    if (!date) return;
    
    const isBlocked = blockedDates.some(d => d.toDateString() === date.toDateString());
    
    if (isBlocked) {
      const blockId = blockedDateIds[date.toDateString()];
      if (blockId) {
        try {
          await fetch(`/api/blocked-dates/${blockId}`, {
            method: 'DELETE',
            credentials: 'include'
          });
          setBlockedDates(blockedDates.filter(d => d.toDateString() !== date.toDateString()));
          const newIds = { ...blockedDateIds };
          delete newIds[date.toDateString()];
          setBlockedDateIds(newIds);
          toast({ title: "Data desbloqueada", description: `${date.toLocaleDateString()} está disponível novamente.` });
        } catch (error) {
          toast({ title: "Erro", description: "Falha ao desbloquear data.", variant: "destructive" });
        }
      }
    } else {
      try {
        const res = await fetch('/api/blocked-dates', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            date: date.toISOString().split('T')[0]
          })
        });
        if (res.ok) {
          const newBlock = await res.json();
          setBlockedDates([...blockedDates, date]);
          setBlockedDateIds({ ...blockedDateIds, [date.toDateString()]: newBlock.id });
          toast({ title: "Data bloqueada", description: `Nenhum agendamento será permitido em ${date.toLocaleDateString()}.` });
        }
      } catch (error) {
        toast({ title: "Erro", description: "Falha ao bloquear data.", variant: "destructive" });
      }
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

          {/* Tab: Daily View */}
          <TabsContent value="daily" className="space-y-4">
            <Card className="bg-card border-border">
              <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                    <CardTitle>Horários Disponíveis</CardTitle>
                    <CardDescription>Visualização da sua agenda baseada no horário semanal configurado.</CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Input 
                    type="date" 
                    value={selectedDate.toISOString().split('T')[0]}
                    onChange={(e) => setSelectedDate(new Date(e.target.value + 'T00:00:00'))}
                    className="bg-secondary border-border w-44"
                  />
                  <Button variant="outline" onClick={loadDailySlots} disabled={isLoadingSlots}>
                    {isLoadingSlots ? <Loader2 className="w-4 h-4 animate-spin" /> : "Atualizar"}
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                 {isLoadingSlots ? (
                   <div className="flex justify-center py-8">
                     <Loader2 className="w-8 h-8 animate-spin text-primary" />
                   </div>
                 ) : dailySlots.length === 0 ? (
                   <div className="text-center py-12 text-muted-foreground border border-dashed border-border rounded-lg">
                     <CalendarOff className="w-8 h-8 mx-auto mb-2 opacity-50" />
                     <p>Nenhum horário disponível para esta data.</p>
                     <p className="text-sm mt-1">Configure o horário semanal na aba "Horário Semanal".</p>
                   </div>
                 ) : (
                   <div className="space-y-2">
                      {dailySlots.map((slot, idx) => (
                        <div 
                          key={idx} 
                          className={`flex items-center justify-between p-3 rounded-lg border border-border ${
                            slot.status === 'Ocupado' ? 'opacity-50 bg-secondary/20' : 
                            slot.status === 'Intervalo' ? 'bg-secondary/50 border-dashed' : 
                            'bg-secondary/10'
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
                        </div>
                      ))}
                   </div>
                 )}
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
                   <Button 
                     onClick={saveSchedule} 
                     disabled={isSavingSchedule}
                     className="bg-primary text-black font-bold hover:bg-primary/90"
                   >
                     {isSavingSchedule ? (
                       <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Salvando...</>
                     ) : (
                       "Salvar Alterações"
                     )}
                   </Button>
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
