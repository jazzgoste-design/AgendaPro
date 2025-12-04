import Layout from "@/components/layout/layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import { useState } from "react";

export default function Availability() {
  const [date, setDate] = useState<Date | undefined>(new Date());

  return (
    <Layout>
      <div className="space-y-6 animate-in fade-in duration-500">
        <div>
          <h1 className="text-3xl font-black tracking-tight text-white mb-2">Disponibilidade</h1>
          <p className="text-muted-foreground">Gerencie os horários disponíveis para agendamento.</p>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle>Calendário</CardTitle>
            </CardHeader>
            <CardContent>
              <Calendar
                mode="single"
                selected={date}
                onSelect={setDate}
                className="rounded-md border w-full flex justify-center"
              />
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader>
              <CardTitle>Horários para {date?.toLocaleDateString()}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-2">
                {["09:00", "10:00", "11:00", "14:00", "15:00", "16:00"].map(time => (
                  <div key={time} className="p-2 bg-secondary rounded text-center border border-border hover:border-primary cursor-pointer">
                    {time}
                  </div>
                ))}
                <div className="p-2 border border-dashed border-border rounded text-center text-muted-foreground hover:text-primary cursor-pointer flex items-center justify-center">
                  + Adicionar
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </Layout>
  );
}
