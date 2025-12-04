import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Clock, ChevronRight } from "lucide-react";
import { Service } from "@/lib/mockData";
import { cn } from "@/lib/utils";

interface ServiceCardProps {
  service: Service;
  selected?: boolean;
  onSelect: (service: Service) => void;
}

export function ServiceCard({ service, selected, onSelect }: ServiceCardProps) {
  return (
    <Card 
      className={cn(
        "overflow-hidden cursor-pointer transition-all duration-300 border hover:border-primary group relative",
        selected ? "border-primary bg-primary/5 ring-1 ring-primary" : "border-border bg-card"
      )}
      onClick={() => onSelect(service)}
    >
      <div className="flex flex-col sm:flex-row h-full">
        <div className="sm:w-32 h-32 sm:h-auto relative">
          <img 
            src={service.image} 
            alt={service.name} 
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent sm:hidden" />
        </div>
        
        <div className="flex-1 p-4 flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-start">
              <h3 className="font-bold text-lg text-foreground group-hover:text-primary transition-colors">
                {service.name}
              </h3>
              <span className="font-bold text-primary">
                R$ {service.price.toFixed(2)}
              </span>
            </div>
            <p className="text-sm text-muted-foreground mt-2 line-clamp-2">
              {service.description}
            </p>
          </div>
          
          <div className="flex items-center justify-between mt-4">
            <div className="flex items-center text-xs text-muted-foreground bg-secondary px-2 py-1 rounded-md">
              <Clock className="w-3 h-3 mr-1" />
              {service.duration} min
            </div>
            <Button 
              size="sm" 
              variant={selected ? "default" : "ghost"}
              className={cn("h-8", selected ? "bg-primary text-black hover:bg-primary/90" : "text-muted-foreground")}
            >
              {selected ? "Selecionado" : "Escolher"}
              {!selected && <ChevronRight className="w-4 h-4 ml-1" />}
            </Button>
          </div>
        </div>
      </div>
    </Card>
  );
}
