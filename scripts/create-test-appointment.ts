import { db } from "../server/db";
import { users, services, appointments, clients } from "@shared/schema";
import { eq } from "drizzle-orm";
import { format } from "date-fns";

async function createTestAppointment() {
  try {
    // Get the first user (the logged-in business owner)
    const userList = await db.select().from(users).limit(1);
    
    if (userList.length === 0) {
      console.error("❌ No users found in the database. Please create a user first.");
      process.exit(1);
    }

    const user = userList[0];
    console.log(`✅ Found user: ${user.businessName || user.email}`);

    // Get the first service for this user
    const serviceList = await db
      .select()
      .from(services)
      .where(eq(services.userId, user.id))
      .limit(1);

    if (serviceList.length === 0) {
      console.error("❌ No services found for this user. Please create a service first.");
      process.exit(1);
    }

    const service = serviceList[0];
    console.log(`✅ Found service: ${service.name} (R$ ${(service.price / 100).toFixed(2)})`);

    // Create appointment for TODAY
    const today = new Date();
    const todayStr = format(today, "yyyy-MM-dd");
    
    // Current time + 2 hours for the appointment
    const appointmentHour = Math.min(today.getHours() + 2, 17); // Don't go past 17:00
    const appointmentTime = `${String(appointmentHour).padStart(2, "0")}:00`;

    const clientName = "João Silva (TESTE)";
    const clientPhone = "(11) 98765-4321";

    console.log(`\n📅 Creating test appointment:`);
    console.log(`   Date: ${todayStr}`);
    console.log(`   Time: ${appointmentTime}`);
    console.log(`   Client: ${clientName}`);
    console.log(`   Service: ${service.name}`);
    console.log(`   Price: R$ ${(service.price / 100).toFixed(2)}`);

    // Create or update client
    const existingClients = await db
      .select()
      .from(clients)
      .where(eq(clients.userId, user.id));

    const clientExists = existingClients.some(c => c.phone === clientPhone);
    
    if (!clientExists) {
      await db.insert(clients).values({
        userId: user.id,
        name: clientName,
        phone: clientPhone,
        totalVisits: 0,
        totalSpent: 0,
      });
      console.log(`✅ Client created: ${clientName}`);
    } else {
      console.log(`✅ Client already exists: ${clientName}`);
    }

    // Insert appointment with paymentStatus 'pending'
    const result = await db
      .insert(appointments)
      .values({
        userId: user.id,
        serviceId: service.id,
        clientName,
        clientPhone,
        date: todayStr,
        time: appointmentTime,
        status: "pending",
        paymentStatus: "pending", // PENDING - needs to be marked as paid
        price: service.price,
      })
      .returning();

    if (result.length > 0) {
      console.log(`\n✅ Test appointment created successfully!`);
      console.log(`   Appointment ID: ${result[0].id}`);
      console.log(`\n📝 Next step:`);
      console.log(`   1. Go to "Meus Agendamentos" (My Appointments)`);
      console.log(`   2. Find the appointment for "${clientName}"`);
      console.log(`   3. Click the menu (⋮) and select "Marcar como Pago"`);
      console.log(`   4. Watch the "Faturamento (Mês)" update on the dashboard! 💰`);
    } else {
      console.error("❌ Failed to create appointment");
    }
  } catch (error) {
    console.error("❌ Error:", error);
    process.exit(1);
  }
}

createTestAppointment();
