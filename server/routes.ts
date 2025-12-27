import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupLocalAuth, isAuthenticated } from "./localAuth";
import {
  insertServiceSchema,
  insertAppointmentSchema,
  insertAvailabilitySchema,
  insertBreakSchema,
  insertBlockedDateSchema,
  insertClientSchema,
} from "@shared/schema";
import {
  sendAppointmentConfirmationSMS,
  sendCancellationSMS,
} from "./sms";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  app.get("/api/config/supabase", (req, res) => {
    res.json({
      url: process.env.SUPABASE_URL,
      anonKey: process.env.SUPABASE_ANON_KEY,
    });
  });

  app.get("/api/public/users/:userId", async (req, res) => {
    try {
      const user = await storage.getUser(req.params.userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      res.json(user);
    } catch (error) {
      res.status(500).json({ error: "Failed to get public user" });
    }
  });

  app.get("/api/public/users/:userId/services", async (req, res) => {
    try {
      const services = await storage.getServices(req.params.userId);
      res.json(services);
    } catch (error) {
      res.status(500).json({ error: "Failed to get public services" });
    }
  });

  app.get("/api/public/users/:userId/availability/daily", async (req, res) => {
    try {
      const { date } = req.query;
      if (!date || typeof date !== 'string') {
        return res.status(400).json({ error: "Date parameter is required" });
      }
      const slots = await storage.getDailySlots(req.params.userId, date);
      res.json(slots);
    } catch (error) {
      res.status(500).json({ error: "Failed to get public daily slots" });
    }
  });

  app.post("/api/public/appointments", async (req, res) => {
    try {
      const { userId, ...appointmentData } = req.body;
      if (!userId) {
        return res.status(400).json({ error: "UserId is required" });
      }

      // Check auto-approval
      const user = await storage.getUser(userId);
      const status = user?.autoApproval ? 'confirmed' : 'pending';

      const appointment = await storage.createAppointment(userId, {
        ...appointmentData,
        status
      });

      // Update slot and client
      await storage.createCustomDailySlot(userId, appointmentData.date, appointmentData.time, 'Ocupado');
      await storage.createOrUpdateClient(userId, {
        name: appointmentData.clientName,
        phone: appointmentData.clientPhone,
        email: appointmentData.clientEmail,
      });

      // SMS
      if (appointmentData.clientPhone && user) {
        try {
          let serviceName = 'Consulta';
          if (appointmentData.serviceId) {
            const service = await storage.getService(appointmentData.serviceId);
            serviceName = service?.name || 'Consulta';
          }
          await sendAppointmentConfirmationSMS(appointmentData.clientPhone, {
            serviceName,
            dateTime: `${appointmentData.date} às ${appointmentData.time}`,
            businessName: user.businessName || 'AgendaPro',
          });
        } catch (e) {
          console.error('SMS error:', e);
        }
      }

      res.json(appointment);
    } catch (error) {
      console.error('Public appointment error:', error);
      res.status(400).json({ error: "Invalid appointment data" });
    }
  });

  await setupLocalAuth(app);

  app.get("/api/user", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      res.json(user);
    } catch (error) {
      res.status(500).json({ error: "Failed to get user" });
    }
  });

  app.patch("/api/user", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const updated = await storage.updateUser(userId, req.body);
      if (!updated) {
        return res.status(500).json({ error: "Failed to update user - no data returned" });
      }
      res.json(updated);
    } catch (error) {
      console.error("User update error:", error);
      res.status(500).json({ error: "Failed to update user" });
    }
  });

  app.get("/api/services", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const services = await storage.getServices(userId);
      res.json(services);
    } catch (error) {
      res.status(500).json({ error: "Failed to get services" });
    }
  });

  app.post("/api/services", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertServiceSchema.parse(req.body);
      const service = await storage.createService(userId, validatedData);
      res.json(service);
    } catch (error) {
      res.status(400).json({ error: "Invalid service data" });
    }
  });

  app.patch("/api/services/:id", isAuthenticated, async (req, res) => {
    try {
      const service = await storage.updateService(req.params.id, req.body);
      res.json(service);
    } catch (error) {
      res.status(500).json({ error: "Failed to update service" });
    }
  });

  app.delete("/api/services/:id", isAuthenticated, async (req, res) => {
    try {
      await storage.deleteService(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete service" });
    }
  });

  app.get("/api/appointments", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const appointments = await storage.getAppointments(userId);
      res.json(appointments);
    } catch (error) {
      res.status(500).json({ error: "Failed to get appointments" });
    }
  });

  app.get("/api/appointments/booked-slots", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { date } = req.query;
      if (!date || typeof date !== 'string') {
        return res.status(400).json({ error: "Date parameter is required" });
      }
      const dateStr = req.query.date instanceof Date 
        ? req.query.date.toISOString().split('T')[0] 
        : String(req.query.date);
      const bookedSlots = await storage.getBookedTimeSlots(userId, dateStr);
      res.json(bookedSlots);
    } catch (error) {
      res.status(500).json({ error: "Failed to get booked slots" });
    }
  });

  app.post("/api/appointments", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      let validatedData;
      try {
        validatedData = insertAppointmentSchema.parse(req.body);
      } catch (zodError: any) {
        console.error("Zod validation error:", zodError.errors);
        return res.status(400).json({ error: "Invalid appointment data", validationErrors: zodError.errors });
      }
      
      // Validate that appointment is for today or future
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const appointmentDate = new Date(validatedData.date);
      appointmentDate.setHours(0, 0, 0, 0);
      
      if (appointmentDate.getTime() < today.getTime()) {
        return res.status(400).json({ error: "Não é possível agendar para datas passadas." });
      }
      
      const dateStr = validatedData.date instanceof Date 
        ? validatedData.date.toISOString().split('T')[0] 
        : validatedData.date.toString();

      const isAvailable = await storage.isTimeSlotAvailable(userId, dateStr, validatedData.time);
      if (!isAvailable) {
        return res.status(409).json({ error: "Este horário já está ocupado. Por favor, escolha outro horário." });
      }
      
      // Check if user has auto-approval enabled
      const user = await storage.getUser(userId);
      const appointmentData = {
        ...validatedData,
        status: user?.autoApproval ? 'confirmed' : 'pending'
      };
      
      const appointment = await storage.createAppointment(userId, appointmentData);
      
      // Automatically update daily slot status to "Ocupado" when appointment is created
      await storage.createCustomDailySlot(userId, validatedData.date.toString(), validatedData.time, 'Ocupado');
      
      await storage.createOrUpdateClient(userId, {
        name: validatedData.clientName,
        phone: validatedData.clientPhone,
        email: validatedData.clientEmail,
      });
      
      if (validatedData.paymentStatus === 'paid') {
        await storage.updateClientStats(userId, validatedData.clientPhone, validatedData.price);
      }
      
      // Send SMS confirmation if phone number is provided
      if (validatedData.clientPhone) {
        try {
          const user = await storage.getUser(userId);
          if (user) {
            let serviceName = 'Consulta';
            
            // Get service names - support multiple services
            if (validatedData.serviceIds) {
              try {
                const serviceIds = JSON.parse(validatedData.serviceIds);
                const serviceNames = [];
                for (const serviceId of serviceIds) {
                  const service = await storage.getService(serviceId);
                  if (service?.name) {
                    serviceNames.push(service.name);
                  }
                }
                if (serviceNames.length > 0) {
                  serviceName = serviceNames.join(' + ');
                }
              } catch (e) {
                // Fallback to single service
                const service = await storage.getService(validatedData.serviceId || '');
                serviceName = service?.name || 'Consulta';
              }
            } else {
              const service = await storage.getService(validatedData.serviceId || '');
              serviceName = service?.name || 'Consulta';
            }
            
            await sendAppointmentConfirmationSMS(validatedData.clientPhone, {
              serviceName,
              dateTime: `${dateStr} às ${validatedData.time}`,
              businessName: user.businessName || 'AgendaPro',
            });
          }
        } catch (smsError) {
          console.error('Failed to send SMS confirmation:', smsError);
          // Continue even if SMS fails
        }
      }
      
      res.json(appointment);
    } catch (error) {
      res.status(400).json({ error: "Invalid appointment data" });
    }
  });

  app.patch("/api/appointments/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      if (req.body.date || req.body.time) {
        const existingAppointment = await storage.getAppointment(req.params.id);
        if (!existingAppointment) {
          return res.status(404).json({ error: "Appointment not found" });
        }
        
        const effectiveDate = req.body.date || existingAppointment.date;
        const effectiveTime = req.body.time || existingAppointment.time;
        
        const isAvailable = await storage.isTimeSlotAvailable(userId, effectiveDate, effectiveTime, req.params.id);
        if (!isAvailable) {
          return res.status(409).json({ error: "Este horário já está ocupado. Por favor, escolha outro horário." });
        }
      }
      
      const appointment = await storage.updateAppointment(req.params.id, req.body);
      
      // If appointment is cancelled, delete the custom daily slot to free up the time
      if (appointment && req.body.status === 'cancelled') {
        try {
          await storage.deleteCustomDailySlotByTime(userId, appointment.date.toString(), appointment.time);
        } catch (error) {
          console.error('Failed to delete custom daily slot:', error);
          // Continue even if custom slot deletion fails
        }
      }
      
      if (appointment && req.body.paymentStatus === 'paid' && appointment.paymentStatus !== 'paid') {
        await storage.updateClientStats(userId, appointment.clientPhone, appointment.price);
      }
      
      res.json(appointment);
    } catch (error) {
      res.status(500).json({ error: "Failed to update appointment" });
    }
  });

  app.delete("/api/appointments/:id", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const appointment = await storage.getAppointment(req.params.id);
      
      await storage.deleteAppointment(req.params.id);
      
      // Remove the custom daily slot status when appointment is deleted
      if (appointment) {
        await storage.deleteCustomDailySlotByTime(userId, appointment.date.toString(), appointment.time);
        
        // Send cancellation SMS if phone number is provided
        if (appointment.clientPhone) {
          try {
            const user = await storage.getUser(userId);
            if (user) {
              let serviceName = 'Consulta';
              
              // Get service names - support multiple services
              if ((appointment as any).serviceIds) {
                try {
                  const serviceIds = JSON.parse((appointment as any).serviceIds);
                  const serviceNames = [];
                  for (const serviceId of serviceIds) {
                    const service = await storage.getService(serviceId);
                    if (service?.name) {
                      serviceNames.push(service.name);
                    }
                  }
                  if (serviceNames.length > 0) {
                    serviceName = serviceNames.join(' + ');
                  }
                } catch (e) {
                  // Fallback to single service
                  const service = await storage.getService(appointment.serviceId || '');
                  serviceName = service?.name || 'Consulta';
                }
              } else {
                const service = await storage.getService(appointment.serviceId || '');
                serviceName = service?.name || 'Consulta';
              }
              
              await sendCancellationSMS(appointment.clientPhone, {
                serviceName,
                businessName: user.businessName || 'AgendaPro',
              });
            }
          } catch (smsError) {
            console.error('Failed to send cancellation SMS:', smsError);
            // Continue even if SMS fails
          }
        }
      }
      
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete appointment" });
    }
  });

  // SMS sending endpoint
  app.post("/api/send-sms", isAuthenticated, async (req: any, res) => {
    try {
      const { phone, message } = req.body;
      if (!phone || !message) {
        return res.status(400).json({ error: "Phone and message are required" });
      }
      
      const { sendGenericSMS } = await import("./sms");
      await sendGenericSMS(phone, message);
      
      res.json({ success: true, message: "SMS sent successfully" });
    } catch (error) {
      console.error('Failed to send SMS:', error);
      res.status(500).json({ error: "Failed to send SMS" });
    }
  });

  app.get("/api/availability", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const availability = await storage.getAvailability(userId);
      res.json(availability);
    } catch (error) {
      res.status(500).json({ error: "Failed to get availability" });
    }
  });

  app.post("/api/availability", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertAvailabilitySchema.parse(req.body);
      const availability = await storage.createAvailability(userId, validatedData);
      res.json(availability);
    } catch (error) {
      res.status(400).json({ error: "Invalid availability data" });
    }
  });

  app.patch("/api/availability/:id", isAuthenticated, async (req, res) => {
    try {
      const availability = await storage.updateAvailability(req.params.id, req.body);
      res.json(availability);
    } catch (error) {
      res.status(500).json({ error: "Failed to update availability" });
    }
  });

  app.delete("/api/availability/:id", isAuthenticated, async (req, res) => {
    try {
      await storage.deleteAvailability(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete availability" });
    }
  });

  app.get("/api/breaks", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const breaks = await storage.getBreaks(userId);
      res.json(breaks);
    } catch (error) {
      res.status(500).json({ error: "Failed to get breaks" });
    }
  });

  app.post("/api/breaks", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertBreakSchema.parse(req.body);
      const breakItem = await storage.createBreak(userId, validatedData);
      res.json(breakItem);
    } catch (error) {
      res.status(400).json({ error: "Invalid break data" });
    }
  });

  app.delete("/api/breaks/:id", isAuthenticated, async (req, res) => {
    try {
      await storage.deleteBreak(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete break" });
    }
  });

  app.get("/api/blocked-dates", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const blockedDates = await storage.getBlockedDates(userId);
      res.json(blockedDates);
    } catch (error) {
      res.status(500).json({ error: "Failed to get blocked dates" });
    }
  });

  app.post("/api/blocked-dates", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertBlockedDateSchema.parse(req.body);
      const blockedDate = await storage.createBlockedDate(userId, validatedData);
      res.json(blockedDate);
    } catch (error) {
      res.status(400).json({ error: "Invalid blocked date data" });
    }
  });

  app.delete("/api/blocked-dates/:id", isAuthenticated, async (req, res) => {
    try {
      await storage.deleteBlockedDate(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete blocked date" });
    }
  });

  app.get("/api/clients", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const clients = await storage.getClients(userId);
      res.json(clients);
    } catch (error) {
      res.status(500).json({ error: "Failed to get clients" });
    }
  });

  app.get("/api/dashboard/stats", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      
      const appointments = await storage.getAppointments(userId);
      const clients = await storage.getClients(userId);
      
      const today = new Date();
      const thisMonth = today.getMonth();
      const thisYear = today.getFullYear();
      
      const monthAppointments = appointments.filter(apt => {
        const aptDate = new Date(apt.date);
        return aptDate.getMonth() === thisMonth && aptDate.getFullYear() === thisYear;
      });
      
      const totalRevenue = monthAppointments
        .filter(apt => apt.paymentStatus === 'paid')
        .reduce((sum, apt) => sum + apt.price, 0);
      
      const pendingPayments = monthAppointments
        .filter(apt => apt.paymentStatus === 'pending')
        .reduce((sum, apt) => sum + apt.price, 0);
      
      const totalClients = clients.length;
      const totalAppointments = monthAppointments.length;
      
      res.json({
        totalRevenue,
        pendingPayments,
        totalClients,
        totalAppointments,
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to get dashboard stats" });
    }
  });

  app.get("/api/dashboard/metrics", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const metrics = await storage.getDetailedMetrics(userId);
      res.json(metrics);
    } catch (error) {
      console.error("Failed to get detailed metrics:", error);
      res.status(500).json({ error: "Failed to get detailed metrics" });
    }
  });

  app.get("/api/dashboard/daily-metrics", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { date } = req.query;
      if (!date || typeof date !== 'string') {
        return res.status(400).json({ error: "Date parameter is required" });
      }
      const metrics = await storage.getDailyMetrics(userId, date);
      res.json(metrics);
    } catch (error) {
      console.error("Failed to get daily metrics:", error);
      res.status(500).json({ error: "Failed to get daily metrics" });
    }
  });

  app.get("/api/daily-billing", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { date } = req.query;
      const billing = await storage.getDailyBilling(userId, date as string | undefined);
      res.json(billing);
    } catch (error) {
      console.error("Failed to get daily billing:", error);
      res.status(500).json({ error: "Failed to get daily billing" });
    }
  });

  app.get("/api/dashboard/monthly-metrics", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { year, month } = req.query;
      if (!year || month === undefined || typeof year !== 'string' || typeof month !== 'string') {
        return res.status(400).json({ error: "Year and month parameters are required" });
      }
      const metrics = await storage.getMonthlyMetrics(userId, parseInt(year), parseInt(month));
      res.json(metrics);
    } catch (error) {
      console.error("Failed to get monthly metrics:", error);
      res.status(500).json({ error: "Failed to get monthly metrics" });
    }
  });

  app.get("/api/dashboard/monthly-weekly-appointments", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { year, month } = req.query;
      if (!year || month === undefined || typeof year !== 'string' || typeof month !== 'string') {
        return res.status(400).json({ error: "Year and month parameters are required" });
      }
      const weeklyAppointments = await storage.getMonthlyWeeklyAppointments(userId, parseInt(year), parseInt(month));
      res.json(weeklyAppointments);
    } catch (error) {
      console.error("Failed to get monthly weekly appointments:", error);
      res.status(500).json({ error: "Failed to get monthly weekly appointments" });
    }
  });

  app.get("/api/availability/daily", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { date } = req.query;
      if (!date || typeof date !== 'string') {
        return res.status(400).json({ error: "Date parameter is required" });
      }
      const slots = await storage.getDailySlots(userId, date);
      res.json(slots);
    } catch (error) {
      console.error("Failed to get daily slots:", error);
      res.status(500).json({ error: "Failed to get daily slots" });
    }
  });

  app.post("/api/custom-daily-slots", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { date, time, status } = req.body;
      if (!date || !time) {
        return res.status(400).json({ error: "Date and time are required" });
      }
      const slot = await storage.createCustomDailySlot(userId, date, time, status || 'Livre');
      res.json(slot);
    } catch (error) {
      console.error("Failed to create custom daily slot:", error);
      res.status(500).json({ error: "Failed to create custom daily slot" });
    }
  });

  app.patch("/api/custom-daily-slots/:id", isAuthenticated, async (req: any, res) => {
    try {
      const { status, time } = req.body;
      const slot = await storage.updateCustomDailySlot(req.params.id, status, time);
      res.json(slot);
    } catch (error) {
      console.error("Failed to update custom daily slot:", error);
      res.status(500).json({ error: "Failed to update custom daily slot" });
    }
  });

  app.delete("/api/custom-daily-slots/:id", isAuthenticated, async (req, res) => {
    try {
      await storage.deleteCustomDailySlot(req.params.id);
      res.json({ success: true });
    } catch (error) {
      console.error("Failed to delete custom daily slot:", error);
      res.status(500).json({ error: "Failed to delete custom daily slot" });
    }
  });

  app.delete("/api/custom-daily-slots", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { date, time } = req.query;
      if (!date || !time || typeof date !== 'string' || typeof time !== 'string') {
        return res.status(400).json({ error: "Date and time are required" });
      }
      await storage.deleteCustomDailySlotByTime(userId, date, time);
      res.json({ success: true });
    } catch (error) {
      console.error("Failed to delete custom daily slot:", error);
      res.status(500).json({ error: "Failed to delete custom daily slot" });
    }
  });

  // Remove a time slot permanently (delete by ID or mark predefined slots as "Removido")
  app.post("/api/remove-daily-slot", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { date, time, slotId } = req.body;
      if (!date || !time) {
        return res.status(400).json({ error: "Date and time are required" });
      }
      
      if (slotId) {
        // Custom slot - delete it
        await storage.deleteCustomDailySlot(slotId);
      } else {
        // Predefined slot - mark as "Removido"
        await storage.createCustomDailySlot(userId, date, time, 'Removido');
      }
      
      res.json({ success: true });
    } catch (error) {
      console.error("Failed to remove daily slot:", error);
      res.status(500).json({ error: "Failed to remove daily slot" });
    }
  });

  // Clear all removed slots for testing
  app.post("/api/clear-removed-slots", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      // Get all custom slots marked as "Removido" for this user
      const allSlots = await storage.getAllCustomDailySlots(userId);
      const removedSlots = allSlots.filter((slot: any) => slot.status === 'Removido');
      
      // Delete all removed slots
      for (const slot of removedSlots) {
        await storage.deleteCustomDailySlot(slot.id);
      }
      
      res.json({ success: true, deletedCount: removedSlots.length });
    } catch (error) {
      console.error("Failed to clear removed slots:", error);
      res.status(500).json({ error: "Failed to clear removed slots" });
    }
  });

  // Serve Supabase configuration to frontend
  app.get("/api/config/supabase", (req, res) => {
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseAnonKey = process.env.SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseAnonKey) {
      return res.status(500).json({ error: "Supabase is not configured" });
    }

    res.json({
      url: supabaseUrl,
      anonKey: supabaseAnonKey,
    });
  });

  // ===== PUBLIC ENDPOINTS (No authentication required) =====
  
  // Get public user information
  app.get("/api/public/users/:userId", async (req, res) => {
    try {
      const { userId } = req.params;
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      res.json(user);
    } catch (error) {
      res.status(500).json({ error: "Failed to get user" });
    }
  });

  // Get public services for a user
  app.get("/api/public/users/:userId/services", async (req, res) => {
    try {
      const { userId } = req.params;
      const services = await storage.getServices(userId);
      res.json(services);
    } catch (error) {
      res.status(500).json({ error: "Failed to get services" });
    }
  });

  // Get public daily slots for a user
  app.get("/api/public/users/:userId/availability/daily", async (req, res) => {
    try {
      const { userId } = req.params;
      const { date } = req.query;
      if (!date || typeof date !== 'string') {
        return res.status(400).json({ error: "Date parameter is required" });
      }
      const slots = await storage.getDailySlots(userId, date);
      res.json(slots);
    } catch (error) {
      res.status(500).json({ error: "Failed to get daily slots" });
    }
  });

  // Create appointment without authentication (public booking)
  app.post("/api/public/appointments", async (req, res) => {
    try {
      const { userId, ...appointmentData } = req.body;
      if (!userId) {
        return res.status(400).json({ error: "userId is required" });
      }

      let validatedData;
      try {
        validatedData = insertAppointmentSchema.parse(appointmentData);
      } catch (zodError: any) {
        return res.status(400).json({ error: "Invalid appointment data", validationErrors: zodError.errors });
      }

      // Validate that appointment is for today or future
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const appointmentDate = new Date(validatedData.date);
      appointmentDate.setHours(0, 0, 0, 0);

      if (appointmentDate.getTime() < today.getTime()) {
        return res.status(400).json({ error: "Não é possível agendar para datas passadas." });
      }

      const isAvailable = await storage.isTimeSlotAvailable(userId, validatedData.date.toString(), validatedData.time);
      if (!isAvailable) {
        return res.status(409).json({ error: "Este horário já está ocupado. Por favor, escolha outro horário." });
      }

      // Check if user has auto-approval enabled
      const user = await storage.getUser(userId);
      const appointmentDataWithStatus = {
        ...validatedData,
        status: user?.autoApproval ? 'confirmed' : 'pending'
      };

      const appointment = await storage.createAppointment(userId, appointmentDataWithStatus);

      // Automatically update daily slot status to "Ocupado"
      await storage.createCustomDailySlot(userId, validatedData.date.toString(), validatedData.time, 'Ocupado');

      await storage.createOrUpdateClient(userId, {
        name: validatedData.clientName,
        phone: validatedData.clientPhone,
        email: validatedData.clientEmail,
      });

      if (validatedData.paymentStatus === 'paid') {
        await storage.updateClientStats(userId, validatedData.clientPhone, validatedData.price);
      }

      // Send SMS confirmation if phone number is provided
      if (validatedData.clientPhone) {
        try {
          const profUser = await storage.getUser(userId);
          if (profUser) {
            let serviceName = 'Consulta';

            if (validatedData.serviceIds) {
              try {
                const serviceIds = JSON.parse(validatedData.serviceIds);
                const serviceNames = [];
                for (const serviceId of serviceIds) {
                  const service = await storage.getService(serviceId);
                  if (service?.name) {
                    serviceNames.push(service.name);
                  }
                }
                if (serviceNames.length > 0) {
                  serviceName = serviceNames.join(', ');
                }
              } catch (e) {
                // ignore parse error
              }
            } else if (validatedData.serviceId) {
              const service = await storage.getService(validatedData.serviceId);
              if (service?.name) {
                serviceName = service.name;
              }
            }

            const dateStr = typeof validatedData.date === 'string' ? validatedData.date : validatedData.date.toISOString().split('T')[0];
            await sendAppointmentConfirmationSMS(
              validatedData.clientPhone,
              {
                businessName: profUser.businessName || 'AgendaPro',
                serviceName,
                dateTime: `${dateStr} ${validatedData.time}`
              }
            );
          }
        } catch (smsError) {
          console.error("Failed to send SMS:", smsError);
        }
      }

      res.json(appointment);
    } catch (error) {
      console.error("Public appointment creation error:", error);
      res.status(500).json({ error: "Failed to create appointment" });
    }
  });

  app.get("/api/config/supabase", (_req, res) => {
    res.json({
      url: process.env.SUPABASE_URL,
      anonKey: process.env.SUPABASE_ANON_KEY,
    });
  });

  return httpServer;
}
