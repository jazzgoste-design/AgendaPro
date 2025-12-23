import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "./api";
import { useToast } from "@/hooks/use-toast";

export function useServices() {
  return useQuery({
    queryKey: ["services"],
    queryFn: api.getServices,
  });
}

export function useCreateService() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: api.createService,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["services"] });
      toast({
        title: "Serviço criado",
        description: "O serviço foi criado com sucesso.",
      });
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Não foi possível criar o serviço.",
        variant: "destructive",
      });
    },
  });
}

export function useUpdateService() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => api.updateService(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["services"] });
      toast({
        title: "Serviço atualizado",
        description: "O serviço foi atualizado com sucesso.",
      });
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Não foi possível atualizar o serviço.",
        variant: "destructive",
      });
    },
  });
}

export function useDeleteService() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: api.deleteService,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["services"] });
      toast({
        title: "Serviço excluído",
        description: "O serviço foi excluído com sucesso.",
      });
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Não foi possível excluir o serviço.",
        variant: "destructive",
      });
    },
  });
}

export function useAppointments() {
  return useQuery({
    queryKey: ["appointments"],
    queryFn: api.getAppointments,
  });
}

export function useBookedSlots(date: string | undefined) {
  return useQuery({
    queryKey: ["booked-slots", date],
    queryFn: () => api.getBookedSlots(date!),
    enabled: !!date,
  });
}

export function useCreateAppointment() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: api.createAppointment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["appointments"] });
      queryClient.invalidateQueries({ queryKey: ["clients"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      queryClient.invalidateQueries({ queryKey: ["booked-slots"] });
      queryClient.invalidateQueries({ queryKey: ["detailed-metrics"] });
      queryClient.invalidateQueries({ queryKey: ["daily-metrics"] });
      queryClient.invalidateQueries({ queryKey: ["daily-billing"] });
      queryClient.invalidateQueries({ queryKey: ["monthly-metrics"] });
      queryClient.invalidateQueries({ queryKey: ["monthly-weekly-appointments"] });
      queryClient.invalidateQueries({ queryKey: ["daily-slots"] });
      toast({
        title: "Agendamento criado",
        description: "O agendamento foi criado com sucesso.",
      });
    },
    onError: (error: any) => {
      const isConflict = error?.status === 409 || error?.message?.includes("ocupado");
      const message = isConflict 
        ? "Este horário já está ocupado. Por favor, escolha outro horário."
        : "Não foi possível criar o agendamento.";
      toast({
        title: "Erro",
        description: message,
        variant: "destructive",
      });
    },
  });
}

export function useUpdateAppointment() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => api.updateAppointment(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["appointments"] });
      queryClient.invalidateQueries({ queryKey: ["clients"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      queryClient.invalidateQueries({ queryKey: ["booked-slots"] });
      queryClient.invalidateQueries({ queryKey: ["detailed-metrics"] });
      queryClient.invalidateQueries({ queryKey: ["daily-metrics"] });
      queryClient.invalidateQueries({ queryKey: ["daily-billing"] });
      queryClient.invalidateQueries({ queryKey: ["monthly-metrics"] });
      queryClient.invalidateQueries({ queryKey: ["monthly-weekly-appointments"] });
      queryClient.invalidateQueries({ queryKey: ["daily-slots"] });
      queryClient.refetchQueries({ queryKey: ["daily-slots"] });
      toast({
        title: "Agendamento atualizado",
        description: "O agendamento foi atualizado com sucesso.",
      });
    },
    onError: (error: any) => {
      const isConflict = error?.status === 409 || error?.message?.includes("ocupado");
      const message = isConflict 
        ? "Este horário já está ocupado. Por favor, escolha outro horário."
        : "Não foi possível atualizar o agendamento.";
      toast({
        title: "Erro",
        description: message,
        variant: "destructive",
      });
    },
  });
}

export function useDeleteAppointment() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: api.deleteAppointment,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["appointments"] });
      queryClient.invalidateQueries({ queryKey: ["clients"] });
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] });
      queryClient.invalidateQueries({ queryKey: ["booked-slots"] });
      queryClient.invalidateQueries({ queryKey: ["detailed-metrics"] });
      queryClient.invalidateQueries({ queryKey: ["daily-metrics"] });
      queryClient.invalidateQueries({ queryKey: ["daily-billing"] });
      queryClient.invalidateQueries({ queryKey: ["monthly-metrics"] });
      queryClient.invalidateQueries({ queryKey: ["monthly-weekly-appointments"] });
      queryClient.invalidateQueries({ queryKey: ["daily-slots"] });
      toast({
        title: "Agendamento excluído",
        description: "O agendamento foi excluído com sucesso.",
      });
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Não foi possível excluir o agendamento.",
        variant: "destructive",
      });
    },
  });
}

