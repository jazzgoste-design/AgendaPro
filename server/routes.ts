import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import {
  insertServiceSchema,
  insertAppointmentSchema,
  insertAvailabilitySchema,
  insertBreakSchema,
  insertBlockedDateSchema,
  insertClientSchema,
} from "@shared/schema";

const DEMO_USER_ID = "demo-user";

async function ensureDemoUser() {
  let user = await storage.getUserByUsername("demo");
  if (!user) {
    user = await storage.createUser({
      username: "demo",
      password: "demo123",
    });
  }
  return user;
}

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  await ensureDemoUser();

  app.get("/api/user", async (req, res) => {
    try {
      const user = await storage.getUserByUsername("demo");
      res.json(user);
    } catch (error) {
      res.status(500).json({ error: "Failed to get user" });
    }
  });

  app.patch("/api/user", async (req, res) => {
    try {
      const user = await storage.getUserByUsername("demo");
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      const updated = await storage.updateUser(user.id, req.body);
      res.json(updated);
    } catch (error) {
      res.status(500).json({ error: "Failed to update user" });
    }
  });

  app.get("/api/services", async (req, res) => {
    try {
      const user = await storage.getUserByUsername("demo");
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      const services = await storage.getServices(user.id);
      res.json(services);
    } catch (error) {
      res.status(500).json({ error: "Failed to get services" });
    }
  });

  app.post("/api/services", async (req, res) => {
    try {
      const user = await storage.getUserByUsername("demo");
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      const validatedData = insertServiceSchema.parse(req.body);
      const service = await storage.createService(user.id, validatedData);
      res.json(service);
    } catch (error) {
      res.status(400).json({ error: "Invalid service data" });
    }
  });

  app.patch("/api/services/:id", async (req, res) => {
    try {
      const service = await storage.updateService(req.params.id, req.body);
      res.json(service);
    } catch (error) {
      res.status(500).json({ error: "Failed to update service" });
    }
  });

  app.delete("/api/services/:id", async (req, res) => {
    try {
      await storage.deleteService(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete service" });
    }
  });

  app.get("/api/appointments", async (req, res) => {
    try {
      const user = await storage.getUserByUsername("demo");
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      const appointments = await storage.getAppointments(user.id);
      res.json(appointments);
    } catch (error) {
      res.status(500).json({ error: "Failed to get appointments" });
    }
  });

  app.get("/api/appointments/booked-slots", async (req, res) => {
    try {
      const user = await storage.getUserByUsername("demo");
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      const { date } = req.query;
      if (!date || typeof date !== 'string') {
        return res.status(400).json({ error: "Date parameter is required" });
      }
      const bookedSlots = await storage.getBookedTimeSlots(user.id, date);
      res.json(bookedSlots);
    } catch (error) {
      res.status(500).json({ error: "Failed to get booked slots" });
    }
  });

  app.post("/api/appointments", async (req, res) => {
    try {
      const user = await storage.getUserByUsername("demo");
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      const validatedData = insertAppointmentSchema.parse(req.body);
      
      const isAvailable = await storage.isTimeSlotAvailable(user.id, validatedData.date, validatedData.time);
      if (!isAvailable) {
        return res.status(409).json({ error: "Este horário já está ocupado. Por favor, escolha outro horário." });
      }
      
      const appointment = await storage.createAppointment(user.id, validatedData);
      
      await storage.createOrUpdateClient(user.id, {
        name: validatedData.clientName,
        phone: validatedData.clientPhone,
        email: validatedData.clientEmail,
      });
      
      if (validatedData.paymentStatus === 'paid') {
        await storage.updateClientStats(user.id, validatedData.clientPhone, validatedData.price);
      }
      
      res.json(appointment);
    } catch (error) {
      res.status(400).json({ error: "Invalid appointment data" });
    }
  });

  app.patch("/api/appointments/:id", async (req, res) => {
    try {
      const user = await storage.getUserByUsername("demo");
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      
      if (req.body.date || req.body.time) {
        const existingAppointment = await storage.getAppointment(req.params.id);
        if (!existingAppointment) {
          return res.status(404).json({ error: "Appointment not found" });
        }
        
        const effectiveDate = req.body.date || existingAppointment.date;
        const effectiveTime = req.body.time || existingAppointment.time;
        
        const isAvailable = await storage.isTimeSlotAvailable(user.id, effectiveDate, effectiveTime, req.params.id);
        if (!isAvailable) {
          return res.status(409).json({ error: "Este horário já está ocupado. Por favor, escolha outro horário." });
        }
      }
      
      const appointment = await storage.updateAppointment(req.params.id, req.body);
      
      if (appointment && req.body.paymentStatus === 'paid' && appointment.paymentStatus !== 'paid') {
        await storage.updateClientStats(user.id, appointment.clientPhone, appointment.price);
      }
      
      res.json(appointment);
    } catch (error) {
      res.status(500).json({ error: "Failed to update appointment" });
    }
  });

  app.delete("/api/appointments/:id", async (req, res) => {
    try {
      await storage.deleteAppointment(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete appointment" });
    }
  });

  app.get("/api/availability", async (req, res) => {
    try {
      const user = await storage.getUserByUsername("demo");
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      const availability = await storage.getAvailability(user.id);
      res.json(availability);
    } catch (error) {
      res.status(500).json({ error: "Failed to get availability" });
    }
  });

  app.post("/api/availability", async (req, res) => {
    try {
      const user = await storage.getUserByUsername("demo");
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      const validatedData = insertAvailabilitySchema.parse(req.body);
      const availability = await storage.createAvailability(user.id, validatedData);
      res.json(availability);
    } catch (error) {
      res.status(400).json({ error: "Invalid availability data" });
    }
  });

  app.patch("/api/availability/:id", async (req, res) => {
    try {
      const availability = await storage.updateAvailability(req.params.id, req.body);
      res.json(availability);
    } catch (error) {
      res.status(500).json({ error: "Failed to update availability" });
    }
  });

  app.delete("/api/availability/:id", async (req, res) => {
    try {
      await storage.deleteAvailability(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete availability" });
    }
  });

  app.get("/api/breaks", async (req, res) => {
    try {
      const user = await storage.getUserByUsername("demo");
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      const breaks = await storage.getBreaks(user.id);
      res.json(breaks);
    } catch (error) {
      res.status(500).json({ error: "Failed to get breaks" });
    }
  });

  app.post("/api/breaks", async (req, res) => {
    try {
      const user = await storage.getUserByUsername("demo");
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      const validatedData = insertBreakSchema.parse(req.body);
      const breakItem = await storage.createBreak(user.id, validatedData);
      res.json(breakItem);
    } catch (error) {
      res.status(400).json({ error: "Invalid break data" });
    }
  });

  app.delete("/api/breaks/:id", async (req, res) => {
    try {
      await storage.deleteBreak(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete break" });
    }
  });

  app.get("/api/blocked-dates", async (req, res) => {
    try {
      const user = await storage.getUserByUsername("demo");
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      const blockedDates = await storage.getBlockedDates(user.id);
      res.json(blockedDates);
    } catch (error) {
      res.status(500).json({ error: "Failed to get blocked dates" });
    }
  });

  app.post("/api/blocked-dates", async (req, res) => {
    try {
      const user = await storage.getUserByUsername("demo");
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      const validatedData = insertBlockedDateSchema.parse(req.body);
      const blockedDate = await storage.createBlockedDate(user.id, validatedData);
      res.json(blockedDate);
    } catch (error) {
      res.status(400).json({ error: "Invalid blocked date data" });
    }
  });

  app.delete("/api/blocked-dates/:id", async (req, res) => {
    try {
      await storage.deleteBlockedDate(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ error: "Failed to delete blocked date" });
    }
  });

  app.get("/api/clients", async (req, res) => {
    try {
      const user = await storage.getUserByUsername("demo");
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      const clients = await storage.getClients(user.id);
      res.json(clients);
    } catch (error) {
      res.status(500).json({ error: "Failed to get clients" });
    }
  });

  app.get("/api/dashboard/stats", async (req, res) => {
    try {
      const user = await storage.getUserByUsername("demo");
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      
      const appointments = await storage.getAppointments(user.id);
      const clients = await storage.getClients(user.id);
      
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

  return httpServer;
}
