import { useState, useEffect } from "react";
import { Moon, Sun, Mail } from "lucide-react";
import Layout from "@/components/layout/layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { useQueryClient } from "@tanstack/react-query";

export default function Settings() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [businessName, setBusinessName] = useState("");
  const [location, setLocation] = useState("");
  const [autoApproval, setAutoApproval] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isDark, setIsDark] = useState(false);
  const [isHoveringTheme, setIsHoveringTheme] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const useDark = saved === 'dark' || (saved === null && prefersDark);
    setIsDark(useDark);
  }, []);

  const toggleTheme = () => {
    const newIsDark = !isDark;
    setIsDark(newIsDark);
    const html = document.documentElement;
    if (newIsDark) {
      html.classList.add('dark');
      html.classList.remove('light');
    } else {
      html.classList.add('light');
      html.classList.remove('dark');
    }
    localStorage.setItem('theme', newIsDark ? 'dark' : 'light');
  };

  useEffect(() => {
    if (user) {
      setBusinessName(user.businessName || "");
      setLocation(user.location || "");
      setAutoApproval(user.autoApproval ?? false);
    }
  }, [user]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await apiRequest("PATCH", "/api/user", {
        businessName,
        location,
        autoApproval,
      });
      await queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({
        title: "Sucesso",
        description: "Configurações salvas com sucesso!",
      });
    } catch (error) {
      toast({
        title: "Erro",
        description: "Falha ao salvar configurações.",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Layout>
      <div className="space-y-6 animate-in fade-in duration-500">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-white mb-2">Configurações</h1>
          <p className="text-muted-foreground">Personalize seu negócio e preferências do sistema.</p>
        </div>

        <div className="grid gap-6">
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle>Perfil do Negócio</CardTitle>
              <CardDescription>Informações visíveis para seus clientes.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Nome do Negócio</Label>
                <Input 
                  value={businessName}
                  onChange={(e) => setBusinessName(e.target.value)}
                  placeholder="Nome do seu negócio"
                  className="bg-secondary border-border"
                  data-testid="input-business-name"
                />
              </div>
              <div className="space-y-2">
                <Label>Endereço</Label>
                <Input 
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder="Endereço do seu negócio"
                  className="bg-secondary border-border"
                  data-testid="input-location"
                />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle>Preferências de Agendamento</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base">Aprovação Automática</Label>
                  <p className="text-sm text-muted-foreground">Aceitar agendamentos automaticamente sem revisão.</p>
                </div>
                <Switch 
                  checked={autoApproval}
                  onCheckedChange={setAutoApproval}
                  data-testid="switch-auto-approval"
                  className={`h-6 w-11 rounded-full transition-all duration-300 shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 disabled:opacity-50 ${
                    isDark 
                      ? 'bg-white border-2 border-[#e0e0e0] data-[state=checked]:bg-blue-600 data-[state=checked]:border-[#e0e0e0]' 
                      : 'bg-gray-200 border-2 border-gray-800 data-[state=checked]:bg-white data-[state=checked]:border-gray-800'
                  }`}
                />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle>Aparência</CardTitle>
              <CardDescription>Customize a aparência da aplicação.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base">Modo Escuro</Label>
                  <p className="text-sm text-muted-foreground">Alternar entre modo claro e escuro.</p>
                </div>
                <button
                  onClick={toggleTheme}
                  onMouseEnter={() => setIsHoveringTheme(true)}
                  onMouseLeave={() => setIsHoveringTheme(false)}
                  className={`p-3 rounded-lg transition-colors flex items-center justify-center ${
                    isDark 
                      ? 'bg-slate-700 hover:bg-blue-600' 
                      : 'bg-secondary hover:bg-blue-600'
                  }`}
                  data-testid="button-toggle-theme"
                  title={isDark ? 'Ativar modo claro' : 'Ativar modo escuro'}
                >
                  {isDark ? (
                    <Sun className="w-6 h-6 text-white" />
                  ) : (
                    <Moon className={`w-6 h-6 transition-colors ${isHoveringTheme ? 'text-white' : 'text-gray-800'}`} />
                  )}
                </button>
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle>Suporte</CardTitle>
              <CardDescription>Entre em contato conosco para dúvidas ou problemas.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center space-x-3">
                <Mail className="w-5 h-5 text-blue-600" />
                <div>
                  <p className="text-sm text-muted-foreground">Email de Suporte</p>
                  <a 
                    href="mailto:agendaprosuportee@gmail.com"
                    className="text-base font-medium text-blue-600 hover:text-blue-700 transition-colors"
                    data-testid="link-support-email"
                  >
                    agendaprosuportee@gmail.com
                  </a>
                </div>
              </div>
            </CardContent>
          </Card>

          <Button 
            onClick={handleSave}
            disabled={isSaving}
            className="bg-blue-600 text-white font-bold hover:bg-blue-700 w-full transition-colors"
            data-testid="button-save-settings"
          >
            {isSaving ? "Salvando..." : "Salvar Todas as Configurações"}
          </Button>
        </div>
      </div>
    </Layout>
  );
}