export function useClients() {
  return useQuery({
    queryKey: ["clients"],
    queryFn: api.getClients,
  });
}

export function useDashboardStats() {
  return useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: api.getDashboardStats,
  });
}

export function useDetailedMetrics() {
  return useQuery({
    queryKey: ["detailed-metrics"],
    queryFn: api.getDetailedMetrics,
  });
}

export function useDailyMetrics(date: string | undefined) {
  return useQuery({
    queryKey: ["daily-metrics", date],
    queryFn: () => api.getDailyMetrics(date!),
    enabled: !!date,
  });
}

export function useDailyBilling(date?: string) {
  return useQuery({
    queryKey: ["daily-billing", date],
    queryFn: () => api.getDailyBilling(date),
  });
}

export function useMonthlyMetrics(year: number, month: number) {
  return useQuery({
    queryKey: ["monthly-metrics", year, month],
    queryFn: () => api.getMonthlyMetrics(year, month),
  });
}

export function useMonthlyWeeklyAppointments(year: number, month: number) {
  return useQuery({
    queryKey: ["monthly-weekly-appointments", year, month],
    queryFn: () => api.getMonthlyWeeklyAppointments(year, month),
  });
}

export function useAvailability() {
  return useQuery({
    queryKey: ["availability"],
    queryFn: api.getAvailability,
  });
}

export function useDailySlots(date: string | undefined) {
  return useQuery({
    queryKey: ["daily-slots", date],
    queryFn: () => api.getDailySlots(date!),
    enabled: !!date,
  });
}

export function useCreateAvailability() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: api.createAvailability,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["availability"] });
      toast({
        title: "Disponibilidade criada",
        description: "A disponibilidade foi criada com sucesso.",
      });
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Não foi possível criar a disponibilidade.",
        variant: "destructive",
      });
    },
  });
}

export function useUpdateAvailability() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => api.updateAvailability(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["availability"] });
      toast({
        title: "Disponibilidade atualizada",
        description: "A disponibilidade foi atualizada com sucesso.",
      });
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Não foi possível atualizar a disponibilidade.",
        variant: "destructive",
      });
    },
  });
}

export function useDeleteAvailability() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: api.deleteAvailability,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["availability"] });
      toast({
        title: "Disponibilidade excluída",
        description: "A disponibilidade foi excluída com sucesso.",
      });
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Não foi possível excluir a disponibilidade.",
        variant: "destructive",
      });
    },
  });
}

export function useBreaks() {
  return useQuery({
    queryKey: ["breaks"],
    queryFn: api.getBreaks,
  });
}

export function useCreateBreak() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: api.createBreak,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["breaks"] });
      toast({
        title: "Intervalo criado",
        description: "O intervalo foi criado com sucesso.",
      });
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Não foi possível criar o intervalo.",
        variant: "destructive",
      });
    },
  });
}

export function useDeleteBreak() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: api.deleteBreak,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["breaks"] });
      toast({
        title: "Intervalo excluído",
        description: "O intervalo foi excluído com sucesso.",
      });
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Não foi possível excluir o intervalo.",
        variant: "destructive",
      });
    },
  });
}

export function useBlockedDates() {
  return useQuery({
    queryKey: ["blocked-dates"],
    queryFn: api.getBlockedDates,
  });
}

export function useCreateBlockedDate() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: api.createBlockedDate,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["blocked-dates"] });
      toast({
        title: "Data bloqueada",
        description: "A data foi bloqueada com sucesso.",
      });
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Não foi possível bloquear a data.",
        variant: "destructive",
      });
    },
  });
}

export function useDeleteBlockedDate() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: api.deleteBlockedDate,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["blocked-dates"] });
      toast({
        title: "Data desbloqueada",
        description: "A data foi desbloqueada com sucesso.",
      });
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Não foi possível desbloquear a data.",
        variant: "destructive",
      });
    },
  });
}

export function useUser() {
  return useQuery({
    queryKey: ["user"],
    queryFn: api.getUser,
  });
}

export function useUpdateUser() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: api.updateUser,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["user"] });
      toast({
        title: "Perfil atualizado",
        description: "Seu perfil foi atualizado com sucesso.",
      });
    },
    onError: () => {
      toast({
        title: "Erro",
        description: "Não foi possível atualizar o perfil.",
        variant: "destructive",
      });
    },
  });
}
