import Layout from "@/components/layout/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Search, User } from "lucide-react";

export default function Clients() {
  return (
    <Layout>
      <div className="space-y-6 animate-in fade-in duration-500">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-white mb-2">Meus Clientes</h1>
            <p className="text-muted-foreground">Gerencie sua base de clientes e histórico.</p>
          </div>
        </div>

        <div className="relative">
          <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Buscar cliente por nome ou telefone..." className="pl-10 bg-secondary border-border" />
        </div>

        <div className="grid gap-4">
           {[1, 2, 3, 4].map((i) => (
             <Card key={i} className="bg-card border-border hover:border-primary/50 transition-colors cursor-pointer">
               <CardContent className="p-4 flex items-center gap-4">
                 <div className="w-10 h-10 bg-secondary rounded-full flex items-center justify-center">
                   <User className="w-5 h-5 text-muted-foreground" />
                 </div>
                 <div className="flex-1">
                   <h3 className="font-bold">Cliente Exemplo {i}</h3>
                   <p className="text-sm text-muted-foreground">Último agendamento: 2 dias atrás</p>
                 </div>
                 <div className="text-right">
                   <p className="font-bold text-primary">5 agendamentos</p>
                   <p className="text-xs text-muted-foreground">Total: R$ 450,00</p>
                 </div>
               </CardContent>
             </Card>
           ))}
        </div>
      </div>
    </Layout>
  );
}
