import {
  type User,
  type UpsertUser,
  type Service,
  type InsertService,
  type Appointment,
  type InsertAppointment,
  type Availability,
  type InsertAvailability,
  type Break,
  type InsertBreak,
  type BlockedDate,
  type InsertBlockedDate,
  type Client,
  type InsertClient,
  users,
  services,
  appointments,
  availability,
  breaks,
  blockedDates,
  clients,
  customDailySlots,
} from "@shared/schema";
import { db } from "./db";
import { eq, and, sql } from "drizzle-orm";
import { SupabaseStorage } from "./supabaseStorage";

export type PublicUser = Omit<User, 'passwordHash'>;

export interface IStorage {
  getUser(id: string): Promise<PublicUser | undefined>;
  upsertUser(user: UpsertUser): Promise<PublicUser>;
  updateUser(id: string, data: Partial<User>): Promise<PublicUser | undefined>;

  getServices(userId: string): Promise<Service[]>;
  getService(id: string): Promise<Service | undefined>;
  createService(userId: string, service: InsertService): Promise<Service>;
  updateService(id: string, service: Partial<InsertService>): Promise<Service | undefined>;
  deleteService(id: string): Promise<void>;

  getAppointments(userId: string): Promise<Appointment[]>;
  getAppointment(id: string): Promise<Appointment | undefined>;
  getBookedTimeSlots(userId: string, date: string): Promise<string[]>;
  isTimeSlotAvailable(userId: string, date: string, time: string, excludeAppointmentId?: string): Promise<boolean>;
  createAppointment(userId: string, appointment: InsertAppointment): Promise<Appointment>;
  updateAppointment(id: string, appointment: Partial<InsertAppointment>): Promise<Appointment | undefined>;
  deleteAppointment(id: string): Promise<void>;

  getAvailability(userId: string): Promise<Availability[]>;
  createAvailability(userId: string, avail: InsertAvailability): Promise<Availability>;
  updateAvailability(id: string, avail: Partial<InsertAvailability>): Promise<Availability | undefined>;
  deleteAvailability(id: string): Promise<void>;

  getBreaks(userId: string): Promise<Break[]>;
  createBreak(userId: string, brk: InsertBreak): Promise<Break>;
  deleteBreak(id: string): Promise<void>;

  getBlockedDates(userId: string): Promise<BlockedDate[]>;
  createBlockedDate(userId: string, blocked: InsertBlockedDate): Promise<BlockedDate>;
  deleteBlockedDate(id: string): Promise<void>;

  getClients(userId: string): Promise<Client[]>;
  getClient(id: string): Promise<Client | undefined>;
  createOrUpdateClient(userId: string, client: InsertClient): Promise<Client>;
  updateClientStats(userId: string, phone: string, amount: number): Promise<void>;
  
  getDetailedMetrics(userId: string): Promise<DetailedMetrics>;
  getDailyMetrics(userId: string, date: string): Promise<DailyMetrics>;
  getMonthlyMetrics(userId: string, year: number, month: number): Promise<{ revenue: number; pendingPayments: number; totalAppointments: number; completedAppointments: number; pendingAppointments: number; cancelledAppointments: number; totalClients: number; month: string }>;
  getMonthlyWeeklyAppointments(userId: string, year: number, month: number): Promise<Array<{ day: string; count: number }>>;
  getDailyBilling(userId: string, dateString?: string): Promise<{ dailyRevenue: number; monthlyRevenue: number; pendingPaymentsValue: number; totalClients: number; completedCount: number; pendingCount: number; cancelledCount: number; appointments: Array<{ id: string; clientName: string; time: string; serviceName: string; status: string; paymentStatus: string; price: number; date: string }> }>;
  getDailySlots(userId: string, date: string): Promise<Array<{ time: string; status: string; id?: string }>>;
  getAllCustomDailySlots(userId: string): Promise<Array<{ id: string; time: string; status: string; date: string }>>;
  createCustomDailySlot(userId: string, date: string, time: string, status: string): Promise<{ id: string; time: string; status: string }>;
  updateCustomDailySlot(id: string, status?: string, time?: string): Promise<{ id: string; time: string; status: string } | undefined>;
  deleteCustomDailySlot(id: string): Promise<void>;
  deleteCustomDailySlotByTime(userId: string, date: string, time: string): Promise<void>;
}

