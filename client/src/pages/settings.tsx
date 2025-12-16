import { useState, useEffect } from "react";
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
  const [whatsappReminders, setWhatsappReminders] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setBusinessName(user.businessName || "");
      setLocation(user.location || "");
      setAutoApproval(user.autoApproval ?? false);
      setWhatsappReminders(user.whatsappReminders ?? true);
    }
  }, [user]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await apiRequest("PATCH", "/api/user", {
        businessName,
        location,
        autoApproval,
        whatsappReminders,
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
                />
              </div>
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base">Lembretes por WhatsApp</Label>
                  <p className="text-sm text-muted-foreground">Enviar lembretes automáticos 24h antes.</p>
                </div>
                <Switch 
                  checked={whatsappReminders}
                  onCheckedChange={setWhatsappReminders}
                  data-testid="switch-whatsapp-reminders" 
                />
              </div>
            </CardContent>
          </Card>

          <Button 
            onClick={handleSave}
            disabled={isSaving}
            className="bg-primary text-black font-bold hover:bg-primary/90 w-full"
            data-testid="button-save-settings"
          >
            {isSaving ? "Salvando..." : "Salvar Todas as Configurações"}
          </Button>
        </div>
      </div>
    </Layout>
  );
}
