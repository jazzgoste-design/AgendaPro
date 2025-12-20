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
  getDailySlots(userId: string, date: string): Promise<Array<{ time: string; status: string; id?: string }>>;
  createCustomDailySlot(userId: string, date: string, time: string, status: string): Promise<{ id: string; time: string; status: string }>;
  updateCustomDailySlot(id: string, status: string): Promise<{ id: string; time: string; status: string } | undefined>;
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
        createdAt: users.createdAt,
        updatedAt: users.updatedAt,
      });
    return user;
  }

  async updateUser(id: string, data: Partial<User>): Promise<PublicUser | undefined> {
    const [user] = await db.update(users).set({ ...data, updatedAt: new Date() }).where(eq(users.id, id)).returning({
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
      createdAt: users.createdAt,
      updatedAt: users.updatedAt,
    });
    return user || undefined;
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
    const [newAppointment] = await db.insert(appointments).values({ ...appointment, userId }).returning();
    return newAppointment;
  }

  async updateAppointment(id: string, appointment: Partial<InsertAppointment>): Promise<Appointment | undefined> {
    const [updated] = await db.update(appointments).set(appointment).where(eq(appointments.id, id)).returning();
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
        slots[existingIndex].status = customSlot.status;
        slots[existingIndex].id = customSlot.id;
      } else {
        slots.push({ time: customSlot.time, status: customSlot.status, id: customSlot.id });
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

  async updateCustomDailySlot(id: string, status: string): Promise<{ id: string; time: string; status: string } | undefined> {
    const [slot] = await db.update(customDailySlots).set({ status }).where(eq(customDailySlots.id, id)).returning();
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
      completedAppointments: dayAppointments.filter(apt => apt.status === 'completed').length,
      cancelledAppointments: dayAppointments.filter(apt => apt.status === 'cancelled').length,
      pendingAppointments: dayAppointments.filter(apt => apt.status === 'pending').length,
      appointments: appointmentsWithService,
    };
  }
}

// Use Supabase if credentials are available, otherwise use local database
function getStorage(): IStorage {
  if (process.env.SUPABASE_URL && process.env.SUPABASE_ANON_KEY) {
    console.log('Using Supabase storage');
    return new SupabaseStorage();
  }
  console.log('Using local database storage');
  return new DatabaseStorage();
}

export const storage = getStorage();
