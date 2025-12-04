import { Card, CardContent } from "@/components/ui/card";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Star } from "lucide-react";
import { Professional } from "@/lib/mockData";
import { cn } from "@/lib/utils";

interface ProfessionalCardProps {
  professional: Professional;
  selected?: boolean;
  onSelect: (pro: Professional) => void;
}

export function ProfessionalCard({ professional, selected, onSelect }: ProfessionalCardProps) {
  return (
    <Card 
      className={cn(
        "cursor-pointer transition-all duration-300 border hover:border-primary hover:-translate-y-1",
        selected ? "border-primary bg-primary/5 ring-1 ring-primary" : "border-border bg-card"
      )}
      onClick={() => onSelect(professional)}
    >
      <CardContent className="p-6 flex flex-col items-center text-center space-y-4">
        <div className={cn(
          "p-1 rounded-full border-2 transition-colors",
          selected ? "border-primary" : "border-transparent"
        )}>
          <Avatar className="w-20 h-20">
            <AvatarImage src={professional.avatar} alt={professional.name} />
            <AvatarFallback>{professional.name.substring(0, 2)}</AvatarFallback>
          </Avatar>
        </div>
        
        <div>
          <h3 className="font-bold text-lg text-foreground">{professional.name}</h3>
          <p className="text-sm text-primary font-medium">{professional.role}</p>
        </div>

        <div className="flex items-center gap-1 bg-secondary px-3 py-1 rounded-full">
          <Star className="w-4 h-4 text-primary fill-primary" />
          <span className="font-bold text-sm">{professional.rating}</span>
          <span className="text-xs text-muted-foreground">({professional.reviews} avaliações)</span>
        </div>

        <div className="flex flex-wrap justify-center gap-2">
          {professional.specialties.slice(0, 2).map((spec, idx) => (
            <span key={idx} className="text-[10px] uppercase tracking-wider text-muted-foreground border border-border px-2 py-1 rounded">
              {spec}
            </span>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
