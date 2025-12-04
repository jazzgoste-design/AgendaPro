import Layout from "@/components/layout/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { APPOINTMENTS, SERVICES, PROFESSIONALS } from "@/lib/mockData";
import { Calendar, Clock, MapPin, Phone, XCircle, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

export default function MyAppointments() {
  return (
    <Layout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-white mb-2">Meus Agendamentos</h1>
          <p className="text-muted-foreground">Gerencie suas próximas visitas e histórico.</p>
        </div>

        <div className="space-y-4">
          {APPOINTMENTS.map((appointment) => {
            const service = SERVICES.find(s => s.id === appointment.serviceId);
            const professional = PROFESSIONALS.find(p => p.id === appointment.professionalId);
            
            if (!service || !professional) return null;

            const isUpcoming = appointment.status === 'confirmed';

            return (
              <Card key={appointment.id} className={cn("border-l-4 transition-all hover:bg-secondary/30", isUpcoming ? "border-l-primary border-y-border border-r-border" : "border-l-muted border-y-border border-r-border opacity-70")}>
                <CardContent className="p-6 flex flex-col md:flex-row gap-6 items-center">
                  <div className="flex-1 space-y-3 text-center md:text-left w-full">
                    <div className="flex flex-col md:flex-row md:items-center gap-3 justify-between">
                       <div className="space-y-1">
                         <div className="flex items-center justify-center md:justify-start gap-2">
                            <h3 className="font-bold text-xl">{service.name}</h3>
                            <Badge variant={isUpcoming ? "default" : "secondary"} className={isUpcoming ? "bg-primary text-black" : ""}>
                              {isUpcoming ? "Confirmado" : "Concluído"}
                            </Badge>
                         </div>
                         <p className="text-muted-foreground flex items-center justify-center md:justify-start gap-2">
                           com <span className="text-foreground font-medium">{professional.name}</span>
                         </p>
                       </div>
                       <div className="text-2xl font-bold text-primary">
                         R$ {appointment.price.toFixed(2)}
                       </div>
                    </div>

                    <div className="grid grid-cols-2 md:flex gap-4 md:gap-8 pt-2 border-t border-border/50 mt-2">
                      <div className="flex items-center gap-2 text-sm">
                        <Calendar className="w-4 h-4 text-primary" />
                        <span>{new Date(appointment.date).toLocaleDateString()}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <Clock className="w-4 h-4 text-primary" />
                        <span>{appointment.time}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm col-span-2 md:col-span-1">
                        <MapPin className="w-4 h-4 text-primary" />
                        <span>Unidade Centro</span>
                      </div>
                    </div>
                  </div>

                  {isUpcoming && (
                    <div className="flex gap-2 w-full md:w-auto">
                      <Button variant="outline" className="flex-1 md:flex-none border-destructive/50 text-destructive hover:bg-destructive/10 hover:text-destructive">
                        <XCircle className="w-4 h-4 mr-2" /> Cancelar
                      </Button>
                      <Button variant="secondary" className="flex-1 md:flex-none">
                         Reagendar
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>

        {APPOINTMENTS.length === 0 && (
           <div className="text-center py-16 border border-dashed border-border rounded-lg">
             <AlertTriangle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
             <h3 className="text-xl font-bold">Nenhum agendamento</h3>
             <p className="text-muted-foreground mb-6">Você ainda não tem agendamentos marcados.</p>
             <Button className="bg-primary text-black hover:bg-primary/90">Fazer Agendamento</Button>
           </div>
        )}
      </div>
    </Layout>
  );
}
