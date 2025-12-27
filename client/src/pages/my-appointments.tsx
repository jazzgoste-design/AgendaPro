import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import Layout from "@/components/layout/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAppointments, useServices, useUpdateAppointment } from "@/lib/hooks";
import { Calendar, Clock, Search, Filter, MoreHorizontal, CheckCircle2, XCircle, Phone, Loader2, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { format, parseISO, isToday, isThisWeek, isThisMonth } from "date-fns";
import { ptBR } from "date-fns/locale";
import { useToast } from "@/hooks/use-toast";

type FilterType = 'all' | 'today' | 'week' | 'month';

interface EditFormData {
  clientName: string;
  clientPhone: string;
  date: string;
  time: string;
}

export default function MyAppointments() {
  const queryClient = useQueryClient();
  const { data: appointments, isLoading: appointmentsLoading } = useAppointments();
  const { data: services, isLoading: servicesLoading } = useServices();
  const updateAppointment = useUpdateAppointment();
  const { toast } = useToast();
  
  const [searchTerm, setSearchTerm] = useState("");
  const [filter, setFilter] = useState<FilterType>('all');
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState<string | null>(null);
  const [editFormData, setEditFormData] = useState<EditFormData>({
    clientName: "",
    clientPhone: "",
    date: "",
    time: ""
  });

  const isLoading = appointmentsLoading || servicesLoading;

  const filteredAppointments = appointments?.filter(appointment => {
    const matchesSearch = appointment.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                          appointment.clientPhone.includes(searchTerm);
    
    if (!matchesSearch) return false;

    const appointmentDate = parseISO(appointment.date);
    
    switch (filter) {
      case 'today':
        return isToday(appointmentDate);
      case 'week':
        return isThisWeek(appointmentDate, { weekStartsOn: 0 });
      case 'month':
        return isThisMonth(appointmentDate);
      default:
        return true;
    }
  }).sort((a, b) => {
    const dateA = new Date(`${a.date}T${a.time}`);
    const dateB = new Date(`${b.date}T${b.time}`);
    return dateB.getTime() - dateA.getTime();
  }) || [];

  const handleConfirm = async (id: string) => {
    try {
      await updateAppointment.mutateAsync({ id, data: { status: 'confirmed' } });
      toast({ title: "Agendamento confirmado!", description: "O status foi atualizado." });
    } catch (error) {
      toast({ title: "Erro", description: "Não foi possível confirmar o agendamento.", variant: "destructive" });
    }
  };

  const handleCancel = async (id: string) => {
    try {
      const appointment = appointments?.find(apt => apt.id === id);
      await updateAppointment.mutateAsync({ id, data: { status: 'cancelled' } });
      
      // Force refetch daily slots for the cancelled appointment's date
      if (appointment?.date) {
        setTimeout(() => {
          queryClient.refetchQueries({ queryKey: ["daily-slots", appointment.date] });
        }, 100);
      }
      
      toast({ title: "Agendamento cancelado", description: "O status foi atualizado para cancelado." });
    } catch (error) {
      toast({ title: "Erro", description: "Não foi possível cancelar o agendamento.", variant: "destructive" });
    }
  };

  const handleMarkAsPaid = async (id: string) => {
    try {
      await updateAppointment.mutateAsync({ id, data: { paymentStatus: 'paid' } });
      toast({ title: "Pagamento registrado! 💰", description: "O valor foi adicionado ao seu faturamento." });
    } catch (error) {
      toast({ title: "Erro", description: "Não foi possível registrar o pagamento.", variant: "destructive" });
    }
  };

  const handleMarkAsPending = async (id: string) => {
    try {
      await updateAppointment.mutateAsync({ id, data: { paymentStatus: 'pending' } });
      toast({ title: "Status atualizado", description: "Pagamento marcado como pendente." });
    } catch (error) {
      toast({ title: "Erro", description: "Não foi possível atualizar o status.", variant: "destructive" });
    }
  };

  const handleEditClick = (appointment: NonNullable<typeof appointments>[0]) => {
    setEditingAppointment(appointment.id);
    setEditFormData({
      clientName: appointment.clientName,
      clientPhone: appointment.clientPhone,
      date: appointment.date,
      time: appointment.time
    });
    setEditDialogOpen(true);
  };

  const handleEditSave = async () => {
    if (!editingAppointment) return;
    
    try {
      await updateAppointment.mutateAsync({ 
        id: editingAppointment, 
        data: {
          clientName: editFormData.clientName,
          clientPhone: editFormData.clientPhone,
          date: editFormData.date,
          time: editFormData.time
        }
      });
      toast({ title: "Agendamento atualizado!", description: "As informações foram salvas com sucesso." });
      setEditDialogOpen(false);
      setEditingAppointment(null);
    } catch (error: any) {
      const errorMessage = error?.message || "Não foi possível atualizar o agendamento.";
      toast({ title: "Erro", description: errorMessage, variant: "destructive" });
    }
  };

  const getServiceName = (serviceId: string | null, serviceIds?: string) => {
    // If serviceIds is provided, show all services consolidated
    if (serviceIds) {
      try {
        const ids = JSON.parse(serviceIds);
        const serviceNames = ids.map((id: string) => {
          const service = services?.find(s => s.id === id);
          return service?.name || "Serviço removido";
        });
        return serviceNames.join(" + ");
      } catch (e) {
        // Fallback if JSON parse fails
      }
    }
    
    if (!serviceId) return "Serviço removido";
    const service = services?.find(s => s.id === serviceId);
    return service?.name || "Serviço não encontrado";
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'confirmed':
        return (
          <Badge className="bg-green-500/20 text-green-500 hover:bg-green-500/30 border-0">
            <CheckCircle2 className="w-3 h-3 mr-1" /> Confirmado
          </Badge>
        );
      case 'cancelled':
        return (
          <Badge className="bg-red-500/20 text-red-500 hover:bg-red-500/30 border-0">
            <XCircle className="w-3 h-3 mr-1" /> Cancelado
          </Badge>
        );
      default:
        return (
          <Badge className="bg-yellow-500/20 text-yellow-500 hover:bg-yellow-500/30 border-0">
            <Clock className="w-3 h-3 mr-1" /> Pendente
          </Badge>
        );
    }
  };

  const getPaymentStatusBadge = (paymentStatus: string) => {
    switch (paymentStatus) {
      case 'paid':
        return (
          <Badge className="bg-green-500/20 text-green-500 hover:bg-green-500/30 border-0">
            ✓ Pago
          </Badge>
        );
      case 'pending':
        return (
          <Badge className="bg-yellow-500/20 text-yellow-500 hover:bg-yellow-500/30 border-0">
            ⏳ Pendente
          </Badge>
        );
      default:
        return (
          <Badge className="bg-gray-500/20 text-gray-500 hover:bg-gray-500/30 border-0">
            {paymentStatus}
          </Badge>
        );
    }
  };

  const getCombinedStatusBadge = (status: string, paymentStatus: string) => {
    // If appointment is cancelled, show cancelled status
    if (status === 'cancelled') {
      return (
        <Badge className="bg-red-500/20 text-red-500 hover:opacity-80 border-0">
          ❌ Cancelado
        </Badge>
      );
    }
    
    // Otherwise, show payment status
    if (paymentStatus === 'paid') {
      return (
        <Badge className="bg-green-500/20 text-green-500 hover:opacity-80 border-0">
          ✓ Pago
        </Badge>
      );
    }
    
    return (
      <Badge className="bg-yellow-500/20 text-yellow-500 hover:opacity-80 border-0">
        ⏳ Pendente
      </Badge>
    );
  };

  return (
    <Layout>
      <div className="space-y-8 animate-in fade-in duration-500">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-white mb-2">Meus Agendamentos</h1>
            <p className="text-muted-foreground">Acompanhe e gerencie todos os seus agendamentos.</p>
          </div>
          <div className="flex gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="gap-2" data-testid="button-filter">
                  <Filter className="w-4 h-4" /> 
                  {filter === 'all' && 'Todos'}
                  {filter === 'today' && 'Hoje'}
                  {filter === 'week' && 'Esta Semana'}
                  {filter === 'month' && 'Este Mês'}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="bg-white border-border shadow-xl">
                <DropdownMenuItem onClick={() => setFilter('all')} className="cursor-pointer focus:bg-[#0055ff] focus:text-white transition-colors font-medium">
                  Todos
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setFilter('today')} className="cursor-pointer focus:bg-[#0055ff] focus:text-white transition-colors font-medium">
                  Hoje
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setFilter('week')} className="cursor-pointer focus:bg-[#0055ff] focus:text-white transition-colors font-medium">
                  Esta Semana
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => setFilter('month')} className="cursor-pointer focus:bg-[#0055ff] focus:text-white transition-colors font-medium">
                  Este Mês
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <div className="flex items-center gap-4 bg-card/50 p-4 rounded-lg border border-border">
           <div className="relative flex-1">
             <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
             <Input 
               placeholder="Buscar por nome ou telefone..." 
               className="pl-10 bg-secondary border-border"
               value={searchTerm}
               onChange={(e) => setSearchTerm(e.target.value)}
               data-testid="input-search-client"
             />
           </div>
        </div>

        <Card className="border-border bg-card">
          <CardHeader className="pb-2">
            <CardTitle className="flex items-center justify-between">
              <span>Lista de Agendamentos</span>
              <Badge variant="outline" className="text-muted-foreground">
                {filteredAppointments.length} agendamento(s)
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="flex items-center justify-center py-16">
                <Loader2 className="w-8 h-8 animate-spin text-primary" />
              </div>
            ) : filteredAppointments.length === 0 ? (
              <div className="text-center py-16">
                <Calendar className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">
                  {searchTerm || filter !== 'all' 
                    ? "Nenhum agendamento encontrado com os filtros aplicados."
                    : "Nenhum agendamento encontrado."}
                </p>
              </div>
            ) : (
             <Table>
               <TableHeader>
                 <TableRow className="hover:bg-transparent border-border">
                   <TableHead className="text-muted-foreground">Cliente</TableHead>
                   <TableHead className="text-muted-foreground">Serviço</TableHead>
                   <TableHead className="text-muted-foreground">Data e Hora</TableHead>
                   <TableHead className="text-muted-foreground">Valor</TableHead>
                   <TableHead className="text-muted-foreground">Status</TableHead>
                   <TableHead className="text-muted-foreground text-right">Ações</TableHead>
                 </TableRow>
               </TableHeader>
               <TableBody>
                 {filteredAppointments.map((appointment) => (
                   <TableRow key={appointment.id} className="border-border hover:bg-secondary/50" data-testid={`row-appointment-${appointment.id}`}>
                     <TableCell>
                       <div className="flex items-center gap-3">
                         <Avatar className="h-9 w-9 border border-border">
                           <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${appointment.clientName}`} />
                           <AvatarFallback>CL</AvatarFallback>
                         </Avatar>
                         <div>
                           <p className="font-bold text-foreground">{appointment.clientName}</p>
                           <div className="flex items-center gap-1 text-xs text-muted-foreground">
                              <Phone className="w-3 h-3" />
                              {appointment.clientPhone}
                           </div>
                         </div>
                       </div>
                     </TableCell>
                     <TableCell>
                       <Badge variant="outline" className="border-primary/30 text-foreground bg-primary/5">
                         {getServiceName(appointment.serviceId, (appointment as any).serviceIds)}
                       </Badge>
                     </TableCell>
                     <TableCell>
                       <div className="flex flex-col text-sm">
                         <span className="font-medium flex items-center gap-1">
                           <Calendar className="w-3 h-3 text-primary" /> 
                           {format(parseISO(appointment.date), "dd 'de' MMM, yyyy", { locale: ptBR })}
                         </span>
                         <span className="text-muted-foreground flex items-center gap-1">
                           <Clock className="w-3 h-3" />
                           {appointment.time}
                         </span>
                       </div>
                     </TableCell>
                     <TableCell>
                       <span className="font-bold text-primary" data-testid={`text-price-${appointment.id}`}>
                         R$ {(appointment.price / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                       </span>
                     </TableCell>
                     <TableCell>
                       {getCombinedStatusBadge(appointment.status, appointment.paymentStatus)}
                     </TableCell>
                     <TableCell className="text-right">
                       <DropdownMenu>
                         <DropdownMenuTrigger asChild>
                           <Button variant="ghost" className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground" data-testid={`button-actions-${appointment.id}`}>
                             <MoreHorizontal className="h-4 w-4" />
                           </Button>
                         </DropdownMenuTrigger>
                         <DropdownMenuContent align="end" className="bg-white border-border text-slate-900 shadow-xl">
                           {appointment.status !== 'cancelled' && (
                             <DropdownMenuItem 
                               className="hover:bg-slate-100 focus:bg-[#0055ff] focus:text-white cursor-pointer transition-colors font-medium text-slate-900"
                               onClick={() => handleEditClick(appointment)}
                               data-testid={`button-edit-${appointment.id}`}
                             >
                               <Pencil className="w-4 h-4 mr-2" />
                               Editar
                             </DropdownMenuItem>
                           )}
                           
                           {/* Status Options */}
                           {appointment.status !== 'cancelled' && (
                             <>
                               {appointment.paymentStatus !== 'paid' && (
                                 <DropdownMenuItem 
                                   className="hover:bg-green-50 focus:bg-green-600 focus:text-white cursor-pointer text-green-600 transition-colors font-medium"
                                   onClick={() => handleMarkAsPaid(appointment.id)}
                                   data-testid={`button-mark-paid-${appointment.id}`}
                                 >
                                   <CheckCircle2 className="w-4 h-4 mr-2" />
                                   Pago
                                 </DropdownMenuItem>
                               )}
                               {appointment.paymentStatus === 'paid' && (
                                 <DropdownMenuItem 
                                   className="hover:bg-yellow-50 focus:bg-yellow-600 focus:text-white cursor-pointer text-yellow-600 transition-colors font-medium"
                                   onClick={() => handleMarkAsPending(appointment.id)}
                                   data-testid={`button-mark-pending-${appointment.id}`}
                                 >
                                   <Clock className="w-4 h-4 mr-2" />
                                   Pendente
                                 </DropdownMenuItem>
                               )}
                               <DropdownMenuItem 
                                 className="hover:bg-destructive hover:text-destructive-foreground focus:bg-destructive focus:text-destructive-foreground cursor-pointer text-destructive transition-colors font-medium"
                                 onClick={() => handleCancel(appointment.id)}
                                 data-testid={`button-cancel-${appointment.id}`}
                               >
                                 <XCircle className="w-4 h-4 mr-2" />
                                 Cancelado
                               </DropdownMenuItem>
                             </>
                           )}
                           {appointment.status === 'cancelled' && (
                             <DropdownMenuItem className="focus:bg-secondary text-muted-foreground" disabled>
                               Agendamento cancelado
                             </DropdownMenuItem>
                           )}
                         </DropdownMenuContent>
                       </DropdownMenu>
                     </TableCell>
                   </TableRow>
                 ))}
               </TableBody>
             </Table>
            )}
          </CardContent>
        </Card>
      </div>

      <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
        <DialogContent className="bg-card border-border">
          <DialogHeader>
            <DialogTitle>Editar Agendamento</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="clientName">Nome do Cliente</Label>
              <Input
                id="clientName"
                value={editFormData.clientName}
                onChange={(e) => setEditFormData(prev => ({ ...prev, clientName: e.target.value }))}
                className="bg-secondary border-border"
                data-testid="input-edit-client-name"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="clientPhone">Telefone</Label>
              <Input
                id="clientPhone"
                value={editFormData.clientPhone}
                onChange={(e) => setEditFormData(prev => ({ ...prev, clientPhone: e.target.value }))}
                className="bg-secondary border-border"
                data-testid="input-edit-client-phone"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="date">Data</Label>
                <Input
                  id="date"
                  type="date"
                  value={editFormData.date}
                  onChange={(e) => setEditFormData(prev => ({ ...prev, date: e.target.value }))}
                  className="bg-secondary border-border"
                  data-testid="input-edit-date"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="time">Horário</Label>
                <Input
                  id="time"
                  type="time"
                  value={editFormData.time}
                  onChange={(e) => setEditFormData(prev => ({ ...prev, time: e.target.value }))}
                  className="bg-secondary border-border"
                  data-testid="input-edit-time"
                />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditDialogOpen(false)} data-testid="button-cancel-edit">
              Cancelar
            </Button>
            <Button onClick={handleEditSave} disabled={updateAppointment.isPending} data-testid="button-save-edit">
              {updateAppointment.isPending ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Salvando...
                </>
              ) : (
                "Salvar"
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </Layout>
  );
}