export interface DetailedMetrics {
  currentMonth: {
    revenue: number;
    pendingPayments: number;
    totalAppointments: number;
    completedAppointments: number;
    cancelledAppointments: number;
    pendingAppointments: number;
  };
  previousMonth: {
    revenue: number;
    totalAppointments: number;
  };
  totalClients: number;
  newClientsThisMonth: number;
  popularServices: Array<{ name: string; count: number; revenue: number }>;
  weeklyAppointments: Array<{ day: string; count: number }>;
  revenueByMonth: Array<{ month: string; revenue: number }>;
}

export interface DailyMetrics {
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
}

export class DatabaseStorage implements IStorage {
  async getUser(id: string): Promise<PublicUser | undefined> {
    const [user] = await db.select({
      id: users.id,
      email: users.email,
      emailVerified: users.emailVerified,
      firstName: users.firstName,
      lastName: users.lastName,
      profileImageUrl: users.profileImageUrl,
      businessName: users.businessName,
      phone: users.phone,
      location: users.location,
      autoApproval: users.autoApproval,
      whatsappReminders: users.whatsappReminders,
      lastSixMonthResetDate: users.lastSixMonthResetDate,
      createdAt: users.createdAt,
      updatedAt: users.updatedAt,
    }).from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async upsertUser(userData: UpsertUser): Promise<PublicUser> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning({
        id: users.id,
        email: users.email,
        emailVerified: users.emailVerified,
        firstName: users.firstName,
        lastName: users.lastName,
        profileImageUrl: users.profileImageUrl,
        businessName: users.businessName,
        phone: users.phone,
        location: users.location,
        autoApproval: users.autoApproval,
        whatsappReminders: users.whatsappReminders,
        lastSixMonthResetDate: users.lastSixMonthResetDate,
        createdAt: users.createdAt,
        updatedAt: users.updatedAt,
      });
    return user;
  }

  async updateUser(id: string, data: Partial<User>): Promise<PublicUser | undefined> {
    console.log(`Updating user ${id} with data:`, data);
    
    // Mapeamento explícito para garantir que as colunas corretas sejam usadas
    const updatePayload: any = {};
    if (data.businessName !== undefined) updatePayload.businessName = data.businessName;
    if (data.location !== undefined) updatePayload.location = data.location;
    if (data.autoApproval !== undefined) updatePayload.autoApproval = Boolean(data.autoApproval);
    if (data.phone !== undefined) updatePayload.phone = data.phone;
    if (data.whatsappReminders !== undefined) updatePayload.whatsappReminders = Boolean(data.whatsappReminders);

    try {
      // Usando o Drizzle para atualizar e retornar os dados
      const [user] = await db.update(users)
        .set({ ...updatePayload, updatedAt: new Date() })
        .where(eq(users.id, id))
        .returning();
      
      if (!user) {
        console.error(`User ${id} not found during update`);
        return undefined;
      }

      return {
        id: user.id,
        email: user.email,
        emailVerified: user.emailVerified,
        firstName: user.firstName,
        lastName: user.lastName,
        profileImageUrl: user.profileImageUrl,
        businessName: user.businessName,
        phone: user.phone,
        location: user.location,
        autoApproval: user.autoApproval,
        whatsappReminders: user.whatsappReminders,
        lastSixMonthResetDate: user.lastSixMonthResetDate,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
      };
    } catch (dbError: any) {
      console.error("Database update error detail:", dbError);
      
      // FORÇAR fallback de SQL bruto para resolver o erro PGRST204/Schema Cache
      console.log("Forcing raw SQL fallback to bypass Supabase schema cache issue...");
      const setParts = [];
      
      if (data.businessName !== undefined) {
        setParts.push(`business_name = '${String(data.businessName).replace(/'/g, "''")}'`);
      }
      if (data.location !== undefined) {
        setParts.push(`location = '${String(data.location).replace(/'/g, "''")}'`);
      }
      if (data.autoApproval !== undefined) {
        setParts.push(`auto_approval = ${Boolean(data.autoApproval)}`);
      }
      if (data.phone !== undefined) {
        setParts.push(`phone = '${String(data.phone).replace(/'/g, "''")}'`);
      }
      if (data.whatsappReminders !== undefined) {
        setParts.push(`whatsapp_reminders = ${Boolean(data.whatsappReminders)}`);
      }

      if (setParts.length > 0) {
        setParts.push(`updated_at = NOW()`);
        const sqlQuery = `UPDATE users SET ${setParts.join(", ")} WHERE id = '${id}'`;
        console.log("Executing emergency SQL:", sqlQuery);
        await db.execute(sql.raw(sqlQuery));
        return await this.getUser(id);
      }
      
      throw dbError;
    }
  }

