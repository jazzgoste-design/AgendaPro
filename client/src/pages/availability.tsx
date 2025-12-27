import Layout from "@/components/layout/layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import { useState, useEffect } from "react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Clock, Plus, Trash2, Ban, CalendarOff, Pencil, Loader2, X, Check } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useDailySlots } from "@/lib/hooks";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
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

interface TimeSlot {
  id: string | null;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  isActive: boolean;
}

interface DaySchedule {
  dayOfWeek: number;
  dayName: string;
  slots: TimeSlot[];
  isOpen: boolean;
}

export default function Availability() {
  const { toast } = useToast();
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  
  // Weekly Schedule State - now supports multiple slots per day
  const [weeklySchedule, setWeeklySchedule] = useState<DaySchedule[]>([
    { dayOfWeek: 1, dayName: "Segunda-feira", slots: [], isOpen: true },
    { dayOfWeek: 2, dayName: "Terça-feira", slots: [], isOpen: true },
    { dayOfWeek: 3, dayName: "Quarta-feira", slots: [], isOpen: true },
    { dayOfWeek: 4, dayName: "Quinta-feira", slots: [], isOpen: true },
    { dayOfWeek: 5, dayName: "Sexta-feira", slots: [], isOpen: true },
    { dayOfWeek: 6, dayName: "Sábado", slots: [], isOpen: true },
    { dayOfWeek: 0, dayName: "Domingo", slots: [], isOpen: false },
  ]);

  // Dialog for adding/editing slots
  const [isSlotDialogOpen, setIsSlotDialogOpen] = useState(false);
  const [editingSlot, setEditingSlot] = useState<{ dayOfWeek: number; slot: TimeSlot | null }>({ dayOfWeek: 0, slot: null });
  const [slotForm, setSlotForm] = useState({ startTime: "09:00", endTime: "18:00" });

  // Breaks State
  const [breaks, setBreaks] = useState<Array<{ id: string; name: string; start: string; end: string }>>([]);
  const [newBreak, setNewBreak] = useState({ name: "", start: "", end: "" });

  // Blocked Dates State  
  const [blockedDates, setBlockedDates] = useState<Date[]>([]);
  const [blockedDateIds, setBlockedDateIds] = useState<Record<string, string>>({});

  // Daily Slots State
  const [dailySlots, setDailySlots] = useState<Array<{ time: string; status: string; id?: string }>>([]);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [isLoadingSlots, setIsLoadingSlots] = useState(false);
  const [isSelectedDayBlocked, setIsSelectedDayBlocked] = useState(false);
  
  // Daily Slot Edit State
  const [isDailySlotDialogOpen, setIsDailySlotDialogOpen] = useState(false);
  const [editingDailySlot, setEditingDailySlot] = useState<{ time: string; status: string; id?: string } | null>(null);
  
  // Daily Slot Time Edit State
  const [isDailySlotTimeDialogOpen, setIsDailySlotTimeDialogOpen] = useState(false);
  const [editingDailySlotTime, setEditingDailySlotTime] = useState<{ time: string; id?: string } | null>(null);
  const [dailySlotTimeForm, setDailySlotTimeForm] = useState({ newTime: "09:00" });
  
  // Add New Daily Slot State
  const [isAddDailySlotDialogOpen, setIsAddDailySlotDialogOpen] = useState(false);
  const [newDailySlotForm, setNewDailySlotForm] = useState({ time: "09:00", status: "Livre" });
  const [isRestoringSlots, setIsRestoringSlots] = useState(false);

  // Use React Query for daily slots to auto-refresh when appointments change
  const dateStr = selectedDate.toISOString().split('T')[0];
  const { data: dailySlotsData, isLoading: isDailySlotsLoading, refetch } = useDailySlots(dateStr);

  // Load data from API
  useEffect(() => {
    loadData();
  }, []);

  // Update daily slots when query data changes
  useEffect(() => {
    if (dailySlotsData) {
      setDailySlots(dailySlotsData);
    }
  }, [dailySlotsData]);

  // Fetch daily slots when date changes
  useEffect(() => {
    loadDailySlots();
  }, [selectedDate]);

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
        
        // Group slots by day of week
        const slotsByDay: Record<number, TimeSlot[]> = {};
        availData.forEach((a: any) => {
          if (!slotsByDay[a.dayOfWeek]) {
            slotsByDay[a.dayOfWeek] = [];
          }
          slotsByDay[a.dayOfWeek].push({
            id: a.id,
            dayOfWeek: a.dayOfWeek,
            startTime: a.startTime,
            endTime: a.endTime,
            isActive: a.isActive
          });
        });

        // Update weekly schedule with loaded slots
        setWeeklySchedule(prev => prev.map(day => {
          const daySlots = slotsByDay[day.dayOfWeek] || [];
          const hasActiveSlots = daySlots.some(s => s.isActive);
          return {
            ...day,
            slots: daySlots.sort((a, b) => a.startTime.localeCompare(b.startTime)),
            isOpen: daySlots.length > 0 ? hasActiveSlots : day.isOpen
          };
        }));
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

  const loadDailySlots = async () => {
    setIsLoadingSlots(true);
    try {
      // Check if the day is blocked
      const isBlocked = blockedDates.some(d => d.toDateString() === selectedDate.toDateString());
      setIsSelectedDayBlocked(isBlocked);
      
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

  // Add a new slot to the daily view
  const addDailySlot = async () => {
    if (!newDailySlotForm.time) {
      toast({ title: "Erro", description: "Selecione um horário.", variant: "destructive" });
      return;
    }

    // Check if slot already exists
    if (dailySlots.some(s => s.time === newDailySlotForm.time)) {
      toast({ title: "Erro", description: "Este horário já existe.", variant: "destructive" });
      return;
    }

    try {
      const dateStr = selectedDate.toISOString().split('T')[0];
      const res = await fetch('/api/custom-daily-slots', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          date: dateStr,
          time: newDailySlotForm.time,
          status: newDailySlotForm.status
        })
      });

      if (res.ok) {
        const newSlot = await res.json();
        const newSlots = [...dailySlots, { time: newSlot.time, status: newSlot.status, id: newSlot.id }]
          .sort((a, b) => a.time.localeCompare(b.time));
        
        setDailySlots(newSlots);
        setIsAddDailySlotDialogOpen(false);
        setNewDailySlotForm({ time: "09:00", status: "Livre" });
        
        toast({ title: "Sucesso", description: `Horário ${newDailySlotForm.time} adicionado.` });
      } else {
        toast({ title: "Erro", description: "Falha ao adicionar horário.", variant: "destructive" });
      }
    } catch (error) {
      console.error('Erro ao adicionar horário:', error);
      toast({ title: "Erro", description: "Falha ao adicionar horário.", variant: "destructive" });
    }
  };

  // Open dialog to edit daily slot time
  const openDailySlotTimeDialog = (slot: { time: string; id?: string }) => {
    setEditingDailySlotTime(slot);
    setDailySlotTimeForm({ newTime: slot.time });
    setIsDailySlotTimeDialogOpen(true);
  };

  // Update daily slot time
  const updateDailySlotTime = async (newTime: string) => {
    if (!editingDailySlotTime) return;
    
    // Check if new time already exists (excluding current slot)
    if (dailySlots.some(s => s.time === newTime && s.time !== editingDailySlotTime.time)) {
      toast({ title: "Erro", description: "Este horário já existe.", variant: "destructive" });
      return;
    }

    try {
      const oldTime = editingDailySlotTime.time;
      const slotId = (editingDailySlotTime as any).id;
      
      if (slotId) {
        // Custom slot - update the time directly
        const updateRes = await fetch(`/api/custom-daily-slots/${slotId}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ time: newTime })
        });
        
        if (!updateRes.ok) throw new Error('Failed to update slot time');
      } else {
        // Predefined slot - create custom slot to change the time
        const dateStr = selectedDate.toISOString().split('T')[0];
        
        // Mark old time as unavailable
        await fetch('/api/custom-daily-slots', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            date: dateStr,
            time: oldTime,
            status: 'Indisponível'
          })
        });
        
        // Create new slot with new time
        const createRes = await fetch('/api/custom-daily-slots', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            date: dateStr,
            time: newTime,
            status: 'Livre'
          })
        });
        
        if (!createRes.ok) throw new Error('Failed to create new slot');
      }
      
      // Reload slots to ensure data is synchronized with the server
      await loadDailySlots();
      
      toast({ 
        title: "Atualizado", 
        description: `Horário alterado de ${oldTime} para ${newTime}.` 
      });
      
      setIsDailySlotTimeDialogOpen(false);
      setEditingDailySlotTime(null);
    } catch (error) {
      console.error('Erro ao atualizar horário:', error);
      toast({ title: "Erro", description: "Falha ao atualizar horário.", variant: "destructive" });
    }
  };

  // Delete a slot from the daily view
  const deleteDailySlot = async (time: string, slotId?: string) => {
    try {
      const dateStr = selectedDate.toISOString().split('T')[0];
      
      // Remove slot in one atomic operation
      const removeRes = await fetch('/api/remove-daily-slot', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          date: dateStr,
          time: time,
          slotId: slotId
        })
      });
      
      if (!removeRes.ok) {
        throw new Error('Failed to remove slot');
      }
      
      // Reload slots to ensure data is synchronized with the server
      await loadDailySlots();
      
      toast({ 
        title: "Removido", 
        description: `Horário ${time} foi removido.` 
      });
    } catch (error) {
      console.error('Erro ao remover horário:', error);
      toast({ 
        title: "Erro", 
        description: "Falha ao remover horário. Tente novamente.", 
        variant: "destructive" 
      });
    }
  };

  // Restore all removed slots (for testing)
  const restoreRemovedSlots = async () => {
    setIsRestoringSlots(true);
    try {
      const res = await fetch('/api/clear-removed-slots', {
        method: 'POST',
        credentials: 'include'
      });
      
      if (!res.ok) {
        throw new Error('Failed to restore slots');
      }
      
      const data = await res.json();
      await loadDailySlots();
      
      toast({
        title: "Restaurado",
        description: `${data.deletedCount} horário(s) removido(s) foi(ram) restaurado(s).`
      });
    } catch (error) {
      console.error('Erro ao restaurar horários:', error);
      toast({
        title: "Erro",
        description: "Falha ao restaurar horários.",
        variant: "destructive"
      });
    } finally {
      setIsRestoringSlots(false);
    }
  };

  // Open dialog to edit daily slot status
  const openDailySlotDialog = (slot: { time: string; status: string; id?: string }) => {
    setEditingDailySlot(slot);
    setIsDailySlotDialogOpen(true);
  };

  // Update daily slot status
  const updateDailySlotStatus = async (newStatus: string) => {
    if (!editingDailySlot) return;
    
    try {
      const dateStr = selectedDate.toISOString().split('T')[0];
      
      if ((editingDailySlot as any).id) {
        // Update existing custom slot
        await fetch(`/api/custom-daily-slots/${(editingDailySlot as any).id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ status: newStatus })
        });
      } else {
        // Create new custom slot to override the base slot
        await fetch('/api/custom-daily-slots', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            date: dateStr,
            time: editingDailySlot.time,
            status: newStatus
          })
        });
      }
      
      // Reload to get updated data
      loadDailySlots();
      
      toast({ 
        title: "Status atualizado", 
        description: `Horário ${editingDailySlot.time} alterado para ${newStatus}.` 
      });
      
      setIsDailySlotDialogOpen(false);
      setEditingDailySlot(null);
    } catch (error) {
      console.error('Erro ao atualizar status:', error);
      toast({ title: "Erro", description: "Falha ao atualizar status.", variant: "destructive" });
    }
  };

  // Open dialog to add new slot
  const openAddSlotDialog = (dayOfWeek: number) => {
    setEditingSlot({ dayOfWeek, slot: null });
    setSlotForm({ startTime: "09:00", endTime: "18:00" });
    setIsSlotDialogOpen(true);
  };

  // Open dialog to edit existing slot
  const openEditSlotDialog = (dayOfWeek: number, slot: TimeSlot) => {
    setEditingSlot({ dayOfWeek, slot });
    setSlotForm({ startTime: slot.startTime, endTime: slot.endTime });
    setIsSlotDialogOpen(true);
  };

  // Save slot (create or update)
  const saveSlot = async () => {
    if (!slotForm.startTime || !slotForm.endTime) {
      toast({ title: "Erro", description: "Preencha os horários de início e fim.", variant: "destructive" });
      return;
    }

    if (slotForm.startTime >= slotForm.endTime) {
      toast({ title: "Erro", description: "O horário de início deve ser anterior ao horário de fim.", variant: "destructive" });
      return;
    }

    setIsSaving(true);
    try {
      if (editingSlot.slot?.id) {
        // Update existing slot
        const res = await fetch(`/api/availability/${editingSlot.slot.id}`, {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            startTime: slotForm.startTime,
            endTime: slotForm.endTime,
            isActive: true
          })
        });

        if (res.ok) {
          const updated = await res.json();
          setWeeklySchedule(prev => prev.map(day => {
            if (day.dayOfWeek === editingSlot.dayOfWeek) {
              return {
                ...day,
                slots: day.slots.map(s => 
                  s.id === editingSlot.slot?.id 
                    ? { ...s, startTime: updated.startTime, endTime: updated.endTime }
                    : s
                ).sort((a, b) => a.startTime.localeCompare(b.startTime))
              };
            }
            return day;
          }));
          toast({ title: "Sucesso", description: "Horário atualizado!" });
          loadDailySlots();
        }
      } else {
        // Create new slot
        const res = await fetch('/api/availability', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            dayOfWeek: editingSlot.dayOfWeek,
            startTime: slotForm.startTime,
            endTime: slotForm.endTime,
            isActive: true
          })
        });

        if (res.ok) {
          const newSlot = await res.json();
          setWeeklySchedule(prev => prev.map(day => {
            if (day.dayOfWeek === editingSlot.dayOfWeek) {
              const newSlots = [...day.slots, {
                id: newSlot.id,
                dayOfWeek: newSlot.dayOfWeek,
                startTime: newSlot.startTime,
                endTime: newSlot.endTime,
                isActive: newSlot.isActive
              }].sort((a, b) => a.startTime.localeCompare(b.startTime));
              return { ...day, slots: newSlots, isOpen: true };
            }
            return day;
          }));
          toast({ title: "Sucesso", description: "Horário adicionado!" });
          loadDailySlots();
        }
      }
      setIsSlotDialogOpen(false);
    } catch (error) {
      toast({ title: "Erro", description: "Falha ao salvar horário.", variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  };

  // Delete slot
  const deleteSlot = async (dayOfWeek: number, slotId: string) => {
    try {
      await fetch(`/api/availability/${slotId}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      
      setWeeklySchedule(prev => prev.map(day => {
        if (day.dayOfWeek === dayOfWeek) {
          const remainingSlots = day.slots.filter(s => s.id !== slotId);
          return { 
            ...day, 
            slots: remainingSlots,
            isOpen: remainingSlots.some(s => s.isActive)
          };
        }
        return day;
      }));
      toast({ title: "Removido", description: "Horário excluído." });
      loadDailySlots();
    } catch (error) {
      toast({ title: "Erro", description: "Falha ao remover horário.", variant: "destructive" });
    }
  };

  // Toggle slot active status
  const toggleSlotActive = async (dayOfWeek: number, slot: TimeSlot) => {
    if (!slot.id) return;
    
    try {
      const res = await fetch(`/api/availability/${slot.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ isActive: !slot.isActive })
      });

      if (res.ok) {
        setWeeklySchedule(prev => prev.map(day => {
          if (day.dayOfWeek === dayOfWeek) {
            const updatedSlots = day.slots.map(s => 
              s.id === slot.id ? { ...s, isActive: !s.isActive } : s
            );
            return { 
              ...day, 
              slots: updatedSlots,
              isOpen: updatedSlots.some(s => s.isActive)
            };
          }
          return day;
        }));
        loadDailySlots();
      }
    } catch (error) {
      toast({ title: "Erro", description: "Falha ao atualizar status.", variant: "destructive" });
    }
  };

  // Add quick default slot for a day
  const addDefaultSlot = async (dayOfWeek: number) => {
    setIsSaving(true);
    try {
      const res = await fetch('/api/availability', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          dayOfWeek,
          startTime: "09:00",
          endTime: "18:00",
          isActive: true
        })
      });

      if (res.ok) {
        const newSlot = await res.json();
        setWeeklySchedule(prev => prev.map(day => {
          if (day.dayOfWeek === dayOfWeek) {
            return {
              ...day,
              slots: [...day.slots, {
                id: newSlot.id,
                dayOfWeek: newSlot.dayOfWeek,
                startTime: newSlot.startTime,
                endTime: newSlot.endTime,
                isActive: newSlot.isActive
              }].sort((a, b) => a.startTime.localeCompare(b.startTime)),
              isOpen: true
            };
          }
          return day;
        }));
        toast({ title: "Sucesso", description: "Horário padrão adicionado!" });
        loadDailySlots();
      }
    } catch (error) {
      toast({ title: "Erro", description: "Falha ao adicionar horário.", variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  };

  // Breaks functions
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
        loadDailySlots();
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
      loadDailySlots();
    } catch (error) {
      toast({ title: "Erro", description: "Falha ao remover pausa.", variant: "destructive" });
    }
  };

  // Blocked dates functions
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

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6 animate-in fade-in duration-500">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-white mb-2">Configurar Disponibilidade</h1>
          <p className="text-muted-foreground">Defina seus horários de atendimento, pausas e dias de folga.</p>
        </div>

        <Tabs defaultValue="weekly" className="space-y-4">
          <TabsList>
            <TabsTrigger value="weekly" data-testid="tab-weekly">Horário Semanal</TabsTrigger>
            <TabsTrigger value="daily" data-testid="tab-daily">Visão do Dia</TabsTrigger>
            <TabsTrigger value="breaks" data-testid="tab-breaks">Pausas & Intervalos</TabsTrigger>
            <TabsTrigger value="blocks" data-testid="tab-blocks">Bloqueios</TabsTrigger>
          </TabsList>

          {/* Tab: Weekly Schedule - Multiple slots per day */}
          <TabsContent value="weekly" className="space-y-4">
            <Card className="bg-card border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-primary" /> Horário de Funcionamento
                </CardTitle>
                <CardDescription>Configure múltiplos horários por dia. Adicione, edite ou remova horários conforme necessário.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {weeklySchedule.map((day) => (
                  <div key={day.dayOfWeek} className="p-4 rounded-lg border border-border bg-secondary/20">
                    <div className="flex items-center gap-3 mb-3">
                      <div className={`w-3 h-3 rounded-full ${day.slots.some(s => s.isActive) ? 'bg-green-500' : 'bg-gray-500'}`} />
                      <span className="font-bold text-lg">{day.dayName}</span>
                      <span className="text-sm text-muted-foreground">
                        ({day.slots.filter(s => s.isActive).length} horário{day.slots.filter(s => s.isActive).length !== 1 ? 's' : ''} ativo{day.slots.filter(s => s.isActive).length !== 1 ? 's' : ''})
                      </span>
                    </div>

                    {day.slots.length === 0 ? (
                      <div className="text-center py-6 border border-dashed border-border rounded-lg bg-secondary/10">
                        <p className="text-muted-foreground mb-3">Nenhum horário configurado para este dia.</p>
                        <Button 
                          variant="secondary" 
                          size="sm" 
                          onClick={() => addDefaultSlot(day.dayOfWeek)}
                          disabled={isSaving}
                        >
                          <Plus className="w-4 h-4 mr-1" /> Adicionar horário padrão (09:00 - 18:00)
                        </Button>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {day.slots.map((slot, idx) => (
                          <div 
                            key={slot.id || idx} 
                            className={`flex items-center justify-between p-3 rounded-lg border ${
                              slot.isActive 
                                ? 'border-primary/30 bg-primary/5' 
                                : 'border-border bg-secondary/30 opacity-60'
                            }`}
                          >
                            <div className="flex items-center gap-4">
                              <Switch 
                                checked={slot.isActive} 
                                onCheckedChange={() => toggleSlotActive(day.dayOfWeek, slot)}
                                data-testid={`switch-slot-${slot.id}`}
                              />
                              <div className="flex items-center gap-2">
                                <span className="font-mono font-bold text-lg">{slot.startTime}</span>
                                <span className="text-muted-foreground">até</span>
                                <span className="font-mono font-bold text-lg">{slot.endTime}</span>
                              </div>
                              {!slot.isActive && (
                                <span className="text-xs bg-secondary px-2 py-1 rounded text-muted-foreground">Inativo</span>
                              )}
                            </div>
                            <div className="flex items-center gap-1">
                              <Button 
                                variant="ghost" 
                                size="icon"
                                onClick={() => openEditSlotDialog(day.dayOfWeek, slot)}
                                data-testid={`btn-edit-slot-${slot.id}`}
                                className="hover:bg-blue-500 hover:text-white transition-colors"
                              >
                                <Pencil className="w-4 h-4" />
                              </Button>
                              <Button 
                                variant="ghost" 
                                size="icon"
                                onClick={() => slot.id && deleteSlot(day.dayOfWeek, slot.id)}
                                data-testid={`btn-delete-slot-${slot.id}`}
                                className="hover:bg-red-500 hover:text-white transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tab: Daily View */}
          <TabsContent value="daily" className="space-y-4">
            <Card className="bg-card border-border">
              <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <CardTitle>Horários do Dia</CardTitle>
                  <CardDescription>Visualize e organize os horários do dia. Pausas e bloqueios são aplicados automaticamente.</CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Input 
                    type="date" 
                    value={selectedDate.toISOString().split('T')[0]}
                    onChange={(e) => setSelectedDate(new Date(e.target.value + 'T00:00:00'))}
                    className="bg-secondary border-border w-44"
                    data-testid="input-daily-date"
                  />
                  <Button variant="outline" onClick={loadDailySlots} disabled={isLoadingSlots} data-testid="btn-refresh-slots">
                    {isLoadingSlots ? <Loader2 className="w-4 h-4 animate-spin" /> : "Atualizar"}
                  </Button>
                  <Button variant="secondary" onClick={restoreRemovedSlots} disabled={isRestoringSlots} data-testid="btn-restore-slots" size="sm">
                    {isRestoringSlots ? <Loader2 className="w-4 h-4 animate-spin" /> : "Restaurar"}
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="mb-4 p-3 bg-secondary/30 rounded-lg border border-border flex items-center justify-between">
                  <div>
                    <p className="font-medium">{dayNames[selectedDate.getDay()]}, {selectedDate.toLocaleDateString('pt-BR', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                    {isSelectedDayBlocked && (
                      <p className="text-sm text-red-400 flex items-center gap-1 mt-1">
                        <Ban className="w-4 h-4" /> Este dia está bloqueado
                      </p>
                    )}
                    {breaks.length > 0 && (
                      <p className="text-sm text-yellow-700 font-bold flex items-center gap-1 mt-1 bg-yellow-100/80 px-2 py-1 rounded dark:bg-transparent dark:px-0 dark:py-0">
                        <Clock className="w-4 h-4" /> Pausas configuradas: {breaks.map(b => `${b.name} (${b.start}-${b.end})`).join(', ')}
                      </p>
                    )}
                  </div>
                  {!isSelectedDayBlocked && (
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => setIsAddDailySlotDialogOpen(true)}
                      className="gap-1"
                      data-testid="btn-add-daily-slot"
                    >
                      <Plus className="w-4 h-4" /> Adicionar Horário
                    </Button>
                  )}
                </div>

                {isLoadingSlots ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="w-8 h-8 animate-spin text-primary" />
                  </div>
                ) : isSelectedDayBlocked ? (
                  <div className="text-center py-12 text-red-400 border border-dashed border-red-500/30 rounded-lg bg-red-500/5">
                    <Ban className="w-12 h-12 mx-auto mb-3 opacity-70" />
                    <p className="font-bold text-lg">Dia Bloqueado</p>
                    <p className="text-sm mt-2 text-muted-foreground">Este dia está marcado como indisponível.</p>
                    <p className="text-sm text-muted-foreground">Para desbloquear, vá até a aba "Bloqueios".</p>
                  </div>
                ) : dailySlots.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground border border-dashed border-border rounded-lg">
                    <CalendarOff className="w-8 h-8 mx-auto mb-2 opacity-50" />
                    <p>Nenhum horário disponível para esta data.</p>
                    <p className="text-sm mt-1">Configure o horário semanal na aba "Horário Semanal" ou adicione horários manualmente.</p>
                    <Button 
                      variant="secondary" 
                      size="sm"
                      onClick={() => setIsAddDailySlotDialogOpen(true)}
                      className="mt-4 gap-1"
                    >
                      <Plus className="w-4 h-4" /> Adicionar Horário
                    </Button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2">
                    {dailySlots.map((slot, idx) => (
                      <div 
                        key={idx}
                        data-testid={`daily-slot-${idx}`}
                        className={`relative group p-3 rounded-lg border text-center transition-all font-semibold ${
                          slot.status === 'Ocupado' 
                            ? 'border-red-500/70 bg-red-500/25 text-red-600' 
                            : slot.status === 'Intervalo' 
                              ? 'border-yellow-500/70 bg-yellow-500/25 text-yellow-600' 
                              : slot.status === 'Indisponível'
                                ? 'border-gray-500/70 bg-gray-500/25 text-gray-700'
                                : 'border-green-500/70 bg-green-500/25 text-green-600'
                        }`}
                      >
                        <div className="flex flex-col gap-1">
                          <button
                            onClick={() => openDailySlotDialog(slot)}
                            className="w-full cursor-pointer hover:opacity-80"
                            data-testid={`btn-edit-daily-slot-status-${idx}`}
                          >
                            <div className="font-mono font-bold text-lg">{slot.time}</div>
                            <div className="text-xs mt-1 opacity-80">{slot.status}</div>
                          </button>
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => deleteDailySlot(slot.time, slot.id)}
                          className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-red-500 text-white hover:bg-red-600 transition-all"
                          data-testid={`btn-delete-daily-slot-${idx}`}
                        >
                          <X className="w-3 h-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                )}

                {dailySlots.length > 0 && (
                  <div className="mt-6 flex flex-wrap items-center gap-4 justify-center text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded bg-green-500/50 border border-green-500/80" />
                      <span className="text-muted-foreground">Livre ({dailySlots.filter(s => s.status === 'Livre').length})</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded bg-red-500/50 border border-red-500/80" />
                      <span className="text-muted-foreground">Ocupado ({dailySlots.filter(s => s.status === 'Ocupado').length})</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded bg-yellow-500/50 border border-yellow-500/80" />
                      <span className="text-muted-foreground">Intervalo ({dailySlots.filter(s => s.status === 'Intervalo').length})</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded bg-gray-500/50 border border-gray-500/80" />
                      <span className="text-muted-foreground">Indisponível ({dailySlots.filter(s => s.status === 'Indisponível').length})</span>
                    </div>
                  </div>
                )}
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
                      data-testid="input-break-name"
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
                        data-testid="input-break-start"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Fim</Label>
                      <Input 
                        type="time" 
                        value={newBreak.end}
                        onChange={(e) => setNewBreak({...newBreak, end: e.target.value})}
                        className="bg-secondary border-border"
                        data-testid="input-break-end"
                      />
                    </div>
                  </div>
                  <Button 
                    onClick={addBreak} 
                    className="w-full bg-white text-gray-900 border border-gray-300 hover:bg-blue-500 hover:text-white transition-colors" 
                    data-testid="btn-add-break"
                  >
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
                        <div key={item.id} className="flex items-center justify-between p-3 rounded-lg border border-yellow-400 bg-yellow-100 text-yellow-900" data-testid={`break-item-${item.id}`}>
                          <div>
                            <p className="font-bold">{item.name}</p>
                            <p className="text-sm text-muted-foreground">{item.start} - {item.end}</p>
                          </div>
                          <Button variant="ghost" size="icon" onClick={() => removeBreak(item.id)} className="text-destructive hover:bg-destructive/10" data-testid={`btn-delete-break-${item.id}`}>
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
                      {date ? date.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' }) : "Selecione uma data"}
                    </p>
                    <Button 
                      onClick={toggleBlockDate} 
                      disabled={!date}
                      variant={date && blockedDates.some(d => d.toDateString() === date.toDateString()) ? "outline" : "destructive"}
                      className="w-full hover:bg-blue-500 hover:text-white transition-colors"
                      data-testid="btn-toggle-block"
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
                    <div className="space-y-2 max-h-80 overflow-y-auto">
                      {blockedDates.sort((a, b) => a.getTime() - b.getTime()).map((d, i) => (
                        <div key={i} className="flex items-center justify-between p-3 rounded-lg border border-red-500 bg-red-500 text-white" data-testid={`blocked-date-${i}`}>
                          <div className="flex items-center gap-2">
                            <Ban className="w-4 h-4" />
                            <span>{d.toLocaleDateString('pt-BR', { weekday: 'short', day: 'numeric', month: 'short' })}</span>
                          </div>
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={() => {
                              setDate(d);
                              toggleBlockDate();
                            }}
                            className="text-muted-foreground hover:text-foreground"
                          >
                            <X className="w-4 h-4" />
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>

        {/* Dialog for adding/editing slots */}
        <Dialog open={isSlotDialogOpen} onOpenChange={setIsSlotDialogOpen}>
          <DialogContent className="bg-white border-gray-300">
            <DialogHeader>
              <DialogTitle>
                {editingSlot.slot ? 'Editar Horário' : 'Adicionar Horário'}
              </DialogTitle>
              <DialogDescription>
                {dayNames[editingSlot.dayOfWeek]}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Início</Label>
                  <Input 
                    type="time" 
                    value={slotForm.startTime}
                    onChange={(e) => setSlotForm({...slotForm, startTime: e.target.value})}
                    className="bg-secondary border-border"
                    data-testid="input-slot-start"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Fim</Label>
                  <Input 
                    type="time" 
                    value={slotForm.endTime}
                    onChange={(e) => setSlotForm({...slotForm, endTime: e.target.value})}
                    className="bg-secondary border-border"
                    data-testid="input-slot-end"
                  />
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsSlotDialogOpen(false)} className="bg-white text-gray-900 border-gray-300 hover:bg-blue-500 hover:text-white transition-colors">Cancelar</Button>
              <Button onClick={saveSlot} disabled={isSaving} className="bg-white text-gray-900 border border-gray-300 hover:bg-blue-500 hover:text-white transition-colors" data-testid="btn-save-slot">
                {isSaving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Check className="w-4 h-4 mr-2" />}
                Salvar
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Dialog for editing daily slot status */}
        <Dialog open={isDailySlotDialogOpen} onOpenChange={setIsDailySlotDialogOpen}>
          <DialogContent className="bg-white border-gray-300 sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Alterar Status do Horário</DialogTitle>
              <DialogDescription>
                {editingDailySlot && (
                  <span className="font-mono font-bold text-lg text-foreground">{editingDailySlot.time}</span>
                )}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-3 py-4">
              <p className="text-sm text-muted-foreground mb-4">Selecione o novo status para este horário:</p>
              <div className="grid gap-2">
                <Button 
                  variant="outline" 
                  onClick={() => updateDailySlotStatus('Livre')}
                  className={`justify-start gap-3 h-12 ${editingDailySlot?.status === 'Livre' ? 'border-green-500 bg-green-500/10' : ''}`}
                  data-testid="btn-status-livre"
                >
                  <div className="w-4 h-4 rounded-full bg-green-500" />
                  <span>Livre</span>
                  <span className="text-xs text-muted-foreground ml-auto">Disponível para agendamento</span>
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => updateDailySlotStatus('Ocupado')}
                  className={`justify-start gap-3 h-12 ${editingDailySlot?.status === 'Ocupado' ? 'border-red-500 bg-red-500/10' : ''}`}
                  data-testid="btn-status-ocupado"
                >
                  <div className="w-4 h-4 rounded-full bg-red-500" />
                  <span>Ocupado</span>
                  <span className="text-xs text-muted-foreground ml-auto">Já possui agendamento</span>
                </Button>
                <Button 
                  variant="outline" 
                  onClick={() => updateDailySlotStatus('Indisponível')}
                  className={`justify-start gap-3 h-12 ${editingDailySlot?.status === 'Indisponível' ? 'border-gray-500 bg-gray-500/10' : ''}`}
                  data-testid="btn-status-indisponivel"
                >
                  <div className="w-4 h-4 rounded-full bg-gray-500" />
                  <span>Indisponível</span>
                  <span className="text-xs text-muted-foreground ml-auto">Não disponível neste dia</span>
                </Button>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDailySlotDialogOpen(false)} className="bg-white text-gray-900 border-gray-300 hover:bg-blue-500 hover:text-white transition-colors">Cancelar</Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Dialog for editing daily slot time */}
        <Dialog open={isDailySlotTimeDialogOpen} onOpenChange={setIsDailySlotTimeDialogOpen}>
          <DialogContent className="bg-white border-gray-300 sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Editar Horário</DialogTitle>
              <DialogDescription>
                {editingDailySlotTime && (
                  <span className="font-mono font-bold text-lg text-foreground">{editingDailySlotTime.time}</span>
                )}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Novo Horário</Label>
                <Input 
                  type="time" 
                  value={dailySlotTimeForm.newTime}
                  onChange={(e) => setDailySlotTimeForm({...dailySlotTimeForm, newTime: e.target.value})}
                  className="bg-secondary border-border"
                  data-testid="input-daily-slot-time"
                />
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsDailySlotTimeDialogOpen(false)} className="bg-white text-gray-900 border-gray-300 hover:bg-blue-500 hover:text-white transition-colors">Cancelar</Button>
              <Button onClick={() => updateDailySlotTime(dailySlotTimeForm.newTime)} className="bg-white text-gray-900 border border-gray-300 hover:bg-blue-500 hover:text-white transition-colors" data-testid="btn-save-daily-slot-time">
                <Check className="w-4 h-4 mr-2" /> Salvar
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Dialog for adding new daily slot */}
        <Dialog open={isAddDailySlotDialogOpen} onOpenChange={setIsAddDailySlotDialogOpen}>
          <DialogContent className="bg-white border-gray-300 sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Adicionar Novo Horário</DialogTitle>
              <DialogDescription>
                {selectedDate.toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })}
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label>Horário</Label>
                <Input 
                  type="time" 
                  value={newDailySlotForm.time}
                  onChange={(e) => setNewDailySlotForm({...newDailySlotForm, time: e.target.value})}
                  className="bg-secondary border-border"
                  data-testid="input-new-daily-slot-time"
                />
              </div>
              <div className="space-y-2">
                <Label>Status Inicial</Label>
                <div className="grid grid-cols-3 gap-2">
                  <Button 
                    variant="outline" 
                    onClick={() => setNewDailySlotForm({...newDailySlotForm, status: 'Livre'})}
                    className={`flex-col h-16 bg-white text-gray-900 border-gray-300 hover:bg-blue-500 hover:text-white transition-colors ${newDailySlotForm.status === 'Livre' ? 'bg-blue-500 text-white border-blue-500' : ''}`}
                    data-testid="btn-new-slot-livre"
                  >
                    <div className="w-3 h-3 rounded-full bg-green-500 mb-1" />
                    <span className="text-xs">Livre</span>
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => setNewDailySlotForm({...newDailySlotForm, status: 'Ocupado'})}
                    className={`flex-col h-16 bg-white text-gray-900 border-gray-300 hover:bg-blue-500 hover:text-white transition-colors ${newDailySlotForm.status === 'Ocupado' ? 'bg-blue-500 text-white border-blue-500' : ''}`}
                    data-testid="btn-new-slot-ocupado"
                  >
                    <div className="w-3 h-3 rounded-full bg-red-500 mb-1" />
                    <span className="text-xs">Ocupado</span>
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={() => setNewDailySlotForm({...newDailySlotForm, status: 'Indisponível'})}
                    className={`flex-col h-16 bg-white text-gray-900 border-gray-300 hover:bg-blue-500 hover:text-white transition-colors ${newDailySlotForm.status === 'Indisponível' ? 'bg-blue-500 text-white border-blue-500' : ''}`}
                    data-testid="btn-new-slot-indisponivel"
                  >
                    <div className="w-3 h-3 rounded-full bg-gray-500 mb-1" />
                    <span className="text-xs">Indisponível</span>
                  </Button>
                </div>
              </div>
            </div>
            <DialogFooter>
              <Button variant="outline" onClick={() => setIsAddDailySlotDialogOpen(false)} className="bg-white text-gray-900 border-gray-300 hover:bg-blue-500 hover:text-white transition-colors">Cancelar</Button>
              <Button onClick={addDailySlot} className="bg-white text-gray-900 border border-gray-300 hover:bg-blue-500 hover:text-white transition-colors" data-testid="btn-confirm-add-daily-slot">
                <Plus className="w-4 h-4 mr-2" /> Adicionar
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
}
