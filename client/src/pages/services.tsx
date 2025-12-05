import Layout from "@/components/layout/layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Trash2 } from "lucide-react";
import { useServices, useCreateService, useDeleteService } from "@/lib/hooks";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";

export default function ServicesPage() {
  const { data: services, isLoading } = useServices();
  const createService = useCreateService();
  const deleteService = useDeleteService();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  
  const [newService, setNewService] = useState({
    name: "",
    description: "",
    price: "",
    duration: "",
    image: ""
  });

  const handleAddService = () => {
    if (!newService.name || !newService.price) {
      return;
    }

    createService.mutate({
      name: newService.name,
      description: newService.description || "",
      price: Math.round(parseFloat(newService.price) * 100),
      duration: newService.duration ? parseInt(newService.duration) : 30,
      image: newService.image || "https://images.unsplash.com/photo-1560179707-f14e90ef3dab?w=500&auto=format&fit=crop&q=60"
    });

    setIsDialogOpen(false);
    setNewService({ name: "", description: "", price: "", duration: "", image: "" });
  };

  return (
    <Layout>
      <div className="space-y-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-black tracking-tight text-white mb-2">Gerenciar Serviços</h1>
            <p className="text-muted-foreground">Adicione, edite e remova os serviços do seu negócio.</p>
          </div>
        </div>

        <Card className="border-primary/20 bg-card/50">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-xl">Seus Serviços</CardTitle>
              <CardDescription>Lista completa de procedimentos disponíveis.</CardDescription>
            </div>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-primary text-black font-bold hover:bg-primary/90 gap-2">
                  <Plus className="w-4 h-4" /> Adicionar Serviço
                </Button>
              </DialogTrigger>
              <DialogContent className="bg-card border-border text-foreground">
                <DialogHeader>
                  <DialogTitle>Novo Serviço</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label>Nome do Serviço</Label>
                    <Input 
                      placeholder="Ex: Consultoria, Aula de Yoga..." 
                      value={newService.name}
                      onChange={(e) => setNewService({...newService, name: e.target.value})}
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Preço (R$)</Label>
                      <Input 
                        type="number" 
                        placeholder="0.00" 
                        value={newService.price}
                        onChange={(e) => setNewService({...newService, price: e.target.value})}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label>Tempo de Duração (min) <span className="text-muted-foreground font-normal text-xs">(Opcional)</span></Label>
                      <Input 
                        type="number" 
                        placeholder="30" 
                        value={newService.duration}
                        onChange={(e) => setNewService({...newService, duration: e.target.value})}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label>Foto (URL)</Label>
                    <Input 
                      placeholder="https://..." 
                      value={newService.image}
                      onChange={(e) => setNewService({...newService, image: e.target.value})}
                    />
                    <p className="text-[0.8rem] text-muted-foreground">Cole a URL da imagem ou deixe em branco para usar a padrão.</p>
                  </div>

                  <div className="space-y-2">
                    <Label>Descrição</Label>
                    <Textarea 
                      placeholder="Detalhes sobre o serviço..." 
                      value={newService.description}
                      onChange={(e) => setNewService({...newService, description: e.target.value})}
                    />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setIsDialogOpen(false)}>Cancelar</Button>
                  <Button onClick={handleAddService} className="bg-primary text-black font-bold">Salvar Serviço</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">Carregando serviços...</p>
              </div>
            ) : !services || services.length === 0 ? (
              <div className="text-center py-8 border border-dashed border-border rounded-lg">
                <p className="text-muted-foreground">Nenhum serviço cadastrado. Adicione o primeiro acima.</p>
              </div>
            ) : (
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {services.map(service => (
                  <div key={service.id} className="flex items-center justify-between p-4 border border-border rounded-lg bg-card hover:border-primary/50 transition-colors">
                    <div>
                      <h4 className="font-bold">{service.name}</h4>
                      <p className="text-sm text-muted-foreground">R$ {(service.price / 100).toFixed(2)} • {service.duration} min</p>
                    </div>
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      onClick={() => deleteService.mutate(service.id)} 
                      className="text-destructive hover:text-destructive hover:bg-destructive/10"
                      disabled={deleteService.isPending}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </Layout>
  );
}
