import { useState } from "react";
import Layout from "@/components/layout/layout";
import { PROFESSIONALS, TIME_SLOTS, Professional, Service } from "@/lib/mockData";
import { useServices } from "@/context/ServiceContext"; // Use Context
import { ServiceCard } from "@/components/ui/service-card";
import { ProfessionalCard } from "@/components/ui/professional-card";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { CheckCircle2, Calendar as CalendarIcon, Clock, ChevronLeft, CreditCard, User, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useLocation, Link } from "wouter";
import { cn } from "@/lib/utils";

type Step = 'service' | 'professional' | 'datetime' | 'confirm';

export default function BookingPage() {
  const { services } = useServices(); // Get dynamic services
  const [step, setStep] = useState<Step>('service');
  const [selectedService, setSelectedService] = useState<Service | null>(null);
  const [selectedProfessional, setSelectedProfessional] = useState<Professional | null>(null);
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [selectedTime, setSelectedTime] = useState<string | null>(null);
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const handleNext = () => {
    if (step === 'service' && selectedService) setStep('professional');
    else if (step === 'professional' && selectedProfessional) setStep('datetime');
    else if (step === 'datetime' && date && selectedTime) setStep('confirm');
  };

  const handleBack = () => {
    if (step === 'professional') setStep('service');
    else if (step === 'datetime') setStep('professional');
    else if (step === 'confirm') setStep('datetime');
  };

  const handleConfirm = () => {
    toast({
      title: "Agendamento Confirmado! 🚀",
      description: `Seu horário com ${selectedProfessional?.name} foi reservado.`,
      duration: 5000,
    });
    setTimeout(() => setLocation('/my-appointments'), 2000);
  };

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-white mb-2">Novo Agendamento</h1>
            <p className="text-muted-foreground">Siga os passos para garantir seu horário.</p>
          </div>
          
          {/* Progress Indicator */}
          <div className="flex items-center gap-2 text-sm font-medium bg-secondary/50 px-4 py-2 rounded-full border border-border/50">
            <span className={cn("flex items-center gap-2", step === 'service' ? "text-primary" : "text-muted-foreground")}>
              <div className={cn("w-2 h-2 rounded-full", step === 'service' ? "bg-primary" : "bg-muted-foreground")} />
              Serviço
            </span>
            <div className="w-8 h-[1px] bg-border" />
            <span className={cn("flex items-center gap-2", step === 'professional' ? "text-primary" : "text-muted-foreground")}>
              <div className={cn("w-2 h-2 rounded-full", step === 'professional' ? "bg-primary" : "bg-muted-foreground")} />
              Profissional
            </span>
            <div className="w-8 h-[1px] bg-border" />
            <span className={cn("flex items-center gap-2", step === 'datetime' ? "text-primary" : "text-muted-foreground")}>
              <div className={cn("w-2 h-2 rounded-full", step === 'datetime' ? "bg-primary" : "bg-muted-foreground")} />
              Horário
            </span>
          </div>
        </div>

        {/* Step 1: Select Service */}
        {step === 'service' && (
          <div className="animate-in slide-in-from-right duration-500">
            {services.length === 0 ? (
              <div className="text-center py-16 border border-dashed border-border rounded-lg bg-secondary/20">
                <AlertCircle className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-xl font-bold mb-2">Nenhum serviço disponível</h3>
                <p className="text-muted-foreground mb-6">Este estabelecimento ainda não cadastrou seus serviços.</p>
                <Link href="/dashboard">
                  <Button className="bg-primary text-black hover:bg-primary/90 font-bold">
                     Gerenciar Serviços (Demo)
                  </Button>
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-4">
                {services.map((service) => (
                  <ServiceCard
                    key={service.id}
                    service={service}
                    selected={selectedService?.id === service.id}
                    onSelect={(s) => {
                      setSelectedService(s);
                      setTimeout(() => setStep('professional'), 300); // Auto advance for better UX
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        )}

        {/* Step 2: Select Professional */}
        {step === 'professional' && (
          <div className="space-y-6 animate-in slide-in-from-right duration-500">
            <Button variant="ghost" onClick={handleBack} className="mb-4 pl-0 hover:bg-transparent hover:text-primary">
              <ChevronLeft className="mr-2 h-4 w-4" /> Voltar
            </Button>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {PROFESSIONALS.map((pro) => (
                <ProfessionalCard
                  key={pro.id}
                  professional={pro}
                  selected={selectedProfessional?.id === pro.id}
                  onSelect={(p) => {
                    setSelectedProfessional(p);
                    setTimeout(() => setStep('datetime'), 300);
                  }}
                />
              ))}
            </div>
          </div>
        )}

        {/* Step 3: Select Date & Time */}
        {step === 'datetime' && (
          <div className="space-y-6 animate-in slide-in-from-right duration-500">
            <Button variant="ghost" onClick={handleBack} className="mb-4 pl-0 hover:bg-transparent hover:text-primary">
              <ChevronLeft className="mr-2 h-4 w-4" /> Voltar
            </Button>
            
            <div className="grid md:grid-cols-2 gap-8">
              <Card className="border-border bg-card">
                <CardContent className="p-0">
                  <Calendar
                    mode="single"
                    selected={date}
                    onSelect={setDate}
                    className="rounded-md border-0 w-full flex justify-center p-4"
                    locale={ptBR}
                  />
                </CardContent>
              </Card>

              <div className="space-y-4">
                <h3 className="font-bold text-lg flex items-center gap-2">
                  <Clock className="w-5 h-5 text-primary" /> Horários Disponíveis
                </h3>
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                  {TIME_SLOTS.map((time) => (
                    <Button
                      key={time}
                      variant={selectedTime === time ? "default" : "outline"}
                      className={cn(
                        "h-10",
                        selectedTime === time 
                          ? "bg-primary text-black hover:bg-primary/90 border-primary" 
                          : "border-border hover:border-primary/50 hover:bg-secondary"
                      )}
                      onClick={() => setSelectedTime(time)}
                    >
                      {time}
                    </Button>
                  ))}
                </div>
                
                <div className="pt-8 flex justify-end">
                   <Button 
                    size="lg" 
                    disabled={!date || !selectedTime} 
                    onClick={handleNext}
                    className="w-full md:w-auto font-bold"
                   >
                     Continuar
                   </Button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Step 4: Confirm */}
        {step === 'confirm' && selectedService && selectedProfessional && (
          <div className="max-w-2xl mx-auto animate-in zoom-in-95 duration-500">
            <Card className="border-primary/50 bg-card shadow-[0_0_50px_-12px_rgba(255,247,0,0.1)]">
              <CardHeader className="text-center border-b border-border pb-8">
                <div className="mx-auto w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mb-4">
                  <CheckCircle2 className="w-8 h-8 text-primary" />
                </div>
                <CardTitle className="text-2xl font-black">Confirmar Agendamento</CardTitle>
              </CardHeader>
              <CardContent className="p-8 space-y-6">
                
                <div className="grid gap-6">
                  <div className="flex items-center gap-4 p-4 rounded-lg bg-secondary/50 border border-border">
                    <img src={selectedService.image} alt={selectedService.name} className="w-16 h-16 rounded-md object-cover" />
                    <div>
                      <h4 className="font-bold text-lg">{selectedService.name}</h4>
                      <p className="text-muted-foreground">{selectedService.description}</p>
                    </div>
                    <div className="ml-auto font-bold text-primary text-xl">
                      R$ {selectedService.price.toFixed(2)}
                    </div>
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div className="flex items-center gap-3 p-3 rounded-lg border border-border">
                      <User className="w-5 h-5 text-primary" />
                      <div>
                        <p className="text-xs text-muted-foreground">Profissional</p>
                        <p className="font-medium">{selectedProfessional.name}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-3 p-3 rounded-lg border border-border">
                      <CalendarIcon className="w-5 h-5 text-primary" />
                      <div>
                        <p className="text-xs text-muted-foreground">Data e Hora</p>
                        <p className="font-medium">
                          {date && format(date, "dd 'de' MMMM", { locale: ptBR })} às {selectedTime}
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="bg-yellow-900/20 border border-yellow-900/50 p-4 rounded-lg text-yellow-200 text-sm flex gap-3">
                    <CreditCard className="w-5 h-5 shrink-0" />
                    <p>Um sinal de R$ {(selectedService.price * 0.2).toFixed(2)} será cobrado para garantir sua reserva. O restante é pago no local.</p>
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <Button variant="outline" className="flex-1" onClick={handleBack}>
                    Voltar
                  </Button>
                  <Button className="flex-[2] bg-primary text-black font-bold hover:bg-primary/90" onClick={handleConfirm}>
                    Confirmar e Pagar
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </Layout>
  );
}
