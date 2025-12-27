import Layout from "@/components/layout/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Search, Phone, Calendar, History } from "lucide-react";
import { useClients, useAppointments, useServices } from "@/lib/hooks";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";

export default function Clients() {
  const { data: clients, isLoading: loadingClients } = useClients();
  const { data: appointments } = useAppointments();
  const { data: services } = useServices();
  return (
    <Layout>
      <div className="space-y-6 animate-in fade-in duration-500">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-white mb-2">Histórico de Clientes</h1>
            <p className="text-muted-foreground">Gerencie sua base de clientes e visualize o histórico.</p>
          </div>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Buscar cliente por nome ou telefone..." className="pl-10 bg-secondary border-border" />
        </div>

        <Card className="bg-card border-border">
          <CardHeader>
            <CardTitle>Lista de Contatos</CardTitle>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent border-border">
                  <TableHead>Cliente</TableHead>
                  <TableHead>Contato</TableHead>
                  <TableHead>Histórico</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loadingClients ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center text-muted-foreground">
                      Carregando clientes...
                    </TableCell>
                  </TableRow>
                ) : !clients || clients.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center text-muted-foreground">
                      Nenhum cliente cadastrado ainda.
                    </TableCell>
                  </TableRow>
                ) : (
                  clients.map((client) => (
                    <TableRow key={client.id} className="hover:bg-secondary/50 border-border">
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-10 w-10 border border-border">
                            <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${client.name}`} />
                            <AvatarFallback>CL</AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-bold">{client.name}</p>
                            <p className="text-xs text-muted-foreground">Total gasto: R$ {((client.totalSpent || 0) / 100).toFixed(2)}</p>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2 text-sm">
                          <Phone className="w-4 h-4 text-primary" />
                          <span>{client.phone}</span>
                        </div>
                      </TableCell>
                      <TableCell>
                         <div className="space-y-1">
                            <div className="text-sm font-medium">{client.totalVisits || 0} visitas</div>
                            <div className="text-xs text-muted-foreground">
                               {client.lastVisit ? `Última: ${new Date(client.lastVisit).toLocaleDateString()}` : 'Sem visitas'}
                            </div>
                         </div>
                      </TableCell>
                      <TableCell className="text-right">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button variant="outline" size="sm" className="gap-2">
                              <History className="w-4 h-4" /> Ver Histórico
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="bg-[#1F1F1F] border-border max-w-md shadow-2xl text-white">
                            <DialogHeader>
                              <DialogTitle className="flex items-center gap-2 text-white">
                                <Avatar className="h-8 w-8">
                                  <AvatarImage src={`https://api.dicebear.com/7.x/initials/svg?seed=${client.name}`} />
                                </Avatar>
                                Histórico de {client.name}
                              </DialogTitle>
                              <DialogDescription className="text-gray-400">
                                Lista completa de agendamentos realizados.
                              </DialogDescription>
                            </DialogHeader>
                            
                            <ScrollArea className="h-[300px] pr-4 mt-4">
                              <div className="space-y-4">
                                {appointments && appointments.filter(a => a.clientPhone === client.phone).length > 0 ? (
                                  appointments.filter(a => a.clientPhone === client.phone).map(app => {
                                    const service = services?.find(s => s.id === app.serviceId);
                                    return (
                                      <div key={app.id} className="flex items-center justify-between p-3 rounded-lg border border-border bg-secondary/30">
                                        <div>
                                          <p className="font-bold text-sm text-white">{service?.name || "Serviço"}</p>
                                          <div className="flex items-center gap-2 text-xs text-gray-400 mt-1">
                                            <Calendar className="w-3 h-3" />
                                            {app.date} às {app.time}
                                          </div>
                                        </div>
                                        <div className="text-right">
                                          <Badge 
                                            variant="outline" 
                                            className={cn(
                                              "font-bold px-2 py-0.5",
                                              app.status === 'confirmed' && "bg-green-500/20 text-green-500 border-green-500/30",
                                              app.status === 'cancelled' && "bg-red-500/20 text-red-500 border-red-500/30",
                                              app.status === 'pending' && "bg-yellow-500/20 text-yellow-500 border-yellow-500/30",
                                              app.status === 'completed' && "bg-blue-500/20 text-blue-500 border-blue-500/30"
                                            )}
                                          >
                                            {app.status === 'confirmed' ? 'Agendado' : app.status === 'cancelled' ? 'Cancelado' : app.status === 'pending' ? 'Pendente' : 'Concluído'}
                                          </Badge>
                                          <p className="text-xs font-bold mt-1 text-white">R$ {(app.price / 100).toFixed(2)}</p>
                                        </div>
                                      </div>
                                    )
                                  })
                                ) : (
                                  <p className="text-center text-gray-400 py-8">Nenhum histórico encontrado.</p>
                                )}
                              </div>
                            </ScrollArea>
                          </DialogContent>
                        </Dialog>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
