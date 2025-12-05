import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ServiceProvider } from "@/context/ServiceContext";
import NotFound from "@/pages/not-found";
import LandingPage from "@/pages/landing";
import BookingPage from "@/pages/booking";
import MyAppointments from "@/pages/my-appointments";
import ProfilePage from "@/pages/profile";
import Dashboard from "@/pages/dashboard";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import logo from "@assets/generated_images/minimalist_geometric_logo_for_agendapro.png";

import Settings from "@/pages/settings";
import Clients from "@/pages/clients";
import BookingLink from "@/pages/booking-link";
import Availability from "@/pages/availability";
import ServicesPage from "@/pages/services";
import PublicBookingPage from "@/pages/public-booking";

// Simple Auth Pages
function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-8 text-center animate-in zoom-in-95 duration-500">
        <div className="flex flex-col items-center gap-4">
           <img src={logo} alt="Logo" className="w-16 h-16 rounded-xl shadow-[0_0_30px_rgba(255,247,0,0.2)]" />
           <h1 className="text-3xl font-black text-white">AgendaPro</h1>
           <p className="text-muted-foreground">O sistema de agendamento para todos os negócios.</p>
        </div>
        
        <div className="bg-card border border-border p-8 rounded-xl shadow-xl space-y-6 text-left flex flex-col items-center">
           <Link href="/dashboard" className="w-full">
              <Button className="w-full bg-primary text-black font-bold h-14 text-lg hover:bg-primary/90 shadow-[0_0_15px_rgba(255,247,0,0.3)] transition-all hover:scale-105">
                Criar Meu Serviço
              </Button>
           </Link>

           <div className="relative w-full">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t border-border" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-card px-2 text-muted-foreground">Já tem uma conta?</span>
              </div>
           </div>

           <Link href="/login-auth" className="w-full">
              <Button variant="outline" className="w-full font-bold hover:bg-secondary">Entrar na minha conta</Button>
           </Link>
        </div>
      </div>
    </div>
  )
}

// Adding a dummy login auth page just to complete the flow if they click "Entrar"
function LoginAuthPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
       <div className="w-full max-w-md space-y-8 text-center animate-in zoom-in-95 duration-500">
        <div className="flex flex-col items-center gap-4">
           <img src={logo} alt="Logo" className="w-16 h-16 rounded-xl shadow-[0_0_30px_rgba(255,247,0,0.2)]" />
           <h1 className="text-3xl font-black text-white">Acesse sua conta</h1>
        </div>
        
        <div className="bg-card border border-border p-8 rounded-xl shadow-xl space-y-4 text-left">
           <div className="space-y-2">
             <label className="text-sm font-medium text-muted-foreground">Email</label>
             <input className="w-full bg-secondary border border-border rounded-md p-2 focus:border-primary focus:outline-none text-white" placeholder="seu@email.com" />
           </div>
           <div className="space-y-2">
             <label className="text-sm font-medium text-muted-foreground">Senha</label>
             <input type="password" className="w-full bg-secondary border border-border rounded-md p-2 focus:border-primary focus:outline-none text-white" placeholder="••••••••" />
           </div>
           <Link href="/dashboard">
              <Button className="w-full bg-primary text-black font-bold mt-4 hover:bg-primary/90">Entrar</Button>
           </Link>
        </div>
        <p className="text-muted-foreground"><Link href="/login" className="text-primary hover:underline">Voltar</Link></p>
      </div>
    </div>
  )
}

function RegisterPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <div className="w-full max-w-md space-y-8 text-center animate-in zoom-in-95 duration-500">
        <div className="flex flex-col items-center gap-4">
           <img src={logo} alt="Logo" className="w-16 h-16 rounded-xl shadow-[0_0_30px_rgba(255,247,0,0.2)]" />
           <h1 className="text-3xl font-black text-white">Crie sua conta</h1>
        </div>
        
        <div className="bg-card border border-border p-8 rounded-xl shadow-xl space-y-4 text-left">
           <div className="space-y-2">
             <label className="text-sm font-medium text-muted-foreground">Nome</label>
             <input className="w-full bg-secondary border border-border rounded-md p-2 focus:border-primary focus:outline-none text-white" placeholder="Seu Nome" />
           </div>
           <div className="space-y-2">
             <label className="text-sm font-medium text-muted-foreground">Email</label>
             <input className="w-full bg-secondary border border-border rounded-md p-2 focus:border-primary focus:outline-none text-white" placeholder="seu@email.com" />
           </div>
           <div className="space-y-2">
             <label className="text-sm font-medium text-muted-foreground">Senha</label>
             <input type="password" className="w-full bg-secondary border border-border rounded-md p-2 focus:border-primary focus:outline-none text-white" placeholder="••••••••" />
           </div>
           <Link href="/home">
              <Button className="w-full bg-primary text-black font-bold mt-4 hover:bg-primary/90">Criar Conta</Button>
           </Link>
        </div>
        <p className="text-muted-foreground">Já tem conta? <Link href="/login" className="text-primary hover:underline">Entrar</Link></p>
      </div>
    </div>
  )
}

function Router() {
  return (
    <Switch>
      <Route path="/" component={LandingPage} />
      <Route path="/login" component={LoginPage} />
      <Route path="/login-auth" component={LoginAuthPage} />
      <Route path="/register" component={RegisterPage} />
      {/* Redirecting /home to booking for demo flow mostly, or a dashboard landing. 
          Let's make /home point to booking as the main authenticated landing for clients */}
      <Route path="/home" component={BookingPage} /> 
      <Route path="/booking" component={BookingPage} />
      <Route path="/agendar" component={PublicBookingPage} />
      <Route path="/my-appointments" component={MyAppointments} />
      <Route path="/availability" component={Availability} />
      <Route path="/booking-link" component={BookingLink} />
      <Route path="/clients" component={Clients} />
      <Route path="/settings" component={Settings} />
      <Route path="/services" component={ServicesPage} />
      <Route path="/profile" component={ProfilePage} />
      <Route path="/dashboard" component={Dashboard} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <ServiceProvider>
          <Toaster />
          <Router />
        </ServiceProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
