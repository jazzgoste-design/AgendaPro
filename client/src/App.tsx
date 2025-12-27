import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ServiceProvider } from "@/context/ServiceContext";
import { ThemeProvider } from "@/components/theme-provider";
import NotFound from "@/pages/not-found";
import LandingPage from "@/pages/landing";
import BookingPage from "@/pages/booking";
import MyAppointments from "@/pages/my-appointments";
import ProfilePage from "@/pages/profile";
import Dashboard from "@/pages/dashboard";
import logo from "@assets/generated_images/agendapro_logo_novo.png";
import { useAuth } from "@/hooks/useAuth";
import { Loader2 } from "lucide-react";

import Settings from "@/pages/settings";
import Clients from "@/pages/clients";
import BookingLink from "@/pages/booking-link";
import Availability from "@/pages/availability";
import ServicesPage from "@/pages/services";
import PublicBookingPage from "@/pages/public-booking";
import LoginPage from "@/pages/login";
import RegisterPage from "@/pages/register";
import ForgotPasswordPage from "@/pages/forgot-password";
import ResetPasswordPage from "@/pages/reset-password";
import VerifyEmailPage from "@/pages/verify-email";

function AuthenticatedApp() {
  return (
    <Switch>
      <Route path="/" component={Dashboard} />
      <Route path="/home" component={Dashboard} /> 
      <Route path="/booking/:userId" component={PublicBookingPage} />
      <Route path="/agendar/:userId" component={PublicBookingPage} />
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
      <Route path="/login" component={LoginPage} />
      <Route path="/register" component={RegisterPage} />
      <Route path="/forgot-password" component={ForgotPasswordPage} />
      <Route path="/reset-password" component={ResetPasswordPage} />
      <Route path="/verify-email" component={VerifyEmailPage} />
      <Route path="/booking/:userId" component={PublicBookingPage} />
      <Route path="/agendar/:userId" component={PublicBookingPage} />
      <Route component={LoginPage} />
    </Switch>
  );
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
    <ThemeProvider>
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <ServiceProvider>
            <Toaster />
            <Router />
          </ServiceProvider>
        </TooltipProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}

export default App;
