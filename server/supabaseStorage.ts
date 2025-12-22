import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import type {
  User,
  UpsertUser,
  Service,
  InsertService,
  Appointment,
  InsertAppointment,
  Availability,
  InsertAvailability,
  Break,
  InsertBreak,
  BlockedDate,
  InsertBlockedDate,
  Client,
  InsertClient,
} from "@shared/schema";
import type { IStorage, DetailedMetrics, PublicUser } from "./storage";

let supabase: SupabaseClient | null = null;

function getSupabaseClient(): SupabaseClient {
  if (!supabase) {
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_ANON_KEY;
    
    if (!supabaseUrl || !supabaseKey) {
      throw new Error('SUPABASE_URL and SUPABASE_ANON_KEY are required');
    }
    
    supabase = createClient(supabaseUrl, supabaseKey);
  }
  return supabase;
}

function toSnakeCase(obj: Record<string, any>): Record<string, any> {
  const result: Record<string, any> = {};
  for (const key in obj) {
    const snakeKey = key.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
    result[snakeKey] = obj[key];
  }
  return result;
}

function toCamelCase(obj: Record<string, any>): Record<string, any> {
  const result: Record<string, any> = {};
  for (const key in obj) {
    const camelKey = key.replace(/_([a-z])/g, (_, letter) => letter.toUpperCase());
    result[camelKey] = obj[key];
  }
  return result;
}

function mapUser(data: any): PublicUser {
  return {
    id: data.id,
    email: data.email,
    emailVerified: data.email_verified ?? false,
    firstName: data.first_name,
    lastName: data.last_name,
    profileImageUrl: data.profile_image_url,
    businessName: data.business_name,
    phone: data.phone,
    location: data.location,
    autoApproval: data.auto_approval ?? false,
    whatsappReminders: data.whatsapp_reminders ?? true,
    lastSixMonthResetDate: data.last_six_month_reset_date ? new Date(data.last_six_month_reset_date) : null,
    createdAt: data.created_at ? new Date(data.created_at) : null,
    updatedAt: data.updated_at ? new Date(data.updated_at) : null,
  };
}

function mapService(data: any): Service {
  return {
    id: data.id,
    userId: data.user_id,
    name: data.name,
    description: data.description,
    price: data.price,
    duration: data.duration,
    image: data.image,
  };
}

function mapAppointment(data: any): Appointment {
  return {
    id: data.id,
    userId: data.user_id,
    serviceId: data.service_id,
    serviceIds: data.service_ids,
    clientName: data.client_name,
    clientPhone: data.client_phone,
    clientEmail: data.client_email,
    date: data.date,
    time: data.time,
    status: data.status,
    paymentStatus: data.payment_status,
    price: data.price,
    createdAt: data.created_at ? new Date(data.created_at) : null,
  };
}

function mapAvailability(data: any): Availability {
  return {
    id: data.id,
    userId: data.user_id,
    dayOfWeek: data.day_of_week,
    startTime: data.start_time,
    endTime: data.end_time,
    isActive: data.is_active,
  };
}

function mapBreak(data: any): Break {
  return {
    id: data.id,
    userId: data.user_id,
    name: data.name,
    startTime: data.start_time,
    endTime: data.end_time,
  };
}

function mapBlockedDate(data: any): BlockedDate {
  return {
    id: data.id,
    userId: data.user_id,
    date: data.date,
  };
}

function mapClient(data: any): Client {
  return {
    id: data.id,
    userId: data.user_id,
    name: data.name,
    phone: data.phone,
    email: data.email,
    totalVisits: data.total_visits,
    totalSpent: data.total_spent,
    lastVisit: data.last_visit ? new Date(data.last_visit) : null,
  };
}

