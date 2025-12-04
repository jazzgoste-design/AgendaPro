import Layout from "@/components/layout/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User, Mail, Phone, MapPin, Camera, Settings } from "lucide-react";

export default function ProfilePage() {
  return (
    <Layout>
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-white mb-2">Meu Perfil</h1>
          <p className="text-muted-foreground">Gerencie seus dados pessoais e preferências.</p>
        </div>

        <div className="grid md:grid-cols-[300px_1fr] gap-8">
          {/* Sidebar Profile */}
          <Card className="h-fit">
            <CardContent className="p-6 flex flex-col items-center text-center space-y-6">
              <div className="relative group cursor-pointer">
                <Avatar className="w-32 h-32 border-4 border-background shadow-xl">
                  <AvatarImage src="https://github.com/shadcn.png" />
                  <AvatarFallback>CN</AvatarFallback>
                </Avatar>
                <div className="absolute inset-0 bg-black/50 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                  <Camera className="w-8 h-8 text-white" />
                </div>
              </div>
              
              <div>
                <h2 className="font-bold text-xl">Cliente Vip</h2>
                <p className="text-muted-foreground">Membro desde 2023</p>
              </div>

              <div className="w-full pt-4 border-t border-border space-y-2">
                 <div className="flex justify-between text-sm">
                   <span className="text-muted-foreground">Agendamentos</span>
                   <span className="font-bold">12</span>
                 </div>
                 <div className="flex justify-between text-sm">
                   <span className="text-muted-foreground">Cancelamentos</span>
                   <span className="font-bold text-destructive">0</span>
                 </div>
              </div>
            </CardContent>
          </Card>

          {/* Form */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="w-5 h-5 text-primary" /> Dados Pessoais
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Nome Completo</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                    <Input id="name" defaultValue="Cliente Vip" className="pl-10" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                    <Input id="email" defaultValue="cliente@exemplo.com" className="pl-10" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">Telefone (WhatsApp)</Label>
                  <div className="relative">
                    <Phone className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                    <Input id="phone" defaultValue="(11) 99999-9999" className="pl-10" />
                  </div>
                </div>
                <div className="space-y-2">
                   <Label htmlFor="address">Endereço</Label>
                   <div className="relative">
                     <MapPin className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
                     <Input id="address" defaultValue="Rua Exemplo, 123" className="pl-10" />
                   </div>
                </div>
              </div>
              
              <div className="pt-4 flex justify-end gap-3">
                <Button variant="ghost">Cancelar</Button>
                <Button className="bg-primary text-black font-bold hover:bg-primary/90">Salvar Alterações</Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