  async getServices(userId: string): Promise<Service[]> {
    return await db.select().from(services).where(eq(services.userId, userId));
  }

  async getService(id: string): Promise<Service | undefined> {
    const [service] = await db.select().from(services).where(eq(services.id, id));
    return service || undefined;
  }

  async createService(userId: string, service: InsertService): Promise<Service> {
    const [newService] = await db.insert(services).values({ ...service, userId }).returning();
    return newService;
  }

  async updateService(id: string, service: Partial<InsertService>): Promise<Service | undefined> {
    const [updated] = await db.update(services).set(service).where(eq(services.id, id)).returning();
    return updated || undefined;
  }

  async deleteService(id: string): Promise<void> {
    await db.delete(services).where(eq(services.id, id));
  }

  async getAppointments(userId: string): Promise<Appointment[]> {
    return await db.select().from(appointments).where(eq(appointments.userId, userId));
  }

  async getAppointment(id: string): Promise<Appointment | undefined> {
    const [appointment] = await db.select().from(appointments).where(eq(appointments.id, id));
    return appointment || undefined;
  }

  async getBookedTimeSlots(userId: string, date: string): Promise<string[]> {
    const bookedAppointments = await db.select({ time: appointments.time })
      .from(appointments)
      .where(
        and(
          eq(appointments.userId, userId),
          eq(appointments.date, date),
          sql`${appointments.status} != 'cancelled'`
        )
      );
    return bookedAppointments.map(apt => apt.time);
  }

  async isTimeSlotAvailable(userId: string, date: string, time: string, excludeAppointmentId?: string): Promise<boolean> {
    const conditions = [
      eq(appointments.userId, userId),
      eq(appointments.date, date),
      eq(appointments.time, time),
      sql`${appointments.status} != 'cancelled'`
    ];

    const existingAppointments = await db.select()
      .from(appointments)
      .where(and(...conditions));

    if (excludeAppointmentId) {
      return existingAppointments.filter(apt => apt.id !== excludeAppointmentId).length === 0;
    }

    return existingAppointments.length === 0;
  }

  async createAppointment(userId: string, appointment: InsertAppointment): Promise<Appointment> {
    const date = typeof appointment.date === 'string' ? appointment.date : appointment.date.toISOString().split('T')[0];
    const [newAppointment] = await db.insert(appointments).values({ ...appointment, userId, date }).returning();
    return newAppointment;
  }

  async updateAppointment(id: string, appointment: Partial<InsertAppointment>): Promise<Appointment | undefined> {
    const updateData: any = { ...appointment };
    if (appointment.date && typeof appointment.date !== 'string') {
      updateData.date = appointment.date.toISOString().split('T')[0];
    }
    const [updated] = await db.update(appointments).set(updateData).where(eq(appointments.id, id)).returning();
    return updated || undefined;
  }

  async deleteAppointment(id: string): Promise<void> {
    await db.delete(appointments).where(eq(appointments.id, id));
  }