export class SupabaseStorage implements IStorage {
  async getUser(id: string): Promise<PublicUser | undefined> {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('users')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error || !data) return undefined;
    return mapUser(data);
  }

  async upsertUser(userData: UpsertUser): Promise<PublicUser> {
    const snakeData = {
      id: userData.id,
      email: userData.email,
      first_name: userData.firstName,
      last_name: userData.lastName,
      profile_image_url: userData.profileImageUrl,
      business_name: userData.businessName,
      phone: userData.phone,
      location: userData.location,
      updated_at: new Date().toISOString(),
    };

    const { data, error } = await getSupabaseClient()
      .from('users')
      .upsert(snakeData, { onConflict: 'id' })
      .select()
      .single();
    
    if (error) throw error;
    return mapUser(data);
  }

  async updateUser(id: string, userData: Partial<User>): Promise<PublicUser | undefined> {
    const snakeData: Record<string, any> = { updated_at: new Date().toISOString() };
    if (userData.firstName !== undefined) snakeData.first_name = userData.firstName;
    if (userData.lastName !== undefined) snakeData.last_name = userData.lastName;
    if (userData.email !== undefined) snakeData.email = userData.email;
    if (userData.profileImageUrl !== undefined) snakeData.profile_image_url = userData.profileImageUrl;
    if (userData.phone !== undefined) snakeData.phone = userData.phone;
    if (userData.businessName !== undefined) snakeData.business_name = userData.businessName;
    if (userData.location !== undefined) snakeData.location = userData.location;
    if (userData.autoApproval !== undefined) snakeData.auto_approval = userData.autoApproval;
    if (userData.whatsappReminders !== undefined) snakeData.whatsapp_reminders = userData.whatsappReminders;
    if (userData.lastSixMonthResetDate !== undefined) snakeData.last_six_month_reset_date = userData.lastSixMonthResetDate;

    const { data, error } = await getSupabaseClient()
      .from('users')
      .update(snakeData)
      .eq('id', id)
      .select()
      .single();
    
    if (error) {
      console.error('Update user error:', error);
      return undefined;
    }
    if (!data) return undefined;
    return mapUser(data);
  }

  async getServices(userId: string): Promise<Service[]> {
    const { data, error } = await getSupabaseClient()
      .from('services')
      .select('*')
      .eq('user_id', userId);
    
    if (error || !data) return [];
    return data.map(mapService);
  }

  async getService(id: string): Promise<Service | undefined> {
    const { data, error } = await getSupabaseClient()
      .from('services')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error || !data) return undefined;
    return mapService(data);
  }

  async createService(userId: string, service: InsertService): Promise<Service> {
    const { data, error } = await getSupabaseClient()
      .from('services')
      .insert({
        user_id: userId,
        name: service.name,
        description: service.description,
        price: service.price,
        duration: service.duration,
        image: service.image,
      })
      .select()
      .single();
    
    if (error) throw error;
    return mapService(data);
  }

  async updateService(id: string, service: Partial<InsertService>): Promise<Service | undefined> {
    const snakeData: Record<string, any> = {};
    if (service.name !== undefined) snakeData.name = service.name;
    if (service.description !== undefined) snakeData.description = service.description;
    if (service.price !== undefined) snakeData.price = service.price;
    if (service.duration !== undefined) snakeData.duration = service.duration;
    if (service.image !== undefined) snakeData.image = service.image;

    const { data, error } = await getSupabaseClient()
      .from('services')
      .update(snakeData)
      .eq('id', id)
      .select()
      .single();
    
    if (error || !data) return undefined;
    return mapService(data);
  }

  async deleteService(id: string): Promise<void> {
    await getSupabaseClient().from('services').delete().eq('id', id);
  }

  async getAppointments(userId: string): Promise<Appointment[]> {
    const { data, error } = await getSupabaseClient()
      .from('appointments')
      .select('*')
      .eq('user_id', userId);
    
    if (error || !data) return [];
    return data.map(mapAppointment);
  }

  async getAppointment(id: string): Promise<Appointment | undefined> {
    const { data, error } = await getSupabaseClient()
      .from('appointments')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error || !data) return undefined;
    return mapAppointment(data);
  }

  async getBookedTimeSlots(userId: string, date: string): Promise<string[]> {
    const { data, error } = await getSupabaseClient()
      .from('appointments')
      .select('time')
      .eq('user_id', userId)
      .eq('date', date)
      .neq('status', 'cancelled');
    
    if (error || !data) return [];
    return data.map(apt => apt.time);
  }

  async isTimeSlotAvailable(userId: string, date: string, time: string, excludeAppointmentId?: string): Promise<boolean> {
    let query = getSupabaseClient()
      .from('appointments')
      .select('id')
      .eq('user_id', userId)
      .eq('date', date)
      .eq('time', time)
      .neq('status', 'cancelled');

    const { data, error } = await query;
    
    if (error) return false;
    
    if (excludeAppointmentId) {
      return data.filter(apt => apt.id !== excludeAppointmentId).length === 0;
    }
    
    return data.length === 0;
  }

  async createAppointment(userId: string, appointment: InsertAppointment): Promise<Appointment> {
    const insertData: any = {
      user_id: userId,
      service_id: appointment.serviceId,
      client_name: appointment.clientName,
      client_phone: appointment.clientPhone,
      client_email: appointment.clientEmail,
      date: appointment.date,
      time: appointment.time,
      status: appointment.status || 'pending',
      payment_status: appointment.paymentStatus || 'pending',
      price: appointment.price,
    };
    
    // Add service_ids if provided (will be ignored if column doesn't exist)
    if ((appointment as any).serviceIds) {
      insertData.service_ids = (appointment as any).serviceIds;
    }
    
    const { data, error } = await getSupabaseClient()
      .from('appointments')
      .insert(insertData)
      .select()
      .single();
    
    if (error) {
      // If service_ids column doesn't exist, retry without it
      if (error.message && error.message.includes('service_ids')) {
        delete insertData.service_ids;
        const { data: retryData, error: retryError } = await getSupabaseClient()
          .from('appointments')
          .insert(insertData)
          .select()
          .single();
        if (retryError) throw retryError;
        if (retryData) return mapAppointment(retryData);
      }
      throw error;
    }
    return mapAppointment(data);
  }

  async updateAppointment(id: string, appointment: Partial<InsertAppointment>): Promise<Appointment | undefined> {
    const snakeData: Record<string, any> = {};
    if (appointment.serviceId !== undefined) snakeData.service_id = appointment.serviceId;
    if ((appointment as any).serviceIds !== undefined) snakeData.service_ids = (appointment as any).serviceIds;
    if (appointment.clientName !== undefined) snakeData.client_name = appointment.clientName;
    if (appointment.clientPhone !== undefined) snakeData.client_phone = appointment.clientPhone;
    if (appointment.clientEmail !== undefined) snakeData.client_email = appointment.clientEmail;
    if (appointment.date !== undefined) snakeData.date = appointment.date;
    if (appointment.time !== undefined) snakeData.time = appointment.time;
    if (appointment.status !== undefined) snakeData.status = appointment.status;
    if (appointment.paymentStatus !== undefined) snakeData.payment_status = appointment.paymentStatus;
    if (appointment.price !== undefined) snakeData.price = appointment.price;

    const { data, error } = await getSupabaseClient()
      .from('appointments')
      .update(snakeData)
      .eq('id', id)
      .select()
      .single();
    
    if (error || !data) return undefined;
    return mapAppointment(data);
  }

  async deleteAppointment(id: string): Promise<void> {
    await getSupabaseClient().from('appointments').delete().eq('id', id);
  }

  async getAvailability(userId: string): Promise<Availability[]> {
    const { data, error } = await getSupabaseClient()
      .from('availability')
      .select('*')
      .eq('user_id', userId);
    
    if (error || !data) return [];
    return data.map(mapAvailability);
  }

  async createAvailability(userId: string, avail: InsertAvailability): Promise<Availability> {
    const { data, error } = await getSupabaseClient()
      .from('availability')
      .insert({
        user_id: userId,
        day_of_week: avail.dayOfWeek,
        start_time: avail.startTime,
        end_time: avail.endTime,
        is_active: avail.isActive ?? true,
      })
      .select()
      .single();
    
    if (error) throw error;
    return mapAvailability(data);
  }

  async updateAvailability(id: string, avail: Partial<InsertAvailability>): Promise<Availability | undefined> {
    const snakeData: Record<string, any> = {};
    if (avail.dayOfWeek !== undefined) snakeData.day_of_week = avail.dayOfWeek;
    if (avail.startTime !== undefined) snakeData.start_time = avail.startTime;
    if (avail.endTime !== undefined) snakeData.end_time = avail.endTime;
    if (avail.isActive !== undefined) snakeData.is_active = avail.isActive;

    const { data, error } = await getSupabaseClient()
      .from('availability')
      .update(snakeData)
      .eq('id', id)
      .select()
      .single();
    
    if (error || !data) return undefined;
    return mapAvailability(data);
  }

  async deleteAvailability(id: string): Promise<void> {
    await getSupabaseClient().from('availability').delete().eq('id', id);
  }

  async getBreaks(userId: string): Promise<Break[]> {
    const { data, error } = await getSupabaseClient()
      .from('breaks')
      .select('*')
      .eq('user_id', userId);
    
    if (error || !data) return [];
    return data.map(mapBreak);
  }

  async createBreak(userId: string, brk: InsertBreak): Promise<Break> {
    const { data, error } = await getSupabaseClient()
      .from('breaks')
      .insert({
        user_id: userId,
        name: brk.name,
        start_time: brk.startTime,
        end_time: brk.endTime,
      })
      .select()
      .single();
    
    if (error) throw error;
    return mapBreak(data);
  }

  async deleteBreak(id: string): Promise<void> {
    await getSupabaseClient().from('breaks').delete().eq('id', id);
  }

  async getBlockedDates(userId: string): Promise<BlockedDate[]> {
    const { data, error } = await getSupabaseClient()
      .from('blocked_dates')
      .select('*')
      .eq('user_id', userId);
    
    if (error || !data) return [];
    return data.map(mapBlockedDate);
  }

  async createBlockedDate(userId: string, blocked: InsertBlockedDate): Promise<BlockedDate> {
    const { data, error } = await getSupabaseClient()
      .from('blocked_dates')
      .insert({
        user_id: userId,
        date: blocked.date,
      })
      .select()
      .single();
    
    if (error) throw error;
    return mapBlockedDate(data);
  }

  async deleteBlockedDate(id: string): Promise<void> {
    await getSupabaseClient().from('blocked_dates').delete().eq('id', id);
  }

  async getClients(userId: string): Promise<Client[]> {
    const { data, error } = await getSupabaseClient()
      .from('clients')
      .select('*')
      .eq('user_id', userId);
    
    if (error || !data) return [];
    return data.map(mapClient);
  }

  async getClient(id: string): Promise<Client | undefined> {
    const { data, error } = await getSupabaseClient()
      .from('clients')
      .select('*')
      .eq('id', id)
      .single();
    
    if (error || !data) return undefined;
    return mapClient(data);
  }

  async createOrUpdateClient(userId: string, client: InsertClient): Promise<Client> {
    const { data: existing } = await getSupabaseClient()
      .from('clients')
      .select('*')
      .eq('user_id', userId)
      .eq('phone', client.phone)
      .single();

    if (existing) {
      const { data, error } = await getSupabaseClient()
        .from('clients')
        .update({ name: client.name, email: client.email })
        .eq('id', existing.id)
        .select()
        .single();
      
      if (error) throw error;
      return mapClient(data);
    }

    const { data, error } = await getSupabaseClient()
      .from('clients')
      .insert({
        user_id: userId,
        name: client.name,
        phone: client.phone,
        email: client.email,
        total_visits: 0,
        total_spent: 0,
      })
      .select()
      .single();
    
    if (error) throw error;
    return mapClient(data);
  }

  async updateClientStats(userId: string, phone: string, amount: number): Promise<void> {
    const { data: existing } = await getSupabaseClient()
      .from('clients')
      .select('*')
      .eq('user_id', userId)
      .eq('phone', phone)
      .single();

    if (existing) {
      await getSupabaseClient()
        .from('clients')
        .update({
          total_visits: existing.total_visits + 1,
          total_spent: existing.total_spent + amount,
          last_visit: new Date().toISOString(),
        })
        .eq('id', existing.id);
    }
  }

  async getDetailedMetrics(userId: string): Promise<DetailedMetrics> {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    const previousMonth = currentMonth === 0 ? 11 : currentMonth - 1;
    const previousMonthYear = currentMonth === 0 ? currentYear - 1 : currentYear;

    const [appointmentsRes, clientsRes, servicesRes] = await Promise.all([
      getSupabaseClient().from('appointments').select('*').eq('user_id', userId),
      getSupabaseClient().from('clients').select('*').eq('user_id', userId),
      getSupabaseClient().from('services').select('*').eq('user_id', userId),
    ]);

    const allAppointments = (appointmentsRes.data || []).map(mapAppointment);
    const allClients = (clientsRes.data || []).map(mapClient);
    const allServices = (servicesRes.data || []).map(mapService);

    const currentMonthAppointments = allAppointments.filter(apt => {
      const aptDate = new Date(apt.date);
      return aptDate.getMonth() === currentMonth && aptDate.getFullYear() === currentYear;
    });

    const previousMonthAppointments = allAppointments.filter(apt => {
      const aptDate = new Date(apt.date);
      return aptDate.getMonth() === previousMonth && aptDate.getFullYear() === previousMonthYear;
    });

    const currentMonthRevenue = currentMonthAppointments
      .filter(apt => apt.paymentStatus === 'paid')
      .reduce((sum, apt) => sum + apt.price, 0);

    const currentMonthPending = currentMonthAppointments
      .filter(apt => apt.paymentStatus === 'pending')
      .reduce((sum, apt) => sum + apt.price, 0);

    const previousMonthRevenue = previousMonthAppointments
      .filter(apt => apt.paymentStatus === 'paid')
      .reduce((sum, apt) => sum + apt.price, 0);

    const startOfCurrentMonth = new Date(currentYear, currentMonth, 1);
    
    const currentMonthClientPhones = new Set(
      currentMonthAppointments.map(apt => apt.clientPhone)
    );
    
    const previousAppointmentsClientPhones = new Set(
      allAppointments
        .filter(apt => new Date(apt.date) < startOfCurrentMonth)
        .map(apt => apt.clientPhone)
    );
    
    const newClientsThisMonth = Array.from(currentMonthClientPhones).filter(
      phone => !previousAppointmentsClientPhones.has(phone)
    ).length;

    const serviceAppointmentCounts: Record<string, { count: number; revenue: number }> = {};
    currentMonthAppointments.forEach(apt => {
      if (apt.serviceId) {
        if (!serviceAppointmentCounts[apt.serviceId]) {
          serviceAppointmentCounts[apt.serviceId] = { count: 0, revenue: 0 };
        }
        serviceAppointmentCounts[apt.serviceId].count++;
        if (apt.paymentStatus === 'paid') {
          serviceAppointmentCounts[apt.serviceId].revenue += apt.price;
        }
      }
    });

    const popularServices = Object.entries(serviceAppointmentCounts)
      .map(([serviceId, data]) => {
        const service = allServices.find(s => s.id === serviceId);
        return {
          name: service?.name || 'Serviço removido',
          count: data.count,
          revenue: data.revenue,
        };
      })
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    const weekDays = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
    const weeklyAppointments = weekDays.map((day, index) => ({
      day,
      count: currentMonthAppointments.filter(apt => new Date(apt.date).getDay() === index).length,
    }));

    const revenueByMonth: Array<{ month: string; revenue: number }> = [];
    const monthNames = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
    
    for (let i = 5; i >= 0; i--) {
      const targetMonth = new Date(currentYear, currentMonth - i, 1);
      const monthAppointments = allAppointments.filter(apt => {
        const aptDate = new Date(apt.date);
        return aptDate.getMonth() === targetMonth.getMonth() && aptDate.getFullYear() === targetMonth.getFullYear();
      });
      
      const monthRevenue = monthAppointments
        .filter(apt => apt.paymentStatus === 'paid')
        .reduce((sum, apt) => sum + apt.price, 0);
      
      revenueByMonth.push({
        month: monthNames[targetMonth.getMonth()],
        revenue: monthRevenue,
      });
    }

    return {
      currentMonth: {
        revenue: currentMonthRevenue,
        pendingPayments: currentMonthPending,
        totalAppointments: currentMonthAppointments.length,
        completedAppointments: currentMonthAppointments.filter(apt => apt.status === 'completed').length,
        cancelledAppointments: currentMonthAppointments.filter(apt => apt.status === 'cancelled').length,
        pendingAppointments: currentMonthAppointments.filter(apt => apt.status === 'pending').length,
      },
      previousMonth: {
        revenue: previousMonthRevenue,
        totalAppointments: previousMonthAppointments.length,
      },
      totalClients: allClients.length,
      newClientsThisMonth,
      popularServices,
      weeklyAppointments,
      revenueByMonth,
    };
  }

  async getDailySlots(userId: string, date: string): Promise<Array<{ time: string; status: string; id?: string }>> {
    const targetDate = new Date(date + 'T00:00:00');
    const dayOfWeek = targetDate.getDay();
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const isToday = date === today.toISOString().split('T')[0];

    const [availabilityRes, breaksRes, blockedRes, appointmentsRes, customSlotsRes] = await Promise.all([
      getSupabaseClient().from('availability').select('*').eq('user_id', userId).eq('day_of_week', dayOfWeek),
      getSupabaseClient().from('breaks').select('*').eq('user_id', userId),
      getSupabaseClient().from('blocked_dates').select('*').eq('user_id', userId).eq('date', date),
      getSupabaseClient().from('appointments').select('*').eq('user_id', userId).eq('date', date),
      getSupabaseClient().from('custom_daily_slots').select('*').eq('user_id', userId).eq('date', date)
    ]);

    const availability = availabilityRes.data?.[0];
    const breaks = breaksRes.data || [];
    const isBlocked = (blockedRes.data?.length || 0) > 0;
    const allAppointments = appointmentsRes.data || [];
    const customSlots = customSlotsRes.data || [];
    
    // Filtrar agendamentos: se ainda não passou, excluir cancelados; se passou, manter todos
    const bookedAppointments = allAppointments.filter((apt: any) => {
      if (apt.status === 'cancelled') {
        // Se é hoje, verificar se já passou
        if (isToday) {
          const [aptH, aptM] = apt.time.split(':').map(Number);
          const aptTime = new Date(now.getFullYear(), now.getMonth(), now.getDate(), aptH, aptM);
          // Se ainda não passou, não considerar como ocupado
          return aptTime <= now;
        }
        // Se não é hoje e está cancelado, não considerar como ocupado
        return false;
      }
      // Se não está cancelado, sempre considerar como ocupado
      return true;
    });

    if (isBlocked) {
      return [];
    }

    const slots: Array<{ time: string; status: string; id?: string }> = [];
    const slotDuration = 30;

    // Add slots from availability schedule
    if (availability && availability.is_active) {
      const [startH, startM] = availability.start_time.split(':').map(Number);
      const [endH, endM] = availability.end_time.split(':').map(Number);
      const startMinutes = startH * 60 + startM;
      const endMinutes = endH * 60 + endM;

      for (let mins = startMinutes; mins < endMinutes; mins += slotDuration) {
        const h = Math.floor(mins / 60).toString().padStart(2, '0');
        const m = (mins % 60).toString().padStart(2, '0');
        const timeStr = `${h}:${m}`;

        let status = 'Livre';

        const isBooked = bookedAppointments.some((apt: any) => apt.time === timeStr);
        if (isBooked) {
          status = 'Ocupado';
        }

        const isBreak = breaks.some((brk: any) => {
          const [bStartH, bStartM] = brk.start_time.split(':').map(Number);
          const [bEndH, bEndM] = brk.end_time.split(':').map(Number);
          const bStart = bStartH * 60 + bStartM;
          const bEnd = bEndH * 60 + bEndM;
          return mins >= bStart && mins < bEnd;
        });
        if (isBreak) {
          status = 'Intervalo';
        }

        slots.push({ time: timeStr, status });
      }
    }

    // Add custom slots that are not already in the list
    for (const customSlot of customSlots) {
      const existingIndex = slots.findIndex(s => s.time === customSlot.time);
      if (existingIndex >= 0) {
        // If custom slot status is "Removido", remove the slot from display
        if (customSlot.status === 'Removido') {
          slots.splice(existingIndex, 1);
        } else {
          // Update status if custom slot exists
          slots[existingIndex].status = customSlot.status;
          slots[existingIndex].id = customSlot.id;
        }
      } else {
        // Only add custom slots that are not marked as "Removido"
        if (customSlot.status !== 'Removido') {
          slots.push({ time: customSlot.time, status: customSlot.status, id: customSlot.id });
        }
      }
    }

    // Sort by time
    slots.sort((a, b) => a.time.localeCompare(b.time));

    return slots;
  }

  async createCustomDailySlot(userId: string, date: string, time: string, status: string): Promise<{ id: string; time: string; status: string }> {
    const { data, error } = await getSupabaseClient()
      .from('custom_daily_slots')
      .insert({
        user_id: userId,
        date,
        time,
        status
      })
      .select()
      .single();
    
    if (error) throw error;
    return { id: data.id, time: data.time, status: data.status };
  }

  async updateCustomDailySlot(id: string, status?: string, time?: string): Promise<{ id: string; time: string; status: string } | undefined> {
    const updates: Record<string, string> = {};
    if (status) updates.status = status;
    if (time) updates.time = time;
    
    if (Object.keys(updates).length === 0) return undefined;
    
    const { data, error } = await getSupabaseClient()
      .from('custom_daily_slots')
      .update(updates)
      .eq('id', id)
      .select()
      .single();
    
    if (error || !data) return undefined;
    return { id: data.id, time: data.time, status: data.status };
  }

  async deleteCustomDailySlot(id: string): Promise<void> {
    await getSupabaseClient().from('custom_daily_slots').delete().eq('id', id);
  }

  async deleteCustomDailySlotByTime(userId: string, date: string, time: string): Promise<void> {
    await getSupabaseClient()
      .from('custom_daily_slots')
      .delete()
      .eq('user_id', userId)
      .eq('date', date)
      .eq('time', time);
  }

  async getAllCustomDailySlots(userId: string): Promise<Array<{ id: string; time: string; status: string; date: string }>> {
    const { data, error } = await getSupabaseClient()
      .from('custom_daily_slots')
      .select('*')
      .eq('user_id', userId);
    
    if (error || !data) return [];
    return data.map((slot: any) => ({
      id: slot.id,
      time: slot.time,
      status: slot.status,
      date: slot.date
    }));
  }

  async getDailyMetrics(userId: string, date: string): Promise<{
    date: string;
    revenue: number;
    pendingPayments: number;
    totalAppointments: number;
    completedAppointments: number;
    cancelledAppointments: number;
    pendingAppointments: number;
    appointments: Array<{
      id: string;
      clientName: string;
      time: string;
      serviceName: string;
      status: string;
      paymentStatus: string;
      price: number;
    }>;
  }> {
    const [appointmentsRes, servicesRes] = await Promise.all([
      getSupabaseClient().from('appointments').select('*').eq('user_id', userId).eq('date', date),
      getSupabaseClient().from('services').select('*').eq('user_id', userId),
    ]);

    const dayAppointments = (appointmentsRes.data || []).map(mapAppointment);
    const allServices = (servicesRes.data || []).map(mapService);

    const revenue = dayAppointments
      .filter(apt => apt.paymentStatus === 'paid')
      .reduce((sum, apt) => sum + apt.price, 0);

    const pendingPayments = dayAppointments
      .filter(apt => apt.paymentStatus === 'pending')
      .reduce((sum, apt) => sum + apt.price, 0);

    const appointments = dayAppointments.map(apt => {
      const service = allServices.find(s => s.id === apt.serviceId);
      return {
        id: apt.id,
        clientName: apt.clientName,
        time: apt.time,
        serviceName: service?.name || 'Serviço removido',
        status: apt.status,
        paymentStatus: apt.paymentStatus,
        price: apt.price,
      };
    }).sort((a, b) => a.time.localeCompare(b.time));

    return {
      date,
      revenue,
      pendingPayments,
      totalAppointments: dayAppointments.length,
      completedAppointments: dayAppointments.filter(apt => apt.status === 'completed').length,
      cancelledAppointments: dayAppointments.filter(apt => apt.status === 'cancelled').length,
      pendingAppointments: dayAppointments.filter(apt => apt.status === 'pending').length,
      appointments,
    };
  }

  async getMonthlyMetrics(userId: string, year: number, month: number): Promise<{ revenue: number; pendingPayments: number; totalAppointments: number; completedAppointments: number; pendingAppointments: number; cancelledAppointments: number; totalClients: number; month: string }> {
    const [appointmentsRes, servicesRes] = await Promise.all([
      getSupabaseClient().from('appointments').select('*').eq('user_id', userId),
      getSupabaseClient().from('services').select('*').eq('user_id', userId)
    ]);

    const allAppointments = (appointmentsRes.data || []).map(mapAppointment);
    const monthAppointments = allAppointments.filter(apt => {
      const aptDate = new Date(apt.date);
      return aptDate.getMonth() === month && aptDate.getFullYear() === year;
    });

    const revenue = monthAppointments
      .filter(apt => apt.paymentStatus === 'paid')
      .reduce((sum, apt) => sum + apt.price, 0);

    const pendingPayments = monthAppointments
      .filter(apt => apt.paymentStatus === 'pending')
      .reduce((sum, apt) => sum + apt.price, 0);

    const uniqueClients = new Set(monthAppointments.map(apt => apt.clientName));
    const completedAppointments = monthAppointments.filter(apt => apt.paymentStatus === 'paid' && apt.status !== 'cancelled').length;
    const pendingAppointments = monthAppointments.filter(apt => apt.paymentStatus === 'pending' && apt.status !== 'cancelled').length;
    const cancelledAppointments = monthAppointments.filter(apt => apt.status === 'cancelled').length;

    const monthName = new Date(year, month).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });

    return {
      revenue,
      pendingPayments,
      totalAppointments: monthAppointments.length,
      completedAppointments,
      pendingAppointments,
      cancelledAppointments,
      totalClients: uniqueClients.size,
      month: monthName,
    };
  }

  async getMonthlyWeeklyAppointments(userId: string, year: number, month: number): Promise<Array<{ day: string; count: number }>> {
    const { data, error } = await getSupabaseClient()
      .from('appointments')
      .select('*')
      .eq('user_id', userId);

    if (error || !data) return [];

    const allAppointments = data.map(mapAppointment);
    const monthAppointments = allAppointments.filter(apt => {
      const aptDate = new Date(apt.date);
      return aptDate.getMonth() === month && aptDate.getFullYear() === year;
    });

    const weekDays = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
    return weekDays.map((day, index) => ({
      day,
      count: monthAppointments.filter(apt => new Date(apt.date).getDay() === index).length,
    }));
  }

  async getDailyBilling(userId: string, dateString?: string): Promise<{ 
    dailyRevenue: number; 
    monthlyRevenue: number;
    pendingPaymentsValue: number;
    totalClients: number;
    completedCount: number;
    pendingCount: number;
    cancelledCount: number;
    appointments: Array<{ id: string; clientName: string; time: string; serviceName: string; status: string; paymentStatus: string; price: number; date: string }> 
  }> {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const todayString = dateString || today.toISOString().split('T')[0];
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const [appointmentsRes, servicesRes] = await Promise.all([
      getSupabaseClient().from('appointments').select('*').eq('user_id', userId),
      getSupabaseClient().from('services').select('*').eq('user_id', userId)
    ]);

    const allAppointments = (appointmentsRes.data || []).map(mapAppointment);
    const allServices = (servicesRes.data || []).map(mapService);

    const todayAppointments = allAppointments.filter(apt => apt.date === todayString);
    const monthAppointments = allAppointments.filter(apt => {
      const aptDate = new Date(apt.date);
      return aptDate.getMonth() === currentMonth && aptDate.getFullYear() === currentYear;
    });

    const dailyRevenue = todayAppointments
      .filter(apt => apt.paymentStatus === 'paid')
      .reduce((sum, apt) => sum + apt.price, 0);
    const monthlyRevenue = monthAppointments
      .filter(apt => apt.paymentStatus === 'paid')
      .reduce((sum, apt) => sum + apt.price, 0);
    
    const pendingPaymentsValue = monthAppointments
      .filter(apt => apt.paymentStatus === 'pending')
      .reduce((sum, apt) => sum + apt.price, 0);

    // Contar clientes únicos de hoje
    const uniqueClients = new Set(todayAppointments.map(apt => apt.clientName));
    const totalClients = uniqueClients.size;

    // Contar status dos agendamentos de hoje - baseado em paymentStatus e status
    const completedCount = todayAppointments.filter(apt => apt.paymentStatus === 'paid' && apt.status !== 'cancelled').length;
    const pendingCount = todayAppointments.filter(apt => apt.paymentStatus === 'pending' && apt.status !== 'cancelled').length;
    const cancelledCount = todayAppointments.filter(apt => apt.status === 'cancelled').length;

    const appointmentsWithService = todayAppointments.map(apt => {
      const service = allServices.find(s => s.id === apt.serviceId);
      return {
        id: apt.id,
        clientName: apt.clientName,
        time: apt.time,
        serviceName: service?.name || 'Serviço removido',
        status: apt.status,
        paymentStatus: apt.paymentStatus,
        price: apt.price,
        date: apt.date,
      };
    }).sort((a, b) => a.time.localeCompare(b.time));

    return {
      dailyRevenue,
      monthlyRevenue,
      pendingPaymentsValue,
      totalClients,
      completedCount,
      pendingCount,
      cancelledCount,
      appointments: appointmentsWithService,
    };
  }
}

export const supabaseStorage = new SupabaseStorage();
