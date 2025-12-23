import type { Service, Appointment, Client } from "@shared/schema";

const API_URL = "/api";

class APIError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function fetchAPI(endpoint: string, options?: RequestInit) {
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({ error: response.statusText }));
    throw new APIError(errorData.error || response.statusText, response.status);
  }

  return response.json();
}

export const api = {
  // User
  getUser: () => fetchAPI("/user"),
  updateUser: (data: any) => fetchAPI("/user", { method: "PATCH", body: JSON.stringify(data) }),

  // Services
  getServices: (): Promise<Service[]> => fetchAPI("/services"),
  createService: (service: any) => fetchAPI("/services", { method: "POST", body: JSON.stringify(service) }),
  updateService: (id: string, service: any) => fetchAPI(`/services/${id}`, { method: "PATCH", body: JSON.stringify(service) }),
  deleteService: (id: string) => fetchAPI(`/services/${id}`, { method: "DELETE" }),

  // Appointments
  getAppointments: (): Promise<Appointment[]> => fetchAPI("/appointments"),
  getBookedSlots: (date: string): Promise<string[]> => fetchAPI(`/appointments/booked-slots?date=${date}`),
  createAppointment: (appointment: any) => fetchAPI("/appointments", { method: "POST", body: JSON.stringify(appointment) }),
  updateAppointment: (id: string, appointment: any) => fetchAPI(`/appointments/${id}`, { method: "PATCH", body: JSON.stringify(appointment) }),
  deleteAppointment: (id: string) => fetchAPI(`/appointments/${id}`, { method: "DELETE" }),

  // Availability
  getAvailability: () => fetchAPI("/availability"),
  getDailySlots: (date: string) => fetchAPI(`/availability/daily?date=${date}`),
  createAvailability: (availability: any) => fetchAPI("/availability", { method: "POST", body: JSON.stringify(availability) }),
  updateAvailability: (id: string, availability: any) => fetchAPI(`/availability/${id}`, { method: "PATCH", body: JSON.stringify(availability) }),
  deleteAvailability: (id: string) => fetchAPI(`/availability/${id}`, { method: "DELETE" }),

  // Breaks
  getBreaks: () => fetchAPI("/breaks"),
  createBreak: (brk: any) => fetchAPI("/breaks", { method: "POST", body: JSON.stringify(brk) }),
  deleteBreak: (id: string) => fetchAPI(`/breaks/${id}`, { method: "DELETE" }),

  // Blocked Dates
  getBlockedDates: () => fetchAPI("/blocked-dates"),
  createBlockedDate: (date: any) => fetchAPI("/blocked-dates", { method: "POST", body: JSON.stringify(date) }),
  deleteBlockedDate: (id: string) => fetchAPI(`/blocked-dates/${id}`, { method: "DELETE" }),

  // Clients
  getClients: (): Promise<Client[]> => fetchAPI("/clients"),

  // Dashboard
  getDashboardStats: () => fetchAPI("/dashboard/stats"),
  getDetailedMetrics: () => fetchAPI("/dashboard/metrics"),
  getDailyMetrics: (date: string) => fetchAPI(`/dashboard/daily-metrics?date=${date}`),
  getMonthlyMetrics: (year: number, month: number) => fetchAPI(`/dashboard/monthly-metrics?year=${year}&month=${month}`),
  getMonthlyWeeklyAppointments: (year: number, month: number) => fetchAPI(`/dashboard/monthly-weekly-appointments?year=${year}&month=${month}`),
  getDailyBilling: (date?: string) => fetchAPI(`/daily-billing${date ? `?date=${date}` : ""}`),

  // Public API (for public booking links)
  getPublicUser: (userId: string) => fetchAPI(`/public/users/${userId}`),
  getPublicServices: (userId: string) => fetchAPI(`/public/users/${userId}/services`),
  getPublicDailySlots: (userId: string, date: string) => fetchAPI(`/public/users/${userId}/availability/daily?date=${date}`),
  createPublicAppointment: (userId: string, appointment: any) => fetchAPI("/public/appointments", { 
    method: "POST", 
    body: JSON.stringify({ userId, ...appointment }) 
  }),
};