  async getAvailability(userId: string): Promise<Availability[]> {
    return await db.select().from(availability).where(eq(availability.userId, userId));
  }

  async createAvailability(userId: string, avail: InsertAvailability): Promise<Availability> {
    const [newAvail] = await db.insert(availability).values({ ...avail, userId }).returning();
    return newAvail;
  }

  async updateAvailability(id: string, avail: Partial<InsertAvailability>): Promise<Availability | undefined> {
    const [updated] = await db.update(availability).set(avail).where(eq(availability.id, id)).returning();
    return updated || undefined;
  }

  async deleteAvailability(id: string): Promise<void> {
    await db.delete(availability).where(eq(availability.id, id));
  }

  async getBreaks(userId: string): Promise<Break[]> {
    return await db.select().from(breaks).where(eq(breaks.userId, userId));
  }

  async createBreak(userId: string, brk: InsertBreak): Promise<Break> {
    const [newBreak] = await db.insert(breaks).values({ ...brk, userId }).returning();
    return newBreak;
  }

  async deleteBreak(id: string): Promise<void> {
    await db.delete(breaks).where(eq(breaks.id, id));
  }

  async getBlockedDates(userId: string): Promise<BlockedDate[]> {
    return await db.select().from(blockedDates).where(eq(blockedDates.userId, userId));
  }

  async createBlockedDate(userId: string, blocked: InsertBlockedDate): Promise<BlockedDate> {
    const [newBlocked] = await db.insert(blockedDates).values({ ...blocked, userId }).returning();
    return newBlocked;
  }

  async deleteBlockedDate(id: string): Promise<void> {
    await db.delete(blockedDates).where(eq(blockedDates.id, id));
  }

  async getClients(userId: string): Promise<Client[]> {
    return await db.select().from(clients).where(eq(clients.userId, userId));
  }

  async getClient(id: string): Promise<Client | undefined> {
    const [client] = await db.select().from(clients).where(eq(clients.id, id));
    return client || undefined;
  }

  async createOrUpdateClient(userId: string, client: InsertClient): Promise<Client> {
    const existing = await db.select().from(clients).where(
      and(eq(clients.userId, userId), eq(clients.phone, client.phone))
    );

    if (existing.length > 0) {
      const [updated] = await db.update(clients)
        .set({ name: client.name, email: client.email })
        .where(eq(clients.id, existing[0].id))
        .returning();
      return updated;
    }

    const [newClient] = await db.insert(clients).values({ ...client, userId }).returning();
    return newClient;
  }

  async updateClientStats(userId: string, phone: string, amount: number): Promise<void> {
    await db.update(clients)
      .set({
        totalVisits: sql`${clients.totalVisits} + 1`,
        totalSpent: sql`${clients.totalSpent} + ${amount}`,
        lastVisit: new Date(),
      })
      .where(and(eq(clients.userId, userId), eq(clients.phone, phone)));
  }

  async getDetailedMetrics(userId: string): Promise<DetailedMetrics> {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();
    const previousMonth = currentMonth === 0 ? 11 : currentMonth - 1;
    const previousMonthYear = currentMonth === 0 ? currentYear - 1 : currentYear;

    const allAppointments = await db.select().from(appointments).where(eq(appointments.userId, userId));
    const allClients = await db.select().from(clients).where(eq(clients.userId, userId));
    const allServices = await db.select().from(services).where(eq(services.userId, userId));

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

    // Count new clients: clients whose first appointment was this month
    // Only consider appointments BEFORE the current month (not future appointments)
    const startOfCurrentMonth = new Date(currentYear, currentMonth, 1);
    
    const currentMonthClientPhones = new Set(
      currentMonthAppointments.map(apt => apt.clientPhone)
    );
    
    const previousAppointmentsClientPhones = new Set(
      allAppointments
        .filter(apt => {
          const aptDate = new Date(apt.date);
          // Only include appointments from BEFORE the current month
          return aptDate < startOfCurrentMonth;
        })
        .map(apt => apt.clientPhone)
    );
    
    // New clients are those in current month who had no appointments before this month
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

    let appointmentsInSixMonths = allAppointments;
    try {
      const user = await db.select().from(users).where(eq(users.id, userId)).then(r => r[0]);
      const resetDate = user?.lastSixMonthResetDate ? new Date(user.lastSixMonthResetDate) : new Date();
      
      appointmentsInSixMonths = allAppointments.filter(apt => {
        const aptDate = new Date(apt.date);
        return aptDate >= resetDate;
      });

      const sixMonthsAgo = new Date();
      sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
      if (resetDate < sixMonthsAgo) {
        await db.update(users).set({ lastSixMonthResetDate: new Date() }).where(eq(users.id, userId));
      }
    } catch (error) {
      console.warn('Could not apply 6-month reset logic:', error);
      appointmentsInSixMonths = allAppointments;
    }

    const revenueByMonth: Array<{ month: string; revenue: number }> = [];
    const monthNames = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];
    
