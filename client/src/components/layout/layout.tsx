import { Link, useLocation } from "wouter";
import { 
  Home, 
  Calendar, 
  User, 
  Settings, 
  LayoutDashboard, 
  LogOut, 
  Menu, 
  Clock, 
  Link as LinkIcon, 
  Users, 
  PlusCircle 
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";
import logo from "@assets/generated_images/agendapro_logo_novo.png";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { useAuth } from "@/hooks/useAuth";

export default function Layout({ children }: { children: React.ReactNode }) {
  const [location] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { user, logout } = useAuth();

  const handleLogout = () => {
    logout();
  };

  const navItems = [
    { icon: LayoutDashboard, label: "Painel", href: "/dashboard" },
    { icon: Calendar, label: "Meus Agendamentos", href: "/my-appointments" },
    { icon: Clock, label: "Disponibilidade", href: "/availability" },
    { icon: LinkIcon, label: "Links de Agendamentos", href: "/booking-link" },
    { icon: Users, label: "Clientes", href: "/clients" },
    { icon: Settings, label: "Configurações", href: "/settings" },
    { icon: PlusCircle, label: "Criar Novo Serviço", href: "/services" }, 
  ];

  const isActive = (path: string) => location === path;

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col md:flex-row overflow-hidden h-screen">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 border-r border-sidebar-border bg-white h-full shrink-0 shadow-sm relative z-40">
        <div className="p-6 flex items-center gap-3">
          <img src={logo} alt="AgendaPro" className="w-10 h-10 rounded-lg shadow-sm" />
          <span className="font-bold text-xl tracking-tight">AgendaPro</span>
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-4 overflow-y-auto">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href}>
              <div
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 cursor-pointer group relative overflow-hidden",
                  isActive(item.href)
                    ? "bg-[#0055ff] text-white font-black shadow-[0_4px_20px_rgba(0,85,255,0.4)] ring-2 ring-white/20 z-20"
                    : "text-muted-foreground hover:text-[#0055ff] hover:bg-[#0055ff]/20 transition-all duration-200"
                )}
              >
                {isActive(item.href) && (
                  <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-white rounded-r-full shadow-[2px_0_8px_rgba(255,255,255,0.5)]" />
                )}
                <item.icon className={cn(
                  "w-6 h-6 transition-all duration-300 relative z-10 shrink-0",
                  isActive(item.href) ? "text-white scale-110" : "text-muted-foreground group-hover:text-[#0055ff]"
                )} />
                <span className="relative z-10 truncate text-base tracking-wide font-bold">{item.label}</span>
              </div>
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-sidebar-border bg-sidebar shrink-0 mt-auto">
          {user && (
            <div className="flex items-center gap-3 px-4 py-3 mb-4 bg-background/50 rounded-xl border border-sidebar-border">
              {user.profileImageUrl ? (
                <img src={user.profileImageUrl} alt="" className="w-10 h-10 rounded-full border-2 border-[#0055ff] object-cover" />
              ) : (
                <div className="w-10 h-10 rounded-full bg-[#0055ff]/10 flex items-center justify-center text-[#0055ff] border-2 border-[#0055ff]">
                  <User className="w-5 h-5" />
                </div>
              )}
              <div className="flex flex-col overflow-hidden">
                <span className="text-sm font-bold text-foreground truncate">{user.firstName || user.email?.split('@')[0]}</span>
                <span className="text-[10px] text-muted-foreground truncate uppercase tracking-wider font-medium">{user.email}</span>
              </div>
            </div>
          )}
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 rounded-lg text-muted-foreground hover:text-white hover:bg-red-600 cursor-pointer transition-all w-full group shadow-sm hover:shadow-md"
            data-testid="button-logout"
          >
            <LogOut className="w-5 h-5 group-hover:rotate-12 transition-transform shrink-0" />
            <span className="font-bold">Sair</span>
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="md:hidden flex items-center justify-between p-4 border-b border-border bg-background/80 backdrop-blur-md sticky top-0 z-50 shrink-0">
        <div className="flex items-center gap-2">
           <img src={logo} alt="AgendaPro" className="w-8 h-8 rounded-md" />
           <span className="font-bold text-lg">AgendaPro</span>
        </div>
        
        <Sheet open={isMobileMenuOpen} onOpenChange={setIsMobileMenuOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="text-foreground">
              <Menu className="w-6 h-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="bg-sidebar border-sidebar-border text-foreground">
             <div className="flex flex-col h-full mt-8">
                <nav className="flex-1 space-y-2">
                  {navItems.map((item) => (
                    <Link key={item.href} href={item.href} onClick={() => setIsMobileMenuOpen(false)}>
                      <div
                        className={cn(
                          "flex items-center gap-3 px-4 py-4 rounded-xl transition-all duration-300 cursor-pointer group relative overflow-hidden",
                          isActive(item.href)
                            ? "bg-[#0055ff] text-white font-bold shadow-md"
                            : "text-muted-foreground hover:text-[#0055ff] hover:bg-[#0055ff]/10"
                        )}
                      >
                        <item.icon className={cn(
                          "w-5 h-5 transition-colors",
                          isActive(item.href) ? "text-white" : "text-muted-foreground group-hover:text-[#0055ff]"
                        )} />
                        <span className="font-bold">{item.label}</span>
                      </div>
                    </Link>
                  ))}
                </nav>
                <div className="mt-auto pb-8 bg-sidebar">
                   <Button 
                     variant="destructive" 
                     className="w-full justify-start gap-2 group rounded-xl"
                     onClick={handleLogout}
                     data-testid="button-logout-mobile"
                   >
                     <LogOut className="w-4 h-4 group-hover:text-white transition-colors" /> Sair
                   </Button>
                </div>
             </div>
          </SheetContent>
        </Sheet>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto bg-background">
        <div className="container mx-auto max-w-5xl p-4 md:p-8 pb-24 md:pb-8 animate-in fade-in duration-500 slide-in-from-bottom-4">
          {children}
        </div>
      </main>
    </div>
  );
}
