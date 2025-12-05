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
import { Button } from "@/components/ui/button";
import logo from "@assets/generated_images/minimalist_geometric_logo_for_agendapro.png";
import { useAuth } from "@/hooks/useAuth";
import { Loader2 } from "lucide-react";

import Settings from "@/pages/settings";
import Clients from "@/pages/clients";
import BookingLink from "@/pages/booking-link";
import Availability from "@/pages/availability";
import ServicesPage from "@/pages/services";
import PublicBookingPage from "@/pages/public-booking";

function AuthenticatedApp() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/home" component={Dashboard} /> 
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

function UnauthenticatedApp() {
  return (
    <Switch>
      <Route path="/" component={LandingPage} />
      <Route path="/agendar" component={PublicBookingPage} />
      <Route component={LoginPage} />
    </Switch>
  );
}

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
           <a href="/api/login" className="w-full">
              <Button className="w-full bg-primary text-black font-bold h-14 text-lg hover:bg-primary/90 shadow-[0_0_15px_rgba(255,247,0,0.3)] transition-all hover:scale-105" data-testid="button-login">
                Entrar / Criar Conta
              </Button>
           </a>
           
           <p className="text-sm text-muted-foreground text-center">
             Faça login com Google, GitHub, email ou outras opções
           </p>
        </div>
      </div>
    </div>
  )
}

function LoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <div className="flex flex-col items-center gap-4">
        <img src={logo} alt="Logo" className="w-16 h-16 rounded-xl animate-pulse" />
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
        <p className="text-muted-foreground">Carregando...</p>
      </div>
    </div>
  );
}

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingScreen />;
  }

  return isAuthenticated ? <AuthenticatedApp /> : <UnauthenticatedApp />;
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
