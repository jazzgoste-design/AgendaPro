import { Link } from "wouter";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import logo from "@assets/generated_images/agendapro_logo_novo.png";
import businessImage from "@assets/generated_images/business_owner_using_scheduling_app.png";
import barberImage from "@assets/generated_images/barber_using_scheduling_app.png";
import hairdresserImage from "@assets/generated_images/female_hairdresser_using_scheduling_app.png";
import manicureSalonOwnerImage from "@assets/generated_images/female_manicure_salon_owner_using_app.png";
import tattooStudioOwnerImage from "@assets/generated_images/male_tattoo_studio_owner_using_app.png";
import nutritionistImage from "@assets/generated_images/nutritionist_using_scheduling_app.png";
import { ArrowRight, Calendar, ShieldCheck, Star, ChevronLeft, ChevronRight } from "lucide-react";

export default function LandingPage() {
  const [imageIndex, setImageIndex] = useState(0);
  const images = [businessImage, barberImage, hairdresserImage, manicureSalonOwnerImage, tattooStudioOwnerImage, nutritionistImage];
  const imageLabels = ["Dono de negócio usando AgendaPro", "Barbeiro usando AgendaPro", "Cabeleira usando AgendaPro", "Dona de salão de manicure usando AgendaPro", "Dono de estúdio de tatuagem usando AgendaPro", "Nutricionista usando AgendaPro"];
  return (
    <div className="min-h-screen bg-white dark:bg-background flex flex-col">
      {/* Navbar */}
      <nav className="container mx-auto px-6 py-6 flex justify-between items-center z-10 relative bg-white dark:bg-transparent">
        <div className="flex items-center gap-3">
          <img src={logo} alt="AgendaPro" className="w-10 h-10 rounded-lg" />
          <span className="font-bold text-2xl tracking-tight text-foreground">AgendaPro</span>
        </div>
        <div className="flex gap-4">
          <Link href="/login">
            <Button className="bg-blue-600 text-white hover:bg-blue-700 dark:bg-blue-600 dark:text-white dark:hover:bg-blue-500 font-bold dark:shadow-lg dark:shadow-blue-600/30">Entrar</Button>
          </Link>
          <Link href="/register">
            <Button className="bg-primary text-black hover:bg-primary/90 dark:bg-blue-600 dark:text-white dark:hover:bg-blue-500 font-bold dark:shadow-lg dark:shadow-blue-600/30">
              Criar Conta
            </Button>
          </Link>
        </div>
      </nav>
      {/* Hero Section */}
      <div className="relative flex-1 flex items-center bg-white dark:bg-gradient-to-br dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
        <div className="container mx-auto px-6 relative z-10 grid md:grid-cols-2 gap-12 items-center">
          <div className="space-y-8 animate-in slide-in-from-left duration-700">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 text-blue-700 border border-blue-300 dark:bg-blue-900/40 dark:text-blue-300 dark:border-blue-700 text-sm font-medium">
              <Star className="w-4 h-4 fill-current" />
              <span>Sistema de Agendamento Universal</span>
            </div>
            
            <h1 className="text-5xl md:text-7xl font-black leading-tight tracking-tighter text-slate-900 dark:text-white">
              Crie seus serviços e <br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-blue-700 dark:from-blue-400 dark:to-blue-300">
                Organize sua agenda.
              </span>
            </h1>
            
            <p className="text-lg text-slate-600 dark:text-gray-300 max-w-md leading-relaxed">
              A plataforma ideal para qualquer tipo de negócio. Cadastre seus serviços, defina horários e deixe seus clientes agendarem sozinhos.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/dashboard">
                <Button size="lg" className="bg-blue-600 text-white hover:bg-blue-700 dark:bg-blue-600 dark:hover:bg-blue-500 font-bold text-lg h-14 px-8 shadow-lg shadow-blue-600/30 transition-all hover:scale-105">
                  Criar Meus Serviços <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </Link>
              <Link href="/login">
                <Button size="lg" variant="outline" className="border-blue-300 text-blue-700 hover:bg-blue-50 dark:border-blue-600 dark:text-blue-300 dark:hover:bg-blue-900/40 h-14 px-8 backdrop-blur-sm font-medium">
                  Já tenho conta
                </Button>
              </Link>
            </div>
            
            <div className="pt-8 flex items-center gap-8 text-slate-600 dark:text-gray-400">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                <span>Segurança Total</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                <span>Agenda Inteligente</span>
              </div>
            </div>
          </div>
          <div className="hidden md:flex justify-center items-center animate-in slide-in-from-right duration-700 relative">
            <button
              onClick={() => setImageIndex((imageIndex - 1 + images.length) % images.length)}
              className="absolute left-0 z-20 p-2 bg-white/80 hover:bg-white dark:bg-slate-800/90 dark:hover:bg-slate-700 rounded-full shadow-lg transition-all hover:scale-110"
              data-testid="button-prev-image"
            >
              <ChevronLeft className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </button>
            
            <div className="relative w-full max-w-md">
              <img 
                src={images[imageIndex]} 
                alt={imageLabels[imageIndex]} 
                className="w-full rounded-2xl shadow-2xl object-cover h-96"
                data-testid={`img-hero-${imageIndex}`}
              />
            </div>
            
            <button
              onClick={() => setImageIndex((imageIndex + 1) % images.length)}
              className="absolute right-0 z-20 p-2 bg-white/80 hover:bg-white dark:bg-slate-800/90 dark:hover:bg-slate-700 rounded-full shadow-lg transition-all hover:scale-110"
              data-testid="button-next-image"
            >
              <ChevronRight className="w-5 h-5 text-blue-600 dark:text-blue-400" />
            </button>
            
            <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 flex gap-2 z-20">
              {images.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setImageIndex(idx)}
                  className={`w-2 h-2 rounded-full transition-all ${idx === imageIndex ? 'bg-blue-600 dark:bg-blue-400 w-8' : 'bg-gray-400 dark:bg-gray-600'}`}
                  data-testid={`button-dot-${idx}`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
