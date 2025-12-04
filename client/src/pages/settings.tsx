import Layout from "@/components/layout/layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

export default function Settings() {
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
                <Input defaultValue="Minha Barbearia" className="bg-secondary border-border" />
              </div>
              <div className="space-y-2">
                <Label>Endereço</Label>
                <Input defaultValue="Rua Exemplo, 123" className="bg-secondary border-border" />
              </div>
              <Button className="bg-primary text-black font-bold hover:bg-primary/90">Salvar Alterações</Button>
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
                <Switch />
              </div>
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label className="text-base">Lembretes por WhatsApp</Label>
                  <p className="text-sm text-muted-foreground">Enviar lembretes automáticos 24h antes.</p>
                </div>
                <Switch defaultChecked />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
