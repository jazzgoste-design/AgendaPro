import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import logo from "@assets/generated_images/agendapro_logo_novo.png";
import businessImage from "@assets/generated_images/business_owner_using_scheduling_app.png";
import { ArrowRight, Calendar, ShieldCheck, Star } from "lucide-react";

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Navbar */}
      <nav className="container mx-auto px-6 py-6 flex justify-between items-center z-10 relative">
        <div className="flex items-center gap-3">
          <img src={logo} alt="AgendaPro" className="w-10 h-10 rounded-lg" />
          <span className="font-bold text-2xl tracking-tight text-foreground">AgendaPro</span>
        </div>
        <div className="flex gap-4">
          <Link href="/login">
            <Button variant="ghost" className="text-foreground hover:text-primary">Entrar</Button>
          </Link>
          <Link href="/register">
            <Button className="bg-primary text-black hover:bg-primary/90 font-bold">
              Criar Conta
            </Button>
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <div className="relative flex-1 flex items-center bg-gradient-to-br from-blue-50 via-white to-blue-50">
        <div className="container mx-auto px-6 relative z-10 grid md:grid-cols-2 gap-12 items-center">
          <div className="space-y-8 animate-in slide-in-from-left duration-700">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 text-blue-700 border border-blue-300 text-sm font-medium">
              <Star className="w-4 h-4 fill-current" />
              <span>Sistema de Agendamento Universal</span>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-black leading-tight tracking-tighter text-slate-900">
              Crie seus serviços e <br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-blue-700">
                Organize sua agenda.
              </span>
            </h1>
            
            <p className="text-lg text-slate-600 max-w-md leading-relaxed">
              A plataforma ideal para qualquer tipo de negócio. Cadastre seus serviços, defina horários e deixe seus clientes agendarem sozinhos.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/dashboard">
                <Button size="lg" className="bg-blue-600 text-white hover:bg-blue-700 font-bold text-lg h-14 px-8 shadow-lg shadow-blue-600/30 transition-all hover:scale-105">
                  Criar Meus Serviços <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
              <Link href="/login">
                <Button size="lg" variant="outline" className="border-blue-300 text-blue-700 hover:bg-blue-50 h-14 px-8 backdrop-blur-sm font-medium">
                  Já tenho conta
                </Button>
              </Link>
            </div>
            
            <div className="pt-8 flex items-center gap-8 text-slate-600">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-blue-600" />
                <span>Segurança Total</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-blue-600" />
                <span>Agenda Inteligente</span>
              </div>
            </div>
          </div>
          <div className="hidden md:flex justify-center items-center animate-in slide-in-from-right duration-700">
            <img 
              src={businessImage} 
              alt="Dono de negócio usando AgendaPro" 
              className="w-full max-w-md rounded-2xl shadow-2xl object-cover h-full"
              data-testid="img-hero-business"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
