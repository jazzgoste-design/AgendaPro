import { useState, useEffect } from "react";
import { useParams } from "wouter";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { CheckCircle2, Calendar as CalendarIcon, Clock, ChevronLeft, User, Phone, Mail, AlertCircle, Loader2, Ban } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api";
import type { Service } from "@shared/schema";
import logo from "@assets/generated_images/agendapro_logo_novo.png";

type Step = 'service' | 'datetime' | 'info' | 'confirm' | 'success';

export default function PublicBookingPage() {
  const params = useParams<{ userId: string }>();
  const userId = params?.userId;
  const { toast } = useToast();
  
  useEffect(() => {
    console.log("PublicBookingPage mounted");
    console.log("Params:", params);
    console.log("UserId extracted:", userId);
  }, [params, userId]);
  
  const [services, setServices] = useState<Service[]>([]);
  const [user, setUser] = useState<any>(null);
  const [servicesLoading, setServicesLoading] = useState(true);
  const [creatingAppointment, setCreatingAppointment] = useState(false);
  const [dailySlots, setDailySlots] = useState<any[]>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  
  const [step, setStep] = useState<Step>('service');
  const [selectedServices, setSelectedServices] = useState<Service[]>([]);
  const [date, setDate] = useState<Date | undefined>(undefined);
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const [clientInfo, setClientInfo] = useState({
    name: "",
    phone: "",
    email: ""
  });

  const predefinedImages = [
    "https://images.unsplash.com/photo-1560179707-f14e90ef3dab?w=500&auto=format&fit=crop&q=60",
    "https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?w=500&auto=format&fit=crop&q=60",
    "https://images.unsplash.com/photo-1527891751199-7225231a68dd?w=500&auto=format&fit=crop&q=60",
    "https://images.unsplash.com/photo-1621605815971-fbc98d665033?w=500&auto=format&fit=crop&q=60",
    "https://images.unsplash.com/photo-1503951914875-452162b0f3f1?w=500&auto=format&fit=crop&q=60",
    "https://images.unsplash.com/photo-1585747860715-2ba37e788b70?w=500&auto=format&fit=crop&q=60"
  ];

  const getServiceImage = (service: Service, index: number) => {
    return service.image || predefinedImages[index % predefinedImages.length];
  };

  const businessName = user?.businessName || "AgendaPro";

  // Load user and services on mount
  useEffect(() => {
    if (!userId) {
      setServicesLoading(false);
      return;
    }
    
    const loadData = async () => {
      try {
        setServicesLoading(true);
        console.log("Loading public data for userId:", userId);
        const [userRes, servicesRes] = await Promise.all([
          api.getPublicUser(userId),
          api.getPublicServices(userId)
        ]);
        console.log("Loaded user:", userRes);
        console.log("Loaded services:", servicesRes);
        setUser(userRes);
        setServices(servicesRes);
      } catch (error: any) {
        console.error("Error loading public data:", error);
        toast({
          title: "Erro",
          description: error?.message || "Não foi possível carregar os dados. Tente novamente.",
          variant: "destructive",
        });
        setServices([]);
      } finally {
        setServicesLoading(false);
      }
    };

    loadData();
  }, [userId, toast]);

  // Load daily slots when date changes
  useEffect(() => {
    if (!date || !userId) {
      setDailySlots([]);
      return;
    }

    const loadSlots = async () => {
      try {
        setSlotsLoading(true);
        const dateString = format(date, 'yyyy-MM-dd');
        const slots = await api.getPublicDailySlots(userId, dateString);
        setDailySlots(slots);
      } catch (error) {
        console.error("Failed to load slots:", error);
        setDailySlots([]);
      } finally {
        setSlotsLoading(false);
      }
    };

    loadSlots();
  }, [date, userId]);

  const handleBack = () => {
    if (step === 'datetime') setStep('service');
    else if (step === 'info') setStep('datetime');
    else if (step === 'confirm') setStep('info');
  };

  // Get today's date for comparison
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Get current time for filtering past time slots
  const currentTime = new Date();
  const currentHourMinute = `${String(currentTime.getHours()).padStart(2, '0')}:${String(currentTime.getMinutes()).padStart(2, '0')}`;

  // Filter out past time slots if today is selected
  const isToday = date && date.getTime() === today.getTime();
  const availableSlots = !isToday 
    ? dailySlots
    : dailySlots?.filter((slot: any) => slot.time >= currentHourMinute) || [];

  const toggleService = (service: Service) => {
    setSelectedServices((prev) =>
      prev.find((s) => s.id === service.id)
        ? prev.filter((s) => s.id !== service.id)
        : [...prev, service]
    );
  };

  // Helper function to add minutes to a time string (HH:MM format)
  const addMinutesToTime = (timeStr: string, minutes: number): string => {
    const [hours, mins] = timeStr.split(':').map(Number);
    let totalMinutes = hours * 60 + mins + minutes;
    const newHours = Math.floor(totalMinutes / 60) % 24;
    const newMins = totalMinutes % 60;
    return `${String(newHours).padStart(2, '0')}:${String(newMins).padStart(2, '0')}`;
  };

  const handleConfirm = async () => {
    if (!userId || selectedServices.length === 0 || !date || !selectedTime) return;

    try {
      setCreatingAppointment(true);
      // Create a single appointment with all selected services consolidated
      const totalPrice = selectedServices.reduce((sum, s) => sum + s.price, 0);
      
      await api.createPublicAppointment(userId, {
        serviceId: selectedServices[0].id, // Main service ID (first one)
        clientName: clientInfo.name,
        clientPhone: clientInfo.phone,
        clientEmail: clientInfo.email || undefined,
        date: format(date, 'yyyy-MM-dd'),
        time: selectedTime,
        status: 'pending',
        paymentStatus: 'pending',
        price: totalPrice,
        serviceIds: JSON.stringify(selectedServices.map(s => s.id)), // Store all service IDs
      });
      setStep('success');
    } catch (error: any) {
      const message = error?.message?.includes("ocupado") 
        ? "Este horário já está ocupado. Por favor, escolha outro horário."
        : "Não foi possível criar o agendamento. Tente novamente.";
      toast({
        title: "Erro",
        description: message,
        variant: "destructive",
      });
    } finally {
      setCreatingAppointment(false);
    }
  };

  const resetBooking = () => {
    setStep('service');
    setSelectedServices([]);
    setDate(undefined);
    setSelectedTime(null);
    setClientInfo({ name: "", phone: "", email: "" });
  };

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center gap-3">
          <img src={logo} alt="Logo" className="w-10 h-10 rounded-lg" />
          <div>
            <h1 className="font-bold text-xl text-primary drop-shadow-sm">{businessName}</h1>
            <p className="text-sm text-muted-foreground">Agendamento Online</p>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-2xl">
        {step !== 'success' && (
          <div className="flex items-center gap-2 text-sm font-medium mb-8 justify-center">
            <span className={cn("flex items-center gap-2 px-3 py-1 rounded-lg transition-colors", step === 'service' ? "text-white bg-blue-500 font-bold" : "text-muted-foreground")}>
              <div className={cn("w-2 h-2 rounded-full", step === 'service' ? "bg-white" : "bg-muted-foreground")} />
              Serviço
            </span>
            <div className="w-8 h-[1px] bg-border" />
            <span className={cn("flex items-center gap-2 px-3 py-1 rounded-lg transition-colors", step === 'datetime' ? "text-white bg-blue-500 font-bold" : "text-muted-foreground")}>
              <div className={cn("w-2 h-2 rounded-full", step === 'datetime' ? "bg-white" : "bg-muted-foreground")} />
              Horário
            </span>
            <div className="w-8 h-[1px] bg-border" />
            <span className={cn("flex items-center gap-2 px-3 py-1 rounded-lg transition-colors", step === 'info' || step === 'confirm' ? "text-white bg-blue-500 font-bold" : "text-muted-foreground")}>
              <div className={cn("w-2 h-2 rounded-full", step === 'info' || step === 'confirm' ? "bg-white" : "bg-muted-foreground")} />
              Dados
            </span>
          </div>
        )}

        {step === 'service' && (
          <div className="space-y-4 animate-in fade-in duration-300">
            <h2 className="text-2xl font-bold text-center mb-6">Escolha um ou mais Serviços</h2>
            
            {!userId ? (
              <div className="text-center py-12 border border-dashed border-border rounded-lg">
                <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-xl font-bold mb-2">Link inválido</h3>
                <p className="text-muted-foreground">Este link de agendamento é inválido. Solicite um novo link ao profissional.</p>
              </div>
            ) : servicesLoading ? (
              <div className="text-center py-12">
                <Loader2 className="w-8 h-8 animate-spin mx-auto text-primary" />
                <p className="mt-2 text-muted-foreground">Carregando serviços...</p>
              </div>
            ) : !services || services.length === 0 ? (
              <div className="text-center py-12 border border-dashed border-border rounded-lg">
                <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-xl font-bold mb-2">Nenhum serviço disponível</h3>
                <p className="text-muted-foreground">Este estabelecimento ainda não cadastrou seus serviços.</p>
              </div>
            ) : (
              <>
                <div className="grid gap-3">
                  {services.map((service, index) => (
                    <Card 
                      key={service.id}
                      className={cn(
                        "cursor-pointer transition-all",
                        selectedServices.some((s) => s.id === service.id) 
                          ? "border-blue-500 bg-blue-500 text-white" 
                          : "hover:border-primary/50"
                      )}
                      onClick={() => toggleService(service)}
                      data-testid={`card-service-${service.id}`}
                    >
                      <CardContent className="p-4 flex items-center gap-4">
                        <Checkbox
                          checked={selectedServices.some((s) => s.id === service.id)}
                          onCheckedChange={() => toggleService(service)}
                          className="mt-0"
                          data-testid={`checkbox-service-${service.id}`}
                        />
                        {service.image && (
                          <div className="w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 bg-muted">
                            <img 
                              src={getServiceImage(service, index)} 
                              alt={service.name} 
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                const target = e.target as HTMLImageElement;
                                target.src = predefinedImages[index % predefinedImages.length];
                              }}
                            />
                          </div>
                        )}
                        <div className="flex-1">
                          <h3 className="font-bold">{service.name}</h3>
                          {service.description && (
                            <p className="text-sm text-muted-foreground">{service.description}</p>
                          )}
                          <p className="text-sm text-muted-foreground mt-1">{service.duration} min</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold text-lg text-primary">
                            R$ {(service.price / 100).toFixed(2)}
                          </p>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
                
                {selectedServices.length > 0 && (
                  <div className="pt-4">
                    <div className="p-4 bg-primary/10 border border-primary/20 rounded-lg mb-4">
                      <p className="text-sm font-medium text-primary">
                        {selectedServices.length} serviço{selectedServices.length > 1 ? 's' : ''} selecionado{selectedServices.length > 1 ? 's' : ''}
                      </p>
                      <p className="text-sm text-muted-foreground mt-1">
                        Duração total: {selectedServices.reduce((sum, s) => sum + s.duration, 0)} min
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Total: R$ {(selectedServices.reduce((sum, s) => sum + s.price, 0) / 100).toFixed(2)}
                      </p>
                    </div>
                    <Button 
                      className="w-full bg-blue-600 text-white font-bold hover:bg-blue-700 transition-colors"
                      onClick={() => setStep('datetime')}
                      data-testid="button-continue-to-datetime"
                    >
                      Continuar
                    </Button>
                  </div>
                )}
              </>
            )}
          </div>
        )}

        {step === 'datetime' && (
          <div className="space-y-6 animate-in fade-in duration-300">
            <Button variant="ghost" onClick={handleBack} className="mb-4 pl-0 hover:bg-transparent hover:text-primary">
              <ChevronLeft className="mr-2 h-4 w-4" /> Voltar
            </Button>
            
            <h2 className="text-2xl font-bold text-center mb-6">Escolha Data e Horário</h2>
            
            <Card className="border-border">
              <CardContent className="p-4">
                <div className="mb-4 p-3 bg-primary/10 border border-primary/20 rounded-lg">
                  <p className="text-sm text-primary font-medium">📅 Agendamentos disponíveis apenas para hoje</p>
                </div>
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={setDate}
                  className="rounded-md border-0 w-full flex justify-center"
                  locale={ptBR}
                  disabled={(date) => {
                    const dateToCheck = new Date(date);
                    dateToCheck.setHours(0, 0, 0, 0);
                    return dateToCheck.getTime() !== today.getTime();
                  }}
                />
              </CardContent>
            </Card>

            {date && (
              <div className="space-y-4 animate-in fade-in duration-300">
                <h3 className="font-bold text-lg flex items-center gap-2">
                  <Clock className="w-5 h-5 text-primary" /> 
                  Horários para {format(date, "dd 'de' MMMM", { locale: ptBR })}
                </h3>
                {slotsLoading ? (
                  <div className="text-center py-8">
                    <Loader2 className="w-6 h-6 animate-spin mx-auto text-primary" />
                    <p className="mt-2 text-sm text-muted-foreground">Carregando horários...</p>
                  </div>
                ) : !availableSlots || availableSlots.length === 0 ? (
                  <div className="text-center py-8 border border-dashed border-border rounded-lg">
                    <AlertCircle className="w-8 h-8 text-muted-foreground mx-auto mb-2" />
                    <p className="text-muted-foreground">
                      {isToday 
                        ? "Nenhum horário disponível após a hora atual"
                        : "Nenhum horário disponível para esta data"}
                    </p>
                  </div>
                ) : (
                  <div className="grid grid-cols-4 gap-2">
                    {availableSlots.map((slot: any) => {
                      const isAvailable = slot.status === 'Livre';
                      const isPastTime = isToday && slot.time < currentHourMinute;
                      return (
                        <Button
                          key={slot.time}
                          variant={selectedTime === slot.time ? "default" : "outline"}
                          size="sm"
                          disabled={!isAvailable || isPastTime}
                          className={cn(
                            selectedTime === slot.time 
                              ? "bg-blue-600 text-white hover:bg-blue-700" 
                              : !isAvailable || isPastTime
                                ? "border-border bg-muted/50 text-muted-foreground cursor-not-allowed line-through"
                                : "border-border hover:border-primary/50"
                          )}
                          onClick={() => isAvailable && !isPastTime && setSelectedTime(slot.time)}
                          data-testid={`button-time-${slot.time}`}
                        >
                          {!isAvailable || isPastTime ? (
                            <span className="flex items-center gap-1">
                              <Ban className="w-3 h-3" />
                              {slot.time}
                            </span>
                          ) : slot.time}
                        </Button>
                      );
                    })}
                  </div>
                )}
                
                {availableSlots && availableSlots.some((slot: any) => slot.status !== 'Livre') && (
                  <p className="text-sm text-muted-foreground flex items-center gap-2">
                    <Ban className="w-4 h-4" />
                    Horários riscados não estão disponíveis
                  </p>
                )}
                
                {selectedTime && (
                  <div className="pt-4">
                    <Button 
                      className="w-full bg-blue-600 text-white font-bold hover:bg-blue-700 transition-colors"
                      onClick={() => setStep('info')}
                      data-testid="button-continue-to-info"
                    >
                      Continuar
                    </Button>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {step === 'info' && (
          <div className="space-y-6 animate-in fade-in duration-300">
            <Button variant="ghost" onClick={handleBack} className="mb-4 pl-0 hover:bg-transparent hover:text-primary">
              <ChevronLeft className="mr-2 h-4 w-4" /> Voltar
            </Button>
            
            <h2 className="text-2xl font-bold text-center mb-6">Seus Dados</h2>
            
            <Card className="border-border">
              <CardContent className="p-6 space-y-4">
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <User className="w-4 h-4" /> Nome Completo
                  </Label>
                  <Input 
                    placeholder="Seu nome"
                    value={clientInfo.name}
                    onChange={(e) => setClientInfo({...clientInfo, name: e.target.value})}
                    data-testid="input-client-name"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Phone className="w-4 h-4" /> Telefone
                  </Label>
                  <Input 
                    placeholder="(00) 00000-0000"
                    type="tel"
                    value={clientInfo.phone}
                    onChange={(e) => {
                      const onlyNumbers = e.target.value.replace(/[^0-9]/g, '');
                      setClientInfo({...clientInfo, phone: onlyNumbers});
                    }}
                    data-testid="input-client-phone"
                  />
                </div>
                
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Mail className="w-4 h-4" /> Email <span className="text-muted-foreground text-xs">(opcional)</span>
                  </Label>
                  <Input 
                    type="email"
                    placeholder="seu@email.com"
                    value={clientInfo.email}
                    onChange={(e) => setClientInfo({...clientInfo, email: e.target.value})}
                    data-testid="input-client-email"
                  />
                </div>
              </CardContent>
            </Card>
            
            <Button 
              className="w-full bg-blue-600 text-white font-bold hover:bg-blue-700 transition-colors"
              disabled={!clientInfo.name || !clientInfo.phone}
              onClick={() => setStep('confirm')}
              data-testid="button-continue-to-confirm"
            >
              Revisar Agendamento
            </Button>
          </div>
        )}

        {step === 'confirm' && selectedServices.length > 0 && date && selectedTime && (
          <div className="space-y-6 animate-in fade-in duration-300">
            <Button variant="ghost" onClick={handleBack} className="mb-4 pl-0 hover:bg-transparent hover:text-primary">
              <ChevronLeft className="mr-2 h-4 w-4" /> Voltar
            </Button>
            
            <Card className="border-primary/50 bg-card">
              <CardHeader className="text-center border-b border-border pb-6">
                <div className="mx-auto w-14 h-14 bg-primary/20 rounded-full flex items-center justify-center mb-4">
                  <CheckCircle2 className="w-7 h-7 text-primary" />
                </div>
                <CardTitle className="text-xl font-bold">Confirmar Agendamento</CardTitle>
              </CardHeader>
              <CardContent className="p-6 space-y-4">
                <div className="space-y-3">
                  {selectedServices.map((service, index) => (
                    <div key={service.id} className="flex items-center gap-4 p-4 rounded-lg bg-secondary/50 border border-border">
                      <div className="w-14 h-14 rounded-md overflow-hidden flex-shrink-0 bg-muted">
                        <img 
                          src={getServiceImage(service, index)} 
                          alt={service.name} 
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.src = predefinedImages[index % predefinedImages.length];
                          }}
                        />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-bold">{service.name}</h4>
                        <p className="text-sm text-muted-foreground">{service.duration} min</p>
                      </div>
                      <div className="font-bold text-primary text-lg">
                        R$ {(service.price / 100).toFixed(2)}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="p-4 bg-primary/10 border border-primary/20 rounded-lg space-y-2">
                  <div>
                    <p className="text-sm text-muted-foreground">Duração total</p>
                    <p className="font-bold text-primary">
                      {selectedServices.reduce((sum, s) => sum + s.duration, 0)} minutos
                    </p>
                  </div>
                  <div className="pt-2 border-t border-primary/20">
                    <p className="text-sm text-muted-foreground">Total a pagar</p>
                    <p className="text-xl font-bold text-primary">
                      R$ {(selectedServices.reduce((sum, s) => sum + s.price, 0) / 100).toFixed(2)}
                    </p>
                  </div>
                </div>

                <div className="grid gap-3">
                  <div className="flex items-center gap-3 p-3 rounded-lg border border-border">
                    <CalendarIcon className="w-5 h-5 text-primary" />
                    <div>
                      <p className="text-xs text-muted-foreground">Data e Hora</p>
                      <p className="font-medium">
                        {format(date, "dd 'de' MMMM", { locale: ptBR })} às {selectedTime}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3 p-3 rounded-lg border border-border">
                    <User className="w-5 h-5 text-primary" />
                    <div>
                      <p className="text-xs text-muted-foreground">Cliente</p>
                      <p className="font-medium">{clientInfo.name}</p>
                      <p className="text-sm text-muted-foreground">{clientInfo.phone}</p>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <Button variant="outline" className="flex-1" onClick={handleBack}>
                    Voltar
                  </Button>
                  <Button 
                    className="flex-[2] bg-blue-600 text-white font-bold hover:bg-blue-700 transition-colors" 
                    onClick={handleConfirm}
                    disabled={creatingAppointment}
                    data-testid="button-confirm-booking"
                  >
                    {creatingAppointment ? (
                      <>
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                        Confirmando...
                      </>
                    ) : (
                      "Confirmar Agendamento"
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {step === 'success' && (
          <div className="text-center py-12 animate-in zoom-in-95 duration-500">
            <div className="mx-auto w-20 h-20 bg-green-500/20 rounded-full flex items-center justify-center mb-6">
              <CheckCircle2 className="w-10 h-10 text-green-500" />
            </div>
            <h2 className="text-2xl font-bold mb-2">Agendamento Confirmado!</h2>
            <p className="text-muted-foreground mb-6">
              Você receberá uma confirmação em breve.
            </p>
            
            {selectedServices.length > 0 && date && selectedTime && (
              <Card className="max-w-md mx-auto border-border mb-6">
                <CardContent className="p-4 text-left space-y-2">
                  {selectedServices.map((service) => (
                    <div key={service.id}>
                      <p className="font-medium">{service.name}</p>
                      <p className="text-sm text-muted-foreground">
                        R$ {(service.price / 100).toFixed(2)}
                      </p>
                    </div>
                  ))}
                  <div className="pt-2 border-t border-border mt-2">
                    <p className="text-sm text-muted-foreground">
                      {format(date, "dd 'de' MMMM 'de' yyyy", { locale: ptBR })} às {selectedTime}
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
            
            <Button onClick={resetBooking} variant="outline" className="hover:bg-blue-500 hover:text-white transition-colors" data-testid="button-new-booking">
              Fazer novo agendamento
            </Button>
          </div>
        )}
      </main>
    </div>
  );
}
