import Layout from "@/components/layout/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { APPOINTMENTS, SERVICES, PROFESSIONALS } from "@/lib/mockData";
import { Calendar, Clock, Search, Filter, MoreHorizontal, CheckCircle2, XCircle, AlertCircle, Phone } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

export default function MyAppointments() {
  return (
    <Layout>
      <div className="space-y-8 animate-in fade-in duration-500">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-white mb-2">Gerenciar Agendamentos</h1>
            <p className="text-muted-foreground">Acompanhe todos os clientes e status de pagamentos.</p>
          </div>
          <div className="flex gap-2">
             <Button variant="outline" className="gap-2">
               <Filter className="w-4 h-4" /> Filtrar
             </Button>
             <Button className="bg-primary text-black font-bold hover:bg-primary/90">
               Novo Agendamento
             </Button>
          </div>
        </div>

        <div className="flex items-center gap-4 bg-card/50 p-4 rounded-lg border border-border">
           <div className="relative flex-1">
             <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
             <Input placeholder="Buscar por nome do cliente..." className="pl-10 bg-secondary border-border" />
           </div>
           <div className="flex gap-2 text-sm text-muted-foreground">
              <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-green-500"/> Pago</span>
              <span className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-yellow-500"/> Pendente</span>
           </div>
        </div>

        <Card className="border-border bg-card">
          <CardHeader className="pb-2">
            <CardTitle>Lista de Agendamentos</CardTitle>
          </CardHeader>
          <CardContent>
             <Table>
               <TableHeader>
                 <TableRow className="hover:bg-transparent border-border">
                   <TableHead className="text-muted-foreground">Cliente / Telefone</TableHead>
                   <TableHead className="text-muted-foreground">Serviço & Profissional</TableHead>
                   <TableHead className="text-muted-foreground">Data e Hora</TableHead>
                   <TableHead className="text-muted-foreground">Valor</TableHead>
                   <TableHead className="text-muted-foreground">Status Pagamento</TableHead>
                   <TableHead className="text-muted-foreground text-right">Ações</TableHead>
                 </TableRow>
               </TableHeader>
               <TableBody>
                 {APPOINTMENTS.map((appointment) => {
                   const service = SERVICES.find(s => s.id === appointment.serviceId);
                   const professional = PROFESSIONALS.find(p => p.id === appointment.professionalId);
                   
                   if (!service || !professional) return null;

                   return (
                     <TableRow key={appointment.id} className="border-border hover:bg-secondary/50">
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
                                {appointment.clientPhone || "(00) 00000-0000"}
                             </div>
                           </div>
                         </div>
                       </TableCell>
                       <TableCell>
                         <div className="space-y-1">
                           <Badge variant="outline" className="border-primary/30 text-foreground bg-primary/5">
                             {service.name}
                           </Badge>
                           <p className="text-xs text-muted-foreground flex items-center gap-1">
                             com {professional.name}
                           </p>
                         </div>
                       </TableCell>
                       <TableCell>
                         <div className="flex flex-col text-sm">
                           <span className="font-medium flex items-center gap-1">
                             <Calendar className="w-3 h-3 text-primary" /> 
                             {new Date(appointment.date).toLocaleDateString()}
                           </span>
                           <span className="text-muted-foreground flex items-center gap-1">
                             <Clock className="w-3 h-3" />
                             {appointment.time}
                           </span>
                         </div>
                       </TableCell>
                       <TableCell>
                         <span className="font-bold text-primary">
                           R$ {appointment.price.toFixed(2)}
                         </span>
                       </TableCell>
                       <TableCell>
                         {appointment.paymentStatus === 'paid' ? (
                           <Badge className="bg-green-500/20 text-green-500 hover:bg-green-500/30 border-0">
                             <CheckCircle2 className="w-3 h-3 mr-1" /> Pago
                           </Badge>
                         ) : (
                           <Badge className="bg-yellow-500/20 text-yellow-500 hover:bg-yellow-500/30 border-0">
                             <AlertCircle className="w-3 h-3 mr-1" /> Pendente
                           </Badge>
                         )}
                       </TableCell>
                       <TableCell className="text-right">
                         <DropdownMenu>
                           <DropdownMenuTrigger asChild>
                             <Button variant="ghost" className="h-8 w-8 p-0 text-muted-foreground hover:text-foreground">
                               <MoreHorizontal className="h-4 w-4" />
                             </Button>
                           </DropdownMenuTrigger>
                           <DropdownMenuContent align="end" className="bg-card border-border">
                             <DropdownMenuItem className="focus:bg-secondary cursor-pointer">
                               Ver Detalhes
                             </DropdownMenuItem>
                             <DropdownMenuItem className="focus:bg-secondary cursor-pointer">
                               Editar Agendamento
                             </DropdownMenuItem>
                             <DropdownMenuItem className="focus:bg-secondary cursor-pointer text-destructive focus:text-destructive">
                               Cancelar
                             </DropdownMenuItem>
                           </DropdownMenuContent>
                         </DropdownMenu>
                       </TableCell>
                     </TableRow>
                   );
                 })}
               </TableBody>
             </Table>

             {APPOINTMENTS.length === 0 && (
                <div className="text-center py-16">
                  <p className="text-muted-foreground">Nenhum agendamento encontrado.</p>
                </div>
             )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