    for (let i = 5; i >= 0; i--) {
      const targetMonth = new Date(currentYear, currentMonth - i, 1);
      const monthAppointments = appointmentsInSixMonths.filter(apt => {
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
        completedAppointments: currentMonthAppointments.filter(apt => apt.paymentStatus === 'paid' && apt.status !== 'cancelled').length,
        cancelledAppointments: currentMonthAppointments.filter(apt => apt.status === 'cancelled').length,
        pendingAppointments: currentMonthAppointments.filter(apt => apt.paymentStatus === 'pending' && apt.status !== 'cancelled').length,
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

    const [availabilityRecords, breakRecords, blockedRecords, bookedAppointments, customSlotsRecords] = await Promise.all([
      db.select().from(availability).where(and(eq(availability.userId, userId), eq(availability.dayOfWeek, dayOfWeek))),
      db.select().from(breaks).where(eq(breaks.userId, userId)),
      db.select().from(blockedDates).where(and(eq(blockedDates.userId, userId), eq(blockedDates.date, date))),
      db.select().from(appointments).where(
        and(
          eq(appointments.userId, userId),
          eq(appointments.date, date),
          sql`${appointments.status} != 'cancelled'`
        )
      ),
      db.select().from(customDailySlots).where(and(eq(customDailySlots.userId, userId), eq(customDailySlots.date, date)))
    ]);

    const availabilityRecord = availabilityRecords[0];
    const isBlocked = blockedRecords.length > 0;

    if (isBlocked) {
      return [];
    }

    const slots: Array<{ time: string; status: string; id?: string }> = [];
    const slotDuration = 30;

    if (availabilityRecord && availabilityRecord.isActive) {
      const [startH, startM] = availabilityRecord.startTime.split(':').map(Number);
      const [endH, endM] = availabilityRecord.endTime.split(':').map(Number);
      const startMinutes = startH * 60 + startM;
      const endMinutes = endH * 60 + endM;

      for (let mins = startMinutes; mins < endMinutes; mins += slotDuration) {
        const h = Math.floor(mins / 60).toString().padStart(2, '0');
        const m = (mins % 60).toString().padStart(2, '0');
        const timeStr = `${h}:${m}`;

        let status = 'Livre';

        const isBooked = bookedAppointments.some(apt => apt.time === timeStr);
        if (isBooked) {
          status = 'Ocupado';
        }

        const isBreak = breakRecords.some(brk => {
          const [bStartH, bStartM] = brk.startTime.split(':').map(Number);
          const [bEndH, bEndM] = brk.endTime.split(':').map(Number);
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

    for (const customSlot of customSlotsRecords) {
      const existingIndex = slots.findIndex(s => s.time === customSlot.time);
      if (existingIndex >= 0) {
        // If custom slot status is "Removido", remove the slot from display
        if (customSlot.status === 'Removido') {
          slots.splice(existingIndex, 1);
        } else {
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

    slots.sort((a, b) => a.time.localeCompare(b.time));
    return slots;
  }

  async createCustomDailySlot(userId: string, date: string, time: string, status: string): Promise<{ id: string; time: string; status: string }> {
    const [slot] = await db.insert(customDailySlots).values({
      userId,
      date,
      time,
      status
    }).returning();
    return { id: slot.id, time: slot.time, status: slot.status };
  }

  async updateCustomDailySlot(id: string, status?: string, time?: string): Promise<{ id: string; time: string; status: string } | undefined> {
    const updates: any = {};
    if (status) updates.status = status;
    if (time) updates.time = time;
    
    if (Object.keys(updates).length === 0) return undefined;
    
    const [slot] = await db.update(customDailySlots).set(updates).where(eq(customDailySlots.id, id)).returning();
    if (!slot) return undefined;
    return { id: slot.id, time: slot.time, status: slot.status };
  }

  async deleteCustomDailySlot(id: string): Promise<void> {
    await db.delete(customDailySlots).where(eq(customDailySlots.id, id));
  }

  async deleteCustomDailySlotByTime(userId: string, date: string, time: string): Promise<void> {
    await db.delete(customDailySlots).where(
      and(
        eq(customDailySlots.userId, userId),
        eq(customDailySlots.date, date),
        eq(customDailySlots.time, time)
      )
    );
  }

  async getAllCustomDailySlots(userId: string): Promise<Array<{ id: string; time: string; status: string; date: string }>> {
    const slots = await db.select().from(customDailySlots).where(eq(customDailySlots.userId, userId));
    return slots.map(slot => ({
      id: slot.id,
      time: slot.time,
      status: slot.status,
      date: slot.date
    }));
  }

  async getDailyMetrics(userId: string, date: string): Promise<DailyMetrics> {
    const [dayAppointments, allServices] = await Promise.all([
      db.select().from(appointments).where(
        and(
          eq(appointments.userId, userId),
          eq(appointments.date, date)
        )
      ),
      db.select().from(services).where(eq(services.userId, userId))
    ]);

    const revenue = dayAppointments
      .filter(apt => apt.paymentStatus === 'paid')
      .reduce((sum, apt) => sum + apt.price, 0);

    const pendingPayments = dayAppointments
      .filter(apt => apt.paymentStatus === 'pending')
      .reduce((sum, apt) => sum + apt.price, 0);

    const appointmentsWithService = dayAppointments.map(apt => {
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
      completedAppointments: dayAppointments.filter(apt => apt.paymentStatus === 'paid' && apt.status !== 'cancelled').length,
      cancelledAppointments: dayAppointments.filter(apt => apt.status === 'cancelled').length,
      pendingAppointments: dayAppointments.filter(apt => apt.paymentStatus === 'pending' && apt.status !== 'cancelled').length,
      appointments: appointmentsWithService,
    };
  }

  async getDailyBilling(userId: string, dateString?: string): Promise<{ dailyRevenue: number; monthlyRevenue: number; pendingPaymentsValue: number; totalClients: number; completedCount: number; pendingCount: number; cancelledCount: number; appointments: Array<{ id: string; clientName: string; time: string; serviceName: string; status: string; paymentStatus: string; price: number; date: string }> }> {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const todayString = dateString || today.toISOString().split('T')[0];
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    const allAppointments = await db.select().from(appointments).where(eq(appointments.userId, userId));
    const allServices = await db.select().from(services).where(eq(services.userId, userId));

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
    
    const pendingPaymentsValue = todayAppointments
      .filter(apt => apt.paymentStatus === 'pending')
      .reduce((sum, apt) => sum + apt.price, 0);

    // Contar clientes únicos
    const uniqueClients = new Set(todayAppointments.map(apt => apt.clientName));
    const totalClients = uniqueClients.size;

    // Contar status dos agendamentos (concluído = pago, pendente = pendente, cancelado = cancelado)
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

  async getMonthlyMetrics(userId: string, year: number, month: number): Promise<{ revenue: number; pendingPayments: number; totalAppointments: number; completedAppointments: number; pendingAppointments: number; cancelledAppointments: number; totalClients: number; month: string }> {
    const allAppointments = await db.select().from(appointments).where(eq(appointments.userId, userId));
    const allServices = await db.select().from(services).where(eq(services.userId, userId));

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
    const allAppointments = await db.select().from(appointments).where(eq(appointments.userId, userId));

    const monthAppointments = allAppointments.filter(apt => {
      const aptDate = new Date(apt.date);
      return aptDate.getMonth() === month && aptDate.getFullYear() === year;
    });

    const weekDays = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
    const weeklyAppointments = weekDays.map((day, index) => ({
      day,
      count: monthAppointments.filter(apt => new Date(apt.date).getDay() === index).length,
    }));

    return weeklyAppointments;
  }
}

async function getStorage(): Promise<IStorage> {
  console.log('Using Supabase storage');
  return new SupabaseStorage();
}

let storageInstance: IStorage | null = null;

export async function initStorage(): Promise<void> {
  storageInstance = await getStorage();
}

export const storage = {
  async getUser(id: string) {
    if (!storageInstance) await initStorage();
    return (storageInstance as IStorage).getUser(id);
  },
  async upsertUser(user: UpsertUser) {
    if (!storageInstance) await initStorage();
    return (storageInstance as IStorage).upsertUser(user);
  },
  async updateUser(id: string, data: Partial<User>) {
    if (!storageInstance) await initStorage();
    return (storageInstance as IStorage).updateUser(id, data);
  },
  async getServices(userId: string) {
    if (!storageInstance) await initStorage();
    return (storageInstance as IStorage).getServices(userId);
  },
  async getService(id: string) {
    if (!storageInstance) await initStorage();
    return (storageInstance as IStorage).getService(id);
  },
  async createService(userId: string, service: InsertService) {
    if (!storageInstance) await initStorage();
    return (storageInstance as IStorage).createService(userId, service);
  },
  async updateService(id: string, service: Partial<InsertService>) {
    if (!storageInstance) await initStorage();
    return (storageInstance as IStorage).updateService(id, service);
  },
  async deleteService(id: string) {
    if (!storageInstance) await initStorage();
    return (storageInstance as IStorage).deleteService(id);
  },
  async getAppointments(userId: string) {
    if (!storageInstance) await initStorage();
    return (storageInstance as IStorage).getAppointments(userId);
  },
  async getAppointment(id: string) {
    if (!storageInstance) await initStorage();
    return (storageInstance as IStorage).getAppointment(id);
  },
  async getBookedTimeSlots(userId: string, date: string) {
    if (!storageInstance) await initStorage();
    return (storageInstance as IStorage).getBookedTimeSlots(userId, date);
  },
  async isTimeSlotAvailable(userId: string, date: string, time: string, excludeAppointmentId?: string) {
    if (!storageInstance) await initStorage();
    return (storageInstance as IStorage).isTimeSlotAvailable(userId, date, time, excludeAppointmentId);
  },
  async createAppointment(userId: string, appointment: InsertAppointment) {
    if (!storageInstance) await initStorage();
    return (storageInstance as IStorage).createAppointment(userId, appointment);
  },
  async updateAppointment(id: string, appointment: Partial<InsertAppointment>) {
    if (!storageInstance) await initStorage();
    return (storageInstance as IStorage).updateAppointment(id, appointment);
  },
  async deleteAppointment(id: string) {
    if (!storageInstance) await initStorage();
    return (storageInstance as IStorage).deleteAppointment(id);
  },
  async getAvailability(userId: string) {
    if (!storageInstance) await initStorage();
    return (storageInstance as IStorage).getAvailability(userId);
  },
  async createAvailability(userId: string, avail: InsertAvailability) {
    if (!storageInstance) await initStorage();
    return (storageInstance as IStorage).createAvailability(userId, avail);
  },
  async updateAvailability(id: string, avail: Partial<InsertAvailability>) {
    if (!storageInstance) await initStorage();
    return (storageInstance as IStorage).updateAvailability(id, avail);
  },
  async deleteAvailability(id: string) {
    if (!storageInstance) await initStorage();
    return (storageInstance as IStorage).deleteAvailability(id);
  },
  async getBreaks(userId: string) {
    if (!storageInstance) await initStorage();
    return (storageInstance as IStorage).getBreaks(userId);
  },
  async createBreak(userId: string, brk: InsertBreak) {
    if (!storageInstance) await initStorage();
    return (storageInstance as IStorage).createBreak(userId, brk);
  },
  async deleteBreak(id: string) {
    if (!storageInstance) await initStorage();
    return (storageInstance as IStorage).deleteBreak(id);
  },
  async getBlockedDates(userId: string) {
    if (!storageInstance) await initStorage();
    return (storageInstance as IStorage).getBlockedDates(userId);
  },
  async createBlockedDate(userId: string, blocked: InsertBlockedDate) {
    if (!storageInstance) await initStorage();
    return (storageInstance as IStorage).createBlockedDate(userId, blocked);
  },
  async deleteBlockedDate(id: string) {
    if (!storageInstance) await initStorage();
    return (storageInstance as IStorage).deleteBlockedDate(id);
  },
  async getClients(userId: string) {
    if (!storageInstance) await initStorage();
    return (storageInstance as IStorage).getClients(userId);
  },
  async getClient(id: string) {
    if (!storageInstance) await initStorage();
    return (storageInstance as IStorage).getClient(id);
  },
  async createOrUpdateClient(userId: string, client: InsertClient) {
    if (!storageInstance) await initStorage();
    return (storageInstance as IStorage).createOrUpdateClient(userId, client);
  },
  async updateClientStats(userId: string, phone: string, amount: number) {
    if (!storageInstance) await initStorage();
    return (storageInstance as IStorage).updateClientStats(userId, phone, amount);
  },
  async getDetailedMetrics(userId: string) {
    if (!storageInstance) await initStorage();
    return (storageInstance as IStorage).getDetailedMetrics(userId);
  },
  async getDailyMetrics(userId: string, date: string) {
    if (!storageInstance) await initStorage();
    return (storageInstance as IStorage).getDailyMetrics(userId, date);
  },
  async getDailyBilling(userId: string, dateString?: string) {
    if (!storageInstance) await initStorage();
    return (storageInstance as IStorage).getDailyBilling(userId, dateString);
  },
  async getMonthlyMetrics(userId: string, year: number, month: number) {
    if (!storageInstance) await initStorage();
    return (storageInstance as IStorage).getMonthlyMetrics(userId, year, month);
  },
  async getMonthlyWeeklyAppointments(userId: string, year: number, month: number) {
    if (!storageInstance) await initStorage();
    return (storageInstance as IStorage).getMonthlyWeeklyAppointments(userId, year, month);
  },
  async getDailySlots(userId: string, date: string) {
    if (!storageInstance) await initStorage();
    return (storageInstance as IStorage).getDailySlots(userId, date);
  },
  async getAllCustomDailySlots(userId: string) {
    if (!storageInstance) await initStorage();
    return (storageInstance as IStorage).getAllCustomDailySlots(userId);
  },
  async createCustomDailySlot(userId: string, date: string, time: string, status: string) {
    if (!storageInstance) await initStorage();
    return (storageInstance as IStorage).createCustomDailySlot(userId, date, time, status);
  },
  async updateCustomDailySlot(id: string, status: string) {
    if (!storageInstance) await initStorage();
    return (storageInstance as IStorage).updateCustomDailySlot(id, status);
  },
  async deleteCustomDailySlot(id: string) {
    if (!storageInstance) await initStorage();
    return (storageInstance as IStorage).deleteCustomDailySlot(id);
  },
  async deleteCustomDailySlotByTime(userId: string, date: string, time: string) {
    if (!storageInstance) await initStorage();
    return (storageInstance as IStorage).deleteCustomDailySlotByTime(userId, date, time);
  },
} as unknown as IStorage;
