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
    <div className="min-h-screen bg-background text-foreground flex flex-col md:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden md:flex flex-col w-64 border-r border-sidebar-border bg-sidebar h-screen sticky top-0">
        <div className="p-6 flex items-center gap-3">
          <img src={logo} alt="AgendaPro" className="w-10 h-10 rounded-lg" />
          <span className="font-bold text-xl tracking-tight">AgendaPro</span>
        </div>

        <nav className="flex-1 px-4 space-y-2 mt-4">
          {navItems.map((item) => (
            <Link key={item.href} href={item.href}>
              <div
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 cursor-pointer group",
                  isActive(item.href)
                    ? "bg-primary text-white font-semibold shadow-md"
                    : "text-muted-foreground hover:text-primary hover:bg-primary/10"
                )}
              >
                <item.icon className={cn(
                  "w-5 h-5 transition-colors",
                  isActive(item.href) ? "text-white" : "text-muted-foreground group-hover:text-primary"
                )} />
                <span>{item.label}</span>
              </div>
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-sidebar-border bg-sidebar">
          {user && (
            <div className="flex items-center gap-3 px-4 py-2 mb-2">
              {user.profileImageUrl && (
                <img src={user.profileImageUrl} alt="" className="w-8 h-8 rounded-full border border-sidebar-border" />
              )}
              <div className="flex flex-col overflow-hidden">
                <span className="text-sm font-semibold text-foreground truncate">{user.firstName || user.email}</span>
                <span className="text-xs text-muted-foreground truncate">{user.email}</span>
              </div>
            </div>
          )}
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 rounded-lg text-muted-foreground hover:text-destructive hover:bg-destructive/10 cursor-pointer transition-colors w-full group"
            data-testid="button-logout"
          >
            <LogOut className="w-5 h-5 group-hover:text-destructive transition-colors" />
            <span>Sair</span>
          </button>
        </div>
      </aside>

      {/* Mobile Header */}
      <header className="md:hidden flex items-center justify-between p-4 border-b border-border bg-background/80 backdrop-blur-md sticky top-0 z-50">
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
                          "flex items-center gap-3 px-4 py-4 rounded-lg transition-all duration-200 cursor-pointer",
                          isActive(item.href)
                            ? "bg-primary text-white font-semibold shadow-md"
                            : "text-muted-foreground hover:text-primary hover:bg-primary/10"
                        )}
                      >
                        <item.icon className={cn(
                          "w-5 h-5 transition-colors",
                          isActive(item.href) ? "text-white" : "text-muted-foreground group-hover:text-primary"
                        )} />
                        <span>{item.label}</span>
                      </div>
                    </Link>
                  ))}
                </nav>
                <div className="mt-auto pb-8 bg-sidebar">
                   <Button 
                     variant="destructive" 
                     className="w-full justify-start gap-2 group"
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
      <main className="flex-1 overflow-x-hidden">
        <div className="container mx-auto max-w-5xl p-4 md:p-8 pb-24 md:pb-8 animate-in fade-in duration-500 slide-in-from-bottom-4">
          {children}
        </div>
      </main>

      {/* Mobile Bottom Nav (Optional - keeping sidebar menu for now as requested structure implies complex nav) */}
    </div>
  );
}
