import Layout from "@/components/layout/layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Copy, ExternalLink, Share2 } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";
import { useAuth } from "@/hooks/useAuth";

export default function BookingLink() {
  const { toast } = useToast();
  const { user } = useAuth();
  const baseUrl = window.location.origin;
  const link = user?.id ? `${baseUrl}/agendar/${user.id}` : `${baseUrl}/agendar`;

  const copyLink = () => {
    navigator.clipboard.writeText(link);
    toast({ title: "Link copiado!", description: "Envie para seus clientes." });
  };

  return (
    <Layout>
      <div className="space-y-6 animate-in fade-in duration-500">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-white mb-2">Link de Agendamento</h1>
          <p className="text-muted-foreground">Compartilhe este link para seus clientes agendarem.</p>
        </div>

        <Card className="bg-card border-border max-w-2xl">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Share2 className="w-5 h-5 text-primary" /> Seu Link Personalizado
            </CardTitle>
            <CardDescription>Este é o link público da sua página de agendamento.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex gap-2">
              <Input value={link} readOnly className="bg-secondary border-border text-foreground" />
              <Button onClick={copyLink} className="bg-primary text-black font-bold hover:bg-blue-500 hover:text-white transition-colors dark:bg-white dark:text-black dark:hover:bg-blue-500 dark:hover:text-white">
                <Copy className="w-4 h-4 mr-2" /> Copiar
              </Button>
            </div>
            
            <div className="pt-4 border-t border-border">
              <h3 className="font-bold mb-2">Pré-visualização</h3>
              <div className="p-4 border border-border rounded-lg bg-secondary/50 flex items-center justify-between">
                <div className="flex items-center gap-3">
                   <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center font-bold text-black">A</div>
                   <div>
                     <p className="font-bold">Agendamento Online</p>
                     <p className="text-sm text-muted-foreground">Escolha o serviço e horário</p>
                   </div>
                </div>
                {user?.id && (
                  <Link href={`/agendar/${user.id}`}>
                    <Button variant="outline" size="sm" className="hover:bg-blue-500 hover:text-white transition-colors">
                      <ExternalLink className="w-4 h-4 mr-2" /> Visualizar Página
                    </Button>
                  </Link>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
