import Layout from "@/components/layout/layout";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Plus, Trash2, Upload, X, ImageIcon, TrendingUp } from "lucide-react";
import { useServices, useCreateService, useDeleteService, useAppointments } from "@/lib/hooks";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useState, useRef, useCallback, useMemo } from "react";
import salonImage from "@assets/stock_images/professional_service_e2316e2b.jpg";
import barberImage from "@assets/stock_images/barber_salon_haircut_2d3cb10a.jpg";

export default function ServicesPage() {
  const { data: services, isLoading } = useServices();
  const { data: appointments = [] } = useAppointments();
  const createService = useCreateService();
  const deleteService = useDeleteService();
  
  // Agrupar agendamentos por serviço
  const serviceStats = useMemo(() => {
    const stats: Record<string, { count: number; revenue: number; serviceName: string }> = {};
    
    appointments?.forEach((apt: any) => {
      if (apt.status !== 'cancelled') {
        if (!stats[apt.serviceId]) {
          const service = services?.find(s => s.id === apt.serviceId);
          stats[apt.serviceId] = { count: 0, revenue: 0, serviceName: service?.name || 'Serviço removido' };
        }
        stats[apt.serviceId].count += 1;
        if (apt.paymentStatus === 'paid') {
          stats[apt.serviceId].revenue += apt.price;
        }
      }
    });
    
    return Object.entries(stats)
      .map(([serviceId, data]) => ({ serviceId, ...data }))
      .sort((a, b) => b.count - a.count);
  }, [appointments, services]);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [newService, setNewService] = useState({
    name: "",
    description: "",
    price: "",
    duration: "",
    image: ""
  });

  const handleFileToBase64 = useCallback((file: File) => {
    if (!file.type.startsWith('image/')) {
      return;
    }
    
    if (file.size > 5 * 1024 * 1024) {
      alert('A imagem deve ter no máximo 5MB');
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      setNewService(prev => ({ ...prev, image: result }));
    };
    reader.readAsDataURL(file);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const file = e.dataTransfer.files[0];
    if (file) {
      handleFileToBase64(file);
    }
  }, [handleFileToBase64]);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleFileToBase64(file);
    }
  }, [handleFileToBase64]);

  const removeImage = useCallback(() => {
    setNewService(prev => ({ ...prev, image: "" }));
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }, []);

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
            <h1 className="text-3xl font-black tracking-tight text-foreground mb-2">Gerenciar Serviços</h1>
            <p className="text-muted-foreground">Adicione, edite e remova os serviços do seu negócio.</p>
          </div>
        </div>

        {serviceStats.length > 0 && (
          <Card className="border-2 border-blue-600 bg-gradient-to-br from-blue-50 to-white">
            <CardHeader>
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-blue-600" />
                <div>
                  <CardTitle className="text-blue-900">Serviços Agendados</CardTitle>
                  <CardDescription>Resumo dos serviços que seus clientes contrataram</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                {serviceStats.map((stat) => (
                  <div key={stat.serviceId} className="p-4 border-l-4 border-l-blue-600 rounded-lg bg-white border border-blue-200 hover:shadow-md transition-all">
                    <div className="flex items-start justify-between mb-2">
                      <h4 className="font-bold text-sm text-foreground">{stat.serviceName}</h4>
                      <Badge className="ml-2 text-xs bg-blue-600 text-white hover:bg-blue-700">{stat.count} {stat.count === 1 ? 'agendamento' : 'agendamentos'}</Badge>
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm text-muted-foreground">Receita:</p>
                      <p className="text-lg font-bold text-blue-700">R$ {(stat.revenue / 100).toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        <Card className="border-2 border-blue-200 bg-white">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-xl text-blue-900">Seus Serviços</CardTitle>
              <CardDescription>Lista completa de procedimentos disponíveis.</CardDescription>
            </div>
            <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-primary text-black font-bold hover:bg-blue-600 hover:text-white transition-colors gap-2">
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
                    <Label>Foto do Serviço</Label>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*"
                      onChange={handleFileSelect}
                      className="hidden"
                      data-testid="input-image-file"
                    />
                    {newService.image ? (
                      <div className="relative rounded-lg overflow-hidden border border-border">
                        <img 
                          src={newService.image} 
                          alt="Preview" 
                          className="w-full h-32 object-cover"
                        />
                        <Button
                          type="button"
                          variant="destructive"
                          size="icon"
                          className="absolute top-2 right-2 h-8 w-8"
                          onClick={removeImage}
                          data-testid="button-remove-image"
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      </div>
                    ) : (
                      <div
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                        onClick={() => fileInputRef.current?.click()}
                        className={`
                          border-2 border-dashed rounded-lg p-6 text-center cursor-pointer transition-colors
                          ${isDragging 
                            ? 'border-primary bg-primary/10' 
                            : 'border-border hover:border-primary/50 hover:bg-muted/50'
                          }
                        `}
                        data-testid="dropzone-image"
                      >
                        <div className="flex flex-col items-center gap-2">
                          <div className={`p-3 rounded-full ${isDragging ? 'bg-primary/20' : 'bg-muted'}`}>
                            {isDragging ? (
                              <Upload className="h-6 w-6 text-primary" />
                            ) : (
                              <ImageIcon className="h-6 w-6 text-muted-foreground" />
                            )}
                          </div>
                          <div>
                            <p className="text-sm font-medium">
                              {isDragging ? 'Solte a imagem aqui' : 'Arraste uma imagem ou clique para selecionar'}
                            </p>
                            <p className="text-xs text-muted-foreground mt-1">
                              PNG, JPG ou GIF (máx. 5MB)
                            </p>
                          </div>
                        </div>
                      </div>
                    )}
                    <p className="text-[0.8rem] text-muted-foreground">Arraste uma imagem ou deixe em branco para usar a padrão.</p>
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
                  <Button onClick={handleAddService} className="bg-primary text-black font-bold hover:bg-blue-600 hover:text-white transition-colors">Salvar Serviço</Button>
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
                {services.map((service, index) => (
                  <div key={service.id} className="border-l-4 border-l-blue-600 rounded-lg bg-white border border-blue-200 hover:shadow-md transition-all overflow-hidden">
                    <div className="h-40 bg-gray-200 overflow-hidden">
                      <img 
                        src={index % 2 === 0 ? salonImage : barberImage} 
                        alt={service.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-4 flex items-center justify-between">
                      <div>
                        <h4 className="font-bold text-foreground">{service.name}</h4>
                        <p className="text-sm text-blue-600 font-medium">R$ {(service.price / 100).toFixed(2)} • {service.duration} min</p>
                      </div>
                      <Button 
                        variant="destructive" 
                        size="icon" 
                        onClick={() => deleteService.mutate(service.id)} 
                        className="bg-red-500 hover:bg-red-600 text-white shadow-sm"
                        disabled={deleteService.isPending}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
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
